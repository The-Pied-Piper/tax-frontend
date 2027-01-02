import { DOLLARS_TEXT_LENGTH } from '../money/dollarsText';
import { strings } from '../strings';
import {
  followUpOf,
  type HomeTicks,
  questionViews,
  visibleFields,
  withBirthMonth,
  withFamily,
} from './optionalQuestions';

const copy = strings.optionalQuestions;

describe('questionViews', () => {
  it('draws one box per asked question, in order, with its words', () => {
    const views = questionViews(
      ['birth_year', 'months_rent_paid'],
      { birth_year: '1958' },
      { months_rent_paid: 'bad' },
      2025,
    );
    expect(views).toEqual([
      {
        field: 'birth_year',
        label: copy.birthYear.label,
        hint: copy.birthYear.hint,
        value: '1958',
        maxLength: 4,
        problem: null,
      },
      {
        field: 'months_rent_paid',
        label: copy.rentMonths.label(2025),
        hint: copy.rentMonths.hint,
        value: '',
        maxLength: 2,
        group: 'rent',
        problem: 'bad',
      },
    ]);
  });

  it('words the territory box with the year and its longest answer', () => {
    const [view] = questionViews(['days_lived_in_territory'], {}, {}, 2024);
    expect(view?.label).toBe(copy.territoryDays.label(2024));
    expect(view?.hint).toBe(copy.territoryDays.hint);
    expect(view?.maxLength).toBe(3);
  });

  it('draws the spouse and parent questions as yes or no', () => {
    const views = questionViews(
      ['spouse_or_partner', 'parent_of_a_child'],
      { parent_of_a_child: '1' },
      {},
      2025,
    );
    expect(views.map((v) => [v.field, v.value, v.yesNo])).toEqual([
      ['spouse_or_partner', '', true],
      ['parent_of_a_child', '1', true],
    ]);
    expect(views[0]?.label).toBe(copy.spouse.label(2025));
  });

  it('draws the Québec child questions as yes or no', () => {
    const views = questionViews(
      ['eligible_dependant', 'designated_child'],
      { designated_child: '0' },
      {},
      2025,
    );
    expect(views.map((v) => [v.field, v.value, v.yesNo])).toEqual([
      ['eligible_dependant', '', true],
      ['designated_child', '0', true],
    ]);
    expect(views[0]?.label).toBe(copy.eligibleDependant.label(2025));
    expect(views[1]?.label).toBe(copy.designatedChild.label(2025));
  });

  const MANITOBA = [
    'birth_year',
    'rent_paid',
    'months_rent_paid',
    'school_taxes_paid',
    'homeowner_credit_advance',
    'days_at_address',
  ] as const;

  it("groups Manitoba's home questions as Rent and Own, birth year ungrouped", () => {
    const views = questionViews(MANITOBA, {}, {}, 2025);
    expect(views.map((v) => [v.field, v.group])).toEqual([
      ['birth_year', undefined],
      ['rent_paid', 'rent'],
      ['months_rent_paid', 'rent'],
      ['school_taxes_paid', 'own'],
      ['homeowner_credit_advance', 'own'],
      ['days_at_address', 'own'],
    ]);
  });

  it('flags the four savings questions for the Your registered savings heading, and words each for the year', () => {
    const fields = [
      'rrsp_contributions',
      'rrsp_contributions_early',
      'rrsp_limit',
      'fhsa_contributions',
    ] as const;
    const views = questionViews(['birth_year', ...fields], {}, {}, 2025);
    expect(views.filter((v) => v.savings).map((v) => v.field)).toEqual(fields);
    const early = views.find((v) => v.field === 'rrsp_contributions_early');
    expect(early?.label).toBe(
      'RRSP contributions you made in the first 60 days of 2026',
    );
    expect(early?.decimal).toBe(true);
    expect(early?.maxLength).toBe(DOLLARS_TEXT_LENGTH);
  });

  it('flags every family question for the Your family heading, and no other', () => {
    const views = questionViews(
      [
        'birth_year',
        'spouse_or_partner',
        'partner_lived_with',
        'partner_net_income',
        'partner_working_income',
        'partner_quebec_income',
        'parent_of_a_child',
        'children',
        'solidarity_children',
        'solidarity_shared_custody_children',
        'single_parent_child',
        'eligible_dependant',
        'designated_child',
        'rent_paid',
      ],
      {},
      {},
      2025,
    );
    expect(views.filter((v) => v.family).map((v) => v.field)).toEqual(
      views
        .map((v) => v.field)
        .filter((f) => f !== 'birth_year' && f !== 'rent_paid'),
    );
  });

  it('tells a Québec filer to leave scholarships out of the partner’s working income', () => {
    const hint = (asked: Parameters<typeof questionViews>[0]) =>
      questionViews(asked, {}, {}, 2025)[0]?.hint;
    expect(hint(['partner_working_income', 'partner_quebec_income'])).toBe(
      copy.partnerWorkingIncomeQuebec.hint,
    );
    expect(hint(['partner_working_income'])).toBe(
      copy.partnerWorkingIncome.hint,
    );
  });

  it('takes decimals for dollar boxes only, and words Manitoba months without the British Columbia rule', () => {
    const views = questionViews(MANITOBA, {}, {}, 2025);
    expect(views.map((v) => [v.field, v.decimal === true])).toEqual([
      ['birth_year', false],
      ['rent_paid', true],
      ['months_rent_paid', false],
      ['school_taxes_paid', true],
      ['homeowner_credit_advance', true],
      ['days_at_address', false],
    ]);
    expect(views.find((v) => v.field === 'months_rent_paid')?.hint).toBe(
      copy.rentMonthsManitoba.hint,
    );
    expect(views.find((v) => v.field === 'rent_paid')?.maxLength).toBe(17);
    expect(views.find((v) => v.field === 'days_at_address')?.label).toBe(
      copy.daysAtAddress.label(2025),
    );
  });

  it('gives the single British Columbia rent box the rent group and its own hint', () => {
    const [, rent] = questionViews(
      ['birth_year', 'months_rent_paid'],
      {},
      {},
      2025,
    );
    expect(rent?.group).toBe('rent');
    expect(rent?.hint).toBe(copy.rentMonths.hint);
  });

  it('draws nothing when nothing is asked', () => {
    expect(questionViews([], {}, {}, 2025)).toEqual([]);
  });

  it('keeps birth year always and a home group only while it is answered Yes', () => {
    const none: HomeTicks = { rent: null, own: null };
    expect(visibleFields(MANITOBA, none)).toEqual(['birth_year']);
    expect(visibleFields(MANITOBA, { ...none, rent: true })).toEqual([
      'birth_year',
      'rent_paid',
      'months_rent_paid',
    ]);
    expect(visibleFields(MANITOBA, { ...none, own: true })).toEqual([
      'birth_year',
      'school_taxes_paid',
      'homeowner_credit_advance',
      'days_at_address',
    ]);
    expect(visibleFields(MANITOBA, { rent: true, own: true })).toEqual([
      ...MANITOBA,
    ]);
  });

  it("shows British Columbia's months only once rent is ticked", () => {
    const bc = ['birth_year', 'months_rent_paid'] as const;
    expect(visibleFields(bc, { rent: null, own: null })).toEqual([
      'birth_year',
    ]);
    expect(visibleFields(bc, { rent: true, own: false })).toEqual([...bc]);
  });
});

describe('withBirthMonth', () => {
  const asked = ['birth_year', 'birth_month'] as const;

  it('keeps the month only when the year is the tax year minus a listed age', () => {
    expect(
      withBirthMonth(asked, { birth_year: '2007' }, 2025, [18, 70]),
    ).toEqual(asked);
    expect(
      withBirthMonth(asked, { birth_year: ' 1955 ' }, 2025, [18, 70]),
    ).toEqual(asked);
    expect(
      withBirthMonth(asked, { birth_year: '1980' }, 2025, [18, 70]),
    ).toEqual(['birth_year']);
    expect(withBirthMonth(asked, {}, 2025, [18, 70])).toEqual(['birth_year']);
  });

  it('drops the month for a year that matches only an age the place does not list', () => {
    expect(withBirthMonth(asked, { birth_year: '1955' }, 2025, [18])).toEqual([
      'birth_year',
    ]);
  });
});

describe('withFamily', () => {
  const asked = [
    'spouse_or_partner',
    'partner_lived_with',
    'partner_net_income',
    'partner_working_income',
    'partner_quebec_income',
    'parent_of_a_child',
    'single_parent_child',
    'children',
    'solidarity_children',
    'solidarity_shared_custody_children',
    'eligible_dependant',
    'designated_child',
  ] as const;

  it('shows the partner incomes only after Yes to the partner question', () => {
    expect(
      withFamily(asked, { spouse_or_partner: '1', parent_of_a_child: '1' }),
    ).toEqual([
      'spouse_or_partner',
      'partner_lived_with',
      'partner_net_income',
      'partner_working_income',
      'partner_quebec_income',
      'parent_of_a_child',
      'children',
      'solidarity_children',
      'solidarity_shared_custody_children',
      'eligible_dependant',
      'designated_child',
    ]);
  });

  it('shows the single parent question after Yes to the parent question, unless the answer is Yes to a partner', () => {
    for (const texts of [
      { parent_of_a_child: '1' },
      { spouse_or_partner: '0', parent_of_a_child: '1' },
    ]) {
      expect(withFamily(asked, texts)).toContain('single_parent_child');
    }
  });

  it('shows no question about children until the parent question is Yes', () => {
    for (const texts of [{}, { parent_of_a_child: '0' }]) {
      expect(withFamily(asked, texts)).toEqual([
        'spouse_or_partner',
        'parent_of_a_child',
      ]);
    }
  });

  it('shows the custody question to any parent, and the single earlier one only after Yes to a partner', () => {
    const custody = [
      'spouse_or_partner',
      'child_custody',
      'single_at_any_time',
    ] as const;
    expect(withFamily(custody, {})).toEqual(['spouse_or_partner']);
    expect(withFamily(custody, { parent_of_a_child: '1' })).toEqual([
      'spouse_or_partner',
      'child_custody',
    ]);
    expect(
      withFamily(custody, { parent_of_a_child: '1', spouse_or_partner: '1' }),
    ).toEqual(custody);
  });
});

describe('followUpOf', () => {
  it('names the question whose answer brings a box in, and nothing for the others', () => {
    expect(followUpOf('partner_net_income')).toBe('spouse_or_partner');
    expect(followUpOf('birth_month')).toBe('birth_year');
    expect(followUpOf('children')).toBe('parent_of_a_child');
    expect(followUpOf('single_parent_child')).toBe('parent_of_a_child');
    expect(followUpOf('birth_year')).toBeUndefined();
  });
});
