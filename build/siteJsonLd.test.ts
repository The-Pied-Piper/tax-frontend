import { SITE_JSON_LD_ID, siteJsonLd } from './siteJsonLd';

const site = 'https://example.test';
const page = { title: 'Take-home <pay>', description: 'A "free" estimate.' };

/** The script elements in the markup, and the text of the first. */
function parseBlock(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const scripts = doc.querySelectorAll('script');
  return { scripts, text: scripts[0]?.textContent ?? '' };
}

describe('siteJsonLd', () => {
  it('is one application/ld+json script element with the shared id', () => {
    const html = siteJsonLd(site, page);
    const { scripts } = parseBlock(html);
    expect(scripts).toHaveLength(1);
    expect(scripts[0]?.getAttribute('type')).toBe('application/ld+json');
    expect(scripts[0]?.getAttribute('id')).toBe(SITE_JSON_LD_ID);
  });

  it('is a schema.org graph: organization, website and a free calculator, linked by id', () => {
    const { text } = parseBlock(siteJsonLd(site, page));
    expect(JSON.parse(text)).toEqual({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${site}/#organization`,
          name: 'AfterTaxLens',
          url: `${site}/`,
          logo: `${site}/apple-touch-icon.png`,
        },
        {
          '@type': 'WebSite',
          '@id': `${site}/#website`,
          url: `${site}/`,
          name: 'AfterTaxLens',
          inLanguage: 'en-CA',
          publisher: { '@id': `${site}/#organization` },
        },
        {
          '@type': 'WebApplication',
          '@id': `${site}/#calculator`,
          url: `${site}/`,
          name: page.title,
          description: page.description,
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'Any',
          inLanguage: 'en-CA',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'CAD' },
          publisher: { '@id': `${site}/#organization` },
        },
      ],
    });
  });

  it('cannot end its script element: no "<" in the text', () => {
    const html = siteJsonLd(site, page);
    expect(html.slice(0, -'</script>'.length)).not.toContain('</');
    expect(html).toContain('Take-home \\u003cpay>');
  });
});
