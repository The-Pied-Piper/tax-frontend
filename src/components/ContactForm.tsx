import { useRef, type ChangeEvent, type SubmitEvent } from 'react';
import type { FeedbackClient, FeedbackKind } from '../api/feedbackClient';
import {
  characterCount,
  CONTACT_KINDS,
  contactFields,
  isRequired,
  type ContactField,
  type ContactFieldId,
} from '../state/contactForm';
import { useContactForm } from '../state/useContactForm';
import { contentPath, PRIVACY_SLUG } from '../state/siteLinks';
import { strings } from '../strings';
import { readTrap, TrapField } from './TrapField';
import styles from './ContactForm.module.css';

const t = strings.contactPage;

/** The count is shown only near the limit: within a tenth of it, and past it. */
function showCount(used: number, max: number): boolean {
  return max - used <= Math.floor(max / 10);
}

/** The words of a field for a kind: the message's differ by kind, the email's help by whether it is required. */
function wordsOf(
  kind: FeedbackKind,
  id: ContactFieldId,
): { label: string; help: string; placeholder?: string } {
  switch (id) {
    case 'message':
      return t.fields.message[kind];
    case 'email':
      return {
        ...t.fields.email,
        help: isRequired(kind, 'email')
          ? t.fields.email.helpContent
          : t.fields.email.help,
      };
    case 'pageAddress':
    case 'benefit':
    case 'organisation':
    case 'whereItAppears':
      return t.fields[id];
  }
}

/** One field of the form: label, help, the control, the count near the limit and the reason it failed. */
function Field({
  kind,
  field,
  value,
  error,
  onChange,
}: {
  kind: FeedbackKind;
  field: ContactField;
  value: string;
  error: string | undefined;
  onChange: (id: ContactFieldId, value: string) => void;
}) {
  // One form per page, so a fixed id is enough; `useId` would differ between the page's HTML and the hydrated form.
  const base = `contact-${field.id}`;
  const words = wordsOf(kind, field.id);
  const helpId = `${base}-help`;
  const countId = `${base}-count`;
  const errorId = `${base}-error`;
  const used = characterCount(value);
  const counting = showCount(used, field.max);
  const describedBy = [
    words.help === '' ? null : helpId,
    counting ? countId : null,
    error === undefined ? null : errorId,
  ]
    .filter((id) => id !== null)
    .join(' ');
  const shared = {
    id: `${base}-control`,
    name: field.id,
    value,
    'aria-required': isRequired(kind, field.id),
    'aria-invalid': error !== undefined,
    'aria-describedby': describedBy === '' ? undefined : describedBy,
    // The page keeps nothing the person types, and a browser must not offer to.
    'data-contact-field': field.id,
    className: styles.control,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onChange(field.id, event.currentTarget.value);
    },
  };
  return (
    <div className={styles.field}>
      <label htmlFor={shared.id}>
        {words.label}
        {!isRequired(kind, field.id) && <em>{t.optional}</em>}
      </label>
      {words.help !== '' && (
        <p className={styles.help} id={helpId}>
          {words.help}
        </p>
      )}
      {field.multiline ? (
        <textarea
          {...shared}
          className={[
            styles.control,
            field.id === 'message' ? '' : styles.short,
          ]
            .join(' ')
            .trim()}
        />
      ) : (
        <input
          {...shared}
          type={field.id === 'email' ? 'email' : 'text'}
          autoComplete={field.id === 'email' ? 'email' : 'off'}
          placeholder={words.placeholder}
        />
      )}
      {counting && (
        <p
          className={[styles.count, used > field.max ? styles.countOver : '']
            .join(' ')
            .trim()}
          id={countId}
        >
          {used > field.max
            ? t.countOver(used - field.max)
            : t.countLeft(field.max - used)}
        </p>
      )}
      {error !== undefined && (
        <p className={styles.error} id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}

/** The Contact us form: pick what it is about, fill the fields of that kind, send. */
export function ContactForm({
  client,
}: {
  /** The service; the default talks to the real one. */
  client?: FeedbackClient;
}) {
  const form = useContactForm(client);
  const { kind, values, errors, status } = form;
  const trapRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLHeadingElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const group = 'contact-kind';

  const focusField = (id: ContactFieldId) => {
    formRef.current
      ?.querySelector<HTMLElement>(`[data-contact-field="${id}"]`)
      ?.focus();
  };

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const outcome = await form.send(readTrap(trapRef.current));
    if (outcome === null) return;
    // Focus moves to what the person needs next: the field to fix, the thank-you or the failure notice.
    setTimeout(() => {
      if (outcome.name === 'sent') thanksRef.current?.focus();
      else if (outcome.name === 'invalid') focusField(outcome.first);
      else if (outcome.first !== null) focusField(outcome.first);
      else alertRef.current?.focus();
    }, 0);
  };

  if (status.name === 'sent') {
    return (
      <section className={styles.card} aria-labelledby={`${group}-thanks`}>
        <h2
          className={styles.thanks}
          id={`${group}-thanks`}
          ref={thanksRef}
          tabIndex={-1}
        >
          {t.sentHeading}
        </h2>
        <p className={styles.thanksBody}>{t.sentBody}</p>
        <button
          type="button"
          className={styles.buttonQuiet}
          onClick={form.reset}
        >
          {t.sendAnother}
        </button>
      </section>
    );
  }

  const hasProblems = contactFields(kind).some((field) => field.id in errors);
  return (
    <form
      className={styles.card}
      ref={formRef}
      noValidate
      aria-label={t.heading}
      onSubmit={(event) => {
        void submit(event);
      }}
    >
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>{t.kindLegend}</legend>
        <div className={styles.types}>
          {CONTACT_KINDS.map((option) => (
            <label
              key={option}
              className={[styles.type, option === kind ? styles.typeOn : '']
                .join(' ')
                .trim()}
            >
              <input
                type="radio"
                name={group}
                value={option}
                checked={option === kind}
                onChange={() => {
                  form.setKind(option);
                }}
              />
              <span className={styles.typeTitle}>{t.kinds[option].title}</span>
              <span className={styles.typeHint}>{t.kinds[option].hint}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {contactFields(kind).map((field) => (
        <Field
          key={`${kind}-${field.id}`}
          kind={kind}
          field={field}
          value={values[field.id] ?? ''}
          error={errors[field.id]}
          onChange={form.setValue}
        />
      ))}
      <TrapField inputRef={trapRef} />
      <p className={styles.note}>
        {t.privacyLine} <a href={contentPath(PRIVACY_SLUG)}>{t.privacyLink}</a>
      </p>
      {status.name === 'failed' && (
        <div className={styles.alert} role="alert" tabIndex={-1} ref={alertRef}>
          {status.message}
        </div>
      )}
      {status.name === 'idle' && hasProblems && (
        <div className={styles.alert} role="alert" tabIndex={-1} ref={alertRef}>
          {t.problemsHeading}
        </div>
      )}
      <button
        type="submit"
        className={styles.button}
        disabled={status.name === 'sending'}
        aria-busy={status.name === 'sending'}
      >
        {status.name === 'sending' ? t.sending : t.send}
      </button>
    </form>
  );
}
