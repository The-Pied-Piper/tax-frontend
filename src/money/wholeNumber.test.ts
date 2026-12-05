import { wholeNumber } from './wholeNumber';

describe('wholeNumber', () => {
  it('reads plain digits, ignoring surrounding spaces', () => {
    expect(wholeNumber('1958')).toBe(1958);
    expect(wholeNumber(' 12 ')).toBe(12);
    expect(wholeNumber('0')).toBe(0);
    expect(wholeNumber('007')).toBe(7);
  });

  it('refuses anything else', () => {
    for (const text of ['', ' ', '-1', '1.5', '1e3', '12a', '1 2', '+5']) {
      expect(wholeNumber(text), text).toBeNull();
    }
  });

  it('refuses a number too long to be a year, month or day', () => {
    expect(wholeNumber('1234567890')).toBeNull();
  });
});
