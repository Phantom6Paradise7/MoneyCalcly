import { describe, expect, it } from "vitest";
import { campaignParams, nextAnalyticsPage } from "./analytics-privacy";

describe("GA4 URL privacy", () => {
  it("only forwards campaign parameters from a shared calculator URL", () => {
    const page = nextAnalyticsPage(
      "https://example.com/debt?balance=7321&%61pr=19&debts=secret-name%7E7321&q=salary" +
        "&newFinancialField=888&no_track=0&utm_source=ad&utm_medium=cpc&utm_term=loan%2Brates" +
        "&gclid=test-id&gad_source=1#salary=193921",
      "https://referrer.example/path/193921?income=193921#salary",
      "Debt calculator",
    );
    expect(page).toEqual({
      page_location:
        "https://example.com/debt?utm_source=ad&utm_medium=cpc&utm_term=loan%2Brates" +
        "&gclid=test-id&gad_source=1",
      page_referrer: "https://referrer.example/",
      page_title: "Debt calculator",
    });
  });

  it("only counts pathname changes and strips prior same-site query and fragment", () => {
    const previous = nextAnalyticsPage(
      "https://example.com/mortgage?utm_campaign=spring&price=391413",
      "https://example.com/paycheck?salary=98227#results",
      "Mortgage",
    );
    expect(previous?.page_referrer).toBe("https://example.com/paycheck");
    expect(
      nextAnalyticsPage("https://example.com/mortgage?price=619291", "", "Mortgage", previous),
    ).toBeUndefined();
    const next = nextAnalyticsPage(
      "https://example.com/paycheck?income=51291",
      "",
      "Paycheck",
      previous,
    );
    expect(next?.page_referrer).toBe("https://example.com/mortgage");
    expect(
      nextAnalyticsPage("https://example.com/mortgage?price=619291", "", "Mortgage", next)
        ?.page_location,
    ).toBe("https://example.com/mortgage");
  });

  it("preserves campaign encoding and drops arbitrary lookalike fields", () => {
    expect(
      campaignParams(
        new URLSearchParams(
          "utm_id=1&utm_content=a%2Bb&utm_content=c&dclid=id&gbraid=braid&utm_salary=91231",
        ),
      ).toString(),
    ).toBe("utm_id=1&utm_content=a%2Bb&utm_content=c&dclid=id&gbraid=braid");
    expect(
      nextAnalyticsPage("https://example.com/", "data:text/plain,private", "Home")?.page_referrer,
    ).toBe("");
  });
});
