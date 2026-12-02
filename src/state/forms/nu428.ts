import { figuresOf, type FormPageSpec } from '../formPage';

const { result, printed } = figuresOf('ca-nu/nu428_credits');
const main = figuresOf('ca-nu/nu428');

/** Form NU428 in plain words. The figures are the 2025 form's, at a $70,000 salary. */
export const nu428: FormPageSpec = {
  id: 'nu428',
  name: 'Form NU428: Nunavut Tax',
  province: 'ca-nu',
  year: 2025,
  exampleSalary: '70000',
  title: 'Form NU428: Nunavut Tax, in plain words',
  description:
    'What Form NU428 is for and what each part asks, in plain words, with a worked example for a $70,000 salary.',
  intro:
    'This is the form that works out how much income tax you owe Nunavut. If you lived in Nunavut at the end of the year, it is the Nunavut part of your tax return.',
  sections: [
    {
      id: 'income',
      heading: 'Your taxable income',
      lines: 'Line 1',
      paragraph:
        'Taxable income is the part of your income that tax is charged on. This form does not work it out. It copies the number from the federal part of your return. Some things are taken off first, like part of your pension plan payments and the deduction for people who live in the north.',
      example:
        '{taken}, the extra part of your pension plan payments, is taken off first. So is {north}, the deduction for living in the north. That leaves a taxable income of {income}.',
      figures: {
        income: main.result('$61,305', 'nu428_taxable_income_line_1'),
        taken: main.result(
          '$665',
          'deductions_from_total_income',
          'ca/t1_taxable_income',
        ),
        north: main.result(
          '$8,030',
          'deductions_from_net_income',
          'ca/t1_deductions_from_net_income',
        ),
      },
    },
    {
      id: 'brackets',
      heading: 'Tax on your income, slice by slice',
      lines: 'Lines 2–8',
      paragraph:
        'Nunavut does not tax all of your income at one rate. It cuts your income into slices, called brackets, and each slice has its own rate. The form finds the top slice your income reaches. It adds up the tax on all the slices below that one, then charges the top slice’s rate on the rest of your income.',
      example:
        'Your income reaches the slice that starts at {start}. That slice is taxed at {rate}. The tax on the slices below it comes to {below}. The {above} of your income above {start} adds {added}. Nunavut tax before credits: {tax}.',
      figures: {
        start: main.result('$54,707', 'nu428_bracket_lower_bound_line_3'),
        rate: main.result('7%', 'nu428_bracket_rate_line_5'),
        below: main.result('$2,188.28', 'nu428_bracket_tax_at_start_line_7'),
        above: main.result(
          '$6,598',
          'nu428_taxable_income_over_lower_bound_line_4',
        ),
        added: main.result('$461.86', 'nu428_tax_on_excess_line_6'),
        tax: main.result('$2,650.14', 'nu428_tax_on_taxable_income_line_8'),
      },
    },
    {
      id: 'credits',
      heading: 'Credits that lower your tax',
      lines: 'Lines 9–52',
      paragraph:
        'A credit lowers your tax bill. The form starts with a list of amounts. Most people get a basic personal amount ({basic} in 2025). The list also has the main part of your pension plan payments and your EI payments. The form has other amounts too, such as for a spouse, children, medical costs and tuition. We do not use them. The form adds the amounts up, then takes {rate} of the total. That is your discount. Gifts to charity are worked out separately after that, and we do not use them.',
      example:
        'The basic amount, {cpp} for the main part of your pension plan payments and {ei} of EI payments add up to {total}. {rate} of that is {discount}.',
      figures: {
        basic: result('$19,274', 'basic_personal_amount'),
        rate: printed('4%', '4% of line 46'),
        cpp: result('$3,291.75', 'nu428_cpp_contributions_line_20'),
        ei: result('$1,077.48', 'nu428_ei_premiums_line_22'),
        total: result('$23,643.23', 'nu428_credits_total_line_46'),
        discount: result('$945.73', 'nu428_credits_at_rate_line_48'),
      },
    },
    {
      id: 'after-credits',
      heading: 'Your tax after credits',
      lines: 'Lines 54–64',
      paragraph:
        'Now the form takes your credits away from your tax. The tax can go down to zero, but not below it. The form has a few more lines here, for tax on split income, the dividend tax credit, a minimum tax carryover and a foreign tax credit. We do not use them.',
      example: 'Your tax of {tax} less credits of {credits} leaves {after}.',
      figures: {
        tax: main.result('$2,650.14', 'nu428_tax_line_55'),
        credits: main.result('$945.73', 'nu428_credits_total_line_59'),
        after: main.result('$1,704.41', 'nu428_tax_line_60'),
      },
    },
    {
      id: 'total',
      heading: 'Your Nunavut tax',
      lines: 'Lines 65–66',
      paragraph:
        'The last line is your Nunavut tax. The line before it is a credit for volunteer firefighters and search and rescue volunteers. We do not use it. The total then goes onto your return.',
      example: 'Your Nunavut tax is {total}.',
      figures: {
        total: main.result('$1,704.41', 'nu428_nunavut_tax_line_66'),
      },
    },
  ],
};
