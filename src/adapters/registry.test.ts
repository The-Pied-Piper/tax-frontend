import { describe, expect, it } from 'vitest';
import type { ComputeTakeHomeCalculationResponse } from '../api';
import fixture from '../api/fixtures/compute-on-2025-70000.json';
import { strings } from '../strings';
import { cad, months, percent } from '../test/units';
import { advancedGroups } from './fallback';
import { AdapterRegistry } from './registry';
import type { AdapterOutput, JurisdictionAdapter } from './types';

const response = fixture as unknown as ComputeTakeHomeCalculationResponse;

function fake(
  jurisdictionCode: string,
  tag: string,
  years?: readonly number[],
): JurisdictionAdapter {
  const result: AdapterOutput = {
    rows: [
      { id: tag, name: tag, help: `${tag} help`, amount: '1.00', unit: null },
    ],
    totals: [],
    advanced: [],
    unit: cad,
  };
  return { jurisdictionCode, years, adapt: () => result };
}

describe('AdapterRegistry', () => {
  it('asks the own questions of the adapter, else only the shared one', () => {
    const registry = new AdapterRegistry();
    registry.register({
      ...fake('XX', 'a', [2026]),
      questions: ['birth_year', 'months_rent_paid'],
    });
    registry.register(fake('XX', 'b', [2025]));
    expect(registry.questions('XX', 2026)).toEqual([
      'birth_year',
      'months_rent_paid',
    ]);
    expect(registry.questions('XX', 2025)).toEqual([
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
    ]);
    expect(registry.questions('YY', 2025)).toEqual([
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
    ]);
  });

  it('asks for the birth month at 18 and 70 unless the adapter lists its own ages', () => {
    const registry = new AdapterRegistry();
    registry.register({ ...fake('XX', 'a', [2026]), birthMonthAges: [18] });
    expect(registry.birthMonthAges('XX', 2026)).toEqual([18]);
    expect(registry.birthMonthAges('YY', 2026)).toEqual([18, 70]);
  });

  it('says whether an adapter leaves the claimed child out of the children count, no unless it says so', () => {
    const registry = new AdapterRegistry();
    registry.register({
      ...fake('XX', 'a', [2026]),
      leavesClaimedChildOutOfCount: true,
    });
    expect(registry.leavesClaimedChildOutOfCount('XX', 2026)).toBe(true);
    expect(registry.leavesClaimedChildOutOfCount('YY', 2026)).toBe(false);
  });

  it('names the further inputs a Yes sets, none unless the adapter says so', () => {
    const registry = new AdapterRegistry();
    registry.register({
      ...fake('XX', 'a', [2026]),
      alsoYes: { single_parent_child: ['xx/also'] },
    });
    expect(registry.alsoYes('XX', 2026, 'single_parent_child')).toEqual([
      'xx/also',
    ]);
    expect(registry.alsoYes('XX', 2026, 'birth_year')).toEqual([]);
    expect(registry.alsoYes('YY', 2026, 'single_parent_child')).toEqual([]);
  });

  it("names the engine inputs an answer sets: the adapter's own, else the shared ones", () => {
    const registry = new AdapterRegistry();
    registry.register({
      ...fake('XX', 'a', [2026]),
      answerNames: { months_rent_paid: ['xx/months'] },
    });
    registry.register(fake('XX', 'b', [2025]));
    expect(registry.answerNames('XX', 2026, 'months_rent_paid')).toEqual([
      'xx/months',
    ]);
    expect(registry.answerNames('XX', 2026, 'birth_year')).toEqual([
      'ca/birth_year',
    ]);
    expect(registry.answerNames('XX', 2025, 'months_rent_paid')).toEqual([
      'ca-bc/bc479_renters_months_line_37',
    ]);
    expect(registry.answerNames('YY', 2025, 'days_lived_in_territory')).toEqual(
      ['ca/t2222_line_1_days', 'ca/t2222_line_2_days'],
    );
  });

  it('finds the adapter by jurisdiction code', () => {
    const registry = new AdapterRegistry();
    const adapter = fake('XX', 'a');
    registry.register(adapter);
    expect(registry.find('XX', 2025)?.adapt(response)).toBe(
      adapter.adapt(response),
    );
    expect(registry.find('YY', 2025)).toBeUndefined();
  });

  it('prefers an adapter for the exact year over one for every year', () => {
    const registry = new AdapterRegistry();
    const every = fake('XX', 'every');
    const y2026 = fake('XX', 'y2026', [2026]);
    registry.register(every);
    registry.register(y2026);
    expect(registry.find('XX', 2026)?.adapt(response)).toBe(
      y2026.adapt(response),
    );
    expect(registry.find('XX', 2025)?.adapt(response)).toBe(
      every.adapt(response),
    );
  });

  it('returns nothing for a year no adapter covers', () => {
    const registry = new AdapterRegistry();
    registry.register(fake('XX', 'y2026', [2026]));
    expect(registry.find('XX', 2025)).toBeUndefined();
  });

  it('refuses two adapters for the same code and year', () => {
    const registry = new AdapterRegistry();
    registry.register(fake('XX', 'a'));
    expect(() => {
      registry.register(fake('XX', 'b'));
    }).toThrow(/already covers/);
    registry.register(fake('XX', 'c', [2026]));
    expect(() => {
      registry.register(fake('XX', 'd', [2026, 2027]));
    }).toThrow();
  });

  it('refuses an adapter with a blank jurisdiction code', () => {
    const registry = new AdapterRegistry();
    expect(() => {
      registry.register(fake(' ', 'a'));
    }).toThrow(/jurisdiction code/);
  });

  it('refuses an adapter with an empty list of years', () => {
    const registry = new AdapterRegistry();
    expect(() => {
      registry.register(fake('XX', 'a', []));
    }).toThrow(/no years/);
  });

  it('is not affected by later changes to the years array', () => {
    const registry = new AdapterRegistry();
    const years = [2026];
    registry.register(fake('XX', 'a', years));
    years[0] = 2025;
    expect(registry.find('XX', 2026)).toBeDefined();
    expect(registry.find('XX', 2025)).toBeUndefined();
  });

  it('adapts through the matching adapter', () => {
    const registry = new AdapterRegistry();
    registry.register(fake('XX', 'a'));
    expect(registry.adapt('XX', 2025, response).rows[0]?.name).toBe('a');
  });

  it('falls back to the advanced view when no adapter matches', () => {
    const registry = new AdapterRegistry();
    const result = registry.adapt('ZZ', 2025, response);
    expect(result.rows).toEqual([]);
    expect(result.totals).toEqual([]);
    expect(result.advanced).toEqual(advancedGroups(response));
  });

  it('carries the response unit on the result it falls back to', () => {
    const registry = new AdapterRegistry();
    expect(registry.adapt('ZZ', 2025, response).unit).toEqual(cad);
    const inMonths = { ...response, unit: months };
    expect(registry.adapt('ZZ', 2025, inMonths).unit).toEqual(months);
  });
});

describe('advancedGroups', () => {
  it('groups lines by form title in API order and keeps amounts as text', () => {
    const groups = advancedGroups(response);
    expect(groups.map((g) => g.name)).toEqual([
      ...new Set(
        (response.trace ?? [])
          .filter((f) => f.lines.some((l) => l.reference?.trim()))
          .map((f) => f.name),
      ),
    ]);
    expect(groups.find((g) => g.form === 'ca/schedule_8')?.lines[0]).toEqual({
      label: 'Line A',
      reference: 'A',
      amount: '12',
      detail: "No value given, so the form's default gives 12 months.",
      named: false,
      unit: months,
    });
  });

  it('shows only numbered lines: the API name or "Line N", with the text as detail; falls back to the form id', () => {
    const groups = advancedGroups({
      salary: '1.00',
      total_deductions: '0.00',
      income_tax: '0.00',
      total_savings: '0.00',
      savings: [],
      average_income_tax_rate: { amount: '0.1642', unit: percent },
      marginal_income_tax_rate: { amount: '0.2965', unit: percent },
      take_home: '1.00',
      unit: cad,
      return_benefits: [],
      other_benefits: [],
      provisional: false,
      trace: [
        {
          form: 'ex/form',
          name: 'Example form',
          lines: [
            {
              label: 'a_step',
              name: 'Named figure',
              reference: '65',
              text: 't',
              amount: '1.00',
              unit: months,
            },
            { label: 'b_step', name: null, reference: null, text: 't' },
            { label: 'c_step', name: '  ', reference: ' ', text: 't' },
            { label: 'd_step', name: null, reference: ' 2 ', text: 'x = 2' },
            { label: 'e_step', name: null, reference: '3', text: '  ' },
          ],
        },
        { form: 'ex/other', name: '', lines: [{ text: 't', reference: '1' }] },
        {
          form: 'ex/blank',
          name: '  ',
          lines: [{ text: 't', reference: '1' }],
        },
        { form: 'ex/unnumbered', name: 'No numbers', lines: [{ text: 't' }] },
        { form: 'ex/empty', name: 'Empty', lines: [] },
      ],
    });
    expect(groups.map((g) => g.name)).toEqual([
      'Example form',
      'ex/other',
      'ex/blank',
    ]);
    expect(groups[0]?.lines).toEqual([
      {
        label: 'Named figure',
        reference: '65',
        amount: '1.00',
        detail: 't',
        named: true,
        unit: months,
      },
      {
        label: 'Line 2',
        reference: '2',
        amount: null,
        detail: 'x = 2',
        named: false,
        unit: null,
      },
      {
        label: 'Line 3',
        reference: '3',
        amount: null,
        detail: strings.advanced.noDetail,
        named: false,
        unit: null,
      },
    ]);
  });

  it('returns no groups when the response has no trace', () => {
    expect(
      advancedGroups({
        salary: '1.00',
        total_deductions: '0.00',
        income_tax: '0.00',
        total_savings: '0.00',
        savings: [],
        average_income_tax_rate: { amount: '0.1642', unit: percent },
        marginal_income_tax_rate: { amount: '0.2965', unit: percent },
        take_home: '1.00',
        unit: cad,
        return_benefits: [],
        other_benefits: [],
        provisional: false,
      }),
    ).toEqual([]);
  });

  it('gives every line the unit the API sent for it, and null for none', () => {
    const lines = advancedGroups(response).flatMap((g) => g.lines);
    // Money lines carry dollars, month counts carry months, rates carry percent or none.
    expect(
      lines.every(
        (l) =>
          l.unit === null ||
          l.unit.name === 'ca/cad' ||
          l.unit.name === 'core/months' ||
          l.unit.name === 'core/percent',
      ),
    ).toBe(true);
    expect(
      lines.filter((l) => l.unit?.name === 'ca/cad').length,
    ).toBeGreaterThan(100);
    const mixed = advancedGroups({
      ...response,
      trace: [
        {
          form: 'ex/form',
          name: 'Example',
          lines: [
            { text: 't', reference: '1', amount: '12', unit: months },
            { text: 't', reference: '2', amount: '0.0915', unit: null },
            { text: 't', reference: '3', amount: '0.205' },
          ],
        },
      ],
    });
    expect(mixed[0]?.lines.map((l) => l.unit)).toEqual([months, null, null]);
  });
});
