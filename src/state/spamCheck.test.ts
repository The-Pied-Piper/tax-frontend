import { spamReason } from './spamCheck';

// The same cases as the feedback service's tests, so the two stay in step.
describe('spamReason', () => {
  it.each([
    'Thank you, the calculator saved me an hour.',
    'Le taux marginal pour 70 000 $ semble faux sur la page du Québec.',
    'Mi sueldo de 70000 no coincide con la calculadora, ¿pueden revisarlo?',
    '你好，安大略省的税率页面有一个错误。',
    'Two links are fine: https://example.com/a and https://example.com/b',
    'Line one\nLine two\r\nLine three',
    'Wow... that is a lot of tax!!!',
    'The rate is 5.05% then 9.15% then 11.16%.',
    'Je travaille chez Casino, le supermarché.',
    'Thank you. Thank you.',
    'Merci\n------------\nbonjour',
    'Il y a 100000000000 euros de différence',
    'Awww.. thanks, see www.example.com and http://a.example',
  ])('lets ordinary text through: %s', (text) => {
    expect(spamReason(text)).toBeNull();
  });

  it('refuses more than two links', () => {
    expect(
      spamReason('see http://a.example http://b.example www.c.example'),
    ).toBe('Please remove the links and try again.');
  });

  it('allows exactly two links', () => {
    expect(spamReason('http://a.example and http://b.example')).toBeNull();
  });

  it.each(['12345 67890', '!!! ??? ...', '     ', '💰💰💰'])(
    'refuses text with no letters: %j',
    (text) => {
      expect(spamReason(text)).toBe('Please write your message in words.');
    },
  );

  it('refuses one character repeated many times, and allows one run just under the limit', () => {
    expect(spamReason('Hello aaaaaaaaaaaa there')).toContain('repeated');
    expect(spamReason('Hello aaaaaaaaa there')).toBeNull();
  });

  it('refuses one word repeated many times, and allows a run just under the limit', () => {
    expect(spamReason('buy '.repeat(9))).toContain('repeated');
    expect(spamReason('very '.repeat(7) + 'good')).toBeNull();
  });

  it('refuses a word repeated in another script', () => {
    expect(spamReason('déjà '.repeat(9))).toContain('repeated');
  });

  it('refuses the same text twice in a row', () => {
    const block = 'The rate on the Ontario page is wrong.';
    expect(spamReason(`${block} ${block}`)).toContain('same message twice');
    expect(spamReason(`${block}\n\n${block}`)).toContain('same message twice');
  });

  it('lets through text that only shares a sentence', () => {
    expect(
      spamReason('The rate is wrong. Also the rate is wrong for Alberta.'),
    ).toBeNull();
  });

  it.each([
    'Best Online Casino bonuses here',
    'We offer SEO services for your site',
    'free crypto signals daily',
    'BUY FOLLOWERS cheap',
    'cheap viagra',
  ])('refuses an obvious spam phrase: %s', (text) => {
    expect(spamReason(text)).toContain('advertisement');
  });

  it('lets through a spam phrase inside a longer word', () => {
    expect(spamReason('The seoul office has a casinoesque lobby')).toBeNull();
  });

  it('judges a long whitespace-padded text quickly', () => {
    const padded = 'a' + ' '.repeat(3998) + 'b';
    const started = Date.now();
    expect(spamReason(padded)).toBeNull();
    expect(Date.now() - started).toBeLessThan(1000);
  });
});
