import { dollarsText } from './dollarsText';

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
