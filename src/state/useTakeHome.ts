import { useEffect, useRef, useState } from 'react';
import {
  adapters,
  COMING_SOON,
  type AdaptedResult,
  type AnswerField,
  type Unit,
  type AdapterRegistry,
} from '../adapters';
import {
  createApiClient,
  type ApiClient,
  type ComputeTakeHomeCalculationResponse,
  type ListJurisdictionsResponse,
} from '../api';
import { displayWholeMoney } from '../money/format';
import type { PayPeriod } from '../money/payPeriod';
import { languageCode } from '../strings';
import { salaryBreadcrumb, type BreadcrumbTrail } from './breadcrumbs';
import { pickDefaultYear } from './defaultYear';
import { salaryPageText } from './salaryPageText';
import { describeFailure } from './failure';
import { placeOptions, type PlaceOption } from './places';
import { checkSalary, type SalaryCheck } from './salary';
import {
  readAnswers,
  requestAnswers,
  type AnswerProblems,
  type AnswerTexts,
  type UsedAnswers,
} from './answers';
import {
  NO_HOME_TICKS,
  questionViews,
  visibleFields,
  withBirthMonth,
  withFamily,
  type HomeGroup,
  type HomeTicks,
} from './optionalQuestions';

type Jurisdictions = ListJurisdictionsResponse['jurisdictions'];

export type JurisdictionsState =
  | { status: 'loading' }
  | {
      status: 'ready';
      jurisdictions: Jurisdictions;
      places: PlaceOption[];
    }
  | { status: 'failed' };

/**
 * One request at a time; a new request clears the previous answer, though
 * `loading` still carries it for a page that keeps showing it.
 */
export type RequestState =
  | { status: 'idle' }
  | {
      status: 'loading';
      /** The answer on screen when the request started, so a page can keep showing it. */
      previous?: SuccessState;
    }
  | SuccessState
  | { status: 'error'; error: unknown };

export type SuccessState = {
  status: 'success';
  /** What was asked, kept so the card names the place and year it answers. */
  asked: {
    jurisdictionName: string;
    year: number;
    jurisdictionCode: string;
  };
  response: ComputeTakeHomeCalculationResponse;
  adapted: AdaptedResult;
  /** The optional answers the request carried; none for a salary-only request. */
  used: UsedAnswers;
};

export type FormValues = {
  jurisdictionCode: string;
  year: number | null;
  salary: string;
};

/** One link to another pre-built page: the yearly salary it is for, its address and its take-home. */
export type SalaryPageLink = {
  salary: string;
  href: string;
  /** The linked page's own yearly take_home, as the API printed it. */
  takeHome: string;
};

/** A link to a page of this site, with the words it is shown as. */
export type PageLink = { label: string; href: string };

/** The links of a pre-built page: its neighbours, the calculator and other pages. */
export type SalaryPageLinks = {
  calculator: string;
  previous: SalaryPageLink | null;
  next: SalaryPageLink | null;
  others: SalaryPageLink[];
  /** The province's hub page: the middle step of the breadcrumb. */
  hub: PageLink;
  /** The "Learn more" links: the hub, the methodology page and the main form page, when they exist. */
  learnMore: PageLink[];
  /** The province's rates page, with this page's salary in its address, or null when the build writes none. Absent in data written before it existed. */
  rates?: PageLink | null;
  /** The compare page, with this page's salary in its address, or null when the build writes none. Absent in data written before it existed. */
  compare?: PageLink | null;
};

/** What a pre-built salary page carries so React can start where it left off. */
export type SalaryPageData = {
  jurisdictions: Jurisdictions;
  response: ComputeTakeHomeCalculationResponse;
  jurisdictionCode: string;
  year: number;
  salary: string;
  links?: SalaryPageLinks;
};

/** What a pre-built page was built with: its heading, trail and links, kept through every calculation so they match its address. */
export type BuiltWith = {
  heading: string;
  /** Null when the page came without the links that make a trail. */
  crumb: BreadcrumbTrail | null;
  /** The page's links to other pages, or null when it came without. */
  links: SalaryPageLinks | null;
  /** The unit of the page's own answer, for the amounts in those links. */
  unit: Unit;
};

type Seed = {
  jurisdictionsState: JurisdictionsState;
  values: FormValues;
  request: RequestState;
  built: BuiltWith;
};

/** The state a pre-built page starts in, or null if its answer cannot be read. */
function seedFrom(
  data: SalaryPageData | undefined,
  registry: AdapterRegistry,
): Seed | null {
  if (!data) return null;
  try {
    const adapted = registry.adapt(
      data.jurisdictionCode,
      data.year,
      data.response,
    );
    return {
      jurisdictionsState: {
        status: 'ready',
        jurisdictions: data.jurisdictions,
        places: placeOptions(data.jurisdictions, COMING_SOON),
      },
      values: {
        jurisdictionCode: data.jurisdictionCode,
        year: data.year,
        salary: data.salary,
      },
      request: {
        status: 'success',
        asked: {
          jurisdictionCode: data.jurisdictionCode,
          jurisdictionName:
            data.jurisdictions.find((j) => j.code === data.jurisdictionCode)
              ?.name ?? data.jurisdictionCode,
          year: data.year,
        },
        response: data.response,
        adapted,
        used: {},
      },
      built: {
        heading: salaryPageText(
          data.response,
          data.jurisdictions.find((j) => j.code === data.jurisdictionCode)
            ?.name ?? data.jurisdictionCode,
          data.year,
          adapted.wording,
        ).heading,
        crumb: data.links
          ? salaryBreadcrumb(
              data.links.hub,
              displayWholeMoney(data.response.salary, 'annually', adapted.unit),
            )
          : null,
        links: data.links ?? null,
        unit: adapted.unit,
      },
    };
  } catch {
    return null;
  }
}

const defaultClient = createApiClient();

/** The questions a place asks for a year, the birth month only once the birth year typed makes it matter, and the family ones only as the partner answer allows. */
function questionsFor(
  registry: AdapterRegistry,
  code: string,
  year: number,
  texts: AnswerTexts,
): readonly AnswerField[] {
  return withFamily(
    withBirthMonth(
      registry.questions(code, year),
      texts,
      year,
      registry.birthMonthAges(code, year),
    ),
    texts,
  );
}

function keepFields(texts: AnswerTexts, keep: readonly AnswerField[]) {
  const kept: AnswerTexts = {};
  for (const field of keep) {
    const text = texts[field];
    if (text !== undefined) kept[field] = text;
  }
  return kept;
}

export function useTakeHome(
  client: ApiClient = defaultClient,
  registry: AdapterRegistry = adapters,
  initial?: SalaryPageData,
  // Tests pin the date; the visitor's own clock otherwise.
  clock: () => Date = () => new Date(),
) {
  const [seed] = useState(() => seedFrom(initial, registry));
  const [jurisdictionsState, setJurisdictionsState] =
    useState<JurisdictionsState>(
      seed?.jurisdictionsState ?? { status: 'loading' },
    );
  const [values, setValues] = useState<FormValues>(
    seed?.values ?? { jurisdictionCode: '', year: null, salary: '' },
  );
  const [salaryCheck, setSalaryCheck] = useState<SalaryCheck>('ok');
  // The optional answers, as typed. Kept in memory only: never in the address, never stored.
  const [answers, setAnswers] = useState<AnswerTexts>({});
  // The rent and own ticks only pick which home boxes are read and sent; they are never sent themselves.
  const [home, setHome] = useState<HomeTicks>(NO_HOME_TICKS);
  const [answerProblems, setAnswerProblems] = useState<AnswerProblems>({});
  // Counts the presses of Calculate an answer's problem stopped, so the form can open its section each time.
  const [blockedByAnswers, setBlockedByAnswers] = useState(0);
  const [payPeriod, setPayPeriod] = useState<PayPeriod>('annually');
  const [request, setRequest] = useState<RequestState>(
    seed?.request ?? { status: 'idle' },
  );
  // Only the latest request may write its answer.
  const latest = useRef(0);
  // The clock is fixed at mount: a new one is not a reason to load the list again.
  const [now] = useState(() => clock);

  // The one effect: the list of places and years is needed to draw the form.
  // Calculating is triggered by submit, never by an effect.
  useEffect(() => {
    // A pre-built page already carries the list.
    if (seed) return;
    let cancelled = false;
    client.listJurisdictions().then(
      (response) => {
        if (cancelled) return;
        const first = response.jurisdictions[0];
        setJurisdictionsState({
          status: 'ready',
          jurisdictions: response.jurisdictions,
          places: placeOptions(response.jurisdictions, COMING_SOON),
        });
        if (first) {
          setValues((v) => ({
            ...v,
            jurisdictionCode: first.code,
            year: pickDefaultYear(first.years, now().getFullYear()),
          }));
        }
      },
      () => {
        if (!cancelled) setJurisdictionsState({ status: 'failed' });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [client, seed, now]);

  const jurisdictions =
    jurisdictionsState.status === 'ready'
      ? jurisdictionsState.jurisdictions
      : [];

  // The birth month is asked only once the birth year typed is one where it matters.
  const asked: readonly AnswerField[] =
    values.year === null
      ? []
      : questionsFor(registry, values.jurisdictionCode, values.year, answers);

  function setJurisdictionCode(code: string) {
    const years = jurisdictions.find((j) => j.code === code)?.years ?? [];
    const year = pickDefaultYear(years, now().getFullYear());
    setValues((v) => ({ ...v, jurisdictionCode: code, year }));
    // Answers the new place does not ask are dropped; shared ones stay.
    const keep = year === null ? [] : registry.questions(code, year);
    setAnswers((a) => keepFields(a, keep));
    setAnswerProblems({});
    setHome(NO_HOME_TICKS);
  }

  function setYear(year: number) {
    setValues((v) => ({ ...v, year }));
    setAnswers((a) =>
      keepFields(a, registry.questions(values.jurisdictionCode, year)),
    );
    setAnswerProblems({});
  }

  function tickHome(group: HomeGroup, ticked: boolean | null) {
    setHome((h) => ({ ...h, [group]: ticked }));
    setAnswerProblems({});
  }

  function setAnswer(field: AnswerField, text: string) {
    setAnswers((a) => ({ ...a, [field]: text }));
    setAnswerProblems((p) => ({ ...p, [field]: undefined }));
  }

  function setSalary(salary: string) {
    setValues((v) => ({ ...v, salary }));
    setSalaryCheck('ok');
    // Editing starts afresh: any old error (salary problem or notice) is dropped.
    setRequest((r) => (r.status === 'error' ? { status: 'idle' } : r));
  }

  function run(texts: AnswerTexts, replace = false, target?: FormValues) {
    const form = target ?? values;
    const check = checkSalary(form.salary);
    setSalaryCheck(check);
    const askedHere =
      form.year === null
        ? []
        : visibleFields(
            questionsFor(registry, form.jurisdictionCode, form.year, texts),
            home,
          );
    const read =
      form.year === null
        ? { used: {}, problems: {} }
        : readAnswers(askedHere, texts, form.year);
    setAnswerProblems(read.problems);
    if (Object.keys(read.problems).length > 0)
      setBlockedByAnswers((n) => n + 1);
    if (
      check !== 'ok' ||
      form.year === null ||
      Object.keys(read.problems).length > 0 ||
      request.status === 'loading'
    ) {
      return;
    }
    // Going back to salary only drops the answers only once the request is on its way.
    if (replace) setAnswers(texts);
    if (target) setValues(target);
    const jurisdictionCode = form.jurisdictionCode;
    const year = form.year;
    const jurisdictionName =
      jurisdictions.find((j) => j.code === jurisdictionCode)?.name ??
      jurisdictionCode;
    const answers = requestAnswers(
      askedHere,
      read.used,
      (field) => registry.answerNames(jurisdictionCode, year, field),
      registry.leavesClaimedChildOutOfCount(jurisdictionCode, year),
    );
    latest.current += 1;
    const mine = latest.current;
    setRequest((r) => ({
      status: 'loading',
      previous: r.status === 'success' ? r : undefined,
    }));
    client
      .computeTakeHomeCalculation({
        jurisdiction_code: jurisdictionCode,
        year,
        salary: form.salary.trim(),
        language_code: languageCode,
        include_trace: true,
        ...(answers.length > 0 ? { answers } : {}),
      })
      .then(
        (response) => {
          if (latest.current !== mine) return;
          try {
            setRequest({
              status: 'success',
              asked: { jurisdictionName, year, jurisdictionCode },
              response,
              adapted: registry.adapt(jurisdictionCode, year, response),
              used: read.used,
            });
          } catch (error: unknown) {
            // An adapter that cannot read a trace must not leave the page loading.
            setRequest({ status: 'error', error });
          }
        },
        (error: unknown) => {
          if (latest.current === mine) setRequest({ status: 'error', error });
        },
      );
  }

  function submit() {
    run(answers);
  }

  /**
   * Drops every optional answer and asks again, for the place, year and salary
   * the answer on screen is for (the form is put back to them).
   */
  function backToSalaryOnly() {
    if (request.status !== 'success') return;
    const { asked: card, response } = request;
    setHome(NO_HOME_TICKS);
    run({}, true, {
      jurisdictionCode: card.jurisdictionCode,
      year: card.year,
      salary: response.salary,
    });
  }

  const failure =
    request.status === 'error' ? describeFailure(request.error) : null;

  return {
    failure,
    canSubmit: values.year !== null,
    jurisdictionsState,
    values,
    salaryCheck,
    request,
    built: seed?.built ?? null,
    questions: questionViews(
      asked,
      answers,
      answerProblems,
      values.year ?? now().getFullYear(),
      values.year === null
        ? undefined
        : registry.birthMonthAges(values.jurisdictionCode, values.year),
    ),
    blockedByAnswers,
    home,
    tickHome,
    setAnswer,
    backToSalaryOnly,
    payPeriod,
    setPayPeriod,
    setJurisdictionCode,
    setYear,
    setSalary,
    submit,
  };
}
