import { DAYS_LIVED_IN_TERRITORY, SHARED_QUESTIONS } from './questions';
import { fallbackResult } from './fallback';
import type { JurisdictionAdapter } from './types';

/** the Northwest Territories has no simple rows yet: the advanced view shows every line. It asks how many days the person lived there. */
export const caNtAdapter: JurisdictionAdapter = {
  jurisdictionCode: 'CA-NT',
  questions: [...SHARED_QUESTIONS, DAYS_LIVED_IN_TERRITORY],
  adapt: fallbackResult,
};
