import { Fragment, useEffect, useId, useState, type ReactNode } from 'react';
import type { AnswerField } from '../adapters';
import {
  bringsFollowUps,
  NO_HOME_TICKS,
  type HomeGroup,
  type HomeTicks,
  type QuestionView,
} from '../state/optionalQuestions';
import { strings } from '../strings';
import styles from './OptionalQuestions.module.css';

type Props = {
  questions: readonly QuestionView[];
  /** Goes up each time a press of Calculate was stopped by an answer; the section opens on each. */
  blocked?: number;
  onChange: (field: AnswerField, text: string) => void;
  /** The answer to each home question (yes, no or blank); blank when not given. */
  home?: HomeTicks;
  onHomeChange?: (group: HomeGroup, ticked: boolean | null) => void;
  /** The tax year the home questions ask about; without it they are not drawn. */
  year?: number;
};

// A closed-by-default disclosure that a stopped press of Calculate opens, even
// after it was closed by hand, so the reason is never hidden.
function Disclosure({
  summary,
  blocked,
  opensOnBlocked = true,
  section = false,
  children,
}: {
  summary: string;
  blocked: number;
  /** False for a section with no problem in it: a stopped press leaves it as it is. */
  opensOnBlocked?: boolean;
  /** A subsection inside the main disclosure: set one step in from the toggle. */
  section?: boolean;
  children: ReactNode;
}) {
  const [opened, setOpened] = useState(false);
  const [seenBlocked, setSeenBlocked] = useState(blocked);
  if (blocked !== seenBlocked) {
    setSeenBlocked(blocked);
    if (opensOnBlocked) setOpened(true);
  }
  return (
    <details
      className={section ? styles.section : undefined}
      open={opened}
      onToggle={(e) => {
        setOpened(e.currentTarget.open);
      }}
    >
      <summary className={section ? styles.sectionSummary : styles.summary}>
        {summary}
      </summary>
      {children}
    </details>
  );
}

// How long the fade lasts; the same as the transition in the CSS.
const CLOSE_MS = 200;

// Whether a box may leave at once: where the person asks for less motion (or
// the browser cannot say), a follow-up is not animated out.
function instantMotion(): boolean {
  return (
    typeof window.matchMedia !== 'function' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

// The follow-up questions a person's answer brings in: drawn indented, they
// ease in, and ease out again when the answer changes, so the page does not
// jump. Empty children means nothing is asked now.
function FollowUps({ children }: { children: ReactNode }) {
  const open = Array.isArray(children) ? children.length > 0 : !!children;
  const [kept, setKept] = useState<ReactNode>(null);
  if (open && kept !== children) setKept(children);
  if (!open && kept !== null && instantMotion()) setKept(null);
  const closing = !open && kept !== null;
  // The fade ends on its own; this is the way out where it cannot (a closed
  // section, a hidden tab), so a gone box is never left behind.
  useEffect(() => {
    if (!closing) return undefined;
    const timer = window.setTimeout(() => {
      setKept(null);
    }, CLOSE_MS * 1.5);
    return () => {
      window.clearTimeout(timer);
    };
  }, [closing]);
  if (kept === null) return null;
  return (
    <div
      className={open ? styles.followUps : styles.followUpsOut}
      inert={!open}
      aria-hidden={!open || undefined}
      onTransitionEnd={(e) => {
        if (!open && e.target === e.currentTarget) setKept(null);
      }}
    >
      <div className={styles.followUpsInner}>
        <div className={styles.followUpsBody}>{kept}</div>
      </div>
    </div>
  );
}

const HOME_GROUPS: readonly HomeGroup[] = ['rent', 'own'];

// Display only: the boxes, their words and problems come ready from the page
// hook. Closed by default, so the form is the one it always was. When a place
// asks home questions, each group (rent, and own where it is asked) is its own
// Yes / No question, and Yes shows that group's boxes.
export function OptionalQuestions({
  questions,
  blocked = 0,
  onChange,
  home = NO_HOME_TICKS,
  onHomeChange,
  year,
}: Props) {
  const id = useId();
  if (questions.length === 0) return null;
  const copy = strings.optionalQuestions;

  function help(hintId: string, hint: string) {
    // Every explanation stays closed until asked for, so the form stays short.
    return (
      <details className={styles.help}>
        <summary className={styles.helpSummary}>{copy.moreHelp}</summary>
        <span id={hintId} className={styles.hint}>
          {hint}
        </span>
      </details>
    );
  }

  function problem(q: QuestionView, errorId: string) {
    return (
      q.problem && (
        <p id={errorId} className={styles.error} role="alert">
          {q.problem}
        </p>
      )
    );
  }

  // One Yes / No choice with a way to clear it; blank means not answered.
  function yesNoChoice({
    key,
    name,
    legend,
    value,
    describedBy,
    onPick,
    extra,
  }: {
    key: string;
    name: string;
    legend: string;
    value: string;
    describedBy?: string;
    onPick: (value: string) => void;
    extra?: ReactNode;
  }) {
    const choices = [
      { value: '1', words: copy.home.yes },
      { value: '0', words: copy.home.no },
    ];
    return (
      <fieldset className={styles.yesNo} key={key}>
        <legend className={styles.yesNoLegend}>{legend}</legend>
        <div className={styles.choices}>
          {choices.map(({ value: choice, words }) => (
            <label key={choice} className={styles.choice}>
              <input
                type="radio"
                name={name}
                value={choice}
                checked={value === choice}
                aria-describedby={describedBy}
                onChange={() => {
                  onPick(choice);
                }}
              />
              {words}
            </label>
          ))}
          {value !== '' && (
            <button
              type="button"
              className={styles.clear}
              onClick={() => {
                onPick('');
              }}
            >
              {copy.home.clear}
            </button>
          )}
        </div>
        {extra}
      </fieldset>
    );
  }

  function yesNoField(q: QuestionView) {
    const name = `${id}-${q.field}`;
    const hintId = `${name}-hint`;
    const errorId = `${name}-error`;
    return yesNoChoice({
      key: q.field,
      name,
      legend: q.label,
      value: q.value,
      describedBy: q.problem ? `${hintId} ${errorId}` : hintId,
      onPick: (value) => {
        onChange(q.field, value);
      },
      extra: (
        <>
          {help(hintId, q.hint)}
          {problem(q, errorId)}
        </>
      ),
    });
  }

  // A box and, indented under it, the boxes its answer brings in.
  function withFollowUps(q: QuestionView, list: readonly QuestionView[]) {
    const later = list.filter((o) => o.under === q.field);
    return (
      <Fragment key={q.field}>
        {field(q)}
        {bringsFollowUps(q.field) && (
          <FollowUps>{later.length > 0 && later.map(field)}</FollowUps>
        )}
      </Fragment>
    );
  }

  function topLevel(list: readonly QuestionView[]) {
    return list
      .filter(
        (q) => q.under === undefined || !list.some((o) => o.field === q.under),
      )
      .map((q) => withFollowUps(q, list));
  }

  function field(q: QuestionView) {
    if (q.yesNo) return yesNoField(q);
    const inputId = `${id}-${q.field}`;
    const hintId = `${inputId}-hint`;
    const errorId = `${inputId}-error`;
    return (
      <div className={styles.field} key={q.field}>
        <label htmlFor={inputId}>{q.label}</label>
        <div className={q.problem ? styles.boxBad : styles.box}>
          <input
            id={inputId}
            type="text"
            inputMode={q.signed ? 'text' : q.decimal ? 'decimal' : 'numeric'}
            autoComplete="off"
            maxLength={q.maxLength}
            value={q.value}
            onChange={(e) => {
              onChange(q.field, e.target.value);
            }}
            aria-invalid={q.problem !== null}
            aria-describedby={q.problem ? `${hintId} ${errorId}` : hintId}
          />
        </div>
        {help(hintId, q.hint)}
        {problem(q, errorId)}
      </div>
    );
  }

  const plain = questions.filter(
    (q) =>
      q.group === undefined &&
      q.family === undefined &&
      q.savings === undefined,
  );
  const family = questions.filter((q) => q.family !== undefined);
  const savings = questions.filter((q) => q.savings !== undefined);
  const groups = HOME_GROUPS.filter((g) =>
    questions.some((q) => q.group === g),
  );
  const homeCopy = copy.home;
  // Each home group asks its own Yes / No question; Yes shows its boxes.
  function homeGroup(group: HomeGroup) {
    if (year === undefined) return null;
    const ticked = home[group];
    return (
      <Fragment key={group}>
        {yesNoChoice({
          key: group,
          name: `${id}-home-${group}`,
          legend: homeCopy[group](year),
          value: ticked === null ? '' : ticked ? '1' : '0',
          onPick: (value) => {
            onHomeChange?.(group, value === '' ? null : value === '1');
          },
        })}
        <FollowUps>
          {ticked === true &&
            questions.filter((q) => q.group === group).map(field)}
        </FollowUps>
      </Fragment>
    );
  }
  // Each kind of question is its own closed subsection; a stopped press of
  // Calculate opens the ones that hold a problem.
  function section(
    key: string,
    heading: string,
    boxes: readonly ReactNode[],
    list: readonly QuestionView[],
  ) {
    return (
      <Disclosure
        key={key}
        summary={heading}
        blocked={blocked}
        opensOnBlocked={list.some((q) => q.problem !== null)}
        section
      >
        <div className={styles.questions}>{boxes}</div>
      </Disclosure>
    );
  }
  const homeQuestions = questions.filter((q) => q.group !== undefined);
  return (
    <Disclosure summary={copy.toggle} blocked={blocked}>
      <div className={styles.sections}>
        <p className={styles.intro}>{copy.intro}</p>
        {plain.length > 0 &&
          section('personal', copy.personalHeading, topLevel(plain), plain)}
        {savings.length > 0 &&
          section('savings', copy.savingsHeading, topLevel(savings), savings)}
        {family.length > 0 &&
          section('family', copy.familyHeading, topLevel(family), family)}
        {groups.length > 0 &&
          year !== undefined &&
          section(
            'home',
            copy.homeHeading,
            groups.map(homeGroup),
            homeQuestions,
          )}
      </div>
    </Disclosure>
  );
}
