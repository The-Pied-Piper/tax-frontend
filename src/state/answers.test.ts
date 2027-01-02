import { strings } from '../strings';
import {
  basedOnParts,
  daysInYear,
  readAnswers,
  requestAnswers,
} from './answers';

const copy = strings.optionalQuestions;
const ALL = [
  'birth_year',
  'months_rent_paid',
  'days_lived_in_territory',
  'rent_paid',
  'school_taxes_paid',
  'homeowner_credit_advance',
  'days_at_address',
  'spouse_or_partner',
  'designated_child',
  'parent_of_a_child',
  'children',
  'solidarity_children',
  'solidarity_shared_custody_children',
  'single_parent_child',
  'rrsp_contributions',
  'rrsp_contributions_early',
  'rrsp_limit',
  'fhsa_contributions',
] as const;

describe('daysInYear', () => {
  it('counts leap years by the calendar rule', () => {
    expect(daysInYear(2025)).toBe(365);
    expect(daysInYear(2024)).toBe(366);
    expect(daysInYear(1900)).toBe(365);
    expect(daysInYear(2000)).toBe(366);
  });
});

describe('readAnswers', () => {
  it('leaves out a blank or missing box', () => {
    expect(readAnswers(ALL, {}, 2025)).toEqual({ used: {}, problems: {} });
    expect(
      readAnswers(ALL, { birth_year: '  ', months_rent_paid: '' }, 2025),
    ).toEqual({ used: {}, problems: {} });
  });

  it('reads filled boxes as whole numbers', () => {
    expect(
      readAnswers(
        ALL,
        {
          birth_year: '1958',
          months_rent_paid: '12',
          days_lived_in_territory: '200',
        },
        2025,
      ),
    ).toEqual({
      used: {
        birth_year: 1958,
        months_rent_paid: 12,
        days_lived_in_territory: 200,
      },
      problems: {},
    });
  });

  it('reads yes and no as 1 and 0 and names anything else', () => {
    const asked = ['spouse_or_partner', 'parent_of_a_child'] as const;
    expect(
      readAnswers(
        asked,
        { spouse_or_partner: '1', parent_of_a_child: '0' },
        2025,
      ),
    ).toEqual({
      used: { spouse_or_partner: 1, parent_of_a_child: 0 },
      problems: {},
    });
    expect(
      readAnswers(asked, { spouse_or_partner: '2' }, 2025).problems,
    ).toEqual({
      spouse_or_partner: copy.yesNoInvalid,
    });
  });

  it('ignores a box the place does not ask', () => {
    expect(
      readAnswers(
        ['birth_year'],
        { birth_year: '1958', months_rent_paid: '6' },
        2025,
      ),
    ).toEqual({ used: { birth_year: 1958 }, problems: {} });
  });

  it('accepts the edges of each range', () => {
    expect(readAnswers(ALL, { birth_year: '1900' }, 2025).problems).toEqual({});
    expect(readAnswers(ALL, { birth_year: '2025' }, 2025).problems).toEqual({});
    expect(readAnswers(ALL, { months_rent_paid: '0' }, 2025).problems).toEqual(
      {},
    );
    expect(readAnswers(ALL, { months_rent_paid: '12' }, 2025).problems).toEqual(
      {},
    );
    expect(
      readAnswers(ALL, { days_lived_in_territory: '1' }, 2025).problems,
    ).toEqual({});
    expect(
      readAnswers(ALL, { days_lived_in_territory: '366' }, 2024).problems,
    ).toEqual({});
  });

  it('names a birth year that is not four digits or is out of range', () => {
    for (const text of ['58', '19580', 'abcd', '19.5', '-195']) {
      expect(
        readAnswers(ALL, { birth_year: text }, 2025).problems,
        text,
      ).toEqual({
        birth_year: copy.birthYear.invalid,
      });
    }
    for (const text of ['1899', '2026']) {
      expect(
        readAnswers(ALL, { birth_year: text }, 2025).problems,
        text,
      ).toEqual({
        birth_year: copy.birthYear.outOfRange(2025),
      });
    }
  });

  it('names months outside 0 to 12 or not whole', () => {
    for (const text of ['13', '-1', '1.5', 'x', '100']) {
      expect(
        readAnswers(ALL, { months_rent_paid: text }, 2025).problems,
        text,
      ).toEqual({
        months_rent_paid: copy.rentMonths.invalid,
      });
    }
  });

  it('names days outside 1 to the days of the year or not whole', () => {
    for (const text of ['0', '366', '-3', '2.5', 'many']) {
      expect(
        readAnswers(ALL, { days_lived_in_territory: text }, 2025).problems,
        text,
      ).toEqual({ days_lived_in_territory: copy.territoryDays.invalid(365) });
    }
    expect(
      readAnswers(ALL, { days_lived_in_territory: '367' }, 2024).problems,
    ).toEqual({ days_lived_in_territory: copy.territoryDays.invalid(366) });
  });

  it('reads dollars as text, never as a number, without leading zeros', () => {
    expect(
      readAnswers(
        ALL,
        {
          rent_paid: ' 9000.50 ',
          school_taxes_paid: '0015',
          homeowner_credit_advance: '0',
        },
        2025,
      ),
    ).toEqual({
      used: {
        rent_paid: '9000.50',
        school_taxes_paid: '15',
        homeowner_credit_advance: '0',
      },
      problems: {},
    });
    expect(
      readAnswers(ALL, { rent_paid: '99999999999999.99' }, 2025).problems,
    ).toEqual({});
  });

  it('names dollars that are not a plain amount with up to two decimals, or too large', () => {
    for (const text of [
      '$9000',
      '9,000',
      '9000.505',
      '.5',
      '5.',
      'lots',
      '100000000000000',
    ]) {
      expect(
        readAnswers(ALL, { school_taxes_paid: text }, 2025).problems,
        text,
      ).toEqual({ school_taxes_paid: copy.amountInvalid });
    }
    expect(readAnswers(ALL, { rent_paid: '-5' }, 2025).problems).toEqual({
      rent_paid: copy.amountNegative,
    });
  });

  it('names days at the address outside 1 to the days of the year or not whole', () => {
    for (const text of ['0', '366', '2.5', 'x']) {
      expect(
        readAnswers(ALL, { days_at_address: text }, 2025).problems,
        text,
      ).toEqual({ days_at_address: copy.daysAtAddress.invalid(365) });
    }
    expect(readAnswers(ALL, { days_at_address: '366' }, 2024).problems).toEqual(
      {},
    );
    expect(readAnswers(ALL, { days_at_address: '200' }, 2025).used).toEqual({
      days_at_address: 200,
    });
  });

  it('reports the good answers alongside a bad one', () => {
    const read = readAnswers(
      ALL,
      { birth_year: '1958', months_rent_paid: '13' },
      2025,
    );
    expect(read.used).toEqual({ birth_year: 1958 });
    expect(Object.keys(read.problems)).toEqual(['months_rent_paid']);
  });
});

describe('basedOnParts', () => {
  it('words the used answers in a fixed order', () => {
    expect(
      basedOnParts({ days_lived_in_territory: 200, birth_year: 1950 }),
    ).toEqual(['born 1950', 'lived in the territory 200 days']);
    expect(basedOnParts({ months_rent_paid: 1 })).toEqual([
      'rent paid for 1 month',
    ]);
    expect(basedOnParts({})).toEqual([]);
  });

  it('words the Manitoba home answers with dollars grouped and a sign', () => {
    expect(
      basedOnParts({
        rent_paid: '9000',
        days_at_address: 1,
        school_taxes_paid: '1500.50',
        homeowner_credit_advance: '100',
      }),
    ).toEqual([
      'rent paid $9,000',
      'school taxes $1,500.50',
      'credit advance $100',
      'lived in your home 1 day',
    ]);
    expect(basedOnParts({ days_at_address: 200 })).toEqual([
      'lived in your home 200 days',
    ]);
  });

  it('words yes and no answers to the spouse and parent questions', () => {
    expect(
      basedOnParts({ spouse_or_partner: 1, parent_of_a_child: 0 }),
    ).toEqual(['with a spouse or partner', 'not a parent']);
  });

  it('words yes and no answers to the Québec child questions', () => {
    expect(
      basedOnParts({ eligible_dependant: 1, designated_child: 0 }),
    ).toEqual(['a child under 19 lived with you', 'no dependent child']);
  });

  it('keeps a zero answer: 0 months of rent is still an answer', () => {
    expect(basedOnParts({ months_rent_paid: 0 })).toEqual([
      'rent paid for 0 months',
    ]);
  });
});

describe('requestAnswers', () => {
  const namesOf = (field: string) =>
    field === 'days_lived_in_territory' ? ['a/one', 'a/two'] : [`n/${field}`];

  it('is empty when nothing was answered', () => {
    expect(requestAnswers(ALL, {}, namesOf)).toEqual([]);
  });

  it('lists one entry per engine input, values as text, in the asked order', () => {
    expect(
      requestAnswers(
        ALL,
        { days_lived_in_territory: 200, birth_year: 1950, rent_paid: '9000' },
        namesOf,
      ),
    ).toEqual([
      { name: 'n/birth_year', value: '1950' },
      { name: 'a/one', value: '200' },
      { name: 'a/two', value: '200' },
      { name: 'n/rent_paid', value: '9000' },
    ]);
  });

  it('takes the child claimed as an eligible dependant off the count where the form leaves it out', () => {
    const asked = ['children', 'single_parent_child'] as const;
    const send = (used: Parameters<typeof requestAnswers>[1], leaves = true) =>
      requestAnswers(asked, used, (f) => [`n/${f}`], leaves);
    expect(send({ children: 2, single_parent_child: 1 })).toEqual([
      { name: 'n/children', value: '1' },
      { name: 'n/single_parent_child', value: '0' },
    ]);
    expect(send({ children: 2, single_parent_child: 1 }, false)[0]).toEqual({
      name: 'n/children',
      value: '2',
    });
    expect(send({ children: 2, single_parent_child: 0 })[0]).toEqual({
      name: 'n/children',
      value: '2',
    });
    expect(send({ children: 0, single_parent_child: 1 })[0]).toEqual({
      name: 'n/children',
      value: '0',
    });
    expect(send({ single_parent_child: 1 }).map((a) => a.name)).toEqual([
      'n/single_parent_child',
    ]);
  });

  it('also sends 1 to the further inputs of a Yes, and nothing for a No', () => {
    const send = (single_parent_child: number) =>
      requestAnswers(
        ['single_parent_child'],
        { single_parent_child },
        (f) => [`n/${f}`],
        false,
        () => ['n/also'],
      );
    expect(send(1)).toEqual([
      { name: 'n/single_parent_child', value: '0' },
      { name: 'n/also', value: '1' },
    ]);
    expect(send(0)).toEqual([]);
  });

  it('sends yes and no as 1 and 0', () => {
    expect(
      requestAnswers(
        ['spouse_or_partner', 'parent_of_a_child'],
        { spouse_or_partner: 1, parent_of_a_child: 0 },
        (f) => [`ca/${f}`],
      ),
    ).toEqual([
      { name: 'ca/spouse_or_partner', value: '1' },
      { name: 'ca/parent_of_a_child', value: '0' },
    ]);
  });

  it('keeps a zero answer: 0 months is still sent', () => {
    expect(requestAnswers(ALL, { months_rent_paid: 0 }, namesOf)).toEqual([
      { name: 'n/months_rent_paid', value: '0' },
    ]);
  });
});

describe('Québec partner income', () => {
  it('is required: a blank box is a problem, a negative or a word is too, an amount is read', () => {
    const asked = ['partner_quebec_income'] as const;
    const copy = strings.optionalQuestions;
    expect(readAnswers(asked, {}, 2025).problems).toEqual({
      partner_quebec_income: copy.requiredBox,
    });
    expect(
      readAnswers(asked, { partner_quebec_income: '-5' }, 2025).problems,
    ).toEqual({ partner_quebec_income: copy.partnerQuebecIncome.invalid });
    expect(
      readAnswers(asked, { partner_quebec_income: '1200.50' }, 2025),
    ).toEqual({ used: { partner_quebec_income: '1200.50' }, problems: {} });
  });
});

describe('Partner income', () => {
  it('is required: a blank box is a problem, a word is too, an amount or a loss is read', () => {
    const asked = ['partner_net_income'] as const;
    const copy = strings.optionalQuestions;
    expect(readAnswers(asked, {}, 2025).problems).toEqual({
      partner_net_income: copy.requiredBox,
    });
    expect(
      readAnswers(asked, { partner_net_income: 'abc' }, 2025).problems,
    ).toEqual({ partner_net_income: copy.partnerNetIncome.invalid });
    expect(
      readAnswers(asked, { partner_net_income: '-1200.50' }, 2025),
    ).toEqual({ used: { partner_net_income: '-1200.50' }, problems: {} });
  });
});

describe('Partner working income', () => {
  it('is required: a blank box is a problem, zero is read', () => {
    const asked = ['partner_working_income'] as const;
    expect(readAnswers(asked, {}, 2025).problems).toEqual({
      partner_working_income: strings.optionalQuestions.requiredBox,
    });
    expect(
      readAnswers(asked, { partner_working_income: '0' }, 2025).used,
    ).toEqual({ partner_working_income: '0' });
  });
});

describe('family answers', () => {
  const asked = [
    'partner_net_income',
    'partner_working_income',
    'children',
    'single_parent_child',
  ] as const;

  const solidarity = [
    'solidarity_children',
    'solidarity_shared_custody_children',
  ] as const;

  it('reads the Québec solidarity children counts as whole numbers', () => {
    expect(
      readAnswers(
        solidarity,
        { solidarity_children: '2', solidarity_shared_custody_children: '1' },
        2025,
      ).used,
    ).toEqual({
      solidarity_children: 2,
      solidarity_shared_custody_children: 1,
    });
  });

  it('names a bad solidarity children count in its own words', () => {
    expect(
      readAnswers(
        solidarity,
        { solidarity_shared_custody_children: 'one' },
        2025,
      ).problems,
    ).toEqual({
      solidarity_shared_custody_children: copy.solidaritySharedCustody.invalid,
    });
  });

  it('says the solidarity children counts in the based on line', () => {
    expect(
      basedOnParts({
        solidarity_children: 2,
        solidarity_shared_custody_children: 1,
      }),
    ).toEqual([
      '2 children under 18, not in shared custody',
      '1 child in shared custody',
    ]);
  });

  it('reads a partner loss with a minus sign, dollars as text, and whole children', () => {
    expect(
      readAnswers(
        asked,
        {
          partner_net_income: '-1200.50',
          partner_working_income: '30000',
          children: '2',
          single_parent_child: '1',
        },
        2025,
      ),
    ).toEqual({
      used: {
        partner_net_income: '-1200.50',
        partner_working_income: '30000',
        children: 2,
        single_parent_child: 1,
      },
      problems: {},
    });
  });

  it('names a bad partner income or children count in its own words', () => {
    expect(
      readAnswers(
        asked,
        {
          partner_net_income: '1,000',
          partner_working_income: '-5',
          children: 'two',
        },
        2025,
      ).problems,
    ).toEqual({
      partner_net_income: copy.partnerNetIncome.invalid,
      partner_working_income: copy.partnerWorkingIncome.invalid,
      children: copy.children.invalid,
    });
  });

  it('reads the savings boxes as dollars text and names a bad one in its own words', () => {
    expect(
      readAnswers(
        ALL,
        { rrsp_contributions: '3000.50', rrsp_limit: '12000' },
        2025,
      ),
    ).toEqual({
      used: { rrsp_contributions: '3000.50', rrsp_limit: '12000' },
      problems: {},
    });
    expect(
      readAnswers(
        ALL,
        { rrsp_contributions_early: '-5', fhsa_contributions: 'lots' },
        2025,
      ).problems,
    ).toEqual({
      rrsp_contributions_early: copy.rrspContributionsEarly.invalid,
      fhsa_contributions: copy.fhsaContributions.invalid,
    });
  });

  it('says the savings in the based on line', () => {
    expect(
      basedOnParts({ rrsp_contributions: '3000', fhsa_contributions: '8000' }),
    ).toEqual(['RRSP contributions $3,000', 'FHSA contributions $8,000']);
  });

  it('sends a yes to the single parent question as the child income 0 and a no as nothing', () => {
    const namesOf = (f: string) => [`n/${f}`];
    expect(
      requestAnswers(
        ['single_parent_child'],
        { single_parent_child: 1 },
        namesOf,
      ),
    ).toEqual([{ name: 'n/single_parent_child', value: '0' }]);
    expect(
      requestAnswers(
        ['single_parent_child'],
        { single_parent_child: 0 },
        namesOf,
      ),
    ).toEqual([]);
  });

  it('sends a typed partner income of 0 as 0', () => {
    expect(
      requestAnswers(
        ['partner_net_income'],
        { partner_net_income: '0' },
        (f) => [`n/${f}`],
      ),
    ).toEqual([{ name: 'n/partner_net_income', value: '0' }]);
  });

  it('sends the lived with answer as 1 or 0 to the federal input, and words it', () => {
    const names = ['ca/partner_lived_with_supported_or_supported_by'];
    expect(
      requestAnswers(
        ['partner_lived_with'],
        { partner_lived_with: 0 },
        () => names,
      ),
    ).toEqual([{ name: names[0], value: '0' }]);
    expect(basedOnParts({ partner_lived_with: 1 })).toEqual([
      'living with, supporting or supported by your partner',
    ]);
  });

  it('words the family answers in the based on line', () => {
    expect(
      basedOnParts({
        partner_net_income: '15000',
        partner_working_income: '12000.50',
        children: 2,
        single_parent_child: 1,
      }),
    ).toEqual([
      'partner’s income $15,000',
      'partner’s working income $12,000.50',
      '2 dependent children',
      'a dependent child lived with you',
    ]);
  });
});

describe('birth month', () => {
  it('reads a month from 1 to 12 and refuses the rest', () => {
    expect(
      readAnswers(['birth_month'], { birth_month: '3' }, 2025).used,
    ).toEqual({ birth_month: 3 });
    for (const bad of ['0', '13', 'March']) {
      expect(
        readAnswers(['birth_month'], { birth_month: bad }, 2025).problems,
      ).toEqual({ birth_month: copy.birthMonth.invalid });
    }
  });

  it('holds the request when the month is asked and left blank', () => {
    expect(readAnswers(['birth_month'], {}, 2025).problems).toEqual({
      birth_month: copy.requiredBox,
    });
    expect(
      readAnswers(['birth_month'], { birth_month: ' ' }, 2025).problems,
    ).toEqual({ birth_month: copy.requiredBox });
  });
});
