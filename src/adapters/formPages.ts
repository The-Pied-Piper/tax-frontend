/**
 * The page of each engine form, by the form key the service returns in the
 * trace. Two keys may share one page; a form with no entry (a return, a
 * worksheet, the payroll step) has no page. This module imports nothing from
 * `state/`: the calculator carries no page copy.
 */
export const FORM_PAGE_OF: Readonly<Record<string, string>> = {
  'ca-on/on428': 'on428',
  'ca-on/on428_tax': 'on428',
  'ca-on/on428_a': 'on428-a',
  'ca-ab/ab428': 'ab428',
  'ca-ab/ab428_credits': 'ab428',
  'ca-bc/bc428': 'bc428',
  'ca-bc/bc479': 'bc479',
  'ca-mb/mb428': 'mb428',
  'ca-mb/mb428_credits': 'mb428',
  'ca-mb/mb479': 'mb479',
  'ca-mb/mb428_a': 'mb428-a',
  'ca-sk/sk428': 'sk428',
  'ca-sk/sk428_credits': 'sk428',
  'ca-nl/nl428': 'nl428',
  'ca-nl/nl428_credits': 'nl428',
  'ca-nb/nb428': 'nb428',
  'ca-ns/ns428': 'ns428',
  'ca-pe/pe428': 'pe428',
  'ca-yt/yt428': 'yt428',
  'ca-yt/yt428_credits': 'yt428',
  'ca-nt/nt428': 'nt428',
  'ca-nt/nt428_credits': 'nt428',
  'ca-nu/nu428': 'nu428',
  'ca-nu/nu428_credits': 'nu428',
  'ca-qc/schedule_b': 'schedule-b',
  'ca-qc/tp1_income': 'tp1',
  'ca-qc/tp1_net_income': 'tp1',
  'ca-qc/tp1_credits': 'tp1',
  'ca-qc/tp1_tax': 'tp1',
  'ca-qc/tp1_totals': 'tp1',
  'ca-qc/tp1_schedule_k': 'schedule-k',
  'ca-qc/tp1_schedule_u': 'schedule-u',
  'ca/t1_taxable_income': 't1',
  'ca/t1_tax_and_credits': 't1',
  'ca/schedule_8': 'schedule-8',
  'ca/t2204': 't2204',
  'ca/schedule_6': 'schedule-6',
  'ca-qc/tp1_schedule_f': 'schedule-f',
  'ca-nb/nb428_tax': 'nb428',
  'ca-mb/mb428_credits_part_2': 'mb428',
  'ca-qc/tp1_credits_lines_350_to_361': 'tp1',
  'ca/t1_employment_income': 't1',
  'ca/t1_deductions_from_net_income': 't1',
  'ca/t1_personal_amounts_copied_by_provinces': 't1',
  'ca/t1_refund_or_balance_owing': 't1',
  'ca-qc/schedule_6': 'schedule-6',
  'ca-qc/schedule_8': 'schedule-8-qc',
};

/** The id of the page that explains an engine form, or null when it has none. */
export function pageOfForm(formKey: string): string | null {
  return Object.hasOwn(FORM_PAGE_OF, formKey)
    ? (FORM_PAGE_OF[formKey] ?? null)
    : null;
}
