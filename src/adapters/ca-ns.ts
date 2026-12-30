import { CHILDREN, SHARED_QUESTIONS } from './questions';
import { fallbackResult } from './fallback';
import type { JurisdictionAdapter } from './types';

/** Nova Scotia has no simple rows yet: the advanced view shows every line. It asks how many children the person had. */
export const caNsAdapter: JurisdictionAdapter = {
  jurisdictionCode: 'CA-NS',
  questions: [...SHARED_QUESTIONS, CHILDREN],
  leavesClaimedChildOutOfCount: true,
  answerNames: { children: ['ca-ns/ns428_dependent_children_number_line_75'] },
  adapt: fallbackResult,
};
