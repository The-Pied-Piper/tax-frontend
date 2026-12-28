import { copyRules, everyString } from './test/copyRules';
import { longestSentence } from './test/formText';
import { strings } from './strings';

describe('the shared site copy', () => {
  it('words the form page notice in plain English, keeping year and salary', () => {
    expect(strings.formPage.notice(2025, '$70,000')).toBe(
      'Our calculator follows the published form. It is made for a single person whose only income is a salary. This page covers only the lines it uses, with figures from the 2025 form. Examples use a $70,000 salary. This is an estimate, not tax advice.',
    );
    expect(strings.formPage.notice(2026, '$55,000')).toContain(
      'figures from the 2026 form. Examples use a $55,000 salary.',
    );
  });

  it('spells out Employment Insurance in the intro', () => {
    expect(strings.intro).toBe(
      'Estimate your yearly take-home from a salary before tax. We work out the pension, Employment Insurance (EI) and income tax for a single person and show every step.',
    );
  });

  it('keeps every sentence of the notice and intro to 40 words or fewer', () => {
    for (const text of [
      strings.formPage.notice(2025, '$70,000'),
      strings.intro,
    ]) {
      expect(longestSentence(text), text).toBeLessThanOrEqual(40);
    }
  });
});

describe('the province comparison copy', () => {
  const copy = strings.hubCharts.comparison;

  it('is the approved wording, word for word', () => {
    expect(copy.heading).toBe('Compare provinces at one salary');
    expect(strings.comparePage.heading(2026)).toBe(
      'Compare take-home pay and tax across provinces, 2026',
    );
    expect(strings.comparePage.title(2026)).toBe(
      'Compare take-home pay and tax across provinces, 2026',
    );
    expect(strings.comparePage.intro).toBe(
      "Pick a salary and see how the provinces compare. The provinces are always listed with the lowest tax and contributions first, whichever of the three figures you compare. Every bar is this site's own estimate for a single person whose only income is a salary.",
    );
    expect(copy.table.note).toContain(
      'Tax and contributions is income tax, pension plan payments and Employment Insurance, and in Québec Québec Parental Insurance Plan premiums, added together. It is your salary minus your take-home pay. The average tax rate is that amount divided by your salary.',
    );
    expect(copy.toggleLabel).toBe('Compare by');
    expect(copy.measures).toEqual({
      takeHome: 'Take-home pay',
      takenOff: 'Tax and contributions',
      averageRate: 'Average tax rate',
    });
    expect(copy.measuresPhone).toEqual({
      takeHome: 'Take-home pay',
      takenOff: 'Tax and payments',
      averageRate: 'Average tax rate',
    });
    expect(copy.measureNotes.takeHome).toBe(
      'Your salary minus income tax, pension plan payments and Employment Insurance. Pension plan payments are Canada Pension Plan payments, or Québec Pension Plan payments in Québec, where Québec Parental Insurance Plan premiums and the drug insurance premium are taken off too. Tax cuts count, such as the Ontario LIFT Credit and the Québec abatement.',
    );
    expect(copy.measureNotes.takenOff).toBe(
      'Income tax, pension plan payments and Employment Insurance added together, which is your salary minus your take-home pay. In Québec the pension plan is the Québec Pension Plan, and Québec Parental Insurance Plan premiums are added too. Income tax includes the Ontario Health Premium in Ontario. In Québec it includes the prescription drug insurance premium, which we assume you pay because you have no drug plan at work, and the federal tax is after the Québec abatement.',
    );
    expect(copy.measureNotes.averageRate).toBe(
      'Tax and contributions divided by your salary.',
    );
    expect(copy.creditsNote).toBe(
      'Credits paid to you when you file are not counted.',
    );
    expect(copy.caption('$70,000', 2026)).toBe(
      'Bars are for a $70,000 salary in 2026, lowest tax and contributions first. Provinces with the same amount are listed in the usual order.',
    );
    expect(copy.tied).toBe(
      'At this salary no province takes any tax or contributions, so the provinces are not ranked.',
    );
    expect(copy.reordered('$30,000')).toBe(
      'Provinces re-ordered by tax and contributions, lowest first, for a $30,000 salary.',
    );
    expect(copy.reorderedTied('$1,000')).toBe(
      'No province takes any tax or contributions at $1,000, so the provinces are not ranked.',
    );
    expect(copy.chartLabel('Take-home pay', '$70,000', copy.tableToggle)).toBe(
      'Bar chart: Take-home pay for a $70,000 salary, by province. These figures, and every other salary, are in the table under “Show the figures as a table”.',
    );
  });

  it('is the approved wording of the salary controls, word for word', () => {
    expect(copy.salaryLabel).toBe('Salary a year');
    expect(copy.salaryValueText('$70,000')).toBe('$70,000 a year');
    expect(copy.hint).toBe(
      'Drag the slider, or use the arrow keys, to pick a salary. The bars and the order of the list change as you drag.',
    );
    expect(copy.stepNote).toBe(
      'The slider moves in steps of $1,000 up to $250,000, and $5,000 above that.',
    );
    expect(copy.typedLabel).toBe('Or type a salary');
    expect(copy.typedNote).toBe(
      'A salary you type is shown at the nearest point we have.',
    );
    expect(copy.salaryError('$1,000', '$500,000')).toBe(
      'Enter a salary from $1,000 to $500,000.',
    );
  });

  it('breaks no copy rule and keeps every sentence to 40 words or fewer', () => {
    const words = [
      ...everyString(copy),
      copy.caption('$70,000', 2026),
      copy.chartLabel('Take-home pay', '$70,000', copy.tableToggle),
      copy.table.note,
      copy.table.caption(2026, 300),
      copy.salaryError('$1,000', '$500,000'),
    ];
    for (const text of words) {
      for (const [name, rule] of copyRules) {
        expect(text, name).not.toMatch(rule);
      }
      expect(longestSentence(text), text).toBeLessThanOrEqual(40);
    }
  });
});

describe('the optional question copy', () => {
  const copy = strings.optionalQuestions;

  it('is the approved wording, word for word', () => {
    expect(copy.toggle).toBe('Make it more accurate (optional)');
    expect(copy.intro).toBe('You can leave any question blank.');
    expect(copy.birthYear.label).toBe('Year you were born');
    expect(copy.birthYear.hint).toBe(
      'Used for the tax credit for people 65 or older at the end of the year, and for pension plan payments, which start the month after you turn 18 and stop after the month you turn 70.',
    );
    expect(copy.birthYear.invalid).toBe(
      'Enter the year you were born as four digits, like 1958.',
    );
    expect(copy.birthYear.outOfRange(2025)).toBe(
      'Enter a year from 1900 to 2025.',
    );
    expect(copy.birthMonth.label).toBe('Month you were born');
    expect(copy.birthMonth.hint).toBe(
      'Enter 1 for January up to 12 for December. Pension plan payments start the month after you turn 18 and stop after the month you turn 70, so the month you were born changes how many months of payments count this year. Leave blank to count the whole year.',
    );
    expect(copy.birthMonth.invalid).toBe(
      'Enter the month you were born as a number from 1 to 12.',
    );
    expect(copy.basedOn.bornMonth(4)).toBe('born in April');
    expect(copy.rentMonths.label(2025)).toBe('Months you paid rent in 2025');
    expect(copy.rentMonths.hint).toBe(
      'Leave blank if you did not rent. You need at least 6 months of rent paid to someone you are not related to.',
    );
    expect(copy.rentMonths.invalid).toBe(
      'Enter a whole number of months from 0 to 12.',
    );
    expect(copy.territoryDays.label(2025)).toBe(
      'Days you lived in the territory in 2025',
    );
    expect(copy.territoryDays.hint).toBe(
      'Leave blank for the whole year. Whatever you enter, we assume you lived there in a home of your own, rented is fine, and that no one else in your household claims the northern residents deduction for it.',
    );
    expect(copy.territoryDays.invalid(365)).toBe(
      'Enter a whole number of days from 1 to 365.',
    );
    expect(copy.basedOn.lead).toBe('Based on:');
    expect(copy.basedOn.born('1958')).toBe('born 1958');
    expect(copy.basedOn.rentMonths(1)).toBe('rent paid for 1 month');
    expect(copy.basedOn.rentMonths(12)).toBe('rent paid for 12 months');
    expect(copy.basedOn.territoryDays(1)).toBe('lived in the territory 1 day');
    expect(copy.basedOn.territoryDays(200)).toBe(
      'lived in the territory 200 days',
    );
    expect(copy.basedOn.back).toBe('Back to salary only');
    expect(copy.paid.returnBenefits.heading).toBe('Paid to you when you file');
    expect(copy.paid.returnBenefits.note).toBe(
      'Not part of take-home. These credits come off the tax you owe when you file. If they are more than the tax you owe, the rest comes back to you as a refund.',
    );
    expect(copy.paid.otherBenefits.heading).toBe('Other benefits you may get');
    expect(copy.paid.otherBenefits.note).toBe(
      'Not part of take-home. These benefits are worked out from your tax return, so you need to file one to get them.',
    );
    expect(copy.paid.rentCreditNote).toBe(
      'A rent credit does not change your take-home. It comes off the tax you owe when you file, and any extra is refunded to you.',
    );
  });

  it('breaks no copy rule and keeps every sentence to 40 words or fewer', () => {
    const texts = [
      ...everyString(copy),
      copy.birthYear.outOfRange(2025),
      copy.rentMonths.label(2025),
      copy.territoryDays.label(2025),
      copy.territoryDays.invalid(365),
      copy.basedOn.born('1958'),
      copy.basedOn.rentMonths(12),
      copy.basedOn.territoryDays(200),
      copy.rentPaid.label(2025),
      copy.schoolTaxes.label(2025),
      copy.daysAtAddress.label(2025),
      copy.daysAtAddress.invalid(365),
      copy.basedOn.rentPaid('$9,000'),
      copy.basedOn.schoolTaxes('$1,500'),
      copy.basedOn.creditAdvance('$100'),
      copy.basedOn.daysAtAddress(200),
      copy.basedOn.eligibleDependant(true),
      copy.basedOn.eligibleDependant(false),
      copy.basedOn.designatedChild(true),
      copy.basedOn.designatedChild(false),
      copy.eligibleDependant.label(2025),
      copy.eligibleDependant.hint,
      copy.designatedChild.label(2025),
      copy.designatedChild.hint,
      copy.spouse.label(2025),
      copy.basedOn.spouse(true),
      copy.basedOn.parent(false),
    ];
    for (const text of texts) {
      for (const [name, rule] of copyRules) {
        expect(text, name).not.toMatch(rule);
      }
      expect(longestSentence(text), text).toBeLessThanOrEqual(40);
    }
  });
});

describe('the Manitoba home question copy', () => {
  const copy = strings.optionalQuestions;

  it('is the approved wording, word for word', () => {
    expect(copy.home.yes).toBe('Yes');
    expect(copy.home.rent(2027)).toBe('Did you rent your home in 2027?');
    expect(copy.home.own(2027)).toBe('Did you own your home in 2027?');
    expect(copy.rentMonthsManitoba.hint).toBe(
      'Leave blank if you did not rent. Count a month only if you qualified and lived there for more than half of it. Do not count a month if you shared the home with its owner or also claimed it as an owner. If you rented more than one home, add the months together. Only one person can claim a home for a month. Without the months, no rent credit is counted.',
    );
    expect(copy.rentPaid.label(2025)).toBe('Rent you paid in 2025');
    expect(copy.rentPaid.hint).toBe(
      'The total rent you paid for your home in Manitoba, in dollars. If you rented more than one home, add them up. In a personal care home, enter half of the daily fees you did not claim as a medical expense. Leave blank if you did not rent. Give the months too, or no rent credit is counted.',
    );
    expect(copy.schoolTaxes.label(2025)).toBe(
      'School taxes for your home in 2025',
    );
    expect(copy.schoolTaxes.hint).toBe(
      'The school taxes on your property tax statement, in dollars, minus the advance shown there, if any, or minus the credit added to your tax account for a late designation of your principal residence. Enter that advance in the next question. If part of the property is farm or business, use only the part for your home. If you owned two homes in the year, include only the taxes for the time you lived in each. If you own a mobile home, other amounts may apply. Leave blank if you did not own your principal residence. If you have a spouse or common-law partner, only one of you can claim for the same home. Give the days too, or no homeowner credit is counted.',
    );
    expect(copy.taxAdvance.label).toBe(
      'Homeowners credit advance on your property tax statement',
    );
    expect(copy.taxAdvance.hint).toBe(
      'The advance shown on your statement, in dollars, or the credit added to your tax account for a late designation of your principal residence. If you owned the home for only part of the year, enter only the part for the time you owned it. If you got advances on more than one home, add those parts together. Leave blank if you did not get one.',
    );
    expect(copy.daysAtAddress.label(2025)).toBe(
      'Days in 2025 that you qualified for the homeowners credit',
    );
    expect(copy.daysAtAddress.hint).toBe(
      'The number of days in the year you qualified for this home. If you owned more than one home, add up the days for each. Without the days, no homeowner credit is counted.',
    );
    expect(copy.daysAtAddress.invalid(365)).toBe(
      'Enter a whole number of days from 1 to 365.',
    );
    expect(copy.amountInvalid).toBe(
      'Enter the amount in dollars as a plain number with up to two decimals, like 1200 or 1200.50.',
    );
    expect(copy.amountNegative).toBe('Enter an amount of zero or more.');
  });

  it('breaks no copy rule and keeps every sentence to 40 words or fewer', () => {
    const texts = [
      ...everyString(copy),
      copy.rentPaid.label(2025),
      copy.schoolTaxes.label(2025),
      copy.daysAtAddress.label(2025),
      copy.daysAtAddress.invalid(365),
    ];
    for (const text of texts) {
      for (const [name, rule] of copyRules) {
        expect(text, name).not.toMatch(rule);
      }
      expect(longestSentence(text), text).toBeLessThanOrEqual(40);
    }
  });
});

describe('the credits and benefits card copy', () => {
  const copy = strings.benefitsCard;

  it('is the approved wording, word for word', () => {
    expect(copy.heading).toBe('Credits and benefits you can claim');
    expect(copy.yearlyNote).toBe(
      'Yearly amounts. They are not counted in your take-home, and the pay-period switch does not change them.',
    );
    expect(copy.returnSection).toBe('Claimed on your return');
    expect(copy.otherSection).toBe(
      'Paid to you separately, not with your refund',
    );
    expect(copy.total).toBe('Total');
    expect(copy.zeroDisclosure).toBe('No amount for you in these');
    expect(copy.allZero).toBe(
      'Checked for credits and benefits you can claim: $0 at this salary',
    );
    expect(copy.rows).toEqual({
      eiOverpayment: {
        name: 'EI you paid in too much',
        claimed: 'Worked out for you when you file',
      },
      quebecEiOverpayment: {
        name: 'EI you paid in too much, minus your Québec parental insurance premium',
        claimed: 'Worked out for you when you file your federal return',
      },
      canadaWorkersBenefit: {
        name: 'Canada workers benefit',
        claimed: 'Claimed with Schedule 6',
      },
      provincialCredits: {
        name: 'Provincial or territorial credits',
        claimed:
          'Claimed on your province or territory credit form, filed with your return',
      },
      quebecWorkPremium: {
        name: 'Québec work premium',
        claimed:
          'Claimed on your Québec return. Schedule P makes sure you get the full amount',
      },
      quebecSolidarity: {
        name: 'Québec solidarity tax credit',
        claimed:
          'Claimed with Schedule D, and you must be registered for direct deposit. Revenu Québec pays it monthly, four times a year or once a year.',
      },
      medicalExpenseSupplement: {
        name: 'Medical expense supplement',
        claimed:
          'Worked out for you when you file your federal return. You may be able to claim it if you claimed medical expenses, were 18 or older at the end of the year, lived in Canada all year, earned enough money from work, and have a low family income.',
      },
    });
  });

  it('breaks no copy rule and keeps every sentence to 40 words or fewer', () => {
    const texts = everyString(copy);
    for (const text of texts) {
      for (const [name, rule] of copyRules) {
        expect(text, name).not.toMatch(rule);
      }
      expect(longestSentence(text), text).toBeLessThanOrEqual(40);
    }
  });
});
