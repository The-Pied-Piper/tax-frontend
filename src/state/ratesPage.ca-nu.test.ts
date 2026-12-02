import { fullHubCharts } from '../test/hubNotesData';
import { causeChip, ratesPageText, ratesPageView } from './ratesPage';
import { subtractAmounts } from '../money/amounts';
import { compareAmounts } from '../money/scale';

describe('the Nunavut rates page', () => {
  const nuSweep = () => {
    const found = fullHubCharts(['ca-nu']).provinces[0];
    if (!found) throw new Error('no sweep');
    return found;
  };
  const view = () => {
    const found = ratesPageView('ca-nu', nuSweep());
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

  it('opens with the engine’s figures to one decimal', () => {
    expect(view().intro[0]).toContain(
      'from about 7.6% once you pay into the Canada Pension Plan (from $3,500) to 44.5% above $267,639.',
    );
    expect(view().intro[0]).toContain('to 37.2% at $500,000');
    expect(view().intro[0]).not.toMatch(/\d+\.\d\d%/);
  });

  it('says where tax starts in the first row of each bracket table', () => {
    const [federal, nunavut] = view().tables;
    expect(federal?.rows[0]).toEqual([
      '$0',
      '14%',
      'tax starts at about $24,445',
      '17.7%',
    ]);
    expect(nunavut?.rows[0]).toEqual([
      '$0',
      '4%',
      'tax starts at about $26,795',
      '20.7%',
    ]);
  });

  it('puts every bracket salary where the engine’s edge is, with the northern residents deduction counted', () => {
    const [federal, nunavut] = view().tables;
    expect(federal?.rows.map((row) => row[2])).toEqual([
      'tax starts at about $24,445',
      '$67,190',
      '$126,202',
      '$190,598',
      '$267,639',
    ]);
    expect(nunavut?.rows.map((row) => row[2])).toEqual([
      'tax starts at about $26,795',
      '$64,441',
      '$120,759',
      '$190,598',
    ]);
    expect(nunavut?.rows[1]).toEqual(['$55,801', '7%', '$64,441', '27.2%']);
  });

  it('says where the northern residents deduction stops growing', () => {
    const words = view().groups.flatMap((group) =>
      group.notes.map((note) => note.words),
    );
    expect(words.join(' ')).toContain('From about $40,521 the rate is 24.2%');
  });

  it('reads the top rate at the top bracket, and what you keep from it', () => {
    const last = view().groups[view().groups.length - 1];
    const top = last?.notes[last.notes.length - 1]?.words ?? '';
    expect(top).toContain('straight at 44.5%');
    expect(top).toContain('taxable income of $258,482');
    expect(top).toContain('you keep 55.5%');
  });

  it('puts each derived bracket salary inside an engine edge', () => {
    const { edges } = nuSweep();
    for (const salary of [
      '64441',
      '67190',
      '120759',
      '126202',
      '190598',
      '267639',
    ]) {
      const edge = edges.find(
        (found) =>
          compareAmounts(found[1], salary) <= 0 &&
          compareAmounts(salary, found[2]) <= 0,
      );
      expect(edge, salary).toBeDefined();
    }
  });

  it('puts the last group heading at the salary the top federal bracket starts at', () => {
    const groups = ratesPageText['ca-nu']?.groups ?? [];
    const heading = (groups[groups.length - 1]?.heading ?? '').replace(
      /\D/g,
      '',
    );
    const gap = subtractAmounts(heading, '267639');
    expect(compareAmounts(gap, '0')).toBeGreaterThanOrEqual(0);
    expect(compareAmounts(gap, '1000')).toBeLessThan(0);
  });

  it('names a cause form for every note, and links the Nunavut form page', () => {
    for (const group of ratesPageText['ca-nu']?.groups ?? []) {
      for (const note of group.notes) {
        expect(note.forms.length, note.text).toBeGreaterThan(0);
      }
    }
    expect(causeChip('nu428').label).toBe('Form NU428');
    expect(causeChip('nu428').href).toBe('/forms/nu428/');
  });

  it('types no dollar figure or cents figure in a note or a table cell', () => {
    const text = ratesPageText['ca-nu'];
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
    const text = ratesPageText['ca-nu'];
    expect(text?.title.length).toBeLessThan(64);
    expect(text?.description.length).toBeLessThan(160);
  });
});
