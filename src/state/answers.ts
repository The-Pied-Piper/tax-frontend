import type { AnswerField } from '../adapters';
import { groupThousands, withUnit } from '../money/format';
import { wholeNumber } from '../money/wholeNumber';
import { strings } from '../strings';

/** What was typed in each optional box; a missing or blank one is not asked. */
export type AnswerTexts = Partial<Record<AnswerField, string>>;

/** The boxes that take dollars; the rest take whole numbers. */
export type MoneyField =
  'rent_paid' | 'school_taxes_paid' | 'homeowner_credit_advance';

export function isMoneyField(field: AnswerField): field is MoneyField {
  return (
    field === 'rent_paid' ||
    field === 'school_taxes_paid' ||
    field === 'homeowner_credit_advance'
  );
}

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
// Up to two decimals and below 1e15, as the service takes dollars.
const DOLLARS = /^[0-9]{1,14}(\.[0-9]{1,2})?$/;

/** The dollars a box holds as text (never a number), without leading zeros, or null. */
function dollars(text: string): string | null {
  const trimmed = text.trim();
  return DOLLARS.test(trimmed) ? trimmed.replace(/^0+(?=[0-9])/, '') : null;
}

/** The answer a box holds, or the sentence that says why it is not acceptable. Same limits as the service. */
function readOne(
  field: AnswerField,
  text: string,
  taxYear: number,
): { value: number | string } | { problem: string } {
  const copy = strings.optionalQuestions;
  if (isMoneyField(field)) {
    const value = dollars(text);
    return value === null ? { problem: copy.dollars.invalid } : { value };
  }
  const value = wholeNumber(text);
  switch (field) {
    case 'birth_year':
      if (value === null || !FOUR_DIGITS.test(text.trim())) {
        return { problem: copy.birthYear.invalid };
      }
      return value < FIRST_BIRTH_YEAR || value > taxYear
        ? { problem: copy.birthYear.outOfRange(taxYear) }
        : { value };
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
    if (text === undefined || text.trim() === '') continue;
    const read = readOne(field, text, taxYear);
    if ('problem' in read) problems[field] = read.problem;
    else Object.assign(used, { [field]: read.value });
  }
  return { used, problems };
}

/** Dollars as shown: "9000" is "$9,000", cents kept as typed. */
function dollarsText(amount: string): string {
  return withUnit(groupThousands(amount), strings.fallbackUnit);
}

/** The phrases for the "Based on" line, in a fixed order. */
export function basedOnParts(used: UsedAnswers): string[] {
  const words = strings.optionalQuestions.basedOn;
  const parts: string[] = [];
  if (used.birth_year !== undefined)
    parts.push(words.born(String(used.birth_year)));
  if (used.months_rent_paid !== undefined)
    parts.push(words.rentMonths(used.months_rent_paid));
  if (used.days_lived_in_territory !== undefined)
    parts.push(words.territoryDays(used.days_lived_in_territory));
  if (used.rent_paid !== undefined)
    parts.push(words.rentPaid(dollarsText(used.rent_paid)));
  if (used.school_taxes_paid !== undefined)
    parts.push(words.schoolTaxes(dollarsText(used.school_taxes_paid)));
  if (used.homeowner_credit_advance !== undefined)
    parts.push(words.creditAdvance(dollarsText(used.homeowner_credit_advance)));
  if (used.days_at_address !== undefined)
    parts.push(words.daysAtAddress(used.days_at_address));
  return parts;
}
