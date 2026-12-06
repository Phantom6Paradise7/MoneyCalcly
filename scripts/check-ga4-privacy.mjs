// Chrome DevTools Protocol browser check using only synthetic inputs. Collection is blocked.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const [origin = "http://localhost:3000", mode = "off"] = process.argv.slice(2);
assert(["off", "on"].includes(mode), "Expected mode: off or on");
assert(["localhost", "127.0.0.1"].includes(new URL(origin).hostname), "Use a local candidate");
const chrome =
  process.env.CHROME_PATH ??
  (process.platform === "win32"
    ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
    : "google-chrome");
const profile = await mkdtemp(join(tmpdir(), "cmc-ga4-"));
const browser = spawn(
  chrome,
  [
    "--headless",
    "--disable-gpu",
    "--no-first-run",
    "--disable-background-networking",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "about:blank",
  ],
  { stdio: "ignore", windowsHide: true },
);
let launchError;
browser.on("error", (error) => {
  launchError = error;
});
let socket;
const runs = [];

try {
  let tab;
  for (let attempt = 0; !tab && attempt < 60; attempt++) {
    if (launchError) throw launchError;
    try {
      const port = (await readFile(join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0];
      const response = await fetch(`http://127.0.0.1:${port}/json/list`);
      tab = (await response.json()).find((target) => target.type === "page");
    } catch {
      await delay(150);
    }
  }
  assert(tab, "Chrome debugging endpoint unavailable");
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });
  const pending = new Map();
  let sequence = 0;
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      pending.set(++sequence, { resolve, reject });
      socket.send(JSON.stringify({ id: sequence, method, params }));
    });
  const evaluate = async (expression) => {
    const response = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (response.exceptionDetails) throw Error(response.result.description);
    return response.result.value;
  };

  const card = "/debt/credit-card-payoff-calculator";
  const loan = "/loans/loan-calculator";
  const fields = [
    "731947",
    "16357",
    "827361",
    "249813",
    "182973",
    "417829",
    "370159",
    "613579",
    "23157",
    "audit-debt-label",
  ];
  const canaries = new RegExp(fields.join("|"));
  let captured = [];
  let tags = [];
  let tagRequests = 0;
  const isTag = (url) => /googletagmanager\.com\/gtag\//.test(url);
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(Error(message.error.message));
      else resolve(message.result);
    }
    if (message.method === "Network.responseReceived" && isTag(message.params.response.url)) {
      tags.push(message.params.response.status);
    }
    if (message.method === "Network.requestWillBeSent" && isTag(message.params.request.url)) {
      tagRequests++;
    }
    if (message.method === "Fetch.requestPaused") {
      const { requestId, request } = message.params;
      const url = new URL(request.url);
      if (
        !/(^|\.)(google-analytics\.com|analytics\.google\.com|google\.com|doubleclick\.net|googletagmanager\.com)$/.test(
          url.hostname,
        )
      ) {
        void send("Fetch.continueRequest", { requestId });
        return;
      }
      // Prefer CDP's raw POST bytes when postData isn't present.
      const body =
        request.postData ??
        (request.postDataEntries ?? [])
          .map(({ bytes }) => Buffer.from(bytes ?? "", "base64").toString("utf8"))
          .join("");
      const referrer =
        Object.entries(request.headers).find(([key]) => /^referer$/i.test(key))?.[1] ?? "";
      for (const line of body.split("\n")) {
        const parameters = new URLSearchParams(url.search);
        for (const [key, value] of new URLSearchParams(line)) parameters.set(key, value);
        const matches = [...parameters, ["HTTP Referer", referrer]].filter(([, value]) =>
          canaries.test(value),
        );
        captured.push({
          host: url.hostname,
          event: parameters.get("en"),
          pageLocation: parameters.get("dl"),
          pageReferrer: parameters.get("dr"),
          pageTitle: parameters.get("dt"),
          requestReferrer: referrer,
          slug: parameters.get("ep.slug"),
          canaries: [...new Set(matches.flatMap(([, value]) => value.match(canaries)?.[0] ?? []))],
          canaryFields: matches.map(([key]) => key),
        });
      }
      // Answer in the browser. A network error causes gtag to retry and skews event counts.
      void send("Fetch.fulfillRequest", {
        requestId,
        responseCode: 204,
        responseHeaders: [
          { name: "Access-Control-Allow-Origin", value: origin },
          { name: "Access-Control-Allow-Credentials", value: "true" },
        ],
      });
    }
  };
  await send("Page.enable");
  await send("Network.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*collect*" }] });
  await send("Browser.grantPermissions", {
    origin,
    permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"],
  });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: "window.__auditDocument = Math.random();",
  });

  async function snapshot(step, wait = 2700) {
    await delay(wait);
    const state = await evaluate(`({
      url: location.href,
      referrer: document.referrer,
      title: document.title,
      document: window.__auditDocument,
      input: document.querySelector("main input[inputmode]")?.value,
      badge: Array.from(document.querySelectorAll("button")).some(b => b.textContent === "Tracking off"),
      pageViews: (window.dataLayer ?? []).filter(item => item[0] === "event" && item[1] === "page_view")
        .map(item => ({ location: item[2].page_location, referrer: item[2].page_referrer, title: item[2].page_title }))
    })`);
    const run = { step, state, tagRequests, tagResponses: tags, collector: captured };
    runs.push(run);
    tags = [];
    tagRequests = 0;
    captured = [];
    return run;
  }

  const navigate = (path, referrer) => send("Page.navigate", { url: origin + path, referrer });
  const editFirstInput = async (value) => {
    await evaluate(
      '(() => { const input = document.querySelector("main input[inputmode]"); input.focus(); input.select(); })()',
    );
    await send("Input.insertText", { text: value });
  };
  const click = (selector) =>
    evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  await navigate(
    card + "?balance=731947&apr=19&payment=16357&utm_source=ga_privacy&utm_medium=email",
    origin + "/salary/paycheck-calculator?pay=827361",
  );
  const direct = await snapshot("direct shared link with same-origin referrer", 7000);
  assert.equal(direct.state.input?.replaceAll(",", ""), "731947");
  assert(
    direct.state.referrer.includes("827361"),
    "Browser did not receive the synthetic referrer",
  );
  await editFirstInput("249813");
  const edited = await snapshot("calculator input change");
  assert(
    edited.state.url.includes("balance=249813") &&
      edited.state.url.includes("utm_source=ga_privacy"),
  );
  await evaluate(
    'Array.from(document.querySelectorAll("button")).find(b => b.textContent.includes("Copy link")).click()',
  );
  const clipboard = await evaluate("navigator.clipboard.readText()");
  assert.equal(clipboard, edited.state.url, "Copy link no longer reflects the calculator");
  await click('header a[href="/"]');
  const home = await snapshot("client navigation to homepage");
  assert.equal(home.state.document, direct.state.document, "Navigation was not client-side");
  await editFirstInput("182973");
  await click(`main a[href^="${loan}?amount=182973"]`);
  const preset = await snapshot("synthetic preset link and custom tool click");
  assert.equal(preset.state.document, direct.state.document);
  assert.equal(preset.state.input?.replaceAll(",", ""), "182973");
  await evaluate("window.scrollTo(0, document.body.scrollHeight)");
  await snapshot("scroll and engagement", 3200);
  await evaluate("history.back()");
  await snapshot("browser back");
  await navigate("/debt/debt-snowball-calculator?debts=audit-debt-label%7E417829%7E12%7E350");
  await snapshot("shared debt input and engagement on page exit", 7500);
  await navigate("/loans/car-loan-calculator/texas?price=613579&rebate=23157");
  const stateCar = await snapshot("shared state car loan", 6500);
  assert.equal(stateCar.state.input?.replaceAll(",", ""), "613579");
  await navigate("/salary/paycheck-calculator?pay=370159&no_track=1");
  const optedOut = await snapshot("direct opt-out and engagement on page exit", 4500);
  assert(optedOut.state.badge && !optedOut.state.url.includes("no_track"));
  assert.equal(optedOut.tagRequests, 0);
  assert(
    !optedOut.collector.some((event) =>
      event.pageLocation?.includes("/salary/paycheck-calculator"),
    ),
  );
  await navigate(card + "?balance=731947");
  const persistent = await snapshot("persistent opt-out");
  assert(persistent.state.badge);
  assert.equal(persistent.tagRequests, 0);
  assert.deepEqual(persistent.collector, []);
  await navigate(card + "?balance=731947&no_track=0");
  const restored = await snapshot("tracking restored", 8000);
  assert(!restored.state.badge && !restored.state.url.includes("no_track"));
  const all = runs.flatMap((run) => run.collector);
  if (mode === "off") {
    assert(
      runs.every((run) => run.tagRequests === 0),
      "Google tag requested with GA4 off",
    );
    assert.deepEqual(all, []);
  } else {
    const views = all.filter((event) => event.event === "page_view");
    assert(views.length > 0, "No real GA4 page views intercepted");
    assert.equal(
      edited.state.pageViews.length,
      1,
      "App sent a duplicate page view on input change",
    );
    assert.equal(preset.state.pageViews.length, 3, "App did not send one view per pathname");
    assert.equal(views.length, 7, "Unexpected number of actual GA4 page views");
    assert(
      views.some(
        (view) => view.pageLocation === origin + card + "?utm_source=ga_privacy&utm_medium=email",
      ),
    );
    assert(all.some((event) => event.event === "tool_click" && event.slug === "loan-calculator"));
    assert(
      all.some((event) => event.event === "user_engagement"),
      "No engagement event exercised",
    );
    assert.deepEqual(
      all.flatMap((event) => event.canaries),
      [],
      "Synthetic input found in GA4 payload",
    );
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  socket?.close();
  browser.kill();
  await new Promise((resolve) =>
    process.stdout.write(JSON.stringify(runs, null, 2) + "\n", resolve),
  );
}
// DevTools connections can keep Node alive after the browser has been stopped.
process.exit(process.exitCode ?? 0);
