import { fullHubCharts } from '../test/hubNotesData';
import { causeChip, ratesPageText, ratesPageView } from './ratesPage';
import { subtractAmounts } from '../money/amounts';
import { compareAmounts } from '../money/scale';

describe('the Northwest Territories rates page', () => {
  const ntSweep = () => {
    const found = fullHubCharts(['ca-nt']).provinces[0];
    if (!found) throw new Error('no sweep');
    return found;
  };
  const view = () => {
    const found = ratesPageView('ca-nt', ntSweep());
    if (!found) throw new Error('no view');
    return found;
  };
  const everyWord = () => [
    ...view().intro,
    ...view().howToRead,
    ...view().groups.flatMap((group) => group.notes.map((note) => note.words)),
    ...view().tables.flatMap((table) => [
      table.before ?? '',
      table.after ?? '',
      ...table.rows.flat(),
    ]),
  ];

  it('fills every figure from the sweep and leaves no brace behind', () => {
    expect(everyWord().length).toBeGreaterThan(20);
    for (const words of everyWord()) {
      expect(words).not.toMatch(/[{}]|undefined|NaN/);
    }
  });

  it('opens with the engine’s figures', () => {
    expect(view().intro[0]).toContain(
      'from about 7.6% once you pay into the Canada Pension Plan (from $3,500) to 47.1% above $267,639.',
    );
    expect(view().intro[0]).toContain('to 39.6% at $500,000');
  });

  it('says where tax starts in the first row of each bracket table', () => {
    const [federal, territory] = view().tables;
    expect(federal?.rows[0]).toEqual([
      '$0',
      '14%',
      'tax starts at about $24,445',
      '17.7%',
    ]);
    expect(territory?.rows[0]).toEqual([
      '$0',
      '5.9%',
      'tax starts at about $24,783',
      '22.0%',
    ]);
  });

  it('has the four Northwest Territories brackets and the five federal ones, at the engine’s salaries', () => {
    const [federal, territory] = view().tables;
    expect(federal?.rows).toHaveLength(5);
    expect(territory?.rows).toEqual([
      ['$0', '5.9%', 'tax starts at about $24,783', '22.0%'],
      ['$53,003', '8.6%', '$61,615', '28.6%'],
      ['$106,009', '12.2%', '$115,166', '32.7%'],
      ['$172,346', '14.05%', '$181,503', '40.1%'],
    ]);
    expect(federal?.rows[1]).toEqual(['$58,523', '20.5%', '$67,190', '35.1%']);
    expect(federal?.rows[4]).toEqual(['$258,482', '33%', '$267,639', '47.1%']);
  });

  it('says where the northern residents deduction stops growing', () => {
    const all = everyWord().join('\n');
    expect(all).toContain('From about $40,521 the rate is 26%');
    expect(all).toContain('above $40,521 it stays at a set amount');
  });

  it('reads the top rate at the top bracket, and what you keep from it', () => {
    const last = view().groups[view().groups.length - 1];
    const top = last?.notes[last.notes.length - 1]?.words ?? '';
    expect(top).toContain('straight at 47.1%');
    expect(top).toContain('rate, 33%, starts at a taxable income of $258,482');
    expect(top).toContain('you keep 53%');
  });

  it('names every salary where the rate changes after the pension plan starts', () => {
    const all = everyWord().join('\n');
    for (const [, , settled] of ntSweep().edges) {
      if (compareAmounts(settled, '3500') <= 0) continue;
      const dollars = settled.replace(/\B(?=(\d{3})+$)/g, ',');
      expect(all, settled).toContain(`$${dollars}`);
    }
  });

  it('draws every change of the rate as a step: the next sample point after each edge is within $2 of it', () => {
    const points = ntSweep().points;
    for (const [, moves] of ntSweep().edges) {
      const at = points.findIndex((point) => point[0] === `${moves}.00`);
      expect(at, moves).toBeGreaterThanOrEqual(0);
      const next = points[at + 1]?.[0] ?? '0';
      expect(
        compareAmounts(subtractAmounts(next, moves), '2'),
        `${moves} then ${next}`,
      ).toBeLessThanOrEqual(0);
    }
  });

  it('puts the last group heading at the salary the federal top bracket starts at', () => {
    const groups = ratesPageText['ca-nt']?.groups ?? [];
    const heading = (groups[groups.length - 1]?.heading ?? '').replace(
      /\D/g,
      '',
    );
    const edges = ntSweep().edges;
    const last = edges[edges.length - 1];
    const gap = subtractAmounts(heading, last?.[2] ?? '0');
    expect(compareAmounts(gap, '0')).toBeGreaterThanOrEqual(0);
    expect(compareAmounts(gap, '1000')).toBeLessThan(0);
  });

  it('names a cause form for every note, and links the Northwest Territories form page', () => {
    for (const group of ratesPageText['ca-nt']?.groups ?? []) {
      for (const note of group.notes) {
        expect(note.forms.length, note.text).toBeGreaterThan(0);
      }
    }
    expect(causeChip('nt428').label).toBe('Form NT428');
    expect(causeChip('nt428').href).toBe('/forms/nt428/');
  });

  it('types no dollar figure or cents figure in a note or a table cell', () => {
    const text = ratesPageText['ca-nt'];
    const typed = [
      ...(text?.intro ?? []).map((note) => note.text),
      ...(text?.howToRead ?? []).map((note) => note.text),
      ...(text?.groups ?? []).flatMap((group) =>
        group.notes.map((note) => note.text),
      ),
      ...(text?.tables ?? []).flatMap((table) => [
        table.before?.text ?? '',
        table.after?.text ?? '',
        ...table.rows.flat(),
      ]),
    ];
    for (const line of typed) {
      expect(line).not.toMatch(/\$\d|\d cents/);
    }
  });

  it('keeps the tab title under 64 characters and the description under 160', () => {
    const text = ratesPageText['ca-nt'];
    expect(text?.title.length).toBeLessThan(64);
    expect(text?.description.length).toBeLessThan(160);
  });
});
