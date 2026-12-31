import { describe, expect, it } from 'vitest';
import { adapters } from './index';

describe('Nova Scotia adapter', () => {
  it('is registered for CA-NS in every year', () => {
    expect(adapters.find('CA-NS', 2025)?.jurisdictionCode).toBe('CA-NS');
    expect(adapters.find('CA-NS', 2026)?.jurisdictionCode).toBe('CA-NS');
  });

  it('asks the shared questions and the children', () => {
    expect(adapters.questions('CA-NS', 2025)).toEqual([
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
    ]);
  });
});
