import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { QuestionView } from '../state/optionalQuestions';
import { strings } from '../strings';
import { OptionalQuestions } from './OptionalQuestions';

const birth: QuestionView = {
  field: 'birth_year',
  label: 'Year you were born',
  hint: 'A hint',
  value: '',
  maxLength: 4,
  problem: null,
};

const rentBox: QuestionView = {
  field: 'rent_paid',
  label: 'Rent you paid',
  hint: 'Rent hint',
  value: '',
  maxLength: 17,
  decimal: true,
  group: 'rent',
  problem: null,
};
const daysBox: QuestionView = {
  field: 'days_at_address',
  label: 'Days at home',
  hint: 'Days hint',
  value: '',
  maxLength: 3,
  group: 'own',
  problem: null,
};

describe('OptionalQuestions, hints', () => {
  it('closes every hint, short or long, under "More about this question"', async () => {
    const user = userEvent.setup();
    const long = 'A long explanation. '.repeat(12);
    render(
      <OptionalQuestions
        questions={[birth, { ...daysBox, hint: long }]}
        year={2025}
        home={{ rent: false, own: true }}
        onChange={() => undefined}
      />,
    );
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    const [shortMore, more] = screen.getAllByText(
      strings.optionalQuestions.moreHelp,
    );
    expect(shortMore?.closest('details')).not.toHaveAttribute('open');
    expect(shortMore?.closest('details')).toHaveTextContent('A hint');
    const help = more?.closest('details');
    expect(help).not.toHaveAttribute('open');
    expect(help).toHaveTextContent(long.trim());
    const box = screen.getByLabelText('Days at home', { selector: 'input' });
    expect(box).toHaveAccessibleDescription(long.trim());
    if (more) await user.click(more);
    expect(help).toHaveAttribute('open');
  });
});

describe('OptionalQuestions, home questions', () => {
  const home = strings.optionalQuestions.home;
  const all = [birth, rentBox, daysBox];
  const none = { rent: false, own: false };
  const monthsBox: QuestionView = {
    ...rentBox,
    field: 'months_rent_paid',
    label: 'Months you paid rent',
    group: 'rent',
  };

  async function open() {
    const user = userEvent.setup();
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    return user;
  }

  it('asks one plain question with Rent and Own tick boxes, nothing ticked, and no home box', async () => {
    render(
      <OptionalQuestions
        questions={all}
        year={2026}
        onChange={() => undefined}
      />,
    );
    await open();
    expect(
      screen.getByRole('group', { name: home.rentOrOwnLegend(2026) }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('checkbox').map((c) => c.parentElement?.textContent),
    ).toEqual(['Rent', 'Own']);
    for (const box of screen.getAllByRole('checkbox'))
      expect(box).not.toBeChecked();
    expect(
      screen.getByRole('textbox', { name: 'Year you were born' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText('Rent you paid', { selector: 'input' }),
    ).toBeNull();
    expect(
      screen.queryByLabelText('Days at home', { selector: 'input' }),
    ).toBeNull();
  });

  it('shows the boxes of each ticked group, both when both are ticked', async () => {
    const { rerender } = render(
      <OptionalQuestions
        questions={all}
        year={2025}
        home={{ ...none, rent: true }}
        onChange={() => undefined}
      />,
    );
    await open();
    expect(
      screen.getByLabelText('Rent you paid', { selector: 'input' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText('Days at home', { selector: 'input' }),
    ).toBeNull();
    rerender(
      <OptionalQuestions
        questions={all}
        year={2025}
        home={{ ...none, own: true }}
        onChange={() => undefined}
      />,
    );
    expect(
      screen.getByLabelText('Days at home', { selector: 'input' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText('Rent you paid', { selector: 'input' }),
    ).toBeNull();
    rerender(
      <OptionalQuestions
        questions={all}
        year={2025}
        home={{ rent: true, own: true }}
        onChange={() => undefined}
      />,
    );
    expect(
      screen.getByLabelText('Rent you paid', { selector: 'input' }),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText('Days at home', { selector: 'input' }),
    ).toBeInTheDocument();
  });

  it('reports each tick made', async () => {
    const ticked: [string, boolean][] = [];
    render(
      <OptionalQuestions
        questions={all}
        year={2025}
        onChange={() => undefined}
        onHomeChange={(g, t) => ticked.push([g, t])}
      />,
    );
    const user = await open();
    await user.click(screen.getByRole('checkbox', { name: 'Own' }));
    await user.click(screen.getByRole('checkbox', { name: 'Rent' }));
    expect(ticked).toEqual([
      ['own', true],
      ['rent', true],
    ]);
  });

  it('asks British Columbia only "Did you rent your home in <year>?" with a Yes box that shows the months', async () => {
    const { rerender } = render(
      <OptionalQuestions
        questions={[birth, monthsBox]}
        year={2027}
        onChange={() => undefined}
      />,
    );
    await open();
    expect(
      screen.getByRole('group', { name: 'Did you rent your home in 2027?' }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('checkbox').map((c) => c.parentElement?.textContent),
    ).toEqual(['Yes']);
    expect(
      screen.queryByLabelText('Months you paid rent', { selector: 'input' }),
    ).toBeNull();
    rerender(
      <OptionalQuestions
        questions={[birth, monthsBox]}
        year={2027}
        home={{ ...none, rent: true }}
        onChange={() => undefined}
      />,
    );
    expect(
      screen.getByLabelText('Months you paid rent', { selector: 'input' }),
    ).toBeInTheDocument();
  });

  it('draws no home question for a place with no home boxes', async () => {
    render(
      <OptionalQuestions
        questions={[birth]}
        year={2025}
        onChange={() => undefined}
      />,
    );
    await open();
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  it('takes decimals on a dollar box', () => {
    render(
      <OptionalQuestions
        questions={[birth, rentBox]}
        year={2025}
        home={{ ...none, rent: true }}
        onChange={() => undefined}
      />,
    );
    expect(
      screen.getByLabelText('Rent you paid', { selector: 'input' }),
    ).toHaveAttribute('inputmode', 'decimal');
  });
});

describe('OptionalQuestions, yes or no', () => {
  const spouse: QuestionView = {
    field: 'spouse_or_partner',
    label: 'Spouse?',
    hint: 'Spouse hint',
    value: '',
    maxLength: 1,
    yesNo: true,
    problem: null,
  };

  it('draws Yes and No unchosen and reports 1 or 0 when chosen', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<OptionalQuestions questions={[spouse]} onChange={onChange} />);
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    const yes = screen.getByRole('radio', { name: 'Yes' });
    const no = screen.getByRole('radio', { name: 'No' });
    expect(yes).not.toBeChecked();
    expect(no).not.toBeChecked();
    await user.click(yes);
    expect(onChange).toHaveBeenLastCalledWith('spouse_or_partner', '1');
    await user.click(no);
    expect(onChange).toHaveBeenLastCalledWith('spouse_or_partner', '0');
  });

  it('clears an answer and shows a problem', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <OptionalQuestions
        questions={[{ ...spouse, value: '1', problem: 'Choose Yes or No.' }]}
        onChange={onChange}
      />,
    );
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    expect(screen.getByRole('alert')).toHaveTextContent('Choose Yes or No.');
    await user.click(screen.getByRole('button', { name: 'Clear answer' }));
    expect(onChange).toHaveBeenLastCalledWith('spouse_or_partner', '');
  });
});

describe('OptionalQuestions', () => {
  it('draws nothing when no question is asked', () => {
    const { container } = render(
      <OptionalQuestions questions={[]} onChange={() => undefined} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('is closed by default, under the toggle words', () => {
    render(
      <OptionalQuestions questions={[birth]} onChange={() => undefined} />,
    );
    const summary = screen.getByText(strings.optionalQuestions.toggle);
    expect(summary.tagName).toBe('SUMMARY');
    expect(summary.closest('details')).not.toHaveAttribute('open');
  });

  it('labels each box, ties its hint to it, and reports typing by field', async () => {
    const typed: [string, string][] = [];
    const user = userEvent.setup();
    render(
      <OptionalQuestions
        questions={[birth]}
        onChange={(field, text) => typed.push([field, text])}
      />,
    );
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    expect(
      screen.getByText(strings.optionalQuestions.intro),
    ).toBeInTheDocument();
    const box = screen.getByRole('textbox', { name: 'Year you were born' });
    expect(box).toHaveAttribute('maxlength', '4');
    expect(box).toHaveAccessibleDescription('A hint');
    await user.type(box, '1');
    expect(typed).toEqual([['birth_year', '1']]);
  });

  it('shows a problem under its box and marks the box invalid', () => {
    render(
      <OptionalQuestions
        questions={[{ ...birth, problem: 'Enter a year' }]}
        onChange={() => undefined}
      />,
    );
    const box = screen.getByRole('textbox', { name: 'Year you were born' });
    expect(box).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a year');
    expect(box).toHaveAccessibleDescription('A hint Enter a year');
  });

  it('opens each time a press is stopped, even after it was closed by hand', async () => {
    const user = userEvent.setup();
    const bad = [{ ...birth, problem: 'Enter a year' }];
    const { rerender } = render(
      <OptionalQuestions
        questions={bad}
        blocked={0}
        onChange={() => undefined}
      />,
    );
    const details = screen
      .getByText(strings.optionalQuestions.toggle)
      .closest('details');
    expect(details).not.toHaveAttribute('open');
    rerender(
      <OptionalQuestions
        questions={bad}
        blocked={1}
        onChange={() => undefined}
      />,
    );
    expect(details).toHaveAttribute('open');
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    expect(details).not.toHaveAttribute('open');
    rerender(
      <OptionalQuestions
        questions={bad}
        blocked={2}
        onChange={() => undefined}
      />,
    );
    expect(details).toHaveAttribute('open');
  });
});
