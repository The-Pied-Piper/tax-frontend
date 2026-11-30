import type { FeedbackBody, FeedbackKind } from '../api/feedbackClient';
import { spamReason } from './spamCheck';

/** The kinds of message, in the order the form offers them. */
export const CONTACT_KINDS: readonly FeedbackKind[] = [
  'bug',
  'improvement',
  'content',
  'general',
];

/** Every field the form can show; the fields of one kind are a few of these. */
export type ContactFieldId =
  | 'message'
  | 'pageAddress'
  | 'benefit'
  | 'organisation'
  | 'whereItAppears'
  | 'email';

export type ContactValues = Partial<Record<ContactFieldId, string>>;
export type ContactErrors = Partial<Record<ContactFieldId, string>>;

/** One field: its name in the service's spec, its limit (in characters), whether it is a long answer and whether its text is checked for spam. */
export type ContactField = {
  id: ContactFieldId;
  api: string;
  max: number;
  multiline: boolean;
  spam: boolean;
};

// The limits and the spam rules are the service's own (its domain types repeat them).
export const MESSAGE_MAX = 4000;
export const EMAIL_MAX = 254;

const MESSAGE: ContactField = {
  id: 'message',
  api: 'message',
  max: MESSAGE_MAX,
  multiline: true,
  spam: true,
};
const EMAIL: ContactField = {
  id: 'email',
  api: 'email',
  max: EMAIL_MAX,
  multiline: false,
  spam: false,
};

const FIELDS: Record<FeedbackKind, readonly ContactField[]> = {
  bug: [
    MESSAGE,
    {
      id: 'pageAddress',
      api: 'page_address',
      max: 500,
      multiline: false,
      spam: false,
    },
    EMAIL,
  ],
  improvement: [
    MESSAGE,
    { id: 'benefit', api: 'benefit', max: 500, multiline: true, spam: true },
    EMAIL,
  ],
  content: [
    MESSAGE,
    {
      id: 'organisation',
      api: 'organisation',
      max: 200,
      multiline: false,
      spam: true,
    },
    {
      id: 'whereItAppears',
      api: 'where_it_appears',
      max: 500,
      multiline: false,
      spam: true,
    },
    EMAIL,
  ],
  general: [MESSAGE, EMAIL],
};

/** The fields of a kind, in the order they are shown; the email is always last. */
export function contactFields(kind: FeedbackKind): readonly ContactField[] {
  return FIELDS[kind];
}

/** Whether the field must be filled in: the message always, and the email for a request to use our content. */
export function isRequired(kind: FeedbackKind, id: ContactFieldId): boolean {
  return id === 'message' || (id === 'email' && kind === 'content');
}

/** The number of characters the way the service counts them: a letter outside the basic alphabet is one, not two. */
export function characterCount(text: string): number {
  return Array.from(text).length;
}

// One line, no whitespace or control characters; a local part, one "@", a dotted domain. The service's rule.
const EMAIL_FORMAT = /^[^@\s\p{Cc}]+@[^@\s.\p{Cc}]+(\.[^@\s.\p{Cc}]+)+$/u;
// Line breaks and tabs are ordinary text; every other control character is refused.
const FORBIDDEN = /(?![\n\r\t])[\p{Cc}\p{Cs}]/u;

/** What the service calls each field when it speaks to the visitor ("Please fill in ..."). */
export type FieldNames = Record<ContactFieldId, string>;

/** The reason a text field is not acceptable, in plain words, or null. Empty text is judged by the caller. */
function textProblem(
  field: ContactField,
  text: string,
  names: FieldNames,
): string | null {
  const name = names[field.id];
  if (characterCount(text) > field.max) {
    return `Please keep ${name} under ${field.max.toString()} characters.`;
  }
  if (FORBIDDEN.test(text)) {
    return `Please remove the special characters from ${name}.`;
  }
  if (field.id === 'email') {
    return EMAIL_FORMAT.test(text) ? null : 'Please check your email address.';
  }
  return field.spam ? spamReason(text) : null;
}

/** Checks every field of a kind the way the service will, so nothing is sent that it would refuse. Returns the reason for each field that fails. */
export function validateContact(
  kind: FeedbackKind,
  values: ContactValues,
  names: FieldNames,
  emailRequiredReason: string,
): ContactErrors {
  const errors: ContactErrors = {};
  for (const field of contactFields(kind)) {
    const text = (values[field.id] ?? '').trim();
    if (text === '') {
      if (isRequired(kind, field.id)) {
        errors[field.id] =
          field.id === 'email'
            ? emailRequiredReason
            : `Please fill in ${names[field.id]}.`;
      }
      continue;
    }
    const problem = textProblem(field, text, names);
    if (problem !== null) errors[field.id] = problem;
  }
  return errors;
}

/** The body for the service: only the fields that were filled in, trimmed, and the trap field `website` as it stands. */
export function contactBody(
  kind: FeedbackKind,
  values: ContactValues,
  trap: string,
): FeedbackBody {
  const body: FeedbackBody = {};
  for (const field of contactFields(kind)) {
    const text = (values[field.id] ?? '').trim();
    if (text !== '') body[field.api] = text;
  }
  body.website = trap;
  return body;
}

/** The reason an address to remove is not acceptable, or null. */
export function validateRemoval(
  email: string,
  emailName: string,
  required: string,
): string | null {
  const text = email.trim();
  if (text === '') return required;
  return textProblem(EMAIL, text, {
    message: '',
    pageAddress: '',
    benefit: '',
    organisation: '',
    whereItAppears: '',
    email: emailName,
  });
}

/** The body of a removal request: the address, trimmed, and the trap field `website` as it stands. */
export function removalBody(email: string, trap: string): FeedbackBody {
  return { email: email.trim(), website: trap };
}

/** The form field a service field name belongs to, or null for a name the form does not have. */
export function fieldOfApiName(
  kind: FeedbackKind,
  api: string,
): ContactFieldId | null {
  return contactFields(kind).find((field) => field.api === api)?.id ?? null;
}
