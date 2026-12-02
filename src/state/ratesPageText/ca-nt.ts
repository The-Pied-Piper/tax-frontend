import { note } from '../hubNoteText/shared';
import type { CauseForm, RatesNote, RatesPageText } from '../ratesPageTypes';

/**
 * The Northwest Territories rates page: the wording of the rates page, with every figure a spec the Northwest
 * Territories sweep resolves (see `hubNotes.ts`). The territory has no health premium, surtax or low-income tax reduction,
 * so its notes are the federal brackets, its four brackets, and the Employment Insurance and Canada Pension Plan steps.
 * The northern residents deduction (at most a fifth of net income, a set amount above a certain salary) moves every
 * bracket to a higher salary than the form thresholds and the pension shift give, so the salary where a bracket starts is
 * the engine's own edge (`e:`), not a figure worked out from the taxable income.
 */
const pool: Record<string, string> = {
  // Rules the forms print as words or round numbers, which no data of ours holds: declared, so a test can see them.
  cpp2Cents: 'l:4 cents',
  oneDollar: 'l:$1',
  deductionShare: 'l:20%',
  fedLowestPct: 'p:fed_bracket_1_rate',
  // The two rates, at sweep salaries just after each change.
  lowMarginal: 'h:marginal@4000',
  topMarginal: 'h:marginal@300000',
  keepTop: 'u:marginal@300000',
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
  // Federal tax starts, and the federal brackets.
  fedStartSalary: 'e:24445',
  fedFirstRate: 'h:marginal@24445',
  fedTaxPart: 'w:marginal@24445-12000',
  fedBasicAmount: 'f:fed_bpa',
  fedBracket2: 'p:fed_bracket_2_rate',
  fedBracket2Ti: 'f:fed_bracket_2_ti',
  fedBracket2Salary: 'e:67000',
  fedBracket2Rate: 'h:marginal@68000',
  fedBracket3: 'p:fed_bracket_3_rate',
  fedBracket3Ti: 'f:fed_bracket_3_ti',
  fedBracket3Salary: 'e:126000',
  fedBracket3Rate: 'h:marginal@130000',
  fedBracket4: 'p:fed_bracket_4_rate',
  fedBracket4Ti: 'f:fed_bracket_4_ti',
  fedBracket4Salary: 'e:190000',
  fedBracket4Rate: 'h:marginal@191000',
  bpaTaperPoint: 'x:fed_bpa_taper_points',
  bpaTaperSalary: 'e:182000',
  bpaTaperRate: 'h:marginal@184000',
  bpaTaperEnd: 'e:255000',
  bpaTaperEndRate: 'h:marginal@260000',
  fedBracket5: 'p:fed_bracket_5_rate',
  fedBracket5Ti: 'f:fed_bracket_5_ti',
  // The northern residents deduction reaches its set amount.
  deductionEnds: 'e:40000',
  deductionEndsRate: 'h:marginal@41000',
  // Northwest Territories tax starts, and its brackets.
  ntStartSalary: 'e:24783',
  ntStartRate: 'h:marginal@25000',
  nt1: 'p:nt_bracket_1_rate',
  ntCreditRate: 'p:nt_credit_rate',
  nt2: 'p:nt_bracket_2_rate',
  ntBracket2Ti: 'f:nt_bracket_2_ti',
  ntBracket2Salary: 'e:61000',
  ntBracket2Rate: 'h:marginal@62000',
  nt3: 'p:nt_bracket_3_rate',
  ntBracket3Ti: 'f:nt_bracket_3_ti',
  ntBracket3Salary: 'e:115000',
  ntBracket3Rate: 'h:marginal@120000',
  nt4: 'p:nt_bracket_4_rate',
  ntBracket4Ti: 'f:nt_bracket_4_ti',
  ntBracket4Salary: 'e:181000',
  ntBracket4Rate: 'h:marginal@182000',
  // The Canada Pension Plan.
  cppYmpe: 'f:cpp_ympe',
  yampe: 'f:yampe',
  cpp2Rate: 'p:cpp2_rate',
  afterCppRate: 'h:marginal@75000',
  afterCpp2Rate: 'h:marginal@86000',
  // How to read the salaries.
  taxableFactor: 'x:taxable_factor',
  taxableConstant: 'f:taxable_constant',
  taxableFactor2: 'x:taxable_factor_2',
  taxableConstant2: 'f:taxable_constant_2',
  taxableCut: 'f:taxable_cut',
  shiftFedBracket2: 'f:shift_fed_bracket_2',
  shiftNtBracket2: 'f:shift_nt_bracket_2',
};

function words(text: string, forms: CauseForm[] = []): RatesNote {
  return { ...note(text, pool), forms };
}

/** A figure each table cell needs and the notes do not: the rows of the brackets, and the limits. */
const tablePool: Record<string, string> = {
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
  fed3After: 'a:marginal@130000',
  fed4After: 'a:marginal@191000',
  fed5After: 'a:marginal@270000',
  nt1Ti: 'f:nt_bracket_1_ti',
  nt2Ti: 'f:nt_bracket_2_ti',
  nt2: 'p:nt_bracket_2_rate',
  nt2Sal: 'e:61000',
  nt3Ti: 'f:nt_bracket_3_ti',
  nt3: 'p:nt_bracket_3_rate',
  nt3Sal: 'e:115000',
  nt4Ti: 'f:nt_bracket_4_ti',
  nt4: 'p:nt_bracket_4_rate',
  nt4Sal: 'e:181000',
  nt2After: 'a:marginal@62000',
  nt3After: 'a:marginal@120000',
  nt4After: 'a:marginal@182000',
  fedFirstAfter: 'a:marginal@24445',
  ntStartAfter: 'a:marginal@25000',
  fedBpa: 'f:fed_bpa',
  fedBpaMin: 'f:fed_bpa_min',
  fedBpaStart: 'f:fed_bpa_taper_start',
  fedBpaEnd: 'f:fed_bpa_taper_end',
  fedLowest: 'p:fed_bracket_1_rate',
  fedLowestRatePrior: 'p:fed_lowest_rate_prior',
  cea: 'f:cea',
  ntBpa: 'f:nt_bpa',
  eiMaxPay: 'f:ei_stop',
  eiPremiumMax: 'n:ei_max_premium',
  cppMax: 'n:cpp_max',
  cpp2Max: 'f:cpp2_max',
  cppBase: 'p:cpp_base_rate',
  cppExtra: 'p:cpp_enhanced_rate',
};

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

/** The first row says where tax starts in salary and the rate there, since its taxable income is $0. */
const brackets = (kind: 'fed' | 'nt', count: number) =>
  Array.from({ length: count }, (_, at) => at + 1).map((n) => [
    `{${kind}${n.toString()}Ti}`,
    `{${kind}${n.toString()}}`,
    n === 1
      ? `tax starts at about {${kind === 'fed' ? 'fedStartSalary' : 'ntStartSalary'}}`
      : `{${kind}${n.toString()}Sal}`,
    n === 1
      ? `{${kind === 'fed' ? 'fedFirstAfter' : 'ntStartAfter'}}`
      : `{${kind}${n.toString()}After}`,
  ]);

const bracketHead = [
  'Taxable income from',
  'Rate',
  'Salary where it starts',
  'Marginal rate after',
];

export const northwestTerritoriesRatesPage: RatesPageText = {
  title: 'Northwest Territories marginal and average tax rate, 2026',
  description:
    'See how much of each extra dollar and of your whole salary goes to tax in the Northwest Territories in 2026, and what causes every step.',
  heading:
    'Northwest Territories marginal and average tax rate by salary, 2026',
  intro: [
    words(
      'In the Northwest Territories the marginal rate is the share of your next dollar that goes to income tax, Canada Pension Plan and Employment Insurance. It climbs from about {lowMarginal} once you pay into the Canada Pension Plan (from {cppStart}) to {topMarginal} above {topStart}. The average rate climbs more slowly, to {avgAt500k} at {salary500k}. The Northwest Territories have no health premium or surtax, so once income tax starts the rate rises only where a federal or territorial tax bracket starts, or where the northern residents deduction stops growing. It falls where Employment Insurance or the Canada Pension Plan stops.',
    ),
    words(
      'Both rates count income tax (federal and Northwest Territories), Canada Pension Plan in both tiers, and Employment Insurance as Form T2204 works it out. Credits paid to you when you file are not counted. They are for a single person whose only income is a salary.',
    ),
  ],
  howToRead: [
    words(
      'The bracket thresholds printed on the tax forms are taxable incomes, and the federal basic personal amount uses net income. Neither is your salary. For a salary only, net income is your salary less the enhanced part of your Canada Pension Plan, which you deduct. The Canada Pension Plan and Employment Insurance limits are on pay, so they are already salaries.',
    ),
    words(
      'From {cppStart} up to {cppYmpe}, net income is about {taxableFactor} of your salary plus {taxableConstant}. From {cppYmpe} to {yampe} the first tier has stopped and the second tier takes off {cpp2Cents} for every dollar, so net income is about {taxableFactor2} of your salary plus {taxableConstant2}. From {yampe} up it is your salary less {taxableCut}. So a threshold on a form sits a little higher in salary: about {shiftFedBracket2} higher at a taxable income of {fedBracket2Ti}, about {shiftNtBracket2} higher at {ntBracket2Ti}, and {taxableCut} higher from {yampe}.',
    ),
    words(
      'Taxable income is net income less the northern residents deduction. This page assumes you lived in your own home in the north all year and made no trips. The deduction can be at most {deductionShare} of your net income, and above {deductionEnds} it stays at a set amount. Once it is at that amount, every bracket starts at a salary higher by the same amount than the shift above alone gives. This page gives the salary where the rate really changes, as the engine finds it.',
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
          'From {cppStart} to about {fedStartSalary} the rate is {cppEiRate}: Canada Pension Plan at {cppRate} and Employment Insurance at {eiRate}, with no income tax yet.',
          ['schedule8', 't2204'],
        ),
        words(
          'It is {fedFirstRate} from about {fedStartSalary}, when federal income tax starts. That is {cppEiRate} for the pension and insurance payments plus about {fedTaxPart} of federal tax ({fedLowestPct} of each extra dollar, less the credits that grow with it). It is a total, not a tax rate. Only part of each extra dollar is taxed, because the northern residents deduction grows with your income. The federal {fedBracket2} rate starts much higher, at a taxable income of {fedBracket2Ti}. Federal tax begins at about {fedStartSalary}, above the basic amount of {fedBasicAmount}, because of the Canada employment amount, the pension and insurance credits, and the northern residents deduction.',
          ['t1'],
        ),
        words(
          'From about {ntStartSalary} the rate is {ntStartRate}: the first Northwest Territories tax rate, {nt1}, on top of the federal tax and the payments. Territorial tax starts when it passes the territory’s credits: its basic personal amount and its credits for your Canada Pension Plan and Employment Insurance payments, at {ntCreditRate}. The Northwest Territories have no tax reduction, premium or surtax.',
          ['nt428'],
        ),
      ],
    },
    {
      heading: '$25,000 to $65,000',
      notes: [
        words(
          'From about {deductionEnds} the rate is {deductionEndsRate}. The northern residents deduction can be at most {deductionShare} of your net income, so until now it grew with every extra dollar and kept part of it out of tax. At {deductionEnds} it reaches its set amount and stops growing, so all of each extra dollar is taxed.',
          ['t1'],
        ),
        words(
          'From about {ntBracket2Salary} the rate is {ntBracket2Rate}: the second Northwest Territories tax rate, {nt2}, starts at a taxable income of {ntBracket2Ti}.',
          ['nt428'],
        ),
      ],
    },
    {
      heading: '$65,000 to $130,000',
      notes: [
        words(
          'From about {fedBracket2Salary} the rate is {fedBracket2Rate}: the federal rate rises to {fedBracket2} at a taxable income of {fedBracket2Ti}.',
          ['t1'],
        ),
        words(
          'Employment Insurance stops at {eiStop}, at most {eiMax} a year, and the rate falls to {afterEiRate}.',
          ['t2204'],
        ),
        words(
          'The main Canada Pension Plan amount stops at {cppYmpe}. A second tier takes {cpp2Rate} of each dollar from there to {yampe}, so the rate falls to {afterCppRate}, and then to {afterCpp2Rate} at {yampe}, when that tier stops.',
          ['schedule8'],
        ),
        words(
          'From about {ntBracket3Salary} the rate is {ntBracket3Rate}: the third Northwest Territories tax rate, {nt3}, starts at a taxable income of {ntBracket3Ti}.',
          ['nt428'],
        ),
        words(
          'From about {fedBracket3Salary} the rate is {fedBracket3Rate}: the federal rate rises to {fedBracket3} at a taxable income of {fedBracket3Ti}.',
          ['t1'],
        ),
      ],
    },
    {
      heading: '$130,000 to $268,000',
      notes: [
        words(
          'From about {ntBracket4Salary} the rate is {ntBracket4Rate}: the top Northwest Territories tax rate, {nt4}, starts at a taxable income of {ntBracket4Ti}.',
          ['nt428'],
        ),
        words(
          'From about {bpaTaperSalary} the rate is {bpaTaperRate}: the federal basic personal amount begins to shrink, which adds about {bpaTaperPoint} point to the rate. It shrinks with net income, which the northern residents deduction does not lower, so it begins at a lower salary than the federal bracket below.',
          ['t1'],
        ),
        words(
          'From about {fedBracket4Salary} the rate is {fedBracket4Rate}: the federal rate rises to {fedBracket4} at a taxable income of {fedBracket4Ti}.',
          ['t1'],
        ),
        words(
          'From about {bpaTaperEnd} the federal basic personal amount has finished shrinking, and the rate eases to {bpaTaperEndRate}.',
          ['t1'],
        ),
      ],
    },
    {
      heading: 'About $268,000 and above',
      notes: [
        words(
          'From about {topStart} the line is straight at {topMarginal}: the federal top rate, {fedBracket5}, starts at a taxable income of {fedBracket5Ti}. Of every extra dollar, {topMarginal} goes to tax, and you keep {keepTop}. At {salary500k} the average rate is {avgAt500k}.',
          ['t1', 'nt428'],
        ),
      ],
    },
  ],
  tables: [
    {
      heading: 'Federal brackets, 2026 (Form T1)',
      before: words(
        'The tax forms print each bracket as a taxable income. This table adds the salary where it starts and the marginal rate just after, so you can match the chart to the forms.',
      ),
      caption: 'Federal brackets, 2026',
      head: bracketHead,
      ...cells(brackets('fed', 5)),
      after: {
        ...note(
          'The lowest federal rate is {fedLowest} for the whole of 2026. In 2025 it was {fedLowestRatePrior}. The federal basic personal amount is {fedBpa}, and shrinks to {fedBpaMin} between a net income of {fedBpaStart} and {fedBpaEnd}. The Canada employment amount is {cea}.',
          tablePool,
        ),
      },
    },
    {
      heading: 'Northwest Territories brackets, 2026 (Form NT428)',
      caption: 'Northwest Territories brackets, 2026',
      head: bracketHead,
      ...cells(brackets('nt', 4)),
      after: note(
        'The Northwest Territories’ basic personal amount is {ntBpa}, the same at every income, and the credit rate is {ntCreditRate}. Territorial tax starts at a salary of about {ntStartSalary}, later than the amount alone gives, for two reasons. The credits for your Canada Pension Plan and Employment Insurance payments are added to the basic amount, and the northern residents deduction takes part of your income off first.',
        { ...pool, ...tablePool },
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
