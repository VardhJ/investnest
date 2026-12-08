import type { Metadata } from 'next';
import LegalPage, { type LegalSection } from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How InvestNest collects, uses, stores and protects personal data under the Digital Personal Data Protection Act, 2023.',
  alternates: { canonical: '/privacy' },
};

const sections: LegalSection[] = [
  {
    heading: 'Who we are',
    body: (
      <>
        <p>
          InvestNest (&ldquo;we&rdquo;, &ldquo;us&rdquo;) operates this website, which publishes
          information about Indian alternative investments and bank-seized property auctions. For
          the purposes of the Digital Personal Data Protection Act, 2023 (&ldquo;DPDP Act&rdquo;),
          InvestNest is the Data Fiduciary for the personal data described below.
        </p>
      </>
    ),
  },
  {
    heading: 'What we collect',
    body: (
      <>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Alert details:</strong> your email address, preferred city, asset-type
            preference and optional budget.
          </li>
          <li>
            <strong>Account details:</strong> if you create an account, your name, email address
            and authentication data handled by our authentication provider.
          </li>
          <li>
            <strong>Usage data:</strong> pages viewed, device and browser type, approximate
            location derived from IP, and interactions with the site.
          </li>
          <li>
            <strong>Communications:</strong> messages you send to us.
          </li>
        </ul>
        <p>
          We do not knowingly collect financial account numbers, card details, or any special
          category of personal data. We do not collect data from children under 18.
        </p>
      </>
    ),
  },
  {
    heading: 'Why we use it',
    body: (
      <>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>To send the auction and investment alerts you asked for.</li>
          <li>To operate, secure and improve the website.</li>
          <li>To understand which content is useful, in aggregate.</li>
          <li>To comply with legal obligations and respond to lawful requests.</li>
        </ul>
        <p>
          We do not sell your personal data. We do not use your email for unrelated marketing
          without a separate consent.
        </p>
      </>
    ),
  },
  {
    heading: 'Consent and legal basis',
    body: (
      <>
        <p>
          We process alert data on the basis of your consent, which you give by ticking the consent
          box before submitting the form. You may withdraw consent at any time by emailing
          privacy@investnest.in or by using the unsubscribe link in any alert email. Withdrawal does
          not affect processing already carried out.
        </p>
        <p>
          We process usage data on the basis of our legitimate uses permitted under the DPDP Act,
          limited to operating and securing the service.
        </p>
      </>
    ),
  },
  {
    heading: 'Who we share it with',
    body: (
      <>
        <p>
          We use service providers who process data on our instructions: Supabase (database and
          authentication), PostHog and Google Analytics (product analytics), and our email
          delivery provider. These providers are bound by contractual confidentiality and security
          obligations.
        </p>
        <p>
          We may disclose data if required by law, court order, or a competent authority, or to
          protect our legal rights.
        </p>
      </>
    ),
  },
  {
    heading: 'Where data is stored',
    body: (
      <>
        <p>
          Our database and analytics providers may store data outside India, including in the
          United States. Where data is transferred cross-border, we rely on the permitted transfer
          mechanisms under the DPDP Act and take reasonable contractual and security safeguards.
        </p>
      </>
    ),
  },
  {
    heading: 'How long we keep it',
    body: (
      <>
        <p>
          Alert subscriptions are kept until you unsubscribe or withdraw consent, and are reviewed
          for deletion after 24 months of inactivity. Account data is kept while your account is
          active. Server and security logs are kept for up to 90 days unless a longer period is
          required for an investigation. Aggregated, non-identifiable statistics may be kept
          indefinitely.
        </p>
      </>
    ),
  },
  {
    heading: 'Your rights',
    body: (
      <>
        <p>Subject to the DPDP Act, you may ask us to:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>confirm whether we process your data and provide a summary;</li>
          <li>correct inaccurate or incomplete data;</li>
          <li>erase data that is no longer needed for its purpose;</li>
          <li>withdraw consent; and</li>
          <li>nominate a person to exercise your rights in the event of death or incapacity.</li>
        </ul>
        <p>
          Email privacy@investnest.in. We aim to respond within 30 days. If you are not satisfied,
          you may complain to the Data Protection Board of India.
        </p>
      </>
    ),
  },
  {
    heading: 'Security',
    body: (
      <>
        <p>
          We use access controls, row-level security, encrypted transport and least-privilege
          service credentials. No system is perfectly secure; if a breach affects your data, we
          will notify you and the Data Protection Board as required by law.
        </p>
      </>
    ),
  },
  {
    heading: 'Cookies and analytics',
    body: (
      <>
        <p>
          We use essential cookies to keep the site working and analytics cookies to understand
          usage. You can block or delete cookies in your browser; some features may then not work.
          Where required, we will ask for consent before setting non-essential cookies.
        </p>
      </>
    ),
  },
  {
    heading: 'Public auction notices',
    body: (
      <>
        <p>
          Property auction pages summarise notices published by banks and authorised officers under
          the SARFAESI Act, 2002. We deliberately remove borrower, owner and officer names and
          contact details from what we publish. If you believe a notice still contains personal
          data that should be removed, email privacy@investnest.in and we will review it promptly.
        </p>
      </>
    ),
  },
  {
    heading: 'Changes',
    body: (
      <>
        <p>
          We may update this policy. Material changes will be posted on this page with a new
          &ldquo;last updated&rdquo; date, and where required we will seek fresh consent.
        </p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      subtitle="This policy explains what personal data InvestNest collects, why, how long we keep it, and the rights you have under Indian data-protection law."
      updated="9 December 2026"
      sections={sections}
    />
  );
}
