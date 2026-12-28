import {
  dollarsText,
  isNegativeDollars,
  signedDollarsText,
} from './dollarsText';

describe('dollarsText', () => {
  it('keeps a plain amount as text and drops leading zeros and spaces', () => {
    expect(dollarsText(' 9000.50 ')).toBe('9000.50');
    expect(dollarsText('0015')).toBe('15');
    expect(dollarsText('0')).toBe('0');
    expect(dollarsText('0.5')).toBe('0.5');
    expect(dollarsText('000000000000015')).toBe('15');
  });

  it('accepts the widest amount: 14 digits and two decimals', () => {
    expect(dollarsText('99999999999999.99')).toBe('99999999999999.99');
  });

  it('refuses anything else', () => {
    for (const text of [
      '',
      '$9000',
      '9,000',
      '9000.505',
      '-5',
      '.5',
      '5.',
      '1e3',
      'lots',
      '100000000000000',
    ]) {
      expect(dollarsText(text), text).toBeNull();
    }
  });
});

describe('signedDollarsText', () => {
  it('keeps a loss with its minus sign and reads minus zero as zero', () => {
    expect(signedDollarsText(' -1200.50 ')).toBe('-1200.50');
    expect(signedDollarsText('-0')).toBe('0');
    expect(signedDollarsText('15000')).toBe('15000');
  });

  it('refuses a bare minus, a space after it and anything not a plain amount', () => {
    for (const text of ['-', '- 5', '--5', '+5', '-.5', '1e3', '']) {
      expect(signedDollarsText(text), text).toBeNull();
    }
  });
});

describe('isNegativeDollars', () => {
  it('is true only for a plain amount with a minus sign in front', () => {
    expect(isNegativeDollars('-5')).toBe(true);
    expect(isNegativeDollars(' -5.50 ')).toBe(true);
    for (const text of ['5', '-', '-abc', '--5', '- 5', '']) {
      expect(isNegativeDollars(text), text).toBe(false);
    }
  });
});
