import { fullHubCharts } from '../test/hubNotesData';
import { causeChip, ratesPageText, ratesPageView } from './ratesPage';
import { subtractAmounts } from '../money/amounts';
import { compareAmounts } from '../money/scale';

describe('the Yukon rates page', () => {
  const ytSweep = () => {
    const found = fullHubCharts(['ca-yt']).provinces[0];
    if (!found) throw new Error('no sweep');
    return found;
  };
  const view = () => {
    const found = ratesPageView('ca-yt', ytSweep());
    if (!found) throw new Error('no view');
    return found;
  };

  it('fills every figure from the Yukon sweep and leaves no brace behind', () => {
    const found = view();
    const everyWord = [
      ...found.intro,
      ...found.howToRead,
      ...found.groups.flatMap((group) => group.notes.map((n) => n.words)),
      ...found.tables.flatMap((table) => [
        table.before ?? '',
        table.after ?? '',
        ...table.rows.flat(),
      ]),
    ];
    expect(everyWord.length).toBeGreaterThan(20);
    for (const words of everyWord) {
      expect(words).not.toMatch(/[{}]|undefined|NaN/);
    }
  });

  it('gives the engine’s salaries and one-decimal rates at each step', () => {
    const all = view()
      .groups.flatMap((group) => group.notes.map((n) => n.words))
      .join('\n');
    expect(view().intro[0]).toContain('from about 7.6%');
    expect(view().intro[0]).toContain('to 45.8% above $267,639');
    expect(view().intro[0]).toContain('38.6% at $500,000');
    expect(all).toContain('From about $24,445 the rate is 22.4%');
    expect(all).toContain('From about $40,521 the rate rises to 26.4%');
    expect(all).toContain('From about $67,190 the rate is 35.4%');
    expect(all).toContain('falls to 34.1%');
    expect(all).toContain('32.3%');
    expect(all).toContain('29.5% at $85,000');
    expect(all).toContain('From about $126,202 the rate is 36.9%');
    expect(all).toContain('From about $182,567 the rate is 37.3%');
    expect(all).toContain('From about $190,597 the rate is 42.2%');
    expect(all).toContain('From about $259,609 the rate falls to 41.8%');
    expect(all).toContain('From about $267,639 the line is straight');
  });

  it('has the Yukon and federal bracket rows, with salaries read from the engine’s edges', () => {
    const [federal, yukon] = view().tables;
    expect(federal?.rows[0]).toEqual([
      '$0',
      '14%',
      'tax starts at about $24,445',
      '22.4%',
    ]);
    expect(federal?.rows[1]).toEqual(['$58,523', '20.5%', '$67,190', '35.4%']);
    expect(federal?.rows[4]).toEqual(['$258,482', '33%', '$267,639', '45.8%']);
    expect(yukon?.rows[0]).toEqual([
      '$0',
      '6.4%',
      'tax starts at about $24,445',
      '22.4%',
    ]);
    expect(yukon?.rows[1]).toEqual(['$58,523', '9%', '$67,190', '35.4%']);
    expect(yukon?.rows[3]).toEqual(['$181,440', '12.8%', '$190,597', '42.2%']);
    expect(yukon?.rows[4]?.slice(0, 2)).toEqual(['$500,000', '15%']);
    expect(yukon?.rows).toHaveLength(5);
  });

  it('names a cause form for every note and links the Yukon form', () => {
    for (const group of ratesPageText['ca-yt']?.groups ?? []) {
      for (const n of group.notes)
        expect(n.forms.length, n.text).toBeGreaterThan(0);
    }
    expect(causeChip('yt428').href).toBe('/forms/yt428/');
    expect(causeChip('yt428').label).toBe('Form YT428');
  });

  it('takes every salary the page names from an engine edge, to the dollar', () => {
    const { edges } = ytSweep();
    const firsts = edges.map((edge) => edge[2]);
    const all = [
      ...view().groups.flatMap((group) => group.notes.map((n) => n.words)),
      ...view().tables.flatMap((table) => table.rows.flat()),
    ].join('\n');
    // Every salary after "from about" is the first salary at a new rate.
    for (const match of all.matchAll(/from about \$([\d,]+)/g)) {
      const salary = (match[1] ?? '').replace(/,/g, '');
      expect(firsts, salary).toContain(salary);
    }
    // Each bracket starts at the edge after its taxable income: both brackets of a pair start at one salary.
    for (const salary of ['67190', '126202', '190597', '267639']) {
      expect(firsts, salary).toContain(salary);
    }
  });

  it('has a sample point at the first salary of every change of the rate, so the step is drawn', () => {
    const points = ytSweep().points;
    for (const [, , first] of ytSweep().edges) {
      expect(
        points.some((point) => point[0] === `${first}.00`),
        first,
      ).toBe(true);
    }
  });

  it('puts the last group heading just above the salary where the top rate starts', () => {
    const groups = ratesPageText['ca-yt']?.groups ?? [];
    const last = groups[groups.length - 1]?.heading ?? '';
    const top = ytSweep().edges.at(-1)?.[2] ?? '';
    const gap = subtractAmounts(last.replace(/\D/g, ''), top);
    expect(compareAmounts(gap, '0')).toBeGreaterThanOrEqual(0);
    expect(compareAmounts(gap, '1000')).toBeLessThan(0);
  });

  it('types no dollar or cents figure in a note or a table cell', () => {
    const text = ratesPageText['ca-yt'];
    const lines = [
      ...(text?.intro ?? []).map((n) => n.text),
      ...(text?.howToRead ?? []).map((n) => n.text),
      ...(text?.groups ?? []).flatMap((g) => g.notes.map((n) => n.text)),
      ...(text?.tables ?? []).flatMap((t) => [
        t.before?.text ?? '',
        t.after?.text ?? '',
        ...t.rows.flat(),
      ]),
    ];
    for (const line of lines) expect(line).not.toMatch(/\$\d|\d cents/);
    expect(text?.title.length).toBeLessThan(64);
    expect(text?.description.length).toBeLessThan(160);
  });
});
