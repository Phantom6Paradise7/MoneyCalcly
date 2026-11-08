#!/usr/bin/env node
// Submit URLs to IndexNow (https://www.indexnow.org/documentation) so Bing, Yandex and other
// participating search engines recrawl them. Run after deploying new or changed pages:
//
//   npm run indexnow                          every page in the sitemap
//   npm run indexnow -- /loans/loan-calculator https://clearmoneycalcs.com/debt
//   npm run indexnow -- --dry-run             list what would be sent, send nothing
//
// The URL list comes from the same registry as app/sitemap.ts (a test keeps them identical).
// Node imports the .ts registry files directly; they have no imports of their own.
import { pathToFileURL } from "node:url";
import { articlePath, getArticles, GUIDES_PATH } from "../lib/articles.ts";
import { INDEXNOW_KEY, SITE_URL, STATIC_PAGES } from "../lib/site.ts";
import { categoryPath, getActiveCategories, allStatePages, toolPath, tools } from "../lib/tools.ts";

const ENDPOINT = "https://api.indexnow.org/indexnow";
const HOST = new URL(SITE_URL).host;
const KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;
/** IndexNow accepts at most 10,000 URLs per request. */
const MAX_URLS = 10_000;

/** Same pages as the sitemap: home, active categories, every tool, state pages, info pages. */
export function allUrls() {
  return [
    "/",
    ...getActiveCategories().map((c) => categoryPath(c.slug)),
    ...tools.map((t) => toolPath(t)),
    ...allStatePages().map((s) => s.path),
    GUIDES_PATH,
    ...getArticles().map((a) => articlePath(a.slug)),
    ...Object.keys(STATIC_PAGES),
  ].map((path) => `${SITE_URL}${path}`);
}

/**
 * Accepts "/path" or a full URL on this host. Returns absolute https URLs in the sitemap's form
 * (home keeps its "/", other paths have no trailing slash), de-duplicated.
 */
export function normalizeUrls(args) {
  const urls = args.map((arg) => {
    // Git Bash on Windows rewrites "/path" arguments to "C:/Program Files/Git/path"; undo that.
    const msys = /^[A-Za-z]:\/.*?\/Git(\/.*)$/.exec(arg);
    const url = new URL(msys ? msys[1] : arg, SITE_URL);
    if (url.host !== HOST) {
      throw new Error(`${arg} is not on ${HOST}. IndexNow only accepts URLs on the key's host.`);
    }
    url.protocol = "https:";
    url.hash = "";
    const href = url.href;
    return url.pathname !== "/" && href.endsWith("/") ? href.slice(0, -1) : href;
  });
  return [...new Set(urls)];
}

/** Human-readable meaning of each IndexNow response code. */
export function describeStatus(status) {
  switch (status) {
    case 200:
      return "200 OK: URLs submitted successfully.";
    case 202:
      return "202 Accepted: URLs received; IndexNow is still validating your key (normal on first use).";
    case 400:
      return "400 Bad request: invalid format. Check the JSON body and URLs.";
    case 403:
      return `403 Forbidden: key not valid. The key file at ${KEY_LOCATION} was not found or doesn't match.`;
    case 422:
      return `422 Unprocessable: some URLs don't belong to ${HOST}, or the key doesn't match the host.`;
    case 429:
      return "429 Too many requests: you're submitting too often. Wait and try again later; only submit changed URLs.";
    default:
      return `${status}: unexpected response from IndexNow.`;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const given = args.filter((a) => a !== "--dry-run");

  let urlList;
  try {
    urlList = given.length ? normalizeUrls(given) : allUrls();
  } catch (error) {
    console.error(`✗ ${error.message}`);
    process.exitCode = 1;
    return;
  }
  if (urlList.length > MAX_URLS) {
    console.error(
      `✗ ${urlList.length} URLs is over the IndexNow limit of ${MAX_URLS} per request.`,
    );
    process.exitCode = 1;
    return;
  }

  console.log(
    `${given.length ? "Submitting" : "Submitting all"} ${urlList.length} URL(s) for ${HOST}:`,
  );
  for (const url of urlList) console.log(`  ${url}`);
  if (dryRun) {
    console.log("\n--dry-run: nothing was sent.");
    return;
  }

  // The live key file must return exactly the key, or IndexNow will reject the submission.
  console.log(`\nChecking key file ${KEY_LOCATION} ...`);
  try {
    const res = await fetch(KEY_LOCATION, { cache: "no-store" });
    const body = (await res.text()).trim();
    if (!res.ok || body !== INDEXNOW_KEY) {
      console.error(
        `✗ Key file check failed (HTTP ${res.status}${res.ok ? ", content doesn't match the key" : ""}).\n` +
          `  Deploy the site so public/${INDEXNOW_KEY}.txt is live, then run this again.`,
      );
      process.exitCode = 1;
      return;
    }
  } catch (error) {
    console.error(`✗ Couldn't fetch the key file: ${error.message}`);
    process.exitCode = 1;
    return;
  }
  console.log("✓ Key file OK");

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: INDEXNOW_KEY, keyLocation: KEY_LOCATION, urlList }),
  });
  const detail = (await response.text()).trim();
  const ok = response.status === 200 || response.status === 202;
  console.log(`\n${ok ? "✓" : "✗"} ${describeStatus(response.status)}`);
  if (detail) console.log(`  Response: ${detail.slice(0, 500)}`);
  if (!ok) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
