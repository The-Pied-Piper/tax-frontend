import type { AnswerField } from './types';

/** The optional questions, each defined once; an adapter lists the ones it asks. */
export const BIRTH_YEAR = 'birth_year' satisfies AnswerField;
export const MONTHS_RENT_PAID = 'months_rent_paid' satisfies AnswerField;
export const DAYS_LIVED_IN_TERRITORY =
  'days_lived_in_territory' satisfies AnswerField;

/** Asked of every jurisdiction. */
export const SHARED_QUESTIONS: readonly AnswerField[] = [BIRTH_YEAR];
