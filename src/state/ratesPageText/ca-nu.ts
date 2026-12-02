import { note } from '../hubNoteText/shared';
import type { CauseForm, RatesNote, RatesPageText } from '../ratesPageTypes';

/**
 * The Nunavut rates page: the wording of the rates page, with every figure a spec the Nunavut sweep resolves
 * (see `hubNotes.ts`). Nunavut has no health premium, surtax or tax reduction, so its notes are the federal brackets,
 * Nunavut's four brackets, the northern residents deduction and the Employment Insurance and Canada Pension Plan steps.
 * The deduction moves every threshold: the form's taxable income is the salary less the deduction, so the salary where a
 * bracket starts is not the dataset's `_salary` fact (which leaves the deduction out) but the engine's own edge (the
 * salary specs `e:` and `y:`), and the words say "about" where the copy thread's text does.
 */
const pool: Record<string, string> = {
  // Rules the forms print as words or round numbers, which no data of ours holds: declared, so a test can see them.
  cpp2Cents: 'l:4 cents',
  oneDollar: 'l:$1',
  deductionShare: 'l:20%',
  fedLowestPct: 'p:fed_bracket_1_rate',
  // The two rates, at sweep salaries just after each change.
  lowMarginal: 'h:marginal@4000',
  topMarginal: 'h:marginal@375000',
  keepTop: 'u:marginal@375000',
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
  fedStartSalary: 'e:24000',
  fedFirstRate: 'h:marginal@25000',
  fedTaxPart: 'w:marginal@25000-12000',
  fedBasicAmount: 'f:fed_bpa',
  fedBracket2: 'p:fed_bracket_2_rate',
  fedBracket2Ti: 'f:fed_bracket_2_ti',
  fedBracket2Salary: 'e:67000',
  fedBracket2Rate: 'h:marginal@68000',
  fedBracket3: 'p:fed_bracket_3_rate',
  fedBracket3Ti: 'f:fed_bracket_3_ti',
  fedBracket3Salary: 'e:126000',
  fedBracket3Rate: 'h:marginal@127000',
  fedBracket4: 'p:fed_bracket_4_rate',
  fedBracket4Ti: 'f:fed_bracket_4_ti',
  fedBracket4Salary: 'e:190000',
  fedBracket4Rate: 'h:marginal@191000',
  bpaTaperSalary: 'e:182000',
  bpaTaperRate: 'h:marginal@183000',
  bpaTaperPoint: 'x:fed_bpa_taper_points',
  bpaTaperEnd: 'e:255000',
  bpaTaperEndRate: 'h:marginal@260000',
  fedBracket5: 'p:fed_bracket_5_rate',
  fedBracket5Ti: 'f:fed_bracket_5_ti',
  fedBracket5Salary: 'e:265000',
  fedBracket5Rate: 'h:marginal@270000',
  // Nunavut tax starts, the northern residents deduction stops growing, and Nunavut's brackets.
  nuStartSalary: 'e:26000',
  nuStartRate: 'y:26000',
  nu1: 'p:nu_bracket_1_rate',
  nuCreditRate: 'p:nu_credit_rate',
  nuBasicAmount: 'f:nu_bpa',
  deductionEnd: 'e:40000',
  afterDeductionRate: 'h:marginal@41000',
  nuBracket2: 'p:nu_bracket_2_rate',
  nuBracket2Ti: 'f:nu_bracket_2_ti',
  nuBracket2Salary: 'e:64000',
  nuBracket2Rate: 'h:marginal@65000',
  nuBracket3: 'p:nu_bracket_3_rate',
  nuBracket3Ti: 'f:nu_bracket_3_ti',
  nuBracket3Salary: 'e:120000',
  nuBracket3Rate: 'h:marginal@121000',
  nuBracket4: 'p:nu_bracket_4_rate',
  nuBracket4Ti: 'f:nu_bracket_4_ti',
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
  fed3After: 'a:marginal@127000',
  fed4After: 'a:marginal@191000',
  fed5After: 'a:marginal@270000',
  nu1Ti: 'f:nu_bracket_1_ti',
  nu2Ti: 'f:nu_bracket_2_ti',
  nu2: 'p:nu_bracket_2_rate',
  nu2Sal: 'e:64000',
  nu3Ti: 'f:nu_bracket_3_ti',
  nu3: 'p:nu_bracket_3_rate',
  nu3Sal: 'e:120000',
  nu4Ti: 'f:nu_bracket_4_ti',
  nu4: 'p:nu_bracket_4_rate',
  nu4Sal: 'e:190000',
  nu2After: 'a:marginal@65000',
  nu3After: 'a:marginal@121000',
  nu4After: 'a:marginal@191000',
  fedBpa: 'f:fed_bpa',
  fedBpaMin: 'f:fed_bpa_min',
  fedBpaStart: 'f:fed_bpa_taper_start',
  fedBpaEnd: 'f:fed_bpa_taper_end',
  fedLowest: 'p:fed_bracket_1_rate',
  fedLowestRatePrior: 'p:fed_lowest_rate_prior',
  cea: 'f:cea',
  nuBpa: 'f:nu_bpa',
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
const brackets = (kind: 'fed' | 'nu', count: number) =>
  Array.from({ length: count }, (_, at) => at + 1).map((n) => [
    `{${kind}${n.toString()}Ti}`,
    `{${kind}${n.toString()}}`,
    n === 1
      ? `tax starts at about {${kind === 'fed' ? 'fedStartSalary' : 'nuStartSalary'}}`
      : `{${kind}${n.toString()}Sal}`,
    n === 1
      ? `{${kind === 'fed' ? 'fedFirstRate' : 'nuStartRate'}}`
      : `{${kind}${n.toString()}After}`,
  ]);

const bracketHead = [
  'Taxable income from',
  'Rate',
  'Salary where it starts',
  'Marginal rate after',
];

export const nunavutRatesPage: RatesPageText = {
  title: 'Nunavut marginal and average tax rate by salary, 2026',
  description:
    'See how much of each extra dollar and of your whole salary goes to tax in Nunavut in 2026, and what causes every step.',
  heading: 'Nunavut marginal and average tax rate by salary, 2026',
  intro: [
    words(
      'In Nunavut the marginal rate is the share of your next dollar that goes to income tax, Canada Pension Plan and Employment Insurance. It climbs from about {lowMarginal} once you pay into the Canada Pension Plan (from {cppStart}) to {topMarginal} above {topStart}. The average rate climbs more slowly, to {avgAt500k} at {salary500k}. Nunavut has no health premium, surtax or tax reduction, so once income tax starts the rate rises only where a federal or Nunavut tax bracket starts, or where the northern residents deduction stops growing. It falls where Employment Insurance or the Canada Pension Plan stops, and where the federal basic personal amount stops shrinking.',
    ),
    words(
      'Both rates count income tax (federal and Nunavut), Canada Pension Plan in both tiers, and Employment Insurance as Form T2204 works it out. Credits paid to you when you file are not counted. They are for a single person whose only income is a salary.',
    ),
  ],
  howToRead: [
    words(
      'The bracket thresholds printed on the tax forms are taxable incomes, and the federal basic personal amount uses net income. Neither is your salary. Net income is your salary less the enhanced part of your Canada Pension Plan, which you deduct. Taxable income is that less the northern residents deduction. This page assumes you lived in your own home in the north all year and made no trips. The Canada Pension Plan and Employment Insurance limits are on pay, so they are already salaries.',
      ['t1'],
    ),
    words(
      'The northern residents deduction is {deductionShare} of your net income, up to a limit. It grows with your salary until about {deductionEnd}, then stays at its most. So a threshold on a form sits much higher in salary than the same number would without the deduction: the salary is the threshold plus the deduction plus the pension plan part. Without the deduction, taxable income would be about {taxableFactor} of your salary plus {taxableConstant} from {cppStart} up to {cppYmpe}, about {taxableFactor2} of your salary plus {taxableConstant2} from {cppYmpe} to {yampe} (the second tier takes off {cpp2Cents} for every dollar), and your salary less {taxableCut} from {yampe} up. This page gives the salary.',
      ['t1'],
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
          'It is {fedFirstRate} from about {fedStartSalary}, when federal income tax starts. That is {cppEiRate} for the pension and insurance payments plus about {fedTaxPart} of federal tax ({fedLowestPct} of each extra dollar, less the credits that grow with it and less the northern residents deduction, which grows too). It is a total, not a tax rate. Federal tax begins at this salary, well above the basic amount of {fedBasicAmount}, because the northern residents deduction takes off up to {deductionShare} of your income. The federal {fedBracket2} rate starts much higher, at a taxable income of {fedBracket2Ti}.',
          ['t1'],
        ),
      ],
    },
    {
      heading: '$25,000 to $50,000',
      notes: [
        words(
          'From about {nuStartSalary} the rate is {nuStartRate}: Nunavut’s first tax rate, {nu1}, on top of the federal tax and the payments. Nunavut tax starts when it passes Nunavut’s credits: its basic personal amount of {nuBasicAmount} and its credits for your Canada Pension Plan and Employment Insurance payments, at {nuCreditRate}. Nunavut has no tax reduction, premium or surtax.',
          ['nu428'],
        ),
        words(
          'From about {deductionEnd} the rate is {afterDeductionRate}. Until then each extra dollar also raises the northern residents deduction, which lowers the tax on it. At about {deductionEnd} the deduction reaches its most and stops growing.',
          ['t1'],
        ),
      ],
    },
    {
      heading: '$50,000 to $100,000',
      notes: [
        words(
          'From about {nuBracket2Salary} the rate is {nuBracket2Rate}: Nunavut’s second tax rate, {nuBracket2}, starts at a taxable income of {nuBracket2Ti}.',
          ['nu428'],
        ),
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
      ],
    },
    {
      heading: '$100,000 to $190,000',
      notes: [
        words(
          'From about {nuBracket3Salary} the rate is {nuBracket3Rate}: Nunavut’s third tax rate, {nuBracket3}, starts at a taxable income of {nuBracket3Ti}.',
          ['nu428'],
        ),
        words(
          'From about {fedBracket3Salary} the rate is {fedBracket3Rate}: the federal rate rises to {fedBracket3} at a taxable income of {fedBracket3Ti}.',
          ['t1'],
        ),
        words(
          'From about {bpaTaperSalary} the rate is {bpaTaperRate}. The federal basic personal amount begins to shrink, which adds about {bpaTaperPoint} point to the rate. It shrinks with net income, which the northern residents deduction does not lower, so it starts before the next bracket does.',
          ['t1'],
        ),
      ],
    },
    {
      heading: '$190,000 to $268,000',
      notes: [
        words(
          'From about {fedBracket4Salary} the rate is {fedBracket4Rate}. The federal rate rises to {fedBracket4} at a taxable income of {fedBracket4Ti}, and at almost the same salary Nunavut’s top rate, {nuBracket4}, starts at a taxable income of {nuBracket4Ti}.',
          ['t1', 'nu428'],
        ),
        words(
          'From about {bpaTaperEnd} the rate is {bpaTaperEndRate}: the federal basic personal amount has finished shrinking.',
          ['t1'],
        ),
      ],
    },
    {
      heading: 'About $268,000 and above',
      notes: [
        words(
          'From about {fedBracket5Salary} the line is straight at {topMarginal}: the federal rate rises to {fedBracket5} at a taxable income of {fedBracket5Ti}, the top federal bracket. Of every extra dollar, {topMarginal} goes to tax, and you keep {keepTop}. At {salary500k} the average rate is {avgAt500k}.',
          ['t1'],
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
      heading: 'Nunavut brackets, 2026 (Form NU428)',
      caption: 'Nunavut brackets, 2026',
      head: bracketHead,
      ...cells(brackets('nu', 4)),
      after: note(
        'Nunavut’s basic personal amount is {nuBpa}, the same at every income. Nunavut’s credits are worth {nuCreditRate} even above the {nu2} bracket.',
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
