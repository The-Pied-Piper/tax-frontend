import { strings } from '../strings';
import { questionViews } from './optionalQuestions';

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

  it('draws nothing when nothing is asked', () => {
    expect(questionViews([], {}, {}, 2025)).toEqual([]);
  });
});
