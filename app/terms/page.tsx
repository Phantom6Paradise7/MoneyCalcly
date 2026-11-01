import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/layout/ContentPage";
import { CONTACT_EMAIL, pageOpenGraph, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `The terms for using ${SITE_NAME} calculators and content, including our disclaimer.`,
  alternates: { canonical: "/terms" },
  openGraph: pageOpenGraph("/terms", { defaultImage: true }),
};

export default function TermsPage() {
  return (
    <ContentPage
      title="Terms of Use"
      path="/terms"
      description="The rules for using our calculators and content, including our disclaimer."
      updated="November 1, 2026"
    >
      <p>
        By using {SITE_NAME} (the &ldquo;site&rdquo;) you agree to these terms. If you don&rsquo;t
        agree, please don&rsquo;t use the site.
      </p>

      <h2>1. Educational purposes only</h2>
      <p>
        The calculators and guides on this site provide general information and estimates. They are
        not financial, investment, tax or legal advice, and they are not an offer of credit. Results
        depend on the information you enter and on simplifying assumptions (for example a fixed
        interest rate or payments made on time) that may not match your situation.
      </p>

      <h2>2. No guarantee of accuracy</h2>
      <p>
        We work hard to keep formulas correct and data up to date, but we cannot guarantee that
        every result or figure is accurate, complete or current. Tax rules, limits and rates change.
        Always confirm important numbers with your lender, employer, tax authority or a qualified
        professional before making a decision.
      </p>

      <h2>3. Your responsibility</h2>
      <p>
        You are responsible for any decisions you make using information from this site. To the
        fullest extent permitted by law, {SITE_NAME} is not liable for any loss or damage arising
        from your use of, or reliance on, the site.
      </p>

      <h2>4. Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>use the site in a way that breaks any law;</li>
        <li>try to disrupt, overload or gain unauthorised access to the site;</li>
        <li>scrape or copy large parts of the site&rsquo;s content for republication;</li>
        <li>interfere with the ads shown on the site, for example by generating fake clicks.</li>
      </ul>

      <h2>5. Intellectual property</h2>
      <p>
        The site&rsquo;s design, text and code belong to {SITE_NAME}. You may share links to any
        page and quote short excerpts with a link back. You may not copy whole pages or tools
        without permission.
      </p>

      <h2>6. Third-party content and ads</h2>
      <p>
        The site shows ads from third parties such as Google and may link to other websites. We do
        not endorse and are not responsible for third-party products, services or content. See our{" "}
        <Link href="/privacy-policy">Privacy Policy</Link> for how advertising cookies work.
      </p>

      <h2>7. Availability</h2>
      <p>
        The site is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. We may change,
        suspend or remove any part of it at any time without notice.
      </p>

      <h2>8. Changes to these terms</h2>
      <p>
        We may update these terms from time to time. Continued use of the site after a change means
        you accept the new terms.
      </p>

      <h2>9. Contact</h2>
      <p>
        Questions about these terms? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </ContentPage>
  );
}
