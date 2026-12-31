import {
  REQUIRED_WHEN_ASKED,
  SENT_FOR_YES,
  type AnswerField,
} from '../adapters';
import type { Answer } from '../api';
import { groupThousands, withUnit } from '../money/format';
import {
  dollarsText,
  isNegativeDollars,
  signedDollarsText,
} from '../money/dollarsText';
import { wholeNumber } from '../money/wholeNumber';
import { strings } from '../strings';

/** What was typed in each optional box; a missing or blank one is not asked. */
export type AnswerTexts = Partial<Record<AnswerField, string>>;

/** The boxes that take dollars; the rest take whole numbers. */
export type MoneyField =
  | 'rent_paid'
  | 'school_taxes_paid'
  | 'homeowner_credit_advance'
  | 'partner_net_income'
  | 'partner_working_income'
  | 'partner_quebec_income'
  | 'rrsp_contributions'
  | 'rrsp_contributions_early'
  | 'rrsp_limit'
  | 'fhsa_contributions';

/**
 * The answers that go in the request, only for boxes that were filled in:
 * whole numbers for years, months and days, and dollars as text like the salary.
 */
export type UsedAnswers = {
  [F in AnswerField]?: F extends MoneyField ? string : number;
};

/** The sentence to show under a box whose answer is not acceptable. */
export type AnswerProblems = Partial<Record<AnswerField, string>>;

const FIRST_BIRTH_YEAR = 1900;
const MONTHS_IN_YEAR = 12;

function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

/** How many days the tax year has: the most days that can be lived in a territory. */
export function daysInYear(year: number): number {
  return isLeapYear(year) ? 366 : 365;
}

const FOUR_DIGITS = /^[0-9]{4}$/;
/** Dollars as text, or the sentence that says why the box is not acceptable (a minus sign has its own). */
function readDollars(text: string): { value: string } | { problem: string } {
  const value = dollarsText(text);
  if (value !== null) return { value };
  const negative = isNegativeDollars(text);
  return {
    problem: negative
      ? strings.optionalQuestions.amountNegative
      : strings.optionalQuestions.amountInvalid,
  };
}

/** A partner's net income: dollars as text, a loss starting with a minus sign. */
function readSignedDollars(
  text: string,
): { value: string } | { problem: string } {
  const value = signedDollarsText(text);
  return value !== null
    ? { value }
    : { problem: strings.optionalQuestions.partnerNetIncome.invalid };
}

/** The copy of each savings box. */
export const SAVINGS_COPY = {
  rrsp_contributions: 'rrspContributions',
  rrsp_contributions_early: 'rrspContributionsEarly',
  rrsp_limit: 'rrspLimit',
  fhsa_contributions: 'fhsaContributions',
} as const;

/** The answer a box holds, or the sentence that says why it is not acceptable. Same limits as the service. */
function readOne(
  field: AnswerField,
  text: string,
  taxYear: number,
): { value: number | string } | { problem: string } {
  const copy = strings.optionalQuestions;
  const value = wholeNumber(text);
  switch (field) {
    case 'rent_paid':
    case 'school_taxes_paid':
    case 'homeowner_credit_advance':
      return readDollars(text);
    case 'partner_working_income': {
      const read = readDollars(text);
      return 'problem' in read
        ? { problem: copy.partnerWorkingIncome.invalid }
        : read;
    }
    case 'rrsp_contributions':
    case 'rrsp_contributions_early':
    case 'rrsp_limit':
    case 'fhsa_contributions': {
      const read = readDollars(text);
      return 'problem' in read
        ? { problem: copy[SAVINGS_COPY[field]].invalid }
        : read;
    }
    case 'partner_quebec_income': {
      const read = readDollars(text);
      return 'problem' in read
        ? { problem: copy.partnerQuebecIncome.invalid }
        : read;
    }
    case 'partner_net_income':
      return readSignedDollars(text);
    case 'children':
      return value === null ? { problem: copy.children.invalid } : { value };
    case 'solidarity_children':
      return value === null
        ? { problem: copy.solidarityChildren.invalid }
        : { value };
    case 'solidarity_shared_custody_children':
      return value === null
        ? { problem: copy.solidaritySharedCustody.invalid }
        : { value };
    case 'birth_year':
      if (value === null || !FOUR_DIGITS.test(text.trim())) {
        return { problem: copy.birthYear.invalid };
      }
      return value < FIRST_BIRTH_YEAR || value > taxYear
        ? { problem: copy.birthYear.outOfRange(taxYear) }
        : { value };
    case 'birth_month':
      return value === null || value < 1 || value > MONTHS_IN_YEAR
        ? { problem: copy.birthMonth.invalid }
        : { value };
    case 'spouse_or_partner':
    case 'partner_lived_with':
    case 'parent_of_a_child':
    case 'eligible_dependant':
    case 'designated_child':
    case 'single_parent_child':
      return value === 0 || value === 1
        ? { value }
        : { problem: copy.yesNoInvalid };
    case 'months_rent_paid':
      return value === null || value > MONTHS_IN_YEAR
        ? { problem: copy.rentMonths.invalid }
        : { value };
    case 'days_lived_in_territory': {
      const most = daysInYear(taxYear);
      return value === null || value < 1 || value > most
        ? { problem: copy.territoryDays.invalid(most) }
        : { value };
    }
    case 'days_at_address': {
      const most = daysInYear(taxYear);
      return value === null || value < 1 || value > most
        ? { problem: copy.daysAtAddress.invalid(most) }
        : { value };
    }
  }
}

/**
 * Reads the boxes the place asks. A blank box is left out of the request, a
 * box the place does not ask is ignored, and a bad one is named in `problems`.
 */
export function readAnswers(
  asked: readonly AnswerField[],
  texts: AnswerTexts,
  taxYear: number,
): { used: UsedAnswers; problems: AnswerProblems } {
  const used: UsedAnswers = {};
  const problems: AnswerProblems = {};
  for (const field of asked) {
    const text = texts[field];
    if (text === undefined || text.trim() === '') {
      // The engine refuses a blank here, so the box is asked for before anything is sent.
      if (REQUIRED_WHEN_ASKED.includes(field))
        problems[field] = strings.optionalQuestions.requiredBox;
      continue;
    }
    const read = readOne(field, text, taxYear);
    if ('problem' in read) problems[field] = read.problem;
    else Object.assign(used, { [field]: read.value });
  }
  return { used, problems };
}

/** Dollars as shown: "9000" is "$9,000", cents kept as typed. */
function shownDollars(amount: string): string {
  return withUnit(groupThousands(amount), strings.fallbackUnit);
}

/** The phrases for the "Based on" line, in a fixed order. */
export function basedOnParts(used: UsedAnswers): string[] {
  const words = strings.optionalQuestions.basedOn;
  const parts: string[] = [];
  if (used.birth_year !== undefined)
    parts.push(words.born(String(used.birth_year)));
  if (used.birth_month !== undefined)
    parts.push(words.bornMonth(used.birth_month));
  if (used.months_rent_paid !== undefined)
    parts.push(words.rentMonths(used.months_rent_paid));
  if (used.days_lived_in_territory !== undefined)
    parts.push(words.territoryDays(used.days_lived_in_territory));
  if (used.rent_paid !== undefined)
    parts.push(words.rentPaid(shownDollars(used.rent_paid)));
  if (used.school_taxes_paid !== undefined)
    parts.push(words.schoolTaxes(shownDollars(used.school_taxes_paid)));
  if (used.homeowner_credit_advance !== undefined)
    parts.push(
      words.creditAdvance(shownDollars(used.homeowner_credit_advance)),
    );
  if (used.days_at_address !== undefined)
    parts.push(words.daysAtAddress(used.days_at_address));
  if (used.spouse_or_partner !== undefined)
    parts.push(words.spouse(used.spouse_or_partner === 1));
  if (used.partner_lived_with !== undefined)
    parts.push(words.partnerLivedWith(used.partner_lived_with === 1));
  if (used.parent_of_a_child !== undefined)
    parts.push(words.parent(used.parent_of_a_child === 1));
  if (used.partner_net_income !== undefined)
    parts.push(words.partnerNetIncome(shownDollars(used.partner_net_income)));
  if (used.partner_working_income !== undefined)
    parts.push(
      words.partnerWorkingIncome(shownDollars(used.partner_working_income)),
    );
  if (used.partner_quebec_income !== undefined)
    parts.push(
      words.partnerQuebecIncome(shownDollars(used.partner_quebec_income)),
    );
  if (used.rrsp_contributions !== undefined)
    parts.push(words.rrspContributions(shownDollars(used.rrsp_contributions)));
  if (used.rrsp_contributions_early !== undefined)
    parts.push(
      words.rrspContributionsEarly(shownDollars(used.rrsp_contributions_early)),
    );
  if (used.rrsp_limit !== undefined)
    parts.push(words.rrspLimit(shownDollars(used.rrsp_limit)));
  if (used.fhsa_contributions !== undefined)
    parts.push(words.fhsaContributions(shownDollars(used.fhsa_contributions)));
  if (used.children !== undefined) parts.push(words.children(used.children));
  if (used.solidarity_children !== undefined)
    parts.push(words.solidarityChildren(used.solidarity_children));
  if (used.solidarity_shared_custody_children !== undefined)
    parts.push(
      words.solidaritySharedCustodyChildren(
        used.solidarity_shared_custody_children,
      ),
    );
  if (used.single_parent_child !== undefined)
    parts.push(words.singleParentChild(used.single_parent_child === 1));
  if (used.eligible_dependant !== undefined)
    parts.push(words.eligibleDependant(used.eligible_dependant === 1));
  if (used.designated_child !== undefined)
    parts.push(words.designatedChild(used.designated_child === 1));
  return parts;
}

/**
 * The text sent for an answer: what the adapters' table says for a yes
 * (`SENT_FOR_YES`), else the answer as typed.
 */
function sentValue(field: AnswerField, used: UsedAnswers): string | undefined {
  const value = used[field];
  if (value === undefined) return undefined;
  const forYes = SENT_FOR_YES[field];
  if (forYes !== undefined) return value === 1 ? forYes : undefined;
  return String(value);
}

/**
 * The answers as they are sent. Where the form leaves the child claimed as an
 * eligible dependant out of the dependent children count, the person enters all
 * their children and one fewer is sent after a Yes to the single parent
 * question, never below 0. A blank count stays blank.
 */
function sentAnswers(
  asked: readonly AnswerField[],
  used: UsedAnswers,
  leavesClaimedChildOutOfCount: boolean,
): UsedAnswers {
  let sent = used;
  // A blank partner working income counts as the partner's income entered above (0 if a loss).
  const net = used.partner_net_income;
  if (
    asked.includes('partner_working_income') &&
    used.partner_working_income === undefined &&
    net !== undefined
  )
    sent = {
      ...sent,
      partner_working_income: isNegativeDollars(net) ? '0' : net,
    };
  if (
    leavesClaimedChildOutOfCount &&
    asked.includes('single_parent_child') &&
    used.single_parent_child === 1 &&
    used.children !== undefined
  )
    sent = { ...sent, children: Math.max(used.children - 1, 0) };
  return sent;
}

/**
 * The `answers` list of the request: one entry per engine input an answer
 * sets, the value as text. Empty when nothing was answered. The partner's
 * income is asked, and so sent, only after a yes to the partner question.
 */
export function requestAnswers(
  asked: readonly AnswerField[],
  used: UsedAnswers,
  namesOf: (field: AnswerField) => readonly string[],
  leavesClaimedChildOutOfCount = false,
): Answer[] {
  const sent = sentAnswers(asked, used, leavesClaimedChildOutOfCount);
  return asked.flatMap((field) => {
    const value = sentValue(field, sent);
    return value === undefined
      ? []
      : namesOf(field).map((name) => ({ name, value }));
  });
}
