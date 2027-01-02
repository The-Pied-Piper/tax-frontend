import {
  ASKED_WITH_PARENT,
  ASKED_WITH_PARTNER,
  ASKED_WITHOUT_PARTNER,
  BIRTH_MONTH,
  BIRTH_YEAR,
  PARENT_OF_A_CHILD,
  SPOUSE_OR_PARTNER,
  type AnswerField,
} from '../adapters';
import { DOLLARS_TEXT_LENGTH } from '../money/dollarsText';
import { wholeNumber } from '../money/wholeNumber';
import { strings } from '../strings';
import {
  daysInYear,
  SAVINGS_COPY,
  type AnswerProblems,
  type AnswerTexts,
} from './answers';

/** The groups of the home questions: the rent ones and the owner ones. */
export type HomeGroup = 'rent' | 'own';

/** The answer to each home question: yes, no, or blank (null). Never sent. */
export type HomeTicks = Record<HomeGroup, boolean | null>;

/** Nothing answered: no home question shows. */
export const NO_HOME_TICKS: HomeTicks = { rent: null, own: null };

const GROUPS: Partial<Record<AnswerField, HomeGroup>> = {
  rent_paid: 'rent',
  months_rent_paid: 'rent',
  school_taxes_paid: 'own',
  homeowner_credit_advance: 'own',
  days_at_address: 'own',
};

/** The questions about the person's family: drawn together in one subsection. */
const FAMILY: readonly AnswerField[] = [
  'spouse_or_partner',
  'partner_lived_with',
  'partner_net_income',
  'partner_working_income',
  'partner_quebec_income',
  'parent_of_a_child',
  'children',
  'solidarity_children',
  'solidarity_shared_custody_children',
  'single_parent_child',
  'child_custody',
  'single_at_any_time',
  'eligible_dependant',
  'designated_child',
];

/** The questions about the person's savings: drawn together in one subsection. */
const SAVINGS: readonly AnswerField[] = [
  'rrsp_contributions',
  'rrsp_contributions_early',
  'rrsp_limit',
  'fhsa_contributions',
];

/** True for a place that asks owners' questions too (Manitoba), which words its rent boxes for that. */
export function asksOwners(asked: readonly AnswerField[]): boolean {
  return asked.includes('school_taxes_paid');
}

/** Only Québec asks the partner's Québec income. */
export function asksQuebecIncome(asked: readonly AnswerField[]): boolean {
  return asked.includes('partner_quebec_income');
}

/** The boxes still in play: every box outside a home group, and those of a ticked group. */
export function visibleFields(
  asked: readonly AnswerField[],
  home: HomeTicks,
): AnswerField[] {
  return asked.filter((f) => {
    const group = GROUPS[f];
    return group === undefined || home[group] === true;
  });
}

/**
 * Drops the birth month unless the birth year typed is exactly one of the ages
 * (turning 18 or 70) before the tax year: only then does the month change a
 * figure. Anything else typed in the year box counts as not matching.
 */
export function withBirthMonth(
  asked: readonly AnswerField[],
  texts: AnswerTexts,
  taxYear: number,
  ages: readonly number[],
): AnswerField[] {
  const year = (texts.birth_year ?? '').trim();
  const matches = ages.some((age) => year === String(taxYear - age));
  return asked.filter((f) => f !== 'birth_month' || matches);
}

/**
 * Drops what depends on the partner and parent answers: the partner's incomes
 * show only after Yes to the partner question, the questions about children
 * only after Yes to the parent question, and the single parent question only
 * when the partner answer is not Yes (a partner amount and a dependant amount
 * are never both claimed).
 */
export function withFamily(
  asked: readonly AnswerField[],
  texts: AnswerTexts,
): AnswerField[] {
  const hasPartner = wholeNumber(texts.spouse_or_partner ?? '') === 1;
  const isParent = wholeNumber(texts.parent_of_a_child ?? '') === 1;
  return asked.filter((f) => {
    if (ASKED_WITH_PARENT.includes(f) && !isParent) return false;
    if (ASKED_WITH_PARTNER.includes(f)) return hasPartner;
    if (ASKED_WITHOUT_PARTNER.includes(f)) return !hasPartner;
    return true;
  });
}

/**
 * The question whose answer brings a box onto the page, if any: the form draws
 * that box indented under it, so it is clear why the page grew.
 */
export function followUpOf(field: AnswerField): AnswerField | undefined {
  if (ASKED_WITH_PARENT.includes(field)) return PARENT_OF_A_CHILD;
  if (ASKED_WITH_PARTNER.includes(field)) return SPOUSE_OR_PARTNER;
  if (field === BIRTH_MONTH) return BIRTH_YEAR;
  return undefined;
}

/** True for a question whose answer can bring boxes in: its place is kept so they can leave gently too. */
export function bringsFollowUps(field: AnswerField): boolean {
  return (
    field === SPOUSE_OR_PARTNER ||
    field === PARENT_OF_A_CHILD ||
    field === BIRTH_YEAR
  );
}

/** One optional box, with its words, as the form draws it. */
export type QuestionView = {
  field: AnswerField;
  label: string;
  hint: string;
  value: string;
  /** The longest text the box takes. */
  maxLength: number;
  /** A yes or no question: drawn as two choices, answered `1` or `0`. */
  yesNo?: boolean;
  /** Dollar boxes take decimals; the others whole numbers. */
  decimal?: boolean;
  /** A dollar box that takes a minus sign: a phone's decimal keypad has none, so it shows the text keypad. */
  signed?: boolean;
  /** The home group the box belongs to: shown only while that group is ticked. */
  group?: HomeGroup;
  /** The question whose answer shows this one: drawn indented under it. */
  under?: AnswerField;
  /** A family question: drawn in the family subsection. */
  family?: true;
  /** A savings question: drawn in the savings subsection. */
  savings?: true;
  problem: string | null;
};

/** The boxes to draw for the questions a place asks, in order. */
export function questionViews(
  asked: readonly AnswerField[],
  texts: AnswerTexts,
  problems: AnswerProblems,
  taxYear: number,
): QuestionView[] {
  const copy = strings.optionalQuestions;
  const owners = asksOwners(asked);
  const quebec = asksQuebecIncome(asked);
  return asked.map(viewOf);

  function viewOf(field: AnswerField): QuestionView {
    const common = {
      field,
      value: texts[field] ?? '',
      problem: problems[field] ?? null,
      ...(GROUPS[field] ? { group: GROUPS[field] } : {}),
      ...(followUpOf(field) ? { under: followUpOf(field) } : {}),
      ...(FAMILY.includes(field) ? { family: true as const } : {}),
      ...(SAVINGS.includes(field) ? { savings: true as const } : {}),
    };
    switch (field) {
      case 'birth_year':
        return {
          ...common,
          label: copy.birthYear.label,
          hint: copy.birthYear.hint,
          maxLength: 4,
        };
      case 'birth_month':
        return {
          ...common,
          label: copy.birthMonth.label,
          hint: copy.birthMonth.hint,
          maxLength: 2,
        };
      case 'spouse_or_partner':
        return {
          ...common,
          label: copy.spouse.label(taxYear),
          hint: copy.spouse.hint,
          maxLength: 1,
          yesNo: true,
        };
      case 'partner_lived_with':
        return {
          ...common,
          label: copy.partnerLivedWith.label(taxYear),
          hint: copy.partnerLivedWith.hint,
          maxLength: 1,
          yesNo: true,
        };
      case 'parent_of_a_child':
        return {
          ...common,
          label: copy.parent.label,
          hint: copy.parent.hint,
          maxLength: 1,
          yesNo: true,
        };
      case 'partner_net_income':
        return {
          ...common,
          label: copy.partnerNetIncome.label(taxYear),
          hint: copy.partnerNetIncome.hint,
          // Room for the minus sign.
          maxLength: DOLLARS_TEXT_LENGTH + 1,
          decimal: true,
          signed: true,
        };
      case 'partner_working_income':
        return {
          ...common,
          label: copy.partnerWorkingIncome.label(taxYear),
          hint: quebec
            ? copy.partnerWorkingIncomeQuebec.hint
            : copy.partnerWorkingIncome.hint,
          maxLength: DOLLARS_TEXT_LENGTH,
          decimal: true,
        };
      case 'partner_quebec_income':
        return {
          ...common,
          label: copy.partnerQuebecIncome.label(taxYear),
          hint: copy.partnerQuebecIncome.hint,
          maxLength: DOLLARS_TEXT_LENGTH,
          decimal: true,
        };
      case 'rrsp_contributions':
      case 'rrsp_contributions_early':
      case 'rrsp_limit':
      case 'fhsa_contributions': {
        const words = copy[SAVINGS_COPY[field]];
        return {
          ...common,
          label: words.label(taxYear),
          hint: words.hint(taxYear),
          maxLength: DOLLARS_TEXT_LENGTH,
          decimal: true,
        };
      }
      case 'children':
        return {
          ...common,
          label: copy.children.label(taxYear),
          hint: copy.children.hint,
          maxLength: 2,
        };
      case 'solidarity_children':
        return {
          ...common,
          label: copy.solidarityChildren.label(taxYear),
          hint: copy.solidarityChildren.hint,
          maxLength: 2,
        };
      case 'solidarity_shared_custody_children':
        return {
          ...common,
          label: copy.solidaritySharedCustody.label(taxYear),
          hint: copy.solidaritySharedCustody.hint,
          maxLength: 2,
        };
      case 'single_parent_child':
        return {
          ...common,
          label: copy.singleParentChild.label(taxYear),
          hint: copy.singleParentChild.hint,
          maxLength: 1,
          yesNo: true,
        };
      case 'child_custody':
        return {
          ...common,
          label: copy.childCustody.label(taxYear),
          hint: copy.childCustody.hint,
          maxLength: 1,
          yesNo: true,
        };
      case 'single_at_any_time':
        return {
          ...common,
          label: copy.singleAtAnyTime.label(taxYear),
          hint: copy.singleAtAnyTime.hint,
          maxLength: 1,
          yesNo: true,
        };
      case 'eligible_dependant':
        return {
          ...common,
          label: copy.eligibleDependant.label(taxYear),
          hint: copy.eligibleDependant.hint,
          maxLength: 1,
          yesNo: true,
        };
      case 'designated_child':
        return {
          ...common,
          label: copy.designatedChild.label(taxYear),
          hint: copy.designatedChild.hint,
          maxLength: 1,
          yesNo: true,
        };
      case 'months_rent_paid':
        return {
          ...common,
          label: copy.rentMonths.label(taxYear),
          hint: owners ? copy.rentMonthsManitoba.hint : copy.rentMonths.hint,
          maxLength: 2,
        };
      case 'days_lived_in_territory':
        return {
          ...common,
          label: copy.territoryDays.label(taxYear),
          hint: copy.territoryDays.hint,
          maxLength: String(daysInYear(taxYear)).length,
        };
      case 'days_at_address':
        return {
          ...common,
          label: copy.daysAtAddress.label(taxYear),
          hint: copy.daysAtAddress.hint,
          maxLength: String(daysInYear(taxYear)).length,
        };
      case 'rent_paid':
        return {
          ...common,
          label: copy.rentPaid.label(taxYear),
          hint: copy.rentPaid.hint,
          maxLength: DOLLARS_TEXT_LENGTH,
          decimal: true,
        };
      case 'school_taxes_paid':
        return {
          ...common,
          label: copy.schoolTaxes.label(taxYear),
          hint: copy.schoolTaxes.hint,
          maxLength: DOLLARS_TEXT_LENGTH,
          decimal: true,
        };
      case 'homeowner_credit_advance':
        return {
          ...common,
          label: copy.taxAdvance.label,
          hint: copy.taxAdvance.hint,
          maxLength: DOLLARS_TEXT_LENGTH,
          decimal: true,
        };
    }
  }
}
