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
