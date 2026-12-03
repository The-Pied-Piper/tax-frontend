import { jsonText } from './salaryPages/pageHtml';

export const SITE_NAME = 'AfterTaxLens';
/** The id of the home page's structured-data script, so a second write replaces the first. */
export const SITE_JSON_LD_ID = 'site-jsonld';

/**
 * The structured data of the home page: a schema.org graph of the organization,
 * the website, and the calculator as a free web application. The calculator's
 * text is the page's own title and description, and the logo is the icon the
 * page already links. Nothing else is claimed: no search box, no ratings.
 */
export function siteJsonLd(
  siteUrl: string,
  page: { title: string; description: string },
): string {
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: SITE_NAME,
        url: `${siteUrl}/`,
        logo: `${siteUrl}/apple-touch-icon.png`,
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: SITE_NAME,
        inLanguage: 'en-CA',
        publisher: { '@id': `${siteUrl}/#organization` },
      },
      {
        '@type': 'WebApplication',
        '@id': `${siteUrl}/#calculator`,
        url: `${siteUrl}/`,
        name: page.title,
        description: page.description,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Any',
        inLanguage: 'en-CA',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'CAD' },
        publisher: { '@id': `${siteUrl}/#organization` },
      },
    ],
  };
  return `<script type="application/ld+json" id="${SITE_JSON_LD_ID}">${jsonText(graph)}</script>`;
}
