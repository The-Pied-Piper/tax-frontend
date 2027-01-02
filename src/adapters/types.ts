import type { ComputeTakeHomeCalculationResponse, Unit } from '../api';

/** Money is always text, exactly as the API sent it. */
export type Amount = string;

export type { Unit };

/** One line of the simple breakdown: a name, its help text and an amount. */
export interface DisplayRow {
  /** Stable key within one result. */
  id: string;
  name: string;
  /** Explanation shown in the "?" bubble. */
  help: string;
  amount: Amount;
  /** The unit the API sent for the amount; null for a bare number. */
  unit: Unit | null;
  /** Heading the row is listed under (for example "Pension"). Rows without one are listed last, unheaded. */
  group?: string;
}

/** One line of the advanced view, as the engine returned it. */
export interface AdvancedLine {
  /** The API's display name when it has one, otherwise a readable label. */
  label: string;
  /** What the form prints beside the figure; null for a step the form does not print. */
  reference: string | null;
  amount: Amount | null;
  /** The unit the API sent for this line; null for a bare number. */
  unit: Unit | null;
  /** The API's explanation of how the figure was worked out, as sent. */
  detail: string;
  /** True when the API gave the line its own name; false when the label is "Line N". */
  named: boolean;
}

/** All lines of the forms that share one title, in the order the API returned them. */
export interface AdvancedGroup {
  /** Form identifier, as the API sent it. */
  form: string;
  /** The API's title of the form; parts with the same title are one group. */
  name: string;
  /** The id of the form's page, or null for a form with no page. */
  page: string | null;
  lines: AdvancedLine[];
}

/** Sentences a jurisdiction words itself where the shared ones name the Canada Pension Plan. */
export interface Wording {
  /** Help text of the three answer-card rows; the row names stay shared. */
  answer: { takenOff: string; averageRate: string; marginalRate: string };
  pageText: {
    description(
      salary: string,
      place: string,
      year: number,
      takeHome: string,
    ): string;
    paragraph(
      salary: string,
      place: string,
      year: number,
      takeHome: string,
      takenOff: string,
      averageRate: string,
      marginalRate: string,
    ): string;
  };
}

/** One credit or benefit of the card under the take-home card. */
export interface BenefitRow {
  /** Stable key within one card: the engine's title. */
  id: string;
  /** The name the card shows. */
  name: string;
  /** How the part is claimed, in words; null for a part this site has no words for. */
  claimed: string | null;
  /** Yearly amount, as the API sent it. */
  amount: Amount;
  unit: Unit;
}

/** The credits and benefits card: parts above $0 in the lists, parts at $0 in one closed disclosure. */
export interface BenefitsView {
  /** Parts of the return's own list above $0, in the engine's order. */
  returnRows: BenefitRow[];
  /** The exact sum of `returnRows`, when there is more than one; null otherwise. */
  returnTotal: { amount: Amount; unit: Unit } | null;
  /** Parts paid outside the return, above $0. */
  otherRows: BenefitRow[];
  /** Every part of either list at $0.00. */
  zeroRows: BenefitRow[];
}

/** What an adapter returns for one calculation. */
export interface AdapterOutput {
  /** The response's top-level unit, for salary, deductions and take-home. */
  unit: Unit;
  /** Simple breakdown rows, in display order. */
  rows: DisplayRow[];
  /** Summary rows shown after `rows` (for example the total taken off). */
  totals: DisplayRow[];
  /** Every trace line, grouped by form. */
  advanced: AdvancedGroup[];
  /** The jurisdiction's own sentences; left out, the shared wording is used. */
  wording?: Wording;
}

/** What the page shows for one calculation: the adapter's output and the credits and benefits card. */
export interface AdaptedResult extends AdapterOutput {
  benefits: BenefitsView;
}

/** Turns one jurisdiction's API response into display rows. */
export interface JurisdictionAdapter {
  /** The `jurisdiction_code` this adapter handles. */
  jurisdictionCode: string;
  /**
   * Years this adapter handles. Leave out when the same labels apply to every
   * year; set it when labels change between years.
   */
  years?: readonly number[];
  /** The optional answers this jurisdiction asks; left out, only the shared ones (`SHARED_QUESTIONS`). */
  questions?: readonly AnswerField[];
  /**
   * The ages at which the birth month matters for pension plan payments, which
   * start the month after you turn 18 and stop after the month you turn 70.
   * Left out, both. Québec's plan has no stop at 70.
   */
  birthMonthAges?: readonly number[];
  /**
   * Set where the form leaves the child claimed as an eligible dependant out of
   * the dependent children count. The site then takes one off the count after a
   * Yes to the single parent question. Left out, the count is sent as given.
   */
  leavesClaimedChildOutOfCount?: boolean;
  /** Engine input names that differ from the shared ones (`ENGINE_NAMES`), by answer. */
  answerNames?: Partial<Record<AnswerField, readonly string[]>>;
  /**
   * Other engine inputs a Yes to a question also answers, each sent as 1.
   * Used where a form line has its own yes or no input for what the question
   * already asks.
   */
  alsoYes?: Partial<Record<AnswerField, readonly string[]>>;
  adapt(response: ComputeTakeHomeCalculationResponse): AdapterOutput;
}

/**
 * An optional answer a jurisdiction takes beside the salary, named as the
 * service names it. A jurisdiction lists the ones it asks in `questions`.
 */
export type AnswerField =
  | 'birth_year'
  | 'birth_month'
  | 'months_rent_paid'
  | 'days_lived_in_territory'
  | 'rent_paid'
  | 'school_taxes_paid'
  | 'homeowner_credit_advance'
  | 'days_at_address'
  | 'spouse_or_partner'
  | 'parent_of_a_child'
  | 'partner_lived_with'
  | 'partner_net_income'
  | 'partner_working_income'
  | 'partner_quebec_income'
  | 'rrsp_contributions'
  | 'rrsp_contributions_early'
  | 'rrsp_limit'
  | 'fhsa_contributions'
  | 'children'
  | 'solidarity_children'
  | 'solidarity_shared_custody_children'
  | 'single_parent_child'
  | 'eligible_dependant'
  | 'designated_child';
