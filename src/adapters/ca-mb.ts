import { strings } from '../strings';
import { adaptCanadian, type ProvincialLine } from './ca-federal';
import {
  CHILDREN,
  DAYS_AT_ADDRESS,
  HOMEOWNER_CREDIT_ADVANCE,
  MONTHS_RENT_PAID,
  RENT_PAID,
  SCHOOL_TAXES_PAID,
  SHARED_QUESTIONS,
} from './questions';
import type { JurisdictionAdapter } from './types';

/** Manitoba's own lines; the federal rows come from `ca-federal.ts`. */
const MANITOBA: ProvincialLine = {
  wanted: { form: 'ca-mb/mb428', label: 'mb428_manitoba_tax_line_82' },
  id: 'manitoba-tax',
  text: {
    cpp2Zero: strings.adapters.caMb.cpp2Zero,
    tax: strings.adapters.caMb.manitobaTax,
    totalTax: strings.adapters.caMb.totalTax,
  },
};

export const caMbAdapter: JurisdictionAdapter = {
  jurisdictionCode: 'CA-MB',
  questions: [
    ...SHARED_QUESTIONS,
    CHILDREN,
    RENT_PAID,
    MONTHS_RENT_PAID,
    SCHOOL_TAXES_PAID,
    HOMEOWNER_CREDIT_ADVANCE,
    DAYS_AT_ADDRESS,
  ],
  leavesClaimedChildOutOfCount: true,
  // Manitoba's months of rent are its own line of the renters credit.
  answerNames: {
    months_rent_paid: ['ca-mb/mb479_months_rented_line_37'],
    children: ['ca-mb/mb479_dependent_children_number_line_16'],
  },
  adapt: (response) => adaptCanadian(response, MANITOBA),
};
