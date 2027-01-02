import type { AnswerField } from './types';

/** The optional questions, each defined once; an adapter lists the ones it asks. */
export const BIRTH_YEAR = 'birth_year' satisfies AnswerField;
export const BIRTH_MONTH = 'birth_month' satisfies AnswerField;
export const MONTHS_RENT_PAID = 'months_rent_paid' satisfies AnswerField;
export const DAYS_LIVED_IN_TERRITORY =
  'days_lived_in_territory' satisfies AnswerField;
export const RENT_PAID = 'rent_paid' satisfies AnswerField;
export const SCHOOL_TAXES_PAID = 'school_taxes_paid' satisfies AnswerField;
export const HOMEOWNER_CREDIT_ADVANCE =
  'homeowner_credit_advance' satisfies AnswerField;
export const DAYS_AT_ADDRESS = 'days_at_address' satisfies AnswerField;
export const SPOUSE_OR_PARTNER = 'spouse_or_partner' satisfies AnswerField;
export const PARENT_OF_A_CHILD = 'parent_of_a_child' satisfies AnswerField;
export const PARTNER_LIVED_WITH = 'partner_lived_with' satisfies AnswerField;
export const PARTNER_NET_INCOME = 'partner_net_income' satisfies AnswerField;
export const PARTNER_WORKING_INCOME =
  'partner_working_income' satisfies AnswerField;
export const PARTNER_QUEBEC_INCOME =
  'partner_quebec_income' satisfies AnswerField;
export const RRSP_CONTRIBUTIONS = 'rrsp_contributions' satisfies AnswerField;
export const RRSP_CONTRIBUTIONS_EARLY =
  'rrsp_contributions_early' satisfies AnswerField;
export const RRSP_LIMIT = 'rrsp_limit' satisfies AnswerField;
export const FHSA_CONTRIBUTIONS = 'fhsa_contributions' satisfies AnswerField;
export const CHILDREN = 'children' satisfies AnswerField;
export const SOLIDARITY_CHILDREN = 'solidarity_children' satisfies AnswerField;
export const SOLIDARITY_SHARED_CUSTODY_CHILDREN =
  'solidarity_shared_custody_children' satisfies AnswerField;
export const SINGLE_PARENT_CHILD = 'single_parent_child' satisfies AnswerField;
export const ELIGIBLE_DEPENDANT = 'eligible_dependant' satisfies AnswerField;
export const DESIGNATED_CHILD = 'designated_child' satisfies AnswerField;
export const CHILD_CUSTODY = 'child_custody' satisfies AnswerField;
export const SINGLE_AT_ANY_TIME = 'single_at_any_time' satisfies AnswerField;

/** Asked of every jurisdiction. */
export const SHARED_QUESTIONS: readonly AnswerField[] = [
  BIRTH_YEAR,
  BIRTH_MONTH,
  SPOUSE_OR_PARTNER,
  PARTNER_LIVED_WITH,
  PARTNER_NET_INCOME,
  PARTNER_WORKING_INCOME,
  PARENT_OF_A_CHILD,
  SINGLE_PARENT_CHILD,
  ELIGIBLE_DEPENDANT,
  RRSP_CONTRIBUTIONS,
  RRSP_CONTRIBUTIONS_EARLY,
  RRSP_LIMIT,
  FHSA_CONTRIBUTIONS,
];

/** Asked, and so sent, only after Yes to the partner question. */
export const ASKED_WITH_PARTNER: readonly AnswerField[] = [
  PARTNER_LIVED_WITH,
  PARTNER_NET_INCOME,
  PARTNER_WORKING_INCOME,
  PARTNER_QUEBEC_INCOME,
  SINGLE_AT_ANY_TIME,
];

/** Asked unless the answer to the partner question is Yes: a partner amount and a dependant amount are never both claimed. */
export const ASKED_WITHOUT_PARTNER: readonly AnswerField[] = [
  SINGLE_PARENT_CHILD,
];

/** Asked, and so sent, only after Yes to the parent question: the questions about the person's children. */
export const ASKED_WITH_PARENT: readonly AnswerField[] = [
  CHILDREN,
  SOLIDARITY_CHILDREN,
  SOLIDARITY_SHARED_CUSTODY_CHILDREN,
  SINGLE_PARENT_CHILD,
  ELIGIBLE_DEPENDANT,
  DESIGNATED_CHILD,
  CHILD_CUSTODY,
  SINGLE_AT_ANY_TIME,
];

/**
 * What a Yes sends in place of 1: a yes to the single parent question is the
 * dependant's net income, 0 (the copy tells the person we assume the child had
 * none). A No sends nothing.
 */
export const SENT_FOR_YES: Partial<Record<AnswerField, string>> = {
  [SINGLE_PARENT_CHILD]: '0',
};

/** Asked questions that must be answered: the site holds the request without them (and where the engine refuses a blank, it would anyway). */
export const REQUIRED_WHEN_ASKED: readonly AnswerField[] = [
  ELIGIBLE_DEPENDANT,
  PARTNER_NET_INCOME,
  PARTNER_WORKING_INCOME,
  PARTNER_QUEBEC_INCOME,
  BIRTH_MONTH,
];

/** The ages at which the birth month matters unless an adapter says otherwise. */
export const DEFAULT_BIRTH_MONTH_AGES: readonly number[] = [18, 70];

/**
 * The engine inputs each answer sets, by the name the service takes in its
 * `answers` list. One days answer sets both lines of the northern residents
 * deduction, and the service refuses one alone. The months of rent are British
 * Columbia's line here; a jurisdiction with its own line lists it in `answerNames`.
 */
export const ENGINE_NAMES: Record<AnswerField, readonly string[]> = {
  birth_year: ['ca/birth_year'],
  birth_month: ['ca/birth_month'],
  months_rent_paid: ['ca-bc/bc479_renters_months_line_37'],
  days_lived_in_territory: ['ca/t2222_line_1_days', 'ca/t2222_line_2_days'],
  rent_paid: ['ca-mb/mb479_rent_paid_line_30'],
  school_taxes_paid: ['ca-mb/mb479_school_taxes_line_20'],
  homeowner_credit_advance: ['ca-mb/mb479_homeowners_advance_line_21'],
  days_at_address: ['ca-mb/mb479_days_at_address_line_24'],
  spouse_or_partner: ['ca/spouse_or_common_law_partner_on_december_31'],
  parent_of_a_child: ['ca/parent_of_a_child'],
  partner_lived_with: ['ca/partner_lived_with_supported_or_supported_by'],
  partner_net_income: ['ca/spouse_net_income_line_4'],
  partner_working_income: ['ca/cwb_spouse_working_income'],
  // Québec's own line: its adapter lists it in `answerNames`.
  partner_quebec_income: [],
  rrsp_contributions: ['ca/rrsp_contributions_march_to_december'],
  rrsp_contributions_early: ['ca/rrsp_contributions_january_to_march'],
  rrsp_limit: ['ca/rrsp_deduction_limit'],
  // The engine's own name for this input; its one manifest serves 2025 and 2026 under it.
  fhsa_contributions: ['ca/fhsa_contributions_in_2025'],
  // The children count is each province's own line: a jurisdiction that asks it lists it in `answerNames`.
  children: [],
  solidarity_children: ['ca-qc/solidarity_children'],
  solidarity_shared_custody_children: [
    'ca-qc/solidarity_shared_custody_children',
  ],
  single_parent_child: ['ca/eligible_dependant_net_income_line_4'],
  eligible_dependant: ['ca/cwb_eligible_dependant_line_38100'],
  designated_child: ['ca-qc/schedule_p_designated_child_line_50'],
  child_custody: ['ca-nu/nu479_custody_of_a_child'],
  single_at_any_time: ['ca-nu/nu479_single_at_any_time'],
};
