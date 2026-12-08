import type { Metadata } from 'next';
import LegalPage, { type LegalSection } from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'The terms that govern your use of InvestNest, including acceptable use, data accuracy and limitation of liability.',
  alternates: { canonical: '/terms' },
};

const sections: LegalSection[] = [
  {
    heading: 'Acceptance',
    body: (
      <>
        <p>
          By accessing or using InvestNest, you agree to these Terms. If you do not agree, do not
          use the site. You must be at least 18 years old and competent to contract under Indian
          law.
        </p>
      </>
    ),
  },
  {
    heading: 'What InvestNest is',
    body: (
      <>
        <p>
          InvestNest is an information, discovery and comparison platform for Indian alternative
          investments and bank-seized property auctions. We aggregate public notices and filings,
          calculate derived metrics, and publish educational content.
        </p>
        <p>
          InvestNest is <strong>not</strong> a stockbroker, depository participant, merchant banker,
          portfolio manager, investment adviser, research analyst, bond platform, P2P platform, or
          fund manager. We do not execute transactions, hold client funds, or custody securities.
        </p>
      </>
    ),
  },
  {
    heading: 'No investment, legal or tax advice',
    body: (
      <>
        <p>
          Nothing on InvestNest is investment, legal, tax or accounting advice, or a recommendation
          to buy, sell or hold any security or property. All content is general and educational.
          You are responsible for your own due diligence and for consulting SEBI-registered
          advisers and qualified legal and tax professionals.
        </p>
      </>
    ),
  },
  {
    heading: 'Data accuracy and sources',
    body: (
      <>
        <p>
          We aim to keep data accurate and current, and we show source links and &ldquo;as of&rdquo;
          dates where possible. However, data is derived from public filings and notices that may
          be delayed, incomplete or amended. We do not warrant that any figure is accurate,
          complete or current. Always verify against the original filing or notice before acting.
        </p>
      </>
    ),
  },
  {
    heading: 'Acceptable use',
    body: (
      <>
        <p>You agree not to:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>scrape, crawl or bulk-extract the site except as permitted by our robots policy;</li>
          <li>attempt to gain unauthorised access to any system or data;</li>
          <li>use the site to distribute malware, spam, or unlawful content;</li>
          <li>misrepresent your identity or affiliation; or</li>
          <li>use the data to provide personalised investment advice without the required licence.</li>
        </ul>
      </>
    ),
  },
  {
    heading: 'Intellectual property',
    body: (
      <>
        <p>
          The site design, original analysis and derived datasets are owned by InvestNest or its
          licensors. Public filings and notices remain the property of their publishers and are
          referenced with attribution. You may not reproduce, redistribute or resell our derived
          datasets without written permission.
        </p>
      </>
    ),
  },
  {
    heading: 'Third-party links and referrals',
    body: (
      <>
        <p>
          We link to third-party platforms, filings and service providers. We do not control them
          and are not responsible for their content, terms or conduct. Where we receive a referral
          or affiliate fee, we will disclose it on the relevant page. A referral fee does not
          change our data or ranking methodology.
        </p>
      </>
    ),
  },
  {
    heading: 'Paid services',
    body: (
      <>
        <p>
          If you purchase a subscription, report or data feed, the specific scope, price, term and
          refund terms will be set out in the order or subscription agreement. Unless stated
          otherwise, fees are exclusive of applicable taxes, and digital deliverables are
          non-refundable once accessed.
        </p>
      </>
    ),
  },
  {
    heading: 'Limitation of liability',
    body: (
      <>
        <p>
          To the maximum extent permitted by law, InvestNest and its officers, employees and
          contributors are not liable for any indirect, incidental, special, consequential or
          punitive loss, or for any loss of profits, data, or investment, arising from your use of
          the site or reliance on its content. Our aggregate liability for any claim is limited to
          the amount you paid us in the twelve months before the claim, or ₹1,000 if you paid
          nothing.
        </p>
      </>
    ),
  },
  {
    heading: 'Indemnity',
    body: (
      <>
        <p>
          You agree to indemnify InvestNest against claims, losses and costs arising from your
          breach of these Terms or your misuse of the site or its data.
        </p>
      </>
    ),
  },
  {
    heading: 'Suspension and termination',
    body: (
      <>
        <p>
          We may suspend or terminate access if you breach these Terms, if required by law, or to
          protect the site or other users.
        </p>
      </>
    ),
  },
  {
    heading: 'Governing law',
    body: (
      <>
        <p>
          These Terms are governed by the laws of India. The courts having jurisdiction over our
          registered office in India have exclusive jurisdiction, subject to any mandatory
          consumer-protection rights.
        </p>
      </>
    ),
  },
  {
    heading: 'Changes',
    body: (
      <>
        <p>
          We may update these Terms. Continued use after an update means you accept the revised
          Terms. Material changes will be noted by the &ldquo;last updated&rdquo; date.
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      subtitle="These Terms govern your use of InvestNest. They are written to be readable, but they are a legal agreement."
      updated="9 December 2026"
      sections={sections}
    />
  );
}
