// Not arithmetic: checks a typed dollar amount and keeps it as text, for the
// optional answers the service takes as money strings (up to two decimals, below 1e15).
const DOLLARS = /^([0-9]+)(\.[0-9]{1,2})?$/;
const MOST_WHOLE_DIGITS = 14;

/** The longest dollar text: the most digits, a point and two decimals. */
export const DOLLARS_TEXT_LENGTH = MOST_WHOLE_DIGITS + 3;

/** The amount the text spells (plain digits, up to two decimals, no leading zeros), or null. Never a number. */
export function dollarsText(text: string): string | null {
  const match = DOLLARS.exec(text.trim());
  if (!match) return null;
  const whole = (match[1] ?? '').replace(/^0+(?=[0-9])/, '');
  return whole.length > MOST_WHOLE_DIGITS ? null : `${whole}${match[2] ?? ''}`;
}

/** Like `dollarsText`, but a loss may start with a minus sign. "-0" is read as "0". */
export function signedDollarsText(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed.startsWith('-')) return dollarsText(trimmed);
  const rest = trimmed.slice(1);
  if (rest !== rest.trim()) return null;
  const value = dollarsText(rest);
  if (value === null) return null;
  return /^0(\.0+)?$/.test(value) ? value : `-${value}`;
}

/** True when the text is a plain amount with a minus sign in front: a negative where the box takes zero or more. */
export function isNegativeDollars(text: string): boolean {
  const trimmed = text.trim();
  return (
    trimmed.startsWith('-') &&
    dollarsText(trimmed.slice(1)) !== null &&
    !/^-\s/.test(trimmed)
  );
}
