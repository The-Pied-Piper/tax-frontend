import { figuresOf, type FormPageSpec } from '../formPage';

const { result, printed } = figuresOf('ca-yt/yt428_credits');
const main = figuresOf('ca-yt/yt428');

/** Form YT428 in plain words. The figures are the 2025 form's, at a $70,000 salary. */
export const yt428: FormPageSpec = {
  id: 'yt428',
  name: 'Form YT428: Yukon Tax',
  province: 'ca-yt',
  year: 2025,
  exampleSalary: '70000',
  title: 'Form YT428: Yukon Tax, in plain words',
  description:
    'What Form YT428 is for and what each part asks, in plain words, with a worked example for a $70,000 salary.',
  intro:
    'This is the form that works out how much income tax you owe Yukon. If you lived in Yukon at the end of the year, it is the Yukon part of your tax return.',
  sections: [
    {
      id: 'income',
      heading: 'Your taxable income',
      lines: 'Line 1',
      paragraph:
        'Taxable income is the part of your income that tax is charged on. This form does not work it out. It copies the number from the federal part of your return. Some things are taken off first, like part of your pension plan payments and the northern residents deduction.',
      example:
        '{taken}, the extra part of your pension plan payments, is taken off first. So is {north}, the northern residents deduction. That leaves a taxable income of {income}.',
      figures: {
        income: main.result('$61,305', 'yt428_taxable_income_line_1'),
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
      lines: 'Lines 3–8',
      paragraph:
        'Yukon does not tax all of your income at one rate. It cuts your income into slices, called brackets, and each slice has its own rate. The form finds the top slice your income reaches. It adds up the tax on all the slices below that one, then charges the top slice’s rate on the rest of your income.',
      example:
        'Your income reaches the slice that starts at {start}. That slice is taxed at {rate}. The tax on the slices below it comes to {below}. The {above} of your income above {start} adds {added}. Yukon tax before credits: {tax}.',
      figures: {
        start: main.result('$57,375', 'yt428_bracket_lower_bound_line_3'),
        rate: main.result('9%', 'yt428_bracket_rate_line_5'),
        below: main.result('$3,672', 'yt428_bracket_tax_at_start_line_7'),
        above: main.result(
          '$3,930',
          'yt428_taxable_income_over_lower_bound_line_4',
        ),
        added: main.result('$353.70', 'yt428_tax_on_excess_line_6'),
        tax: main.result('$4,025.70', 'yt428_tax_on_taxable_income_line_8'),
      },
    },
    {
      id: 'credits',
      heading: 'Credits that lower your tax',
      lines: 'Lines 9–49',
      paragraph:
        'A credit lowers your tax bill. The form starts with a list of amounts. Most people get a basic personal amount (up to {basic} in 2025). The list also has the main part of your pension plan payments, your EI payments and the Canada employment amount. The form has other amounts too, such as for a spouse, children, medical costs and tuition. We do not use them. The form adds the amounts up, then takes {rate} of the total. That is your discount. Gifts to charity are worked out separately after that, and we do not use them.',
      example:
        'The basic amount, {cpp} for the main part of your pension plan payments, {ei} of EI payments and {cea} for the Canada employment amount add up to {total}. {rate} of that is {discount}.',
      figures: {
        basic: result('$16,129', 'yt428_basic_personal_amount_line_9'),
        rate: printed('6.4%', '6.4% of line 43'),
        cpp: result('$3,291.75', 'yt428_cpp_contributions_line_17'),
        ei: result('$1,077.48', 'yt428_ei_premiums_line_19'),
        cea: result('$1,471', 'yt428_canada_employment_amount_line_21'),
        total: result('$21,969.23', 'yt428_credits_total_line_43'),
        discount: result('$1,406.03', 'yt428_credits_at_rate_line_45'),
      },
    },
    {
      id: 'after-credits',
      heading: 'Your tax after credits',
      lines: 'Lines 50–57',
      paragraph:
        'Now the form takes your credits away from your tax. The tax can go down to zero, but not below it. The form has a few more lines here, for tax on split income, a dividend tax credit and a minimum tax carryover. We do not use them.',
      example: 'Your tax of {tax} less credits of {credits} leaves {after}.',
      figures: {
        tax: main.result('$4,025.70', 'yt428_tax_line_52'),
        credits: main.result('$1,406.03', 'yt428_credits_total_line_56'),
        after: main.result('$2,619.67', 'yt428_tax_line_57'),
      },
    },
    {
      id: 'total',
      heading: 'Your Yukon tax',
      lines: 'Lines 58–79',
      paragraph:
        'The last line is your Yukon tax. The lines before it cover extra tax for minimum tax purposes, and credits like a foreign tax credit, a business investment credit, the Yukon First Nations income tax credit and a political contribution credit. We do not use them. The total then goes onto your return.',
      example: 'Your Yukon tax is {total}.',
      figures: {
        total: main.result('$2,619.67', 'yt428_yukon_tax_line_79'),
      },
    },
  ],
};
