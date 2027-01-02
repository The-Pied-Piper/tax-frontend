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

  it('leaves the claimed child out of the count in the four provinces whose forms do, not Ontario', () => {
    for (const code of ['CA-MB', 'CA-NS', 'CA-PE', 'CA-SK']) {
      expect(adapters.leavesClaimedChildOutOfCount(code, 2025)).toBe(true);
      expect(adapters.leavesClaimedChildOutOfCount(code, 2026)).toBe(true);
    }
    expect(adapters.leavesClaimedChildOutOfCount('CA-ON', 2025)).toBe(false);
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

  it('sends the partner’s working income to Québec’s own lines', () => {
    expect(
      adapters.answerNames('CA-QC', 2025, 'partner_working_income'),
    ).toEqual([
      'ca-qc/cwb_spouse_working_income',
      'ca-qc/schedule_p_spouse_line_30',
    ]);
    expect(
      adapters.answerNames('CA-ON', 2025, 'partner_working_income'),
    ).toEqual(['ca/cwb_spouse_working_income']);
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
