import { DAYS_LIVED_IN_TERRITORY, SHARED_QUESTIONS } from './questions';
import { fallbackResult } from './fallback';
import type { JurisdictionAdapter } from './types';

/** Nunavut has no simple rows yet: the advanced view shows every line. It asks how many days the person lived there. */
export const caNuAdapter: JurisdictionAdapter = {
  jurisdictionCode: 'CA-NU',
  questions: [...SHARED_QUESTIONS, DAYS_LIVED_IN_TERRITORY],
  adapt: fallbackResult,
};
