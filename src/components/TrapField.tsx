import type { RefObject } from 'react';
import styles from './ContactForm.module.css';

/**
 * The hidden trap field of both forms: it is sent to the service as `website`, and the service tells
 * nobody anything different when it is filled, so a real person must never fill it. A person is told
 * "done" for a removal that deleted nothing if a browser fills it for them, so it is built to be
 * impossible to autofill:
 *  - no `name`, `id`, label or placeholder that a browser or password manager recognises (nothing
 *    like website, url, email, name or phone);
 *  - `autocomplete="off"`, out of the tab order and hidden from screen readers;
 *  - and whatever a browser did fill in anyway is ignored (`readTrap`), because only a script, not
 *    the browser's autofill, sets the value on a bot's behalf.
 * It is off-screen, not `display:none`, so a bot that fills every input still finds it.
 */
export function TrapField({
  inputRef,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  return (
    <div className={styles.trap} aria-hidden="true">
      <input
        ref={inputRef}
        type="text"
        name="q7-hold"
        tabIndex={-1}
        inert
        autoComplete="off"
        defaultValue=""
      />
    </div>
  );
}

/** Whether the browser's own autofill filled this input (`:autofill`, with the older `:-webkit-autofill`). */
function filledByBrowser(input: HTMLInputElement): boolean {
  for (const selector of [':autofill', ':-webkit-autofill']) {
    try {
      if (input.matches(selector)) return true;
    } catch {
      // A browser that does not know the selector throws; try the next one.
    }
  }
  return false;
}

/** What the trap field holds, for the service: empty when it is empty or when the browser's autofill filled it. */
export function readTrap(input: HTMLInputElement | null): string {
  if (input === null || filledByBrowser(input)) return '';
  return input.value;
}
