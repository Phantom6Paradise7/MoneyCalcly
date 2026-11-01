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
      updated="November 1, 2026"
    >
      <p>
        This policy explains what information is collected when you use {SITE_NAME}{" "}
        (&ldquo;we&rdquo;, &ldquo;us&rdquo;), how it is used and the choices you have.
      </p>

      <h2>Information you enter into calculators</h2>
      <p>
        Calculations happen in your browser. The numbers you type (loan amounts, salaries, rates)
        are not sent to or stored on our servers. Your inputs may appear in the page address so you
        can bookmark or share a result; anyone you share that link with will see those numbers.
      </p>

      <h2>Information collected automatically</h2>
      <p>
        Like most websites, our hosting provider records standard technical information such as IP
        address, browser type, pages visited and the time of a visit. This is used to keep the site
        secure and running.
      </p>
      <p>
        We may use Google Analytics to understand which pages are used and how visitors find us.
        Google Analytics uses cookies to collect information such as pages viewed, approximate
        location and device type. We do not use it to identify you personally. You can opt out with
        the{" "}
        <a href="https://tools.google.com/dlpage/gaoptout" rel="noopener noreferrer">
          Google Analytics opt-out browser add-on
        </a>
        .
      </p>

      <h2>Advertising and cookies</h2>
      <p>
        We use Google AdSense to show ads, which keeps the site free. Third-party vendors, including
        Google, use cookies to serve ads based on your prior visits to this website or other
        websites.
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
        Visitors in the European Economic Area, the UK and Switzerland will be asked for consent
        before personalised ads or non-essential cookies are used, through a consent message
        certified by Google. If you decline, you may still see non-personalised ads.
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
        opt out of its sale or sharing for targeted advertising. Because we do not collect names,
        emails or calculator inputs, most requests will concern data held by Google; you can manage
        that through the links above. For anything else, contact us.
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
