// Not money: the one place a typed whole number becomes a number, for the
// optional answers (a year, months, days) that the service takes as integers.
// It lives here because this folder is the only one allowed to parse numbers.
const DIGITS = /^[0-9]{1,9}$/;

/** The number the text spells (plain digits only, surrounding spaces ignored), or null. */
export function wholeNumber(text: string): number | null {
  const trimmed = text.trim();
  return DIGITS.test(trimmed) ? Number(trimmed) : null;
}
