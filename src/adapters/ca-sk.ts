import { strings } from '../strings';
import { adaptCanadian, type ProvincialLine } from './ca-federal';
import { CHILDREN, SHARED_QUESTIONS } from './questions';
import type { JurisdictionAdapter } from './types';

/** Saskatchewan's own lines; the federal rows come from `ca-federal.ts`. */
const SASKATCHEWAN: ProvincialLine = {
  wanted: { form: 'ca-sk/sk428', label: 'sk428_saskatchewan_tax_line_82' },
  id: 'saskatchewan-tax',
  text: {
    cpp2Zero: strings.adapters.caSk.cpp2Zero,
    tax: strings.adapters.caSk.saskatchewanTax,
    totalTax: strings.adapters.caSk.totalTax,
  },
};

export const caSkAdapter: JurisdictionAdapter = {
  jurisdictionCode: 'CA-SK',
  questions: [...SHARED_QUESTIONS, CHILDREN],
  leavesClaimedChildOutOfCount: true,
  answerNames: { children: ['ca-sk/sk428_dependent_children_number_line_18'] },
  adapt: (response) => adaptCanadian(response, SASKATCHEWAN),
};
