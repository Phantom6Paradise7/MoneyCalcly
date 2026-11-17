import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/layout/ContentPage";
import { getArticles } from "@/lib/articles";
import { pageOpenGraph, SITE_NAME, SITE_OWNER } from "@/lib/site";
import { allStatePages, tools } from "@/lib/tools";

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
          ? `${SITE_NAME} is an independent website created and run by ${SITE_OWNER.name}, ${SITE_OWNER.role} based in ${SITE_OWNER.location}.`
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

      <h2>What you&rsquo;ll find here</h2>
      <p>
        {tools.length} calculators across loans, mortgages, salary, savings and debt, plus{" "}
        {allStatePages().length} state-specific pages for paycheck and car loan calculations in the
        US, tools for the UK and Canada, and {getArticles().length} in-depth{" "}
        <Link href="/guides">guides</Link>. Every calculator page includes a plain-English guide
        with a worked example, frequently asked questions and the date it was last reviewed.
      </p>

      <h2>How we research and build each calculator</h2>
      <ol>
        <li>
          <strong>Start from the question people ask.</strong> We look at what people search for,
          such as &ldquo;how much interest will I pay on a mortgage&rdquo;, and build the tool and
          guide that answer it directly.
        </li>
        <li>
          <strong>Use standard formulas.</strong> Payments use the same amortization formula lenders
          use for fixed-rate loans; money is rounded to the cent the way statements are.
        </li>
        <li>
          <strong>Take rules from official sources only.</strong> Tax brackets, contribution limits
          and state rules come from government publications, cited on the page with the date they
          were checked. If a figure can&rsquo;t be verified, we leave it out and say so rather than
          guess.
        </li>
        <li>
          <strong>Test before publishing.</strong> The calculation code is checked automatically
          against known correct results, and the numbers in every worked example are recalculated by
          the same tests, so a guide can&rsquo;t drift from its calculator.
        </li>
        <li>
          <strong>Review and update.</strong> When official figures change, we update the data and
          the page&rsquo;s review date. Inflation rates update automatically from the BLS, ONS and
          Statistics Canada when a new month is published. Every notable change is listed on our{" "}
          <Link href="/updates">site updates</Link> page.
        </li>
      </ol>

      <h2>Sources we rely on</h2>
      <p>
        US figures come from the IRS, the Social Security Administration, the Bureau of Labor
        Statistics, the Consumer Financial Protection Bureau and state revenue and motor vehicle
        departments. UK figures come from GOV.UK and HMRC publications and the Office for National
        Statistics, and Canadian figures from the Canada Revenue Agency and Statistics Canada. Each
        page links the specific sources it uses.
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
        from you on our <Link href="/contact">contact page</Link>. Corrections are fixed as soon as
        they&rsquo;re confirmed and noted on the <Link href="/updates">updates page</Link>.
      </p>
    </ContentPage>
  );
}
