import type { ListJurisdictionsResponse } from '../../src/api';
import jurisdictions from '../../src/api/fixtures/jurisdictions.json';
import fixture70000 from '../../src/api/fixtures/compute-on-2026-70000.json';
import type { ComputeTakeHomeCalculationResponse } from '../../src/api';
import {
  PROVINCE_EXTRA_SALARIES,
  sweepSalaries,
} from '../../src/state/hubCharts';
import { provinces } from './provinces';
import config from './provinces.json';
import type { BuiltProvince } from './generate';
import type { EngineSweep } from '../localEngine/read';
import { provinceSweeps } from './sweep';

const saved = fixture70000 as unknown as ComputeTakeHomeCalculationResponse;
const list: ListJurisdictionsResponse = jurisdictions;
const [ontario, alberta] = provinces;
if (!ontario || !alberta) throw new Error('province list');
const builtOf = (...which: typeof provinces): BuiltProvince[] =>
  which.map((province) => ({ province, unit: saved.unit, salaries: [] }));

function sweepOf(): EngineSweep {
  return {
    points: sweepSalaries().map((salary) => ({
      salary: `${salary}.00`,
      total_deductions: `d${salary}`,
      income_tax: `i${salary}`,
      take_home: `t${salary}`,
      average_rate: '0.0900',
      marginal_rate: '0.2000',
    })),
    edges: [['20000', '20160', '20170', '0.2640']],
    facts: { surtax_first: '5818' },
    units: {
      unit: { ...saved.unit, singular: 'CA$', plural: 'CA$' },
      average_income_tax_rate: saved.average_income_tax_rate.unit,
    },
  };
}

describe('the sweep steps of the Python step and of the charts', () => {
  it('are the same salaries: the one setting in provinces.json gives sweepSalaries()', () => {
    const { first, fineStep, fineTo, coarseStep, to, extra } = config.sweep;
    const steps: number[] = [];
    for (let n = first; n <= fineTo; n += fineStep) steps.push(n);
    for (let n = fineTo + coarseStep; n <= to; n += coarseStep) steps.push(n);
    steps.push(...extra);
    steps.sort((a, b) => a - b);
    expect(steps.map((n) => n.toString())).toEqual(sweepSalaries());
  });
});

describe("each province's own extra sample points", () => {
  it('are the same in provinces.json (read by the Python step) and in sweepSalaries(slug)', () => {
    for (const province of config.provinces) {
      const own = ('extra' in province ? province.extra : []) ?? [];
      const listed = PROVINCE_EXTRA_SALARIES[province.slug] ?? [];
      expect(own.map((n) => n.toString())).toEqual([...listed]);
      expect(sweepSalaries(province.slug)).toHaveLength(
        sweepSalaries().length + listed.length,
      );
    }
  });
});

describe('provinceSweeps', () => {
  it('maps each served province to its points, with the list\'s provisional flag and "$" in the units', () => {
    const [sweep] = provinceSweeps(
      { 'CA-ON': sweepOf() },
      builtOf(ontario),
      list,
    );
    expect(sweep?.slug).toBe('ca-on');
    expect(sweep?.year).toBe(ontario.year);
    const expected = list.jurisdictions
      .find((j) => j.code === 'CA-ON')
      ?.years.find((y) => y.year === ontario.year)?.provisional;
    expect(sweep?.provisional).toBe(expected);
    expect(sweep?.unit.singular).toBe('$');
    expect(sweep?.points).toHaveLength(327);
    // Take-home, deductions and income tax; then the charts' average rate and marginal rate.
    expect(sweep?.points[0]).toEqual([
      '1000.00',
      't1000',
      'd1000',
      'i1000',
      '0.0900',
      '0.2000',
    ]);
    // The engine's changes of rate and parameters travel with the points.
    expect(sweep?.edges).toEqual([['20000', '20160', '20170', '0.2640']]);
    expect(sweep?.facts).toEqual({ surtax_first: '5818' });
  });

  it("carries the salaries of the province's own salary pages, for the bars to link to", () => {
    const [sweep] = provinceSweeps(
      { 'CA-ON': sweepOf() },
      [{ province: ontario, unit: saved.unit, salaries: ['30000', '35000'] }],
      list,
    );
    expect(sweep?.salaryPages).toEqual(['30000', '35000']);
  });

  it('sweeps only the provinces that were built', () => {
    const sweeps = provinceSweeps(
      { 'CA-ON': sweepOf(), 'CA-AB': sweepOf() },
      builtOf(ontario),
      list,
    );
    expect(sweeps.map((s) => s.slug)).toEqual(['ca-on']);
  });

  it('fails when a built province has no figures', () => {
    expect(() => provinceSweeps({}, builtOf(alberta), list)).toThrow(
      'Salary sweep: no figures for CA-AB',
    );
  });

  it('fails when the salaries are not the sweep salaries, in order', () => {
    const sweep = sweepOf();
    sweep.points.reverse();
    expect(() =>
      provinceSweeps({ 'CA-ON': sweep }, builtOf(ontario), list),
    ).toThrow('does not hold the sweep salaries');
    const short = { ...sweepOf(), points: sweepOf().points.slice(1) };
    expect(() =>
      provinceSweeps({ 'CA-ON': short }, builtOf(ontario), list),
    ).toThrow('does not hold the sweep salaries');
  });

  it('fails when the units are not whole', () => {
    const noUnit = { ...sweepOf(), units: { ...sweepOf().units, unit: {} } };
    expect(() =>
      provinceSweeps({ 'CA-ON': noUnit }, builtOf(ontario), list),
    ).toThrow('has no whole units');
    const noRateUnit = {
      ...sweepOf(),
      units: { ...sweepOf().units, average_income_tax_rate: {} },
    };
    expect(() =>
      provinceSweeps({ 'CA-ON': noRateUnit }, builtOf(ontario), list),
    ).toThrow('has no whole units');
  });

  it('fails when the API does not list the province for the year', () => {
    const none = { jurisdictions: [] } as unknown as ListJurisdictionsResponse;
    expect(() =>
      provinceSweeps({ 'CA-ON': sweepOf() }, builtOf(ontario), none),
    ).toThrow('does not list CA-ON');
  });
});

// Runs only where the Python step has run (CI's engine-figures job, or by hand):
// ENGINE_FIGURES_FILE names the file it wrote.
describe.runIf(process.env.ENGINE_FIGURES_FILE)(
  'the sweep in the file the Python step wrote',
  () => {
    it('holds the sweep salaries for every listed province and fits the hub block cap', async () => {
      const { readEngineFigures } = await import('../localEngine/read');
      const { hubChartBlocks } = await import('../contentPages/hubs');
      const figures = readEngineFigures(process.env.ENGINE_FIGURES_FILE ?? '');
      const everyone = {
        jurisdictions: provinces.map((p) => ({
          code: p.code,
          name: p.code,
          years: [{ year: p.year, provisional: false }],
        })),
      } as unknown as ListJurisdictionsResponse;
      const sweeps = provinceSweeps(
        figures.sweeps,
        builtOf(...provinces),
        everyone,
      );
      expect(sweeps.map((s) => s.slug)).toEqual(provinces.map((p) => p.slug));
      for (const sweep of sweeps) {
        expect(sweep.points).toHaveLength(sweepSalaries(sweep.slug).length);
      }
      expect(hubChartBlocks(sweeps).size).toBe(provinces.length);
    });
  },
);
