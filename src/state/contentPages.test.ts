import {
  CONTENT_TITLE_LIMIT,
  DESCRIPTION_LIMIT,
} from '../../build/salaryPages/limits';
import { copyRules, everyString } from '../test/copyRules';
import { longestSentence } from '../test/formText';
import { contentPages, paragraph } from './contentPages';
import {
  CONTACT_SLUG,
  ENGINE_REPO_URL,
  isContentSlug,
  METHODOLOGY_SLUG,
  PRIVACY_SLUG,
} from './siteLinks';

// Adding a page is one entry in the list; these checks keep every entry sound.
describe('contentPages', () => {
  it('is a list (it may be empty)', () => {
    expect(Array.isArray(contentPages)).toBe(true);
  });

  it('has no repeated slug', () => {
    const slugs = contentPages.map((page) => page.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('has only valid entries', () => {
    const slugs = new Set(contentPages.map((page) => page.slug));
    for (const page of contentPages) {
      expect(isContentSlug(page.slug), page.slug).toBe(true);
      expect(page.title.length, `${page.slug} title`).toBeGreaterThan(0);
      expect(page.title.length, `${page.slug} title`).toBeLessThan(
        CONTENT_TITLE_LIMIT,
      );
      expect(
        page.description.length,
        `${page.slug} description`,
      ).toBeGreaterThan(0);
      expect(page.description.length, `${page.slug} description`).toBeLessThan(
        DESCRIPTION_LIMIT,
      );
      expect(page.heading.length, `${page.slug} heading`).toBeGreaterThan(0);
      for (const step of page.trail) {
        expect(slugs.has(step.slug), `${page.slug} trail ${step.slug}`).toBe(
          true,
        );
        expect(step.label.length).toBeGreaterThan(0);
      }
      for (const [at, section] of page.sections.entries()) {
        // Only the first section of a page (a rates page's lead) may have no heading.
        if (at > 0) expect(section.heading?.length).toBeGreaterThan(0);
        expect(section.blocks.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('the pages that store what you enter', () => {
  it('are the Contact us page and the privacy page', () => {
    expect(
      contentPages
        .filter((page) => page.storesWhatYouEnter)
        .map((page) => page.slug),
    ).toEqual([CONTACT_SLUG, PRIVACY_SLUG]);
  });
});

describe('the methodology page', () => {
  const page = contentPages.find((entry) => entry.slug === METHODOLOGY_SLUG);
  const words = JSON.stringify(page).replace(/\s+/g, ' ').toLowerCase();

  it('is listed under the slug the footer links to', () => {
    expect(page).toBeDefined();
    expect(page?.trail).toEqual([]);
  });

  it('has the plain-English description', () => {
    expect(page?.description).toBe(
      'How we work out your take-home pay: we follow the published forms line by line, use exact math, and check the results.',
    );
  });

  it('has every section, in order, with its paragraphs word for word', () => {
    const sections = (page?.sections ?? []).map((section) => [
      section.heading,
      section.blocks.map((block) =>
        block.kind === 'paragraph'
          ? everyString(block.content).join('')
          : block.kind,
      ),
    ]);
    expect(sections).toEqual([
      [
        'It follows the published forms',
        [
          'A program that anyone can read, called an open-source engine, does the math. It follows the published federal and provincial tax forms line by line. Each line on a form is one step in the engine, in the same order. That covers everything from your pension and EI amounts to your credits and the tax on each slice of income. Under your answer, the advanced view lists every step and the form line it comes from, so you can follow along on paper.',
          'Every rate, limit and top amount comes from the published forms and tables for that province and year.',
        ],
      ],
      [
        'Credits paid to you when you file',
        [
          'Some credits are paid to you after you file your return, instead of lowering the tax you owe. Examples are the Canada workers benefit, the Employment Insurance refund, credits paid by your province, and in Québec the work premium and the solidarity tax credit.',
          'This site does not count them in your take-home pay or your rates. They arrive as a payment after you file, they depend on your family, other income and what you claim, and they are not taken from your pay.',
          'Credits that lower the tax itself are counted, for example tax cuts such as the Ontario LIFT Credit and the Québec abatement.',
          'Money you put into a registered savings account, an RRSP or a first home savings account (FHSA), also comes out of your take-home pay. We show it as its own amount called Savings. It is not tax saved. The tax deduction these contributions give you is counted, so it lowers the tax taken off.',
        ],
      ],
      [
        'Exact arithmetic',
        [
          'Computers often store money in a way that can be off by a tiny fraction of a cent. Our engine does not. It does its math with exact numbers. It rounds only where a form says to round, and it rounds the way the form says. It never rounds early to make things easier, so the cents you see are the cents the forms give.',
        ],
      ],
      [
        'How we check it',
        [
          'For each province and tax year, we run more than a hundred salaries through the engine and check the results. We pick salaries at the edge of every tax slice and at the yearly limits for the pension plan and EI, because that is where mistakes hide.',
        ],
      ],
      [
        'What it does not do',
        [
          'It estimates take-home pay for someone whose income is a salary. You can say whether you have a partner or children, and answer a few other questions to make the estimate more accurate.',
          'For 2026 we use the tax figures governments have published so far, which makes our numbers our best estimate until the final 2026 forms are published. A few amounts are carried over from 2025, still only proposed, or not yet confirmed against a printed form, and we update them when the forms are final.',
          'It is an estimate, not tax advice. What you actually take home depends on your own situation and on how much tax your employer takes off each paycheque.',
        ],
      ],
      [
        'Look for yourself',
        [
          `Because the engine is open source, anyone can read how each line is worked out and run it themselves. Nothing you enter into the calculator is saved. Read the engine's code on GitHub${ENGINE_REPO_URL}.`,
        ],
      ],
    ]);
  });

  it('links the engine repository, and only that repository, from "Look for yourself"', () => {
    const section = page?.sections.find(
      (entry) => entry.heading === 'Look for yourself',
    );
    const links = section?.blocks.flatMap((block) =>
      block.kind === 'paragraph'
        ? block.content.filter((part) => typeof part !== 'string')
        : [],
    );
    expect(ENGINE_REPO_URL).toBe(
      'https://github.com/The-Pied-Piper/tax-engine',
    );
    expect(links).toEqual([
      { label: "Read the engine's code on GitHub", href: ENGINE_REPO_URL },
    ]);
  });

  it('keeps every sentence to 40 words or fewer', () => {
    for (const text of everyString(page?.sections)) {
      expect(longestSentence(text), text).toBeLessThanOrEqual(40);
    }
  });

  it('keeps to the copy rules', () => {
    expect(words).not.toContain('checked against cra');
    expect(words).not.toContain('canada only');
    expect(words).not.toContain('canada-only');
    expect(JSON.stringify(page)).not.toMatch(/\bAI\b/);
    expect(words).not.toContain('docs/');
    expect(words).not.toContain('tax-service');
  });
});

describe('paragraph', () => {
  it('makes a paragraph block from words and links', () => {
    const link = { label: 'the link', href: '/x/' };
    expect(paragraph('a ', link, ' b')).toEqual({
      kind: 'paragraph',
      content: ['a ', link, ' b'],
    });
  });
});

describe('the copy of every listed page', () => {
  it.each(copyRules)('holds no %s', (_name, pattern) => {
    for (const page of contentPages) {
      for (const words of everyString(page)) {
        expect(words, `${page.slug}: ${words}`).not.toMatch(pattern);
      }
    }
  });
});

describe('the About this site page', () => {
  it('links to the engine, the How we calculate page and, in its last paragraph, the Contact us page', () => {
    const page = contentPages.find((entry) => entry.slug === 'about');
    if (!page) throw new Error('no about page');
    expect(page.heading).toBe('About this site');
    const blocks = page.sections.flatMap((section) => section.blocks);
    const links = blocks.flatMap((block) =>
      block.kind === 'paragraph'
        ? block.content.filter((part) => typeof part !== 'string')
        : [],
    );
    expect(links.map((link) => link.href)).toEqual([
      'https://github.com/The-Pied-Piper/tax-engine',
      '/methodology/',
      '/contact-us/',
    ]);
    const last = blocks[blocks.length - 1];
    expect(
      last?.kind === 'paragraph' &&
        last.content.some(
          (part) => typeof part !== 'string' && part.href === '/contact-us/',
        ),
    ).toBe(true);
  });
});

describe('the Contact us and privacy pages', () => {
  const find = (slug: string) => {
    const page = contentPages.find((entry) => entry.slug === slug);
    if (!page) throw new Error(`no ${slug} page`);
    return page;
  };

  it('lists the Contact us page with the form slot and nothing else', () => {
    const page = find('contact-us');
    expect(page.heading).toBe('Contact us');
    expect(page.trail).toEqual([]);
    expect(page.sections.flatMap((section) => section.blocks)).toEqual([
      { kind: 'contactForms' },
    ]);
  });

  it('says on the privacy page what is collected, for how long and who is responsible', () => {
    const text = everyString(find('privacy'));
    const all = text.join(' ');
    expect(all).toContain('up to 12 months');
    expect(all).toContain('no backup copies');
    expect(all).toContain('Remove my data');
    expect(all).toContain('salary, SIN');
    expect(all).toContain('no cookies, no analytics services and no tracking');
    expect(all).toContain('one count each time a page is opened');
    expect(all).toContain('leave out your email address');
  });

  it('names the "site owner" as responsible for privacy and links to the Contact us form, with no name or address', () => {
    const section = find('privacy').sections.find(
      (entry) => entry.heading === 'Who is responsible for privacy',
    );
    const first = section?.blocks[0];
    if (first?.kind !== 'paragraph') throw new Error('no paragraph');
    expect(
      first.content
        .map((part) =>
          typeof part === 'string' ? part : `[${part.label}](${part.href})`,
        )
        .join(''),
    ).toBe(
      "Under Québec's Law 25, the person responsible for privacy on this site is the site owner. You can reach the site owner through the [Contact us form](/contact-us/).",
    );
    expect(everyString(find('privacy')).join(' ')).not.toMatch(/@|mailto:/);
  });

  it('does not say that we never send email, because we reply by hand when asked', () => {
    expect(everyString(find('privacy')).join(' ')).not.toMatch(
      /never (send|email)|do not (send|email)/i,
    );
  });
});
