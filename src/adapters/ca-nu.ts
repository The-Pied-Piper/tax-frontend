import {
  CHILD_CUSTODY,
  DAYS_LIVED_IN_TERRITORY,
  SHARED_QUESTIONS,
  SINGLE_AT_ANY_TIME,
} from './questions';
import { fallbackResult } from './fallback';
import type { JurisdictionAdapter } from './types';

/** Nunavut has no simple rows yet: the advanced view shows every line. It asks how many days the person lived there, and, for the cost of living supplement for single parents, about custody of a child and being single earlier in the year. */
export const caNuAdapter: JurisdictionAdapter = {
  jurisdictionCode: 'CA-NU',
  questions: [
    ...SHARED_QUESTIONS,
    CHILD_CUSTODY,
    SINGLE_AT_ANY_TIME,
    DAYS_LIVED_IN_TERRITORY,
  ],
  adapt: fallbackResult,
};
