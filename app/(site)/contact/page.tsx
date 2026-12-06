import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/layout/ContentPage";
import { CONTACT_EMAIL, pageOpenGraph, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact ${SITE_NAME} to report a problem, suggest a calculator or ask a question.`,
  alternates: { canonical: "/contact" },
  openGraph: pageOpenGraph("/contact", { defaultImage: true }),
};

export default function ContactPage() {
  return (
    <ContentPage
      title="Contact Us"
      path="/contact"
      description="Questions, bug reports or ideas for a new calculator. We read every message."
    >
      <p>
        The quickest way to reach us is by email:{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We usually reply within a few
        working days.
      </p>

      <h2>Reporting a problem</h2>
      <p>If a calculator gives a result that looks wrong, please include:</p>
      <ul>
        <li>The calculator name or its clean page address, without a shared calculation</li>
        <li>Made-up numbers that reproduce the issue</li>
        <li>The result you expected and where that number came from</li>
        <li>Your device and browser, if something doesn&rsquo;t display correctly</li>
      </ul>

      <h2>How we handle corrections</h2>
      <p>
        When you report a wrong figure, we check it against the official source or the standard
        formula. If we got it wrong, we fix the calculator and its guide, update the page&rsquo;s
        review date and note the change on our <Link href="/updates">site updates</Link> page. If
        the figure is right, we&rsquo;ll explain where it comes from.
      </p>

      <h2>Suggesting a calculator</h2>
      <p>
        Tell us what you were trying to work out and which country it applies to. Popular requests
        help us decide what to build next.
      </p>

      <h2>What we can&rsquo;t help with</h2>
      <p>
        We can&rsquo;t give personal financial, tax or legal advice, and we can&rsquo;t review loan
        offers or contracts. Please don&rsquo;t send us account numbers, passwords or other
        sensitive information. For advertising and privacy questions, see our{" "}
        <Link href="/privacy-policy">Privacy Policy</Link>.
      </p>
    </ContentPage>
  );
}
