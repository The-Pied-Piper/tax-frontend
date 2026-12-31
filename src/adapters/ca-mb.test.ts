import { describe, expect, it } from 'vitest';
import type { ComputeTakeHomeCalculationResponse } from '../api';
import fixture2025 from '../api/fixtures/compute-mb-2025-70000.json';
import fixture2026 from '../api/fixtures/compute-mb-2026-70000.json';
import { strings } from '../strings';
import { cad, months } from '../test/units';
import { adapters } from './index';
import { caMbAdapter } from './ca-mb';

// Saved responses from the running service for $70,000 in 2025 and 2026.
const r2025 = fixture2025 as unknown as ComputeTakeHomeCalculationResponse;
const r2026 = fixture2026 as unknown as ComputeTakeHomeCalculationResponse;

function figures(response: ComputeTakeHomeCalculationResponse) {
  const result = caMbAdapter.adapt(response);
  return [...result.rows, ...result.totals].map((r) => [r.id, r.amount]);
}

describe('Manitoba adapter', () => {
  it('is registered for CA-MB in 2025 and 2026', () => {
    expect(adapters.find('CA-MB', 2025)?.jurisdictionCode).toBe('CA-MB');
    expect(adapters.find('CA-MB', 2026)?.jurisdictionCode).toBe('CA-MB');
  });

  it('asks birth year, then rent, months of rent, school taxes, the advance and days at the address', () => {
    for (const year of [2025, 2026]) {
      expect(adapters.questions('CA-MB', year)).toEqual([
        'birth_year',
        'birth_month',
        'spouse_or_partner',
        'partner_lived_with',
        'partner_net_income',
        'partner_working_income',
        'parent_of_a_child',
        'single_parent_child',
        'eligible_dependant',
        'rrsp_contributions',
        'rrsp_contributions_early',
        'rrsp_limit',
        'fhsa_contributions',
        'children',
        'rent_paid',
        'months_rent_paid',
        'school_taxes_paid',
        'homeowner_credit_advance',
        'days_at_address',
      ]);
    }
  });

  it('sets its own months-of-rent engine input, and the shared ones for the rest', () => {
    expect(adapters.answerNames('CA-MB', 2025, 'months_rent_paid')).toEqual([
      'ca-mb/mb479_months_rented_line_37',
    ]);
    expect(adapters.answerNames('CA-MB', 2025, 'birth_year')).toEqual([
      'ca/birth_year',
    ]);
    expect(adapters.answerNames('CA-BC', 2025, 'months_rent_paid')).toEqual([
      'ca-bc/bc479_renters_months_line_37',
    ]);
  });

  it('shows the engine figures for $70,000 in 2025', () => {
    expect(figures(r2025)).toEqual([
      ['cpp', '3956.75'],
      ['cpp2', '0.00'],
      ['ei', '1077.48'],
      ['federal-tax', '7585.64'],
      ['manitoba-tax', '5747.59'],
      ['total-tax', '13333.23'],
      ['total-taken-off', '18367.46'],
    ]);
  });

  it('shows the engine figures for $70,000 in 2026', () => {
    expect(figures(r2026)).toEqual([
      ['cpp', '3956.75'],
      ['cpp2', '0.00'],
      ['ei', '1123.07'],
      ['federal-tax', '7278.19'],
      ['manitoba-tax', '5742.67'],
      ['total-tax', '13020.86'],
      ['total-taken-off', '18100.68'],
    ]);
  });

  it('gives 5 rows and 2 totals, 7 in all, for both 2025 and 2026', () => {
    for (const response of [r2025, r2026]) {
      const result = caMbAdapter.adapt(response);
      expect(result.rows).toHaveLength(5);
      expect(result.totals).toHaveLength(2);
      expect([...result.rows, ...result.totals]).toHaveLength(7);
    }
  });

  it('lists rows under Pension, Employment Insurance and Income tax', () => {
    const result = caMbAdapter.adapt(r2025);
    expect(
      [...result.rows, ...result.totals].map((r) => [r.id, r.group]),
    ).toEqual([
      ['cpp', 'Pension'],
      ['cpp2', 'Pension'],
      ['ei', 'Employment Insurance'],
      ['federal-tax', 'Income tax'],
      ['manitoba-tax', 'Income tax'],
      ['total-tax', 'Income tax'],
      ['total-taken-off', undefined],
    ]);
  });

  it('gives every row help text and a unique id', () => {
    const result = caMbAdapter.adapt(r2025);
    const all = [...result.rows, ...result.totals];
    expect(all.every((r) => r.help.length > 0)).toBe(true);
    expect(new Set(all.map((r) => r.id)).size).toBe(all.length);
  });

  it('keeps every numbered trace line in the advanced view', () => {
    const result = caMbAdapter.adapt(r2025);
    const numbered = (r2025.trace ?? [])
      .map((f) => ({
        form: f.form,
        lines: f.lines.filter((l) => (l.reference ?? '').trim() !== ''),
      }))
      .filter((f) => f.lines.length > 0);
    // A province's main form and its credits share one title and one group.
    const names = result.advanced.map((g) => g.name);
    expect(new Set(names).size).toBe(names.length);
    expect(result.advanced.flatMap((g) => g.lines)).toHaveLength(
      numbered.flatMap((f) => f.lines).length,
    );
  });

  it.each([
    'schedule_8_cpp_base_contributions_on_return',
    'cpp_part_3_line_12',
    'cpp_part_3_line_22',
    'ei_premiums_line_88',
    'net_federal_tax',
    'mb428_manitoba_tax_line_82',
    'total_payable',
  ])('falls back to the advanced view when %s is missing', (missing) => {
    const trimmed: ComputeTakeHomeCalculationResponse = {
      ...r2025,
      trace: (r2025.trace ?? []).map((f) => ({
        ...f,
        lines: f.lines.filter((l) => l.label !== missing),
      })),
    };
    const result = caMbAdapter.adapt(trimmed);
    expect(result.rows).toEqual([]);
    expect(result.totals).toEqual([]);
    expect(result.advanced.length).toBeGreaterThan(0);
  });

  it('falls back instead of throwing when a CPP amount is not a money amount', () => {
    const odd: ComputeTakeHomeCalculationResponse = {
      ...r2025,
      trace: (r2025.trace ?? []).map((f) => ({
        ...f,
        lines: f.lines.map((l) =>
          l.label === 'schedule_8_cpp_base_contributions_on_return'
            ? { ...l, amount: '3291.755' }
            : l,
        ),
      })),
    };
    const result = caMbAdapter.adapt(odd);
    expect(result.rows).toEqual([]);
    expect(result.advanced.length).toBeGreaterThan(0);
  });

  it('gives a row the unit of its own line, and null when the line has none', () => {
    const withUnit = (unit: typeof cad | null) => ({
      ...r2025,
      trace: (r2025.trace ?? []).map((f) => ({
        ...f,
        lines: f.lines.map((l) =>
          l.label === 'mb428_manitoba_tax_line_82' ? { ...l, unit } : l,
        ),
      })),
    });
    const row = (u: typeof cad | null) =>
      caMbAdapter
        .adapt(withUnit(u) as ComputeTakeHomeCalculationResponse)
        .rows.find((r) => r.id === 'manitoba-tax');
    expect(row(months)?.unit).toEqual(months);
    expect(row(null)?.unit).toBeNull();
  });
});

describe('Manitoba adapter, help text', () => {
  const { cpp2, ...federal } = strings.adapters.caFederal;
  const { cpp2Zero, ...mb } = strings.adapters.caMb;
  // The second CPP help is built with Manitoba's own wording for a zero amount.
  const text = {
    ...federal,
    ...mb,
    cpp2: { name: cpp2.name, help: cpp2.help(cpp2Zero) },
  };

  /** Every string leaf of the Manitoba text, names and help alike. */
  function leaves(value: unknown): string[] {
    if (typeof value === 'string') return [value];
    if (value !== null && typeof value === 'object') {
      return Object.values(value).flatMap(leaves);
    }
    return [];
  }

  it('has a non-empty help text for every row', () => {
    for (const row of [
      text.cpp,
      text.cpp2,
      text.ei,
      text.federalTax,
      text.manitobaTax,
      text.totalTax,
      text.totalTakenOff,
    ]) {
      expect(row.help.length).toBeGreaterThan(0);
    }
  });

  it('makes no claim of a check against CRA, and no official status', () => {
    for (const s of leaves(text)) {
      expect(s).not.toMatch(/CRA/i);
      expect(s).not.toMatch(/checked/i);
      expect(s).not.toMatch(/official/i);
    }
  });

  it('carries no dollar sign and no digit, so no figure or rate', () => {
    for (const s of leaves(text)) {
      expect(s).not.toContain('$');
      expect(s).not.toMatch(/\d/);
    }
  });

  it('names Manitoba tax as Manitoba, and no other province', () => {
    expect(text.manitobaTax.name).toMatch(/Manitoba/);
    expect(text.manitobaTax.help).toMatch(/Manitoba/);
    for (const s of leaves(text)) {
      expect(s).not.toMatch(/Ontario/);
      expect(s).not.toMatch(/Saskatchewan/);
    }
  });
});
