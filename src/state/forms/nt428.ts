import { figuresOf, type FormPageSpec } from '../formPage';

const { result, printed } = figuresOf('ca-nt/nt428_credits');
const main = figuresOf('ca-nt/nt428');

/** Form NT428 in plain words. The figures are the 2025 form's, at a $70,000 salary. */
export const nt428: FormPageSpec = {
  id: 'nt428',
  name: 'Form NT428: Northwest Territories Tax',
  province: 'ca-nt',
  year: 2025,
  exampleSalary: '70000',
  title: 'Form NT428: Northwest Territories Tax, in plain words',
  description:
    'What Form NT428 is for and what each part asks, in plain words, with a worked example for a $70,000 salary.',
  intro:
    'This is the form that works out how much income tax you owe the Northwest Territories. If you lived in the Northwest Territories at the end of the year, it is the Northwest Territories part of your tax return.',
  sections: [
    {
      id: 'income',
      heading: 'Your taxable income',
      lines: 'Line 1',
      paragraph:
        'Taxable income is the part of your income that tax is charged on. This form does not work it out. It copies the number from the federal part of your return. Some things are taken off first, like part of your pension plan payments and the northern residents deduction.',
      example:
        '{taken}, the extra part of your pension plan payments, and {north}, the northern residents deduction, are taken off first. That leaves a taxable income of {income}.',
      figures: {
        income: main.result('$61,305', 'nt428_taxable_income_line_1'),
        taken: main.result(
          '$665',
          'deductions_from_total_income',
          'ca/t1_taxable_income',
        ),
        north: main.result(
          '$8,030',
          't1_line_25500',
          'ca/t1_deductions_from_net_income',
        ),
      },
    },
    {
      id: 'brackets',
      heading: 'Tax on your income, slice by slice',
      lines: 'Lines 2–8',
      paragraph:
        'The Northwest Territories does not tax all of your income at one rate. It cuts your income into slices, called brackets, and each slice has its own rate. The form finds the top slice your income reaches. It adds up the tax on all the slices below that one, then charges the top slice’s rate on the rest of your income.',
      example:
        'Your income reaches the slice that starts at {start}. That slice is taxed at {rate}. The tax on the slices below it comes to {below}. The {above} of your income above {start} adds {added}. Northwest Territories tax before credits: {tax}.',
      figures: {
        start: main.result('$51,964', 'nt428_bracket_lower_bound_line_3'),
        rate: main.result('8.6%', 'nt428_bracket_rate_line_5'),
        below: main.result('$3,065.88', 'nt428_bracket_tax_at_start_line_7'),
        above: main.result(
          '$9,341',
          'nt428_taxable_income_over_lower_bound_line_4',
        ),
        added: main.result('$803.33', 'nt428_tax_on_excess_line_6'),
        tax: main.result('$3,869.21', 'nt428_tax_on_taxable_income_line_8'),
      },
    },
    {
      id: 'credits',
      heading: 'Credits that lower your tax',
      lines: 'Lines 9–51',
      paragraph:
        'A credit lowers your tax bill. The form starts with a list of amounts. Most people get a basic personal amount ({basic} in 2025). The list also has the main part of your pension plan payments and your EI payments. The form has other amounts too, such as for a spouse, a dependant, medical costs and tuition. We do not use them. The form adds the amounts up, then takes {rate} of the total. That is your discount. Gifts to charity are worked out on their own lines after that, and we do not use them.',
      example:
        'The basic amount, {cpp} for the main part of your pension plan payments and {ei} of EI payments add up to {total}. {rate} of that is {discount}.',
      figures: {
        basic: result('$17,842', 'basic_personal_amount'),
        cpp: result('$3,291.75', 'nt428_cpp_contributions_line_19'),
        ei: result('$1,077.48', 'nt428_ei_premiums_line_21'),
        total: result('$22,211.23', 'nt428_credits_total_line_45'),
        rate: printed('5.9%', '5.9% of line 45'),
        discount: result('$1,310.46', 'nt428_credits_at_rate_line_47'),
      },
    },
    {
      id: 'after-credits',
      heading: 'Your tax after credits',
      lines: 'Lines 52–59',
      paragraph:
        'Now the form takes your credits away from your tax. The tax can go down to zero, but not below it. The form has a few more lines here, for tax on split income, the dividend tax credit and a minimum tax carryover. We do not use them.',
      example: 'Your tax of {tax} less credits of {credits} leaves {after}.',
      figures: {
        tax: main.result('$3,869.21', 'nt428_tax_line_54'),
        credits: main.result('$1,310.46', 'nt428_credits_total_line_58'),
        after: main.result('$2,558.75', 'nt428_tax_line_59'),
      },
    },
    {
      id: 'total',
      heading: 'Your Northwest Territories tax',
      lines: 'Lines 60–66',
      paragraph:
        'The last line is your Northwest Territories tax. The lines before it cover extra tax for minimum tax purposes, a foreign tax credit and a political contribution credit. We do not use them. The total then goes onto your return.',
      example: 'Your Northwest Territories tax is {total}.',
      figures: {
        total: main.result(
          '$2,558.75',
          'nt428_northwest_territories_tax_line_66',
        ),
      },
    },
  ],
};
