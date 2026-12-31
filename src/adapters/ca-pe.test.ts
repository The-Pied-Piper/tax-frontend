import { describe, expect, it } from 'vitest';
import { adapters } from './index';

describe('Prince Edward Island adapter', () => {
  it('is registered for CA-PE in every year', () => {
    expect(adapters.find('CA-PE', 2025)?.jurisdictionCode).toBe('CA-PE');
    expect(adapters.find('CA-PE', 2026)?.jurisdictionCode).toBe('CA-PE');
  });

  it('asks the shared questions and the children', () => {
    expect(adapters.questions('CA-PE', 2025)).toEqual([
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
