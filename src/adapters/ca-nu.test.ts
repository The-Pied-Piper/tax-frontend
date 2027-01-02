import { describe, expect, it } from 'vitest';
import { adapters } from './index';

describe('Nunavut adapter', () => {
  it('is registered for CA-NU in every year', () => {
    expect(adapters.find('CA-NU', 2025)?.jurisdictionCode).toBe('CA-NU');
    expect(adapters.find('CA-NU', 2026)?.jurisdictionCode).toBe('CA-NU');
  });

  it('answers the custody question with a Yes to the single parent question', () => {
    expect(adapters.alsoYes('CA-NU', 2025, 'single_parent_child')).toEqual([
      'ca-nu/nu479_custody_of_a_child',
    ]);
    expect(adapters.alsoYes('CA-YT', 2025, 'single_parent_child')).toEqual([]);
  });

  it('asks birth year and days lived there', () => {
    expect(adapters.questions('CA-NU', 2025)).toEqual([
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
