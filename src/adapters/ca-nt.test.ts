import { describe, expect, it } from 'vitest';
import { adapters } from './index';

describe('Northwest Territories adapter', () => {
  it('is registered for CA-NT in every year', () => {
    expect(adapters.find('CA-NT', 2025)?.jurisdictionCode).toBe('CA-NT');
    expect(adapters.find('CA-NT', 2026)?.jurisdictionCode).toBe('CA-NT');
  });

  it('asks birth year and days lived there', () => {
    expect(adapters.questions('CA-NT', 2025)).toEqual([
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
      'days_lived_in_territory',
    ]);
  });
});
