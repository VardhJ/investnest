import type { Metadata } from 'next';
import LegalPage, { type LegalSection } from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Regulatory Disclaimer',
  description:
    'InvestNest is an educational and data platform, not a SEBI-registered adviser, broker or research analyst.',
  alternates: { canonical: '/disclaimer' },
};

const sections: LegalSection[] = [
  {
    heading: 'Not a SEBI-registered intermediary',
    body: (
      <>
        <p>
          InvestNest is not registered with the Securities and Exchange Board of India as an
          investment adviser, research analyst, stockbroker, merchant banker, portfolio manager,
          depository participant, or collective investment scheme. We do not manage money, execute
          trades, or provide personalised advice.
        </p>
      </>
    ),
  },
  {
    heading: 'Educational and informational purpose',
    body: (
      <>
        <p>
          All content, calculators, screeners, rankings and datasets are provided for education and
          general information. They are not a recommendation, offer or solicitation to buy or sell
          any security, fund, bond or property.
        </p>
      </>
    ),
  },
  {
    heading: 'No guaranteed returns',
    body: (
      <>
        <p>
          Investment returns are uncertain. Past performance does not indicate future results. Any
          projected, target or indicative figure shown on the site is an assumption, not a promise.
          We do not guarantee any return, income, distribution or capital protection.
        </p>
      </>
    ),
  },
  {
    heading: 'Property auctions',
    body: (
      <>
        <p>
          SARFAESI auction listings are compiled from public notices issued by banks and authorised
          officers. We do not verify title, encumbrances, possession, litigation, dues or physical
          condition. Auction rules, reserve prices, EMD and timelines can change or be cancelled.
          Engage a property lawyer and inspect the asset before bidding.
        </p>
      </>
    ),
  },
  {
    heading: 'Securities and alternative assets',
    body: (
      <>
        <p>
          REITs, InvITs, SM-REITs, corporate bonds, P2P loans, fractional real estate and other
          alternatives carry credit, liquidity, interest-rate, occupancy, tenant, regulatory and
          valuation risks. Some instruments are illiquid or have long lock-ins. Read the offer
          document and the platform&rsquo;s risk disclosures.
        </p>
      </>
    ),
  },
  {
    heading: 'Tax information',
    body: (
      <>
        <p>
          Tax figures and post-tax yields are simplified illustrations based on the law as we
          understand it at the stated date. Tax treatment depends on your residency, income,
          holding period and the instrument&rsquo;s characteristics. Consult a chartered accountant
          before relying on any tax calculation.
        </p>
      </>
    ),
  },
  {
    heading: 'Data sources and accuracy',
    body: (
      <>
        <p>
          We aggregate public filings, exchange announcements, regulator registries and platform
          disclosures, and we show source links where possible. Data can be delayed, incomplete,
          restated or wrong. We label freshness and confidence, but you must verify anything
          material against the original source.
        </p>
      </>
    ),
  },
  {
    heading: 'Affiliate and referral disclosure',
    body: (
      <>
        <p>
          Some links may be referral or affiliate links, and we may receive a fee if you transact
          through them. Where that applies, we disclose it on the page. Fees do not change our
          data, methodology or rankings.
        </p>
      </>
    ),
  },
  {
    heading: 'Limitation',
    body: (
      <>
        <p>
          To the maximum extent permitted by law, InvestNest is not liable for any loss arising from
          reliance on the site or from any investment, auction bid or transaction you make. Your
          use of the site is at your own risk and subject to our Terms of Service.
        </p>
      </>
    ),
  },
];

export default function DisclaimerPage() {
  return (
    <LegalPage
      title="Regulatory Disclaimer"
      subtitle="InvestNest publishes data and education. It does not give advice, execute transactions, or guarantee outcomes."
      updated="9 December 2026"
      sections={sections}
    />
  );
}
