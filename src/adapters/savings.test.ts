import { describe, expect, it } from 'vitest';
import { adapters } from './index';

describe('savings questions by place', () => {
  it('asks the savings questions of every place, with the federal inputs', () => {
    const names = {
      rrsp_contributions: 'ca/rrsp_contributions_march_to_december',
      rrsp_contributions_early: 'ca/rrsp_contributions_january_to_march',
      rrsp_limit: 'ca/rrsp_deduction_limit',
      fhsa_contributions: 'ca/fhsa_contributions_in_2025',
    } as const;
    for (const code of ['CA-ON', 'CA-QC', 'CA-BC']) {
      for (const [field, name] of Object.entries(names)) {
        expect(adapters.questions(code, 2025)).toContain(field);
        expect(
          adapters.answerNames(code, 2025, field as keyof typeof names),
        ).toEqual([name]);
      }
    }
  });
});
