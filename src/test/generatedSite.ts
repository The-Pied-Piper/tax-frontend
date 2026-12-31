// Test data only: nothing in the build imports this file. Shared stand-ins for
// the tests that generate salary pages into a temporary folder.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type {
  ComputeTakeHomeCalculationResponse,
  ListJurisdictionsResponse,
} from '../api';
import fixture70000 from '../api/fixtures/compute-on-2026-70000.json';
import jurisdictions from '../api/fixtures/jurisdictions.json';
import { salaries, type Province } from '../../build/salaryPages/provinces';
import type {
  EngineAnswer,
  EngineAnswers,
} from '../../build/salaryPages/generate';

export const apiBaseUrl = 'https://api.test/tax/v1';
export const siteUrl = 'https://aftertaxlens.com';
/** The calculator's index.html, the template of the calculator and salary pages. */
export const template = readFileSync('index.html', 'utf8');
/** The template of the content pages: the same head, and the switch-only script. */
export const contentTemplate = readFileSync('content.html', 'utf8');

/** A made-up second province, to show that adding one is one list entry. */
export const xland: Province = {
  code: 'CA-XX',
  slug: 'ca-xx',
  year: 2026,
  from: 10000,
  to: 20000,
  step: 5000,
};
/** The API's list with the made-up province added. */
export const withXland = {
  jurisdictions: [
    ...jurisdictions.jurisdictions,
    {
      code: 'CA-XX',
      name: 'Xland',
      years: [{ year: 2026, provisional: false }],
    },
  ],
};

/** The API's list with Alberta added, as it lists it: 2026 provisional. */
export const withAlberta = {
  jurisdictions: [
    ...jurisdictions.jurisdictions,
    {
      code: 'CA-AB',
      name: 'Alberta',
      years: [{ year: 2026, provisional: true }],
    },
  ],
};

/**
 * The provinces of the list that the API's list returns: a build with a site URL
 * fails on a listed province the API does not return, so a test that builds
 * with one passes only the provinces its fake API lists.
 */
export function listedIn(
  provinces: Province[],
  list: { jurisdictions: { code: string }[] } = jurisdictions,
): Province[] {
  return provinces.filter((p) =>
    list.jurisdictions.some((j) => j.code === p.code),
  );
}

/** What the engine answers for a saved API response: everything but `provisional`, which is the service's policy. */
export function engineOf(
  response: ComputeTakeHomeCalculationResponse,
): EngineAnswer {
  return {
    salary: response.salary,
    total_deductions: response.total_deductions,
    income_tax: response.income_tax,
    total_savings: response.total_savings,
    savings: response.savings,
    take_home: response.take_home,
    unit: response.unit,
    average_income_tax_rate: response.average_income_tax_rate,
    marginal_income_tax_rate: response.marginal_income_tax_rate,
    return_benefits: response.return_benefits,
    other_benefits: response.other_benefits,
    trace: response.trace,
  };
}

const engineAnswer70000 = engineOf(
  fixture70000 as unknown as ComputeTakeHomeCalculationResponse,
);

/**
 * The $70,000 answer with one trace line under each form, so every form still
 * has its heading and its link in the advanced view. The lines are most of a
 * page's size: for tests that follow links and read head tags, never the lines,
 * building and parsing pages without the rest is about ten times faster.
 */
export const answerWithShortTrace = (): EngineAnswer => ({
  ...engineAnswer70000,
  trace: engineAnswer70000.trace?.map((form) => ({
    ...form,
    lines: form.lines.slice(0, 1),
  })),
});

/**
 * What the local engine would answer: the $70,000 answer for every salary of every
 * province, or what `answerFor` makes of the province and the salary.
 */
export function engineAnswers(
  provinces: Province[],
  answerFor: (province: Province, salary: string) => EngineAnswer = () =>
    engineAnswer70000,
): EngineAnswers {
  const answers: EngineAnswers = {};
  for (const province of provinces) {
    // Entries may share a code (one salary each), so their answers are merged.
    answers[province.code] = {
      ...answers[province.code],
      ...Object.fromEntries(
        salaries(province).map((n) => [
          n.toString(),
          answerFor(province, n.toString()),
        ]),
      ),
    };
  }
  return answers;
}

/** The engine's answers for the provinces, with the API's list of places beside them: what generating pages takes in. */
export function engineOptions(
  provinces: Province[],
  list: unknown = jurisdictions,
  answerFor?: (province: Province, salary: string) => EngineAnswer,
) {
  return {
    answers: engineAnswers(provinces, answerFor),
    list: list as ListJurisdictionsResponse,
    baseUrl: apiBaseUrl,
  };
}

/**
 * Call once at the top of a test file. Returns a function that makes a new
 * temporary folder; every folder is removed after each test.
 */
export function tmpDirs(prefix: string): () => string {
  const made: string[] = [];
  afterEach(() => {
    for (const dir of made.splice(0))
      rmSync(dir, { recursive: true, force: true });
  });
  return () => {
    const dir = mkdtempSync(join(tmpdir(), `${prefix}-`));
    made.push(dir);
    return dir;
  };
}
