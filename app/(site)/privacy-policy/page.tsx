import type { Metadata } from "next";
import { ContentPage } from "@/components/layout/ContentPage";
import { CONTACT_EMAIL, pageOpenGraph, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_NAME} handles data, cookies, Google AdSense advertising and analytics.`,
  alternates: { canonical: "/privacy-policy" },
  openGraph: pageOpenGraph("/privacy-policy", { defaultImage: true }),
};

export default function PrivacyPolicyPage() {
  return (
    <ContentPage
      title="Privacy Policy"
      path="/privacy-policy"
      description="What we collect, how advertising cookies work and the choices you have."
      showUpdated
    >
      <p>
        This policy explains what information is collected when you use {SITE_NAME}{" "}
        (&ldquo;we&rdquo;, &ldquo;us&rdquo;), how it is used and the choices you have.
      </p>

      <h2>Information you enter into calculators</h2>
      <p>
        Calculations happen in your browser. Some tools keep your inputs in the current browser
        history entry so you can refresh or navigate back without losing them. Your browser may
        retain that entry or restore it with a saved session. Reset the calculator to clear its
        current draft, and clear browser history or session data as needed on a shared device.
        When you choose Copy link, the link includes your inputs in the fragment after the # symbol.
        Browsers omit the fragment from HTTP requests. Anyone with the full link can read the inputs,
        including people you share it with and services where you paste it.
      </p>
      <p>
        Older links may include inputs as query parameters. The browser sends those values in the
        first request, and the hosting provider or its upstream systems may log that address. We
        cannot confirm how long all hosting systems retain it. The site redirects to a cleaned
        address, discards the old inputs, and asks you to enter them again. This does not erase the
        original link from browser history, messages, or any existing hosting logs. If you have an
        older link, open the calculator from the site navigation and enter the values manually.
      </p>

      <h2>Information collected automatically</h2>
      <p>
        Our hosting provider may process technical information such as IP address, browser type,
        request addresses and visit times to deliver and secure the site.
      </p>
      <p>
        Google Analytics is paused. You can record your tracking opt-out for this browser by adding{" "}
        <code>no_track=1</code> to a page URL, or use the{" "}
        <a href="https://tools.google.com/dlpage/gaoptout" rel="noopener noreferrer">
          Google Analytics opt-out browser add-on
        </a>
        .
      </p>

      <h2>Advertising and cookies</h2>
      <p>
        Google AdSense is paused. If advertising resumes, ad vendors including Google may use
        cookies to serve ads based on visits to this site or other websites.
      </p>
      <ul>
        <li>
          Google&rsquo;s use of advertising cookies enables it and its partners to serve ads to you
          based on your visits to this site and/or other sites on the Internet.
        </li>
        <li>
          You may opt out of personalised advertising by visiting{" "}
          <a href="https://adssettings.google.com" rel="noopener noreferrer">
            Google Ads Settings
          </a>
          . You can also opt out of some third-party vendors&rsquo; use of cookies for personalised
          advertising at{" "}
          <a href="https://www.aboutads.info/choices/" rel="noopener noreferrer">
            www.aboutads.info
          </a>{" "}
          or, in Europe,{" "}
          <a href="https://www.youronlinechoices.eu/" rel="noopener noreferrer">
            www.youronlinechoices.eu
          </a>
          .
        </li>
        <li>
          Learn more in{" "}
          <a
            href="https://policies.google.com/technologies/partner-sites"
            rel="noopener noreferrer"
          >
            How Google uses information from sites or apps that use its services
          </a>
          .
        </li>
      </ul>
      <p>
        If advertising resumes, visitors in the European Economic Area, the UK and Switzerland will
        be asked for consent before personalised ads or non-essential cookies are used, through a
        consent message certified by Google. If you decline, you may still see non-personalised ads.
      </p>

      <h2>Managing cookies</h2>
      <p>
        You can block or delete cookies in your browser settings. The calculators work without
        cookies, but blocking them may affect the ads you see.
      </p>

      <h2>Your rights</h2>
      <p>
        Depending on where you live (for example under the GDPR in Europe or the CCPA/CPRA in
        California), you may have the right to access, correct or delete personal information and to
        opt out of its sale or sharing for targeted advertising. Our calculators do not ask for
        names or email addresses. You can manage data held by Google through the links above. For
        anything else, contact us.
      </p>

      <h2>Children</h2>
      <p>
        This site is intended for adults and is not directed at children under 13. We do not
        knowingly collect personal information from children.
      </p>

      <h2>Links to other websites</h2>
      <p>
        Our pages may link to other sites, such as government sources. We are not responsible for
        their privacy practices.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy from time to time. The date at the top shows when it last changed.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </ContentPage>
  );
}
