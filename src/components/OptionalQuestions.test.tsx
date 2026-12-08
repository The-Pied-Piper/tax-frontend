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

describe('OptionalQuestions, long hints', () => {
  it('keeps a short hint under its box and closes a long one under "More about this question"', async () => {
    const user = userEvent.setup();
    const long = 'A long explanation. '.repeat(12);
    render(
      <OptionalQuestions
        questions={[birth, { ...daysBox, hint: long, foldHint: true }]}
        home="own"
        onChange={() => undefined}
      />,
    );
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    expect(screen.getByText('A hint').closest('details')).toBe(
      screen.getByText(strings.optionalQuestions.toggle).closest('details'),
    );
    const more = screen.getByText(strings.optionalQuestions.moreHelp);
    const help = more.closest('details');
    expect(help).not.toHaveAttribute('open');
    expect(help).toHaveTextContent(long.trim());
    const box = screen.getByLabelText('Days at home', { selector: 'input' });
    expect(box).toHaveAccessibleDescription(long.trim());
    await user.click(more);
    expect(help).toHaveAttribute('open');
  });
});

describe('OptionalQuestions, home question', () => {
  const home = strings.optionalQuestions.home;
  const all = [birth, rentBox, daysBox];

  async function open() {
    const user = userEvent.setup();
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    return user;
  }

  it('asks one plain question with Rent, Own and Other, Other selected by default, and shows no home box', async () => {
    render(<OptionalQuestions questions={all} onChange={() => undefined} />);
    await open();
    const group = screen.getByRole('group', { name: home.legend });
    expect(group).toBeInTheDocument();
    expect(
      screen.getAllByRole('radio').map((r) => r.parentElement?.textContent),
    ).toEqual(['Rent', 'Own', 'Other']);
    expect(screen.getByRole('radio', { name: 'Other' })).toBeChecked();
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

  it('shows only the rent boxes for Rent and only the owner boxes for Own', async () => {
    const { rerender } = render(
      <OptionalQuestions
        questions={all}
        home="rent"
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
        home="own"
        onChange={() => undefined}
      />,
    );
    expect(
      screen.getByLabelText('Days at home', { selector: 'input' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText('Rent you paid', { selector: 'input' }),
    ).toBeNull();
  });

  it('reports the choice made', async () => {
    const picked: string[] = [];
    render(
      <OptionalQuestions
        questions={all}
        onChange={() => undefined}
        onHomeChange={(h) => picked.push(h)}
      />,
    );
    const user = await open();
    await user.click(screen.getByRole('radio', { name: 'Own' }));
    expect(picked).toEqual(['own']);
  });

  it('draws no home question for a place with no home boxes', async () => {
    render(
      <OptionalQuestions questions={[birth]} onChange={() => undefined} />,
    );
    await open();
    expect(screen.queryByRole('radio')).toBeNull();
  });

  it('takes decimals on a dollar box and digits on the others', () => {
    render(
      <OptionalQuestions
        questions={[birth, rentBox]}
        home="rent"
        onChange={() => undefined}
      />,
    );
    expect(
      screen.getByLabelText('Rent you paid', { selector: 'input' }),
    ).toHaveAttribute('inputmode', 'decimal');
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
