import type { AnswerField } from '../adapters';
import { strings } from '../strings';
import { daysInYear, type AnswerProblems, type AnswerTexts } from './answers';

/** The groups of the home questions, one per answer of "Do you rent or own your home?". */
export type HomeGroup = 'rent' | 'own';

/** The answer to "Do you rent or own your home?"; Other asks no home question. Never sent. */
export type HomeChoice = HomeGroup | 'other';

/** The choice a form starts with. */
export const DEFAULT_HOME_CHOICE: HomeChoice = 'other';

const GROUPS: Partial<Record<AnswerField, HomeGroup>> = {
  rent_paid: 'rent',
  months_rent_paid: 'rent',
  school_taxes_paid: 'own',
  homeowner_credit_advance: 'own',
  days_at_address: 'own',
};

/** Only a place that asks owners' questions too groups its home questions, so British Columbia's single rent box stays plain. */
function groupsHome(asked: readonly AnswerField[]): boolean {
  return asked.includes('school_taxes_paid');
}

/**
 * The boxes still in play for a home choice: a place that asks owners' questions
 * too keeps only the group chosen (none for Other); every other box stays.
 */
export function visibleFields(
  asked: readonly AnswerField[],
  home: HomeChoice,
): AnswerField[] {
  if (!groupsHome(asked)) return [...asked];
  return asked.filter((f) => GROUPS[f] === undefined || GROUPS[f] === home);
}

/** A hint longer than this many characters is folded into closed help. */
const LONG_HINT = 160;

/** The widest dollar text: 14 digits, a point and two decimals. */
const DOLLARS_LENGTH = 17;

/** One optional box, with its words, as the form draws it. */
export type QuestionView = {
  field: AnswerField;
  label: string;
  hint: string;
  value: string;
  /** The longest text the box takes. */
  maxLength: number;
  /** Dollar boxes take decimals; the others whole numbers. */
  decimal?: boolean;
  /** True when the hint is long enough to show as closed help under the box rather than a line. */
  foldHint?: boolean;
  /** The home group the box belongs to, when its place groups its home questions. */
  group?: HomeGroup;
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
  const grouped = groupsHome(asked);
  return asked.map((field): QuestionView => {
    const view = viewOf(field);
    return view.hint.length > LONG_HINT ? { ...view, foldHint: true } : view;
  });

  function viewOf(field: AnswerField): QuestionView {
    const common = {
      field,
      value: texts[field] ?? '',
      problem: problems[field] ?? null,
      ...(grouped && GROUPS[field] ? { group: GROUPS[field] } : {}),
    };
    switch (field) {
      case 'birth_year':
        return {
          ...common,
          label: copy.birthYear.label,
          hint: copy.birthYear.hint,
          maxLength: 4,
        };
      case 'months_rent_paid':
        return {
          ...common,
          label: copy.rentMonths.label(taxYear),
          hint: grouped ? copy.rentMonthsManitoba.hint : copy.rentMonths.hint,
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
          maxLength: DOLLARS_LENGTH,
          decimal: true,
        };
      case 'school_taxes_paid':
        return {
          ...common,
          label: copy.schoolTaxes.label(taxYear),
          hint: copy.schoolTaxes.hint,
          maxLength: DOLLARS_LENGTH,
          decimal: true,
        };
      case 'homeowner_credit_advance':
        return {
          ...common,
          label: copy.taxAdvance.label,
          hint: copy.taxAdvance.hint,
          maxLength: DOLLARS_LENGTH,
          decimal: true,
        };
    }
  }
}
