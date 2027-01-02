import { DAYS_LIVED_IN_TERRITORY, SHARED_QUESTIONS } from './questions';
import { fallbackResult } from './fallback';
import type { JurisdictionAdapter } from './types';

/** Nunavut has no simple rows yet: the advanced view shows every line. It asks how many days the person lived there. */
export const caNuAdapter: JurisdictionAdapter = {
  jurisdictionCode: 'CA-NU',
  questions: [...SHARED_QUESTIONS, DAYS_LIVED_IN_TERRITORY],
  // The cost of living supplement for single parents (NU479 line 13) asks
  // about custody of a child on its own input.
  alsoYes: { single_parent_child: ['ca-nu/nu479_custody_of_a_child'] },
  adapt: fallbackResult,
};
