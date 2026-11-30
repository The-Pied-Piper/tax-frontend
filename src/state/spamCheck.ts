// The same rules as the feedback service, so a person is told before sending what the service
// would refuse. A pure function of the text, applied the same to every field. Nothing judges by
// language: letters of any script count, and only the short list of advertising phrases looks at words.

export const MAX_LINKS = 2;
export const MAX_CHARACTER_RUN = 10;
export const MAX_WORD_RUN = 8;
export const MIN_DOUBLED_BLOCK = 20;

// A word is letters, digits and underscore of any script; `\b` only knows ASCII, so the edges are spelled out.
const WORD = '[\\p{L}\\p{N}_]';
const START = `(?<!${WORD})`;
const END = `(?!${WORD})`;

const LINK = new RegExp(`https?://|${START}www\\.`, 'giu');
// A letter (or ! ? $) repeated; digits and rules like "-----" are ordinary text.
const CHARACTER_RUN = new RegExp(
  `(\\p{L}|[!?$])\\1{${(MAX_CHARACTER_RUN - 1).toString()},}`,
  'u',
);
const WORD_RUN = new RegExp(
  `${START}(${WORD}+)(?:\\s+\\1${END}){${(MAX_WORD_RUN - 1).toString()},}`,
  'iu',
);
const PHRASES = new RegExp(
  `${START}(?:` +
    [
      'online\\s+casinos?',
      'casino\\s+bonus(?:es)?',
      'online\\s+betting',
      'crypto\\s+signals?',
      'bitcoin\\s+doubler',
      'forex\\s+signals?',
      'buy\\s+(?:followers|likes|backlinks)',
      'seo\\s+(?:services|packages|ranking)',
      'guaranteed\\s+(?:ranking|traffic)',
      'viagra',
      'cialis',
      'payday\\s+loans?',
      'work\\s+from\\s+home\\s+and\\s+earn',
    ].join('|') +
    `)${END}`,
  'iu',
);

/** The whole text is one block, of at least MIN_DOUBLED_BLOCK characters, written out twice. */
function writtenTwice(text: string): boolean {
  const words = Array.from(text.trim().split(/\s+/).join(' '));
  const length = words.length;
  const half = Math.floor(length / 2);
  if (half < MIN_DOUBLED_BLOCK) return false;
  const first = words.slice(0, half).join('');
  if (length % 2 === 1) {
    return words[half] === ' ' && first === words.slice(half + 1).join('');
  }
  return first === words.slice(half).join('');
}

/** Why the text looks like spam, in plain words, or null when it does not. */
export function spamReason(text: string): string | null {
  if ((text.match(LINK) ?? []).length > MAX_LINKS) {
    return 'Please remove the links and try again.';
  }
  if (!/\p{L}/u.test(text)) return 'Please write your message in words.';
  if (CHARACTER_RUN.test(text) || WORD_RUN.test(text)) {
    return 'Please remove the repeated characters or words and try again.';
  }
  if (writtenTwice(text)) {
    return 'This looks like the same message twice. Please send it once.';
  }
  if (PHRASES.test(text)) {
    return 'This looks like an advertisement, which we cannot accept here.';
  }
  return null;
}
