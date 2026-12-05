import { adapters } from '.';

describe('the questions each jurisdiction asks', () => {
  it.each([
    ['CA-ON', ['birth_year']],
    ['CA-AB', ['birth_year']],
    ['CA-QC', ['birth_year']],
    ['CA-NB', ['birth_year']],
    ['CA-BC', ['birth_year', 'months_rent_paid']],
    ['CA-YT', ['birth_year', 'days_lived_in_territory']],
    ['CA-NT', ['birth_year', 'days_lived_in_territory']],
    ['CA-NU', ['birth_year', 'days_lived_in_territory']],
  ])('%s asks %j', (code, expected) => {
    expect(adapters.questions(code, 2025)).toEqual(expected);
    expect(adapters.questions(code, 2026)).toEqual(expected);
  });

  it('asks only the shared question of a jurisdiction with no adapter', () => {
    expect(adapters.questions('CA-XX', 2025)).toEqual(['birth_year']);
  });

  it('gives the territories the same fallback rows as before', () => {
    expect(adapters.find('CA-NU', 2025)?.jurisdictionCode).toBe('CA-NU');
  });
});
