import { CHILDREN, SHARED_QUESTIONS } from './questions';
import { fallbackResult } from './fallback';
import type { JurisdictionAdapter } from './types';

/** Prince Edward Island has no simple rows yet: the advanced view shows every line. It asks how many children the person had. */
export const caPeAdapter: JurisdictionAdapter = {
  jurisdictionCode: 'CA-PE',
  questions: [...SHARED_QUESTIONS, CHILDREN],
  leavesClaimedChildOutOfCount: true,
  answerNames: { children: ['ca-pe/pe428_dependent_children_number_line_80'] },
  adapt: fallbackResult,
};
