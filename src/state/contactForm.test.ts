import {
  characterCount,
  CONTACT_KINDS,
  contactBody,
  contactFields,
  fieldOfApiName,
  isRequired,
  removalBody,
  validateContact,
  validateRemoval,
} from './contactForm';
import { strings } from '../strings';

const names = strings.contactPage.fieldNames;
const emailNeeded = strings.contactPage.emailRequiredReason;
const check = (kind: Parameters<typeof validateContact>[0], values = {}) =>
  validateContact(kind, values, names, emailNeeded);

describe('the fields of each kind', () => {
  it('are the table of the ticket, the email always last', () => {
    expect(
      Object.fromEntries(
        CONTACT_KINDS.map((kind) => [
          kind,
          contactFields(kind).map((field) => field.api),
        ]),
      ),
    ).toEqual({
      bug: ['message', 'page_address', 'email'],
      improvement: ['message', 'benefit', 'email'],
      content: ['message', 'organisation', 'where_it_appears', 'email'],
      general: ['message', 'email'],
    });
  });

  it('carry the limits of the service', () => {
    const limits = Object.fromEntries(
      CONTACT_KINDS.flatMap((kind) =>
        contactFields(kind).map((field) => [field.api, field.max]),
      ),
    );
    expect(limits).toEqual({
      message: 4000,
      page_address: 500,
      benefit: 500,
      organisation: 200,
      where_it_appears: 500,
      email: 254,
    });
  });

  it('require the message, and the email only to use our content', () => {
    for (const kind of CONTACT_KINDS) {
      expect(isRequired(kind, 'message')).toBe(true);
      expect(isRequired(kind, 'email')).toBe(kind === 'content');
      expect(isRequired(kind, 'pageAddress')).toBe(false);
    }
  });
});

describe('contactBody', () => {
  it('sends only what was filled in, trimmed, and the trap field as it stands', () => {
    expect(
      contactBody(
        'bug',
        { message: '  It is wrong  ', pageAddress: '   ', email: '' },
        '',
      ),
    ).toEqual({ message: 'It is wrong', website: '' });
  });

  it('names each field as the service does', () => {
    expect(
      contactBody(
        'content',
        {
          message: 'Quote a figure',
          organisation: 'A paper',
          whereItAppears: 'https://example.com/a',
          email: 'a@b.ca',
        },
        'x',
      ),
    ).toEqual({
      message: 'Quote a figure',
      organisation: 'A paper',
      where_it_appears: 'https://example.com/a',
      email: 'a@b.ca',
      website: 'x',
    });
  });

  it('leaves out a value typed into a field the kind does not have', () => {
    expect(
      contactBody('general', { message: 'Hi', benefit: 'unused' }, ''),
    ).toEqual({ message: 'Hi', website: '' });
  });
});

describe('validateContact', () => {
  it('asks for the message in every kind, in the service words', () => {
    for (const kind of CONTACT_KINDS) {
      expect(check(kind, { email: 'a@b.ca' }).message).toBe(
        'Please fill in your message.',
      );
    }
  });

  it('asks for an email only to use our content', () => {
    expect(check('content', { message: 'Hello there' }).email).toBe(
      'Please give an email address so we can reply.',
    );
    expect(check('general', { message: 'Hello there' })).toEqual({});
  });

  it('checks the email format, and only when one is given', () => {
    for (const bad of ['plain', 'a@b', 'a b@c.ca', '@b.ca', 'a@@b.ca']) {
      expect(
        check('general', { message: 'Hello', email: bad }).email,
        bad,
      ).toBe('Please check your email address.');
    }
    for (const good of ['a@b.ca', 'first.last@mail.example.org', 'é@ü.ca']) {
      expect(check('general', { message: 'Hello', email: good }), good).toEqual(
        {},
      );
    }
  });

  it('refuses text over the limit, counting characters the way the service does', () => {
    const over = check('general', { message: 'a b '.repeat(1001) });
    expect(over.message).toBe(
      'Please keep your message under 4000 characters.',
    );
    // 4000 characters, many of which take two units in JavaScript, are still 4000 and are sent.
    const mixed = Array.from(
      Array.from({ length: 1500 }, (_, at) => `x${at.toString()}😀`).join(' '),
    )
      .slice(0, 4000)
      .join('');
    expect(characterCount(mixed)).toBe(4000);
    expect(mixed.length).toBeGreaterThan(4000);
    expect(check('general', { message: mixed })).toEqual({});
  });

  it('refuses control characters but keeps line breaks and tabs', () => {
    expect(check('general', { message: 'Hello\u0000there' }).message).toBe(
      'Please remove the special characters from your message.',
    );
    expect(check('general', { message: 'Hello\nthere\t\r\nfriend' })).toEqual(
      {},
    );
  });

  it('applies the spam rules to the message and the free-text fields, not to the page address or email', () => {
    const links = 'http://a.example http://b.example http://c.example';
    expect(check('bug', { message: links }).message).toBe(
      'Please remove the links and try again.',
    );
    expect(
      check('improvement', { message: 'Hello', benefit: links }).benefit,
    ).toBe('Please remove the links and try again.');
    expect(
      check('content', {
        message: 'Hello',
        email: 'a@b.ca',
        organisation: links,
        whereItAppears: links,
      }),
    ).toEqual({
      organisation: 'Please remove the links and try again.',
      whereItAppears: 'Please remove the links and try again.',
    });
    expect(check('bug', { message: 'Hello', pageAddress: links })).toEqual({});
  });

  it('lets French and other languages through', () => {
    for (const message of [
      'Le taux marginal pour 70 000 $ semble faux sur la page du Québec.',
      '你好，安大略省的税率页面有一个错误。',
    ]) {
      expect(check('bug', { message })).toEqual({});
    }
  });

  it('reports every failing field at once', () => {
    expect(
      Object.keys(check('content', { message: '', email: 'nope' })).sort(),
    ).toEqual(['email', 'message']);
  });
});

describe('removal', () => {
  const required = strings.removeData.emailNeeded;
  const name = strings.removeData.emailName;

  it('needs an address that looks like one', () => {
    expect(validateRemoval('  ', name, required)).toBe(required);
    expect(validateRemoval('nope', name, required)).toBe(
      'Please check your email address.',
    );
    expect(validateRemoval(' a@b.ca ', name, required)).toBeNull();
  });

  it('sends the trimmed address and the trap field', () => {
    expect(removalBody(' a@b.ca ', '')).toEqual({
      email: 'a@b.ca',
      website: '',
    });
  });
});

describe('fieldOfApiName', () => {
  it('maps the service field to the form field, or none', () => {
    expect(fieldOfApiName('bug', 'page_address')).toBe('pageAddress');
    expect(fieldOfApiName('general', 'page_address')).toBeNull();
  });
});
