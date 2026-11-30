import { useState } from 'react';
import {
  createFeedbackClient,
  FeedbackError,
  type FeedbackClient,
  type FeedbackKind,
} from '../api';
import { strings } from '../strings';
import {
  contactBody,
  contactFields,
  fieldOfApiName,
  removalBody,
  validateContact,
  validateRemoval,
  type ContactErrors,
  type ContactFieldId,
  type ContactValues,
} from './contactForm';

const defaultClient = createFeedbackClient();
const t = strings.contactPage;
const r = strings.removeData;

export type SendStatus =
  | { name: 'idle' }
  | { name: 'sending' }
  | { name: 'sent' }
  | { name: 'failed'; message: string };

/** What a press of Send led to, for the page to move focus: a field to look at, the thank-you, or the failure notice. */
export type SendOutcome =
  | { name: 'invalid'; first: ContactFieldId }
  | { name: 'sent' }
  | { name: 'failed'; first: ContactFieldId | null };

function sendFailure(error: unknown): string {
  if (error instanceof FeedbackError) {
    if (error.status === 429) return t.tooMany;
    // The service's own reason for a refusal is written for the visitor.
    if (error.status === 422 && error.violations.length === 0) {
      return error.message;
    }
    return t.refused;
  }
  return t.unreachable;
}

/** The Contact us form's state: the kind picked, what was typed, the reasons it cannot be sent and how sending went. */
export function useContactForm(client: FeedbackClient = defaultClient) {
  const [kind, setKindState] = useState<FeedbackKind>('bug');
  const [values, setValues] = useState<ContactValues>({});
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<SendStatus>({ name: 'idle' });

  return {
    kind,
    values,
    errors,
    status,
    /** Picking another kind keeps what was typed in the fields the kinds share, and clears the reasons. */
    setKind: (next: FeedbackKind) => {
      setKindState(next);
      setErrors({});
      setStatus({ name: 'idle' });
    },
    setValue: (id: ContactFieldId, value: string) => {
      setValues((before) => ({ ...before, [id]: value }));
    },
    /** A fresh form for another message. */
    reset: () => {
      setValues({});
      setErrors({});
      setStatus({ name: 'idle' });
    },
    /** Checks, then sends. `trap` is what the hidden trap field holds. What was typed is kept whatever happens. */
    send: async (trap: string): Promise<SendOutcome | null> => {
      if (status.name === 'sending') return null;
      const found = validateContact(
        kind,
        values,
        t.fieldNames,
        t.emailRequiredReason,
      );
      setErrors(found);
      const first = contactFields(kind).find((field) => field.id in found);
      if (first) {
        setStatus({ name: 'idle' });
        return { name: 'invalid', first: first.id };
      }
      setStatus({ name: 'sending' });
      try {
        await client.send(kind, contactBody(kind, values, trap));
        setStatus({ name: 'sent' });
        return { name: 'sent' };
      } catch (error: unknown) {
        const reasons: ContactErrors = {};
        if (error instanceof FeedbackError && error.status === 422) {
          for (const violation of error.violations) {
            const id = fieldOfApiName(kind, violation.field);
            if (id !== null) reasons[id] = violation.description;
          }
        }
        setErrors(reasons);
        setStatus({ name: 'failed', message: sendFailure(error) });
        const refused = contactFields(kind).find(
          (field) => field.id in reasons,
        );
        return { name: 'failed', first: refused?.id ?? null };
      }
    },
  };
}

export type RemoveStatus =
  | { name: 'idle' }
  | { name: 'sending' }
  | { name: 'done' }
  | { name: 'failed'; message: string };

function removeFailure(error: unknown): string {
  if (error instanceof FeedbackError) {
    return error.status === 429 ? r.tooMany : r.refused;
  }
  return r.unreachable;
}

/**
 * The Remove my data card's state. `done` is only ever set when the service answered 200 with its own `done`, so a person is never
 * told that messages are deleted when the request failed; every other outcome says nothing was deleted.
 */
export function useRemoveData(client: FeedbackClient = defaultClient) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<RemoveStatus>({ name: 'idle' });

  return {
    email,
    error,
    status,
    setEmail: (next: string) => {
      setEmail(next);
      // A "done" belongs to the address it was asked for.
      setStatus((before) =>
        before.name === 'done' ? { name: 'idle' } : before,
      );
    },
    /** Checks the address, then asks the service to delete. `trap` is what the hidden trap field holds. */
    remove: async (
      trap: string,
    ): Promise<'invalid' | 'done' | 'failed' | null> => {
      if (status.name === 'sending') return null;
      const problem = validateRemoval(email, r.emailName, r.emailNeeded);
      setError(problem);
      if (problem !== null) {
        setStatus({ name: 'idle' });
        return 'invalid';
      }
      setStatus({ name: 'sending' });
      try {
        await client.removeData(removalBody(email, trap));
        setStatus({ name: 'done' });
        return 'done';
      } catch (failure: unknown) {
        setError(
          failure instanceof FeedbackError &&
            failure.status === 422 &&
            failure.violations[0] !== undefined
            ? failure.violations[0].description
            : null,
        );
        setStatus({ name: 'failed', message: removeFailure(failure) });
        return 'failed';
      }
    },
  };
}
