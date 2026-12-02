import { note } from '../hubNoteText/shared';
import type { CauseForm, RatesNote, RatesPageText } from '../ratesPageTypes';

/**
 * The Yukon rates page: the wording of the rates page, with every figure a spec the Yukon sweep resolves
 * (see `hubNotes.ts`). Yukon has no low-income tax reduction, so every step is the start of a bracket, the end of a
 * payment or a change in a deduction. The Yukon return takes the northern residents deduction off taxable income, so a
 * bracket starts at a higher salary than its taxable income alone gives: every salary here is read from the engine's own
 * edges (`e:`, `y:`), never worked out from a form threshold.
 */
const pool: Record<string, string> = {
  // Rules the forms print as words or round numbers, which no data of ours holds: declared, so a test can see them.
  cpp2Cents: 'l:4 cents',
  oneDollar: 'l:$1',
  // The two rates, at sweep salaries just after each change.
  lowMarginal: 'h:marginal@4000',
  topMarginal: 'h:marginal@300000',
  topStart: 'e:265000',
  avgAt500k: 'h:average@500000',
  salary500k: 'd:500000',
  cppStart: 'f:cpp_start',
  // Employment Insurance and the $2,000 rule.
  eiStart: 'f:ei_exemption',
  eiFullSalary: 'f:ei_band_end',
  eiFullAmount: 'n:ei_band_top',
  zeroRate: 'h:marginal@1000',
  eiBandRate: 'h:marginal@2020',
  eiOnlyRate: 'h:marginal@3000',
  cppEiRate: 'h:marginal@12000',
  cppRate: 'p:cpp_rate',
  eiRate: 'p:ei_rate',
  eiStop: 'f:ei_stop',
  eiMax: 'n:ei_max_premium',
  afterEiRate: 'h:marginal@69000',
  // Income tax starts, and the deduction stops growing.
  taxStartSalary: 'e:24000',
  taxStartRate: 'y:24000',
  deductionSalary: 'e:40000',
  deductionRate: 'y:40000',
  fedLowestPct: 'p:fed_bracket_1_rate',
  ytLowestPct: 'p:yt_bracket_1_rate',
  fedBracket2: 'p:fed_bracket_2_rate',
  ytBracket2: 'p:yt_bracket_2_rate',
  bracket2Ti: 'f:yt_bracket_2_ti',
  bracket2Salary: 'e:67000',
  bracket2Rate: 'y:67000',
  fedBracket3: 'p:fed_bracket_3_rate',
  ytBracket3: 'p:yt_bracket_3_rate',
  bracket3Ti: 'f:yt_bracket_3_ti',
  bracket3Salary: 'e:126000',
  bracket3Rate: 'y:126000',
  fedBracket4: 'p:fed_bracket_4_rate',
  ytBracket4: 'p:yt_bracket_4_rate',
  bracket4Ti: 'f:yt_bracket_4_ti',
  bracket4Salary: 'e:190000',
  bracket4Rate: 'y:190000',
  fedBasicAmount: 'f:fed_bpa',
  bpaTaperStart: 'e:182000',
  bpaTaperRate: 'y:182000',
  bpaTaperEnd: 'e:255000',
  bpaTaperEndRate: 'y:255000',
  bpaTaperPoint: 'x:fed_bpa_taper_points',
  fedBracket5: 'p:fed_bracket_5_rate',
  bracket5Ti: 'f:fed_bracket_5_ti',
  bracket5Rate: 'y:265000',
  ytBracket5: 'p:yt_bracket_5_rate',
  ytBracket5Ti: 'f:yt_bracket_5_ti',
  // The Canada Pension Plan.
  cppYmpe: 'f:cpp_ympe',
  yampe: 'f:yampe',
  cpp2Rate: 'p:cpp2_rate',
  afterCppRate: 'h:marginal@75000',
  afterCpp2Rate: 'h:marginal@86000',
};

/** A figure each table cell needs and the notes do not: the rows of the brackets and the limits. */
const tablePool: Record<string, string> = {
  // Table cells: each bracket's start in taxable income and in salary, its rate and the marginal rate after it.
  fed1: 'p:fed_bracket_1_rate',
  fed1Ti: 'f:fed_bracket_1_ti',
  fed2Ti: 'f:fed_bracket_2_ti',
  fed2: 'p:fed_bracket_2_rate',
  fed2Sal: 'e:67000',
  fed3Ti: 'f:fed_bracket_3_ti',
  fed3: 'p:fed_bracket_3_rate',
  fed3Sal: 'e:126000',
  fed4Ti: 'f:fed_bracket_4_ti',
  fed4: 'p:fed_bracket_4_rate',
  fed4Sal: 'e:190000',
  fed5Ti: 'f:fed_bracket_5_ti',
  fed5: 'p:fed_bracket_5_rate',
  fed5Sal: 'e:265000',
  fed2After: 'a:marginal@68000',
  fed3After: 'a:marginal@127000',
  fed4After: 'a:marginal@191000',
  fed5After: 'a:marginal@270000',
  yt1Ti: 'f:yt_bracket_1_ti',
  yt1: 'p:yt_bracket_1_rate',
  yt2Ti: 'f:yt_bracket_2_ti',
  yt2: 'p:yt_bracket_2_rate',
  yt2Sal: 'e:67000',
  yt3Ti: 'f:yt_bracket_3_ti',
  yt3: 'p:yt_bracket_3_rate',
  yt3Sal: 'e:126000',
  yt4Ti: 'f:yt_bracket_4_ti',
  yt4: 'p:yt_bracket_4_rate',
  yt4Sal: 'e:190000',
  yt5Ti: 'f:yt_bracket_5_ti',
  yt5: 'p:yt_bracket_5_rate',
  yt2After: 'a:marginal@68000',
  yt3After: 'a:marginal@127000',
  yt4After: 'a:marginal@191000',
  taxStartAfter: 'a:marginal@25000',
  fedLowest: 'p:fed_bracket_1_rate',
  fedLowestRatePrior: 'p:fed_lowest_rate_prior',
  fedBpa: 'f:fed_bpa',
  fedBpaMin: 'f:fed_bpa_min',
  fedBpaStart: 'f:fed_bpa_taper_start',
  fedBpaEnd: 'f:fed_bpa_taper_end',
  cea: 'f:cea',
  ytBpa: 'f:yt_bpa',
  ytCreditRate: 'p:yt_credit_rate',
  eiMaxPay: 'f:ei_stop',
  eiPremiumMax: 'n:ei_max_premium',
  cppMax: 'n:cpp_max',
  cpp2Max: 'f:cpp2_max',
  cppBase: 'p:cpp_base_rate',
  cppExtra: 'p:cpp_enhanced_rate',
};

function words(text: string, forms: CauseForm[] = []): RatesNote {
  return { ...note(text, { ...pool, ...tablePool }), forms };
}

/** A table whose cells are words; its figures are the ones its cells use. */
function cells(rows: string[][]): {
  rows: string[][];
  figures: Record<string, string>;
} {
  const figures: Record<string, string> = {};
  for (const cell of rows.flat()) {
    for (const match of cell.matchAll(/\{([a-zA-Z0-9]+)\}/g)) {
      const name = match[1] ?? '';
      const spec = tablePool[name] ?? pool[name];
      if (spec !== undefined) figures[name] = spec;
    }
  }
  return { rows, figures };
}

/** The rows of a bracket table; the first has no starting salary of its own: tax starts where the figure says. */
const brackets = (
  kind: 'fed' | 'yt',
  count: number,
  startRate: string,
  last?: string[],
) => [
  [
    `{${kind}1Ti}`,
    `{${kind}1}`,
    'tax starts at about {taxStartSalary}',
    startRate,
  ],
  ...Array.from({ length: count - 1 }, (_, at) => {
    const n = (at + 2).toString();
    return [
      `{${kind}${n}Ti}`,
      `{${kind}${n}}`,
      `{${kind}${n}Sal}`,
      `{${kind}${n}After}`,
    ];
  }),
  ...(last ? [last] : []),
];

export const yukonRatesPage: RatesPageText = {
  title: 'Yukon marginal and average tax rate by salary, 2026',
  description:
    'See how much of each extra dollar and of your whole salary goes to tax in Yukon in 2026, from $0 to $500,000, and what causes every step.',
  heading: 'Yukon marginal and average tax rate by salary, 2026',
  intro: [
    words(
      'In Yukon the marginal rate is the share of your next dollar that goes to income tax, Canada Pension Plan and Employment Insurance. It climbs from about {lowMarginal} once you pay into the Canada Pension Plan (from {cppStart}) to {topMarginal} above {topStart}. The average rate climbs more slowly, to {avgAt500k} at {salary500k}. Yukon has no low-income tax reduction, so the rate has no spikes. It rises where a tax bracket starts, and falls where Employment Insurance or the Canada Pension Plan stops.',
    ),
    words(
      'Both rates count income tax (federal and Yukon), Canada Pension Plan in both tiers, and Employment Insurance as Form T2204 works it out. Credits paid to you when you file are not counted. They are for a single person who lives in Yukon all year and whose only income is a salary.',
    ),
  ],
  howToRead: [
    words(
      'The bracket thresholds printed on the tax forms are taxable incomes, not salaries. Two things come off your salary before it becomes taxable income: the enhanced part of your Canada Pension Plan, and the northern residents deduction (Form T2222). This page assumes you lived in your own home in the north all year and made no trips. So a threshold on a form sits well above that amount in salary. For example, the second bracket starts at a taxable income of {bracket2Ti}, which is a salary of about {bracket2Salary}. The Canada Pension Plan and Employment Insurance limits are on pay, so they are already salaries. This page gives the salary.',
    ),
  ],
  groups: [
    {
      heading: 'Up to $25,000',
      notes: [
        words(
          'Up to {eiStart} the marginal rate is {zeroRate}. From {eiStart} to about {eiFullSalary} it is {eiBandRate}, because the Employment Insurance counted rises by {oneDollar} for every {oneDollar} of salary, until it reaches about {eiFullAmount}.',
          ['t2204'],
        ),
        words(
          'From about {eiFullSalary} to {cppStart}, only Employment Insurance is taken, {eiOnlyRate} of each extra dollar. At {cppStart} the Canada Pension Plan starts, and the rate steps up.',
          ['t2204', 'schedule8'],
        ),
        words(
          'From {cppStart} to about {taxStartSalary} the rate is {cppEiRate}: Canada Pension Plan at {cppRate} and Employment Insurance at {eiRate}, with no income tax yet.',
          ['schedule8', 't2204'],
        ),
        words(
          'From about {taxStartSalary} the rate is {taxStartRate}. That is the pension and insurance payments plus federal tax ({fedLowestPct}) and Yukon tax ({ytLowestPct}) on part of each extra dollar. Only part is taxed because the northern residents deduction grows with your income, and so do your credits for pension and insurance payments. It is a total, not a tax rate. Income tax starts at about {taxStartSalary}, well above the basic amount of {fedBasicAmount}, because those credits and the deduction come off first.',
          ['t1', 'yt428'],
        ),
      ],
    },
    {
      heading: '$25,000 to $67,000',
      notes: [
        words(
          'The rate stays {taxStartRate} to about {deductionSalary}. Yukon has no low-income tax reduction, so nothing else bends the line.',
          ['yt428'],
        ),
        words(
          'From about {deductionSalary} the rate rises to {deductionRate}. Until then the northern residents deduction grows with your income, which takes some of the tax off each extra dollar. From there it stops growing, so more of each extra dollar is taxed.',
          ['t1'],
        ),
      ],
    },
    {
      heading: '$67,000 to $126,000',
      notes: [
        words(
          'From about {bracket2Salary} the rate is {bracket2Rate}. Both second brackets start there: the federal rate rises to {fedBracket2} and Yukon’s to {ytBracket2}, at a taxable income of {bracket2Ti}.',
          ['t1', 'yt428'],
        ),
        words(
          'Employment Insurance stops at {eiStop}, at most {eiMax} a year, and the rate falls to {afterEiRate}.',
          ['t2204'],
        ),
        words(
          'The main Canada Pension Plan amount stops at {cppYmpe}. A second tier takes {cpp2Rate} of each dollar from there to {yampe}, so the rate falls to {afterCppRate}, and then to {afterCpp2Rate} at {yampe}, when that tier stops.',
          ['schedule8'],
        ),
      ],
    },
    {
      heading: '$126,000 to $260,000',
      notes: [
        words(
          'From about {bracket3Salary} the rate is {bracket3Rate}: the federal rate rises to {fedBracket3} and Yukon’s to {ytBracket3}, at a taxable income of {bracket3Ti}.',
          ['t1', 'yt428'],
        ),
        words(
          'From about {bpaTaperStart} the rate is {bpaTaperRate}. The federal basic personal amount begins to shrink, which adds about {bpaTaperPoint} point to the rate.',
          ['t1'],
        ),
        words(
          'From about {bracket4Salary} the rate is {bracket4Rate}: the federal rate rises to {fedBracket4} and Yukon’s to {ytBracket4}, at a taxable income of {bracket4Ti}.',
          ['t1', 'yt428'],
        ),
        words(
          'From about {bpaTaperEnd} the rate falls to {bpaTaperEndRate}, because the federal basic personal amount has finished shrinking.',
          ['t1'],
        ),
      ],
    },
    {
      heading: 'About $268,000 and above',
      notes: [
        words(
          'From about {topStart} the line is straight: of every extra dollar, {bracket5Rate} goes to tax. The federal top rate, {fedBracket5}, starts then, at a taxable income of {bracket5Ti}. At {salary500k} the average rate is {avgAt500k}.',
          ['t1', 'yt428'],
        ),
        words(
          'Yukon’s fifth rate, {ytBracket5}, starts at a taxable income of {ytBracket5Ti}, past the end of the chart.',
          ['yt428'],
        ),
      ],
    },
  ],
  tables: [
    {
      heading: 'Federal brackets, 2026 (Form T1)',
      before: words(
        'The tax forms print each bracket as a taxable income. These tables add the salary where it starts and the marginal rate just after, so you can match the chart to the forms.',
      ),
      caption: 'Federal brackets, 2026',
      head: [
        'Taxable income from',
        'Rate',
        'Salary where it starts',
        'Marginal rate after',
      ],
      ...cells(brackets('fed', 5, '{taxStartAfter}')),
      after: words(
        'The lowest federal rate is {fedLowest} for the whole of 2026. In 2025 it was {fedLowestRatePrior}. The federal basic personal amount is {fedBpa}, and shrinks to {fedBpaMin} between a net income of {fedBpaStart} and {fedBpaEnd}. The Canada employment amount is {cea}.',
      ),
    },
    {
      heading: 'Yukon brackets, 2026 (Form YT428)',
      caption: 'Yukon brackets, 2026',
      head: [
        'Taxable income from',
        'Rate',
        'Salary where it starts',
        'Marginal rate after',
      ],
      ...cells(
        brackets('yt', 4, '{taxStartAfter}', [
          '{yt5Ti}',
          '{yt5}',
          'past the end of the chart',
          'past the end of the chart',
        ]),
      ),
      after: words(
        'Yukon’s basic personal amount is at most {ytBpa}, and the credit rate is {ytCreditRate}. Yukon’s brackets start at the same taxable incomes as the federal ones, except the last, so the salaries are the same.',
      ),
    },
    {
      heading:
        'Canada Pension Plan and Employment Insurance, 2026 (Schedule 8, Form T2204)',
      caption: 'Canada Pension Plan and Employment Insurance, 2026',
      head: ['Item', 'Figure'],
      ...cells([
        ['Employment Insurance rate', '{eiRate}'],
        ['Most pay counted for Employment Insurance', '{eiMaxPay}'],
        ['Most Employment Insurance a year', '{eiPremiumMax}'],
        [
          'The {eiStart} rule',
          'Nothing is counted up to {eiStart}. Then {oneDollar} for every {oneDollar} of salary, until {eiFullAmount} at about {eiFullSalary}.',
        ],
        ['Canada Pension Plan starts above', '{cppStart}'],
        [
          'Canada Pension Plan rate',
          '{cppRate}, made up of {cppBase} base and {cppExtra} extra',
        ],
        ['Main amount stops at', '{cppYmpe}, at most {cppMax} a year'],
        ['Second tier rate', '{cpp2Rate} of pay from {cppYmpe} to {yampe}'],
        ['Second tier stops at', '{yampe}, at most {cpp2Max} a year'],
      ]),
    },
  ],
};
