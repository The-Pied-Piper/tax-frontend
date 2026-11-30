import { useRef, type SubmitEvent } from 'react';
import type { FeedbackClient } from '../api/feedbackClient';
import { useRemoveData } from '../state/useContactForm';
import { strings } from '../strings';
import { readTrap, TrapField } from './TrapField';
import styles from './ContactForm.module.css';

const t = strings.removeData;

/**
 * The Remove my data card: an email address and a button. The page says "done" only when the service answered
 * 200; every other outcome says plainly that nothing has been deleted. The same neutral words follow whether or
 * not any message matched, so the card cannot be used to learn whether an address wrote to us.
 */
export function RemoveDataCard({
  client,
}: {
  /** The service; the default talks to the real one. */
  client?: FeedbackClient;
}) {
  const { email, error, status, setEmail, remove } = useRemoveData(client);
  const trapRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  // One card per page, so a fixed id is enough; `useId` would differ between the page's HTML and the hydrated card.
  const base = 'remove-data';

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const outcome = await remove(readTrap(trapRef.current));
    if (outcome === null) return;
    // Focus moves to the address that needs fixing, or to what happened.
    setTimeout(() => {
      if (outcome === 'invalid') emailRef.current?.focus();
      else resultRef.current?.focus();
    }, 0);
  };

  return (
    <section className={styles.card} aria-labelledby={`${base}-heading`}>
      <h2 id={`${base}-heading`}>{t.heading}</h2>
      <p className={styles.help}>{t.help}</p>
      <form
        noValidate
        onSubmit={(event) => {
          void submit(event);
        }}
      >
        <div className={styles.field}>
          <label htmlFor={`${base}-email`}>{t.emailLabel}</label>
          <input
            id={`${base}-email`}
            ref={emailRef}
            className={styles.control}
            type="email"
            name="email"
            autoComplete="email"
            placeholder={t.emailPlaceholder}
            value={email}
            aria-required
            aria-invalid={error !== null}
            aria-describedby={error === null ? undefined : `${base}-error`}
            onChange={(event) => {
              setEmail(event.currentTarget.value);
            }}
          />
          {error !== null && (
            <p className={styles.error} id={`${base}-error`}>
              {error}
            </p>
          )}
        </div>
        <TrapField inputRef={trapRef} />
        {status.name === 'done' && (
          <div
            className={styles.thanksBody}
            role="status"
            tabIndex={-1}
            ref={resultRef}
          >
            <strong>{t.doneHeading}.</strong> {t.done}
          </div>
        )}
        {status.name === 'failed' && (
          <div
            className={styles.alert}
            role="alert"
            tabIndex={-1}
            ref={resultRef}
          >
            {status.message}
          </div>
        )}
        <button
          type="submit"
          className={styles.buttonQuiet}
          disabled={status.name === 'sending'}
          aria-busy={status.name === 'sending'}
        >
          {status.name === 'sending' ? t.working : t.button}
        </button>
      </form>
      <p className={styles.note}>{t.note}</p>
    </section>
  );
}
