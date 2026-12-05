import { strings } from '../strings';
import { basedOnParts, daysInYear, readAnswers } from './answers';

const copy = strings.optionalQuestions;
const ALL = [
  'birth_year',
  'months_rent_paid',
  'days_lived_in_territory',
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

  it('keeps a zero answer: 0 months of rent is still an answer', () => {
    expect(basedOnParts({ months_rent_paid: 0 })).toEqual([
      'rent paid for 0 months',
    ]);
  });
});
