import { describe, expect, it } from 'vitest';
import { adapters } from './index';

describe('family questions by place', () => {
  it('sets each province’s own children line, and asks it nowhere else', () => {
    const lines = {
      'CA-ON': 'ca-on/on428_dependent_children_number_line_75',
      'CA-MB': 'ca-mb/mb479_dependent_children_number_line_16',
      'CA-SK': 'ca-sk/sk428_dependent_children_number_line_18',
      'CA-NS': 'ca-ns/ns428_dependent_children_number_line_75',
      'CA-PE': 'ca-pe/pe428_dependent_children_number_line_80',
    };
    for (const [code, line] of Object.entries(lines)) {
      for (const year of [2025, 2026]) {
        expect(adapters.questions(code, year)).toContain('children');
        expect(adapters.answerNames(code, year, 'children')).toEqual([line]);
      }
    }
    for (const code of ['CA-AB', 'CA-BC', 'CA-QC', 'CA-NT', 'CA-NB']) {
      expect(adapters.questions(code, 2025)).not.toContain('children');
    }
  });

  it('asks Québec alone for the partner’s Québec income', () => {
    expect(adapters.questions('CA-QC', 2025)).toContain(
      'partner_quebec_income',
    );
    expect(
      adapters.answerNames('CA-QC', 2025, 'partner_quebec_income'),
    ).toEqual(['ca-qc/spouse_net_income_line_275']);
    for (const code of ['CA-ON', 'CA-BC', 'CA-NS']) {
      expect(adapters.questions(code, 2025)).not.toContain(
        'partner_quebec_income',
      );
    }
  });

  it('sends Québec’s two solidarity child counts to their own lines', () => {
    for (const year of [2025, 2026]) {
      expect(adapters.questions('CA-QC', year)).toEqual(
        expect.arrayContaining([
          'solidarity_children',
          'solidarity_shared_custody_children',
        ]),
      );
      expect(
        adapters.answerNames('CA-QC', year, 'solidarity_children'),
      ).toEqual(['ca-qc/solidarity_children']);
      expect(
        adapters.answerNames(
          'CA-QC',
          year,
          'solidarity_shared_custody_children',
        ),
      ).toEqual(['ca-qc/solidarity_shared_custody_children']);
    }
    expect(adapters.questions('CA-ON', 2025)).not.toContain(
      'solidarity_children',
    );
  });

  it('sends the partner’s working income to Québec’s own line', () => {
    expect(
      adapters.answerNames('CA-QC', 2025, 'partner_working_income'),
    ).toEqual(['ca-qc/cwb_spouse_working_income']);
    expect(
      adapters.answerNames('CA-ON', 2025, 'partner_working_income'),
    ).toEqual(['ca/cwb_spouse_working_income']);
  });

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

  it('sends the lived with answer to the federal input everywhere', () => {
    for (const code of ['CA-ON', 'CA-QC', 'CA-BC']) {
      expect(adapters.questions(code, 2025)).toContain('partner_lived_with');
      expect(adapters.answerNames(code, 2025, 'partner_lived_with')).toEqual([
        'ca/partner_lived_with_supported_or_supported_by',
      ]);
    }
  });
});
