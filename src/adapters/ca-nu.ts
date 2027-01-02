import {
  CHILD_CUSTODY,
  DAYS_LIVED_IN_TERRITORY,
  ELIGIBLE_DEPENDANT,
  SHARED_QUESTIONS,
} from './questions';
import { fallbackResult } from './fallback';
import type { AnswerField, JurisdictionAdapter } from './types';

/** Nunavut has no simple rows yet: the advanced view shows every line. It asks how many days the person lived there, and about custody of a child, which the cost of living supplement for single parents goes by. */
export const caNuAdapter: JurisdictionAdapter = {
  jurisdictionCode: 'CA-NU',
  // The custody question sits with the other children questions.
  questions: [
    ...SHARED_QUESTIONS.flatMap<AnswerField>((field) =>
      field === ELIGIBLE_DEPENDANT ? [CHILD_CUSTODY, field] : [field],
    ),
    DAYS_LIVED_IN_TERRITORY,
  ],
  adapt: fallbackResult,
};
