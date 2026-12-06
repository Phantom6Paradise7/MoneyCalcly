#!/usr/bin/env node
// Refreshes lib/data/inflation-latest.json from the official statistics APIs:
//
//   npm run update-inflation            fetch and write the file if anything changed
//   npm run update-inflation -- --dry-run   print what would change, write nothing
//
// A country is only updated when its source returns a newer month with a plausible rate. If a
// source fails or looks wrong, that country keeps its stored figure (never a guess) and the
// problem is printed. Exit code 1 means at least one source failed (the file may still update).
// Run daily by .github/workflows/update-inflation.yml.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const FILE = "lib/data/inflation-latest.json";
const UA = { "User-Agent": "ClearMoneyCalcs inflation updater (+https://clearmoneycalcs.com)" };
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

const round1 = (n) => Math.round(n * 10) / 10;
const pad = (n) => String(n).padStart(2, "0");

/** 12-month % change from two published index values, rounded to one decimal like the agencies. */
export function annualChange(current, yearAgo) {
  return round1((current / yearAgo - 1) * 100);
}

/** Calendar date (YYYY-MM-DD) of an instant in a time zone. */
export function localDate(iso, timeZone) {
  return new Date(iso).toLocaleDateString("en-CA", { timeZone });
}

/** True for a rate an agency could plausibly publish. */
export function plausible(rate) {
  return Number.isFinite(rate) && rate > -10 && rate < 30;
}

// ---- Parsers (pure, unit-tested) ----------------------------------------------------------

/** BLS API v2 response for CUUR0000SA0 → { period, rate }. */
export function parseBls(json) {
  if (json.status !== "REQUEST_SUCCEEDED") throw new Error(`BLS status ${json.status}`);
  const points = (json.Results?.series?.[0]?.data ?? []).filter(
    (d) =>
      /^M(0[1-9]|1[0-2])$/.test(d.period) &&
      Number.isFinite(Number(d.value)) &&
      Number(d.value) > 0,
  );
  // BLS returns newest first. Some months have no year-ago index, so use the latest valid pair.
  for (const point of points) {
    const yearAgo = points.find(
      (d) => d.period === point.period && Number(d.year) === Number(point.year) - 1,
    );
    if (yearAgo) {
      return {
        period: `${point.year}-${point.period.slice(1)}`,
        rate: annualChange(Number(point.value), Number(yearAgo.value)),
      };
    }
  }
  throw new Error("BLS returned no comparable 12-month CPI data");
}

/** ONS time series JSON for D7G7 → { period, rate, released }. */
export function parseOns(json) {
  const last = json.months?.at(-1);
  if (!last) throw new Error("ONS returned no monthly data");
  const month = MONTHS.indexOf(
    String(last.month ?? "")
      .slice(0, 3)
      .toUpperCase(),
  );
  if (month < 0) throw new Error(`ONS month "${last.month}"`);
  return {
    period: `${last.year}-${pad(month + 1)}`,
    rate: Number(last.value),
    released: localDate(last.updateDate, "Europe/London"),
  };
}

/** Statistics Canada WDS getDataFromVectorsAndLatestNPeriods (13 periods) → { period, rate, released }. */
export function parseStatCan(json) {
  const obj = json?.[0];
  if (obj?.status !== "SUCCESS") throw new Error(`StatCan status ${obj?.status}`);
  const points = obj.object.vectorDataPoint;
  const latest = points.at(-1);
  const [y, m] = latest.refPer.split("-").map(Number);
  const yearAgo = points.find((p) => p.refPer.startsWith(`${y - 1}-${pad(m)}`));
  if (!yearAgo) throw new Error(`StatCan has no index for ${y - 1}-${pad(m)}`);
  return {
    period: `${y}-${pad(m)}`,
    rate: annualChange(Number(latest.value), Number(yearAgo.value)),
    released: latest.releaseTime.slice(0, 10),
  };
}

/** Candidate URLs of The Daily article published on a release date ("a" is the usual slot). */
export function statCanDailyUrls(released) {
  const yymmdd = released.slice(2).replaceAll("-", "");
  return ["a", "b", "c", "d", "e"].map(
    (slot) =>
      `https://www150.statcan.gc.ca/n1/daily-quotidien/${yymmdd}/dq${yymmdd}${slot}-eng.htm`,
  );
}

/**
 * Applies a fetched figure to the stored one. Returns the new record, or null if nothing should
 * change (same month and rate, an older month, or an implausible rate).
 */
export function merge(stored, fetched, today) {
  if (!plausible(fetched.rate)) throw new Error(`implausible rate ${fetched.rate}`);
  if (fetched.period < stored.period) return null;
  if (fetched.period === stored.period && fetched.rate === stored.rate) return null;
  return {
    ...stored,
    rate: fetched.rate,
    period: fetched.period,
    released: fetched.released ?? (fetched.period === stored.period ? stored.released : today),
    url: fetched.url ?? stored.url,
    updated: today,
  };
}

// ---- Fetching -----------------------------------------------------------------------------

async function getJson(url, init) {
  const res = await fetch(url, { ...init, headers: { ...UA, ...init?.headers } });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return res.json();
}

const sources = {
  async US() {
    const year = String(new Date().getUTCFullYear());
    // API v1 is open without registration (a few requests a day per IP). With a free key from
    // https://data.bls.gov/registrationEngine/ (env BLS_API_KEY) we use v2, which allows 500.
    const key = process.env.BLS_API_KEY;
    const version = key ? "v2" : "v1";
    const body = { seriesid: ["CUUR0000SA0"], startyear: String(year - 2), endyear: year };
    if (key) body.registrationkey = key;
    const figure = parseBls(
      await getJson(`https://api.bls.gov/publicAPI/${version}/timeseries/data/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    );
    return { ...figure, url: "https://data.bls.gov/timeseries/CUUR0000SA0" };
  },
  async UK() {
    return parseOns(
      await getJson(
        "https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7g7/mm23/data",
      ),
    );
  },
  async CA() {
    const figure = parseStatCan(
      await getJson(
        "https://www150.statcan.gc.ca/t1/wds/rest/getDataFromVectorsAndLatestNPeriods",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify([{ vectorId: 41690973, latestN: 13 }]),
        },
      ),
    );
    // Link The Daily's CPI article for that release, or the CPI data table if it can't be found.
    figure.url = "https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810000401";
    for (const url of statCanDailyUrls(figure.released)) {
      try {
        const res = await fetch(url, { headers: UA });
        if (res.ok && /<title>[^<]*Consumer Price Index/i.test(await res.text())) {
          figure.url = url;
          break;
        }
      } catch {
        break;
      }
    }
    return figure;
  },
};

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const today = new Date().toISOString().slice(0, 10);
  const data = JSON.parse(readFileSync(FILE, "utf8"));
  let changed = false;
  let failed = false;

  for (const [country, fetchFigure] of Object.entries(sources)) {
    try {
      const fetched = await fetchFigure();
      const next = merge(data[country], fetched, today);
      if (next) {
        console.log(
          `${country}: ${data[country].rate}% (${data[country].period}) → ${next.rate}% (${next.period})`,
        );
        data[country] = next;
        changed = true;
      } else {
        console.log(`${country}: unchanged, ${data[country].rate}% (${data[country].period})`);
      }
    } catch (error) {
      failed = true;
      console.error(`${country}: kept stored figure, source failed: ${error.message}`);
    }
  }

  if (changed && !dryRun) {
    writeFileSync(FILE, `${JSON.stringify(data, null, 2)}\n`);
    console.log(`Wrote ${FILE}`);
  } else if (changed) {
    console.log("--dry-run: nothing written.");
  }
  if (failed) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
