import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/layout/ContentPage";
import { pageOpenGraph, SITE_NAME, SITE_OWNER } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us",
  description: `Why ${SITE_NAME} exists, how our calculators work and how we keep them accurate.`,
  alternates: { canonical: "/about" },
  openGraph: pageOpenGraph("/about", { defaultImage: true }),
};

export default function AboutPage() {
  return (
    <ContentPage
      title="About Us"
      path="/about"
      description="Free, private calculators that show their working, so you can understand the numbers behind every money decision."
    >
      <p>
        {SITE_NAME} is a collection of free, straightforward money calculators. We build tools that
        answer everyday questions like &ldquo;What will my monthly loan payment be?&rdquo;,
        &ldquo;How much is my salary per hour?&rdquo; or &ldquo;How long until I reach my savings
        goal?&rdquo;, without sign-ups, pop-ups or sales pitches.
      </p>

      <h2>Who runs {SITE_NAME}</h2>
      <p>
        {SITE_OWNER.name
          ? `${SITE_NAME} is an independent website created and run by ${SITE_OWNER.name}${SITE_OWNER.location ? `, based in ${SITE_OWNER.location}` : ""}.`
          : `${SITE_NAME} is an independent, self-funded website.`}{" "}
        It isn&rsquo;t owned by a bank, lender or financial company, and we don&rsquo;t sell or
        recommend financial products. We built it because most calculators either hide how they work
        or exist mainly to sell you a loan. Every tool here shows its formula, explains its
        assumptions and names its official sources where rules depend on the law.
      </p>

      <h2>What we believe</h2>
      <ul>
        <li>
          <strong>Clear numbers beat jargon.</strong> Every calculator shows its results plainly and
          explains the formula behind them in a guide on the same page.
        </li>
        <li>
          <strong>Your data is yours.</strong> Calculations run in your browser. We don&rsquo;t ask
          for your name, email or financial details, and we don&rsquo;t store what you type.
        </li>
        <li>
          <strong>Free for everyone.</strong> The site is supported by advertising, so the tools
          stay free to use.
        </li>
      </ul>

      <h2>How we keep calculators accurate</h2>
      <p>
        Each calculator uses standard, published financial formulas, such as the amortization
        formula used by lenders for fixed-rate loans. The calculation code is tested automatically
        against known correct results before any change goes live. Where a tool depends on
        country-specific rules (for example tax bands or contribution limits), we use figures from
        official government sources and note when they were last checked.
      </p>

      <h2>Important: estimates, not advice</h2>
      <p>
        Our results are estimates for educational purposes. Real offers from lenders, employers and
        tax authorities can differ because of fees, rounding, rate changes and personal
        circumstances. For decisions that matter, check with your lender or a qualified financial
        professional. See our <Link href="/terms">Terms of Use</Link> for details.
      </p>

      <h2>Get in touch</h2>
      <p>
        Found a bug, a wrong number or have an idea for a new calculator? We&rsquo;d love to hear
        from you on our <Link href="/contact">contact page</Link>.
      </p>
    </ContentPage>
  );
}
