import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { HomeTicks, QuestionView } from '../state/optionalQuestions';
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
        home={{ rent: null, own: true }}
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
  const none: HomeTicks = { rent: null, own: null };
  const monthsBox: QuestionView = {
    ...rentBox,
    field: 'months_rent_paid',
    label: 'Months you paid rent',
    group: 'rent',
  };

  async function open() {
    const user = userEvent.setup();
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    const homeSummary = screen.getByText('Your home', { selector: 'summary' });
    await user.click(homeSummary);
    expect(homeSummary.closest('details')).toHaveAttribute('open');
    return user;
  }

  it('asks Did you rent and Did you own as two Yes / No questions, nothing answered, and no home box', async () => {
    render(
      <OptionalQuestions
        questions={all}
        year={2026}
        onChange={() => undefined}
      />,
    );
    await open();
    for (const legend of [home.rent(2026), home.own(2026)]) {
      const group = screen.getByRole('group', { name: legend });
      expect(
        within(group)
          .getAllByRole('radio')
          .map((r) => r.parentElement?.textContent),
      ).toEqual(['Yes', 'No']);
      for (const radio of within(group).getAllByRole('radio'))
        expect(radio).not.toBeChecked();
    }
    expect(screen.queryByRole('checkbox')).toBeNull();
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

  it('reports each answer made, and a cleared one as blank', async () => {
    const ticked: [string, boolean | null][] = [];
    render(
      <OptionalQuestions
        questions={all}
        year={2025}
        onChange={() => undefined}
        onHomeChange={(g, t) => ticked.push([g, t])}
      />,
    );
    const user = await open();
    const own = screen.getByRole('group', { name: home.own(2025) });
    const rent = screen.getByRole('group', { name: home.rent(2025) });
    await user.click(within(own).getByRole('radio', { name: 'Yes' }));
    await user.click(within(rent).getByRole('radio', { name: 'No' }));
    expect(ticked).toEqual([
      ['own', true],
      ['rent', false],
    ]);
  });

  it('clears a home answer back to blank', async () => {
    const ticked: [string, boolean | null][] = [];
    render(
      <OptionalQuestions
        questions={all}
        year={2025}
        home={{ rent: null, own: true }}
        onChange={() => undefined}
        onHomeChange={(g, t) => ticked.push([g, t])}
      />,
    );
    const user = await open();
    const own = screen.getByRole('group', { name: home.own(2025) });
    await user.click(within(own).getByRole('button', { name: 'Clear answer' }));
    expect(ticked).toEqual([['own', null]]);
  });

  it('asks British Columbia only "Did you rent your home in <year>?" as Yes / No, and Yes shows the months', async () => {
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
      screen.queryByRole('group', { name: 'Did you own your home in 2027?' }),
    ).toBeNull();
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
    await userEvent
      .setup()
      .click(screen.getByText(strings.optionalQuestions.toggle));
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.queryByText('Your home', { selector: 'summary' })).toBeNull();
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

  it('shows the text keypad on a box that takes a minus sign', () => {
    render(
      <OptionalQuestions
        questions={[{ ...rentBox, signed: true }]}
        year={2025}
        home={{ ...none, rent: true }}
        onChange={() => undefined}
      />,
    );
    expect(
      screen.getByLabelText('Rent you paid', { selector: 'input' }),
    ).toHaveAttribute('inputmode', 'text');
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

describe('OptionalQuestions, subsections', () => {
  const rrsp: QuestionView = {
    field: 'rrsp_contributions',
    label: 'RRSP contributions you made in 2025',
    hint: 'RRSP hint',
    value: '',
    maxLength: 17,
    decimal: true,
    savings: true,
    problem: null,
  };
  const partner: QuestionView = {
    field: 'spouse_or_partner',
    label: 'Did you have a partner?',
    hint: 'Partner hint',
    value: '',
    maxLength: 1,
    yesNo: true,
    family: true,
    problem: null,
  };

  function summaryOf(name: string) {
    return screen.getByText(name, { selector: 'summary' });
  }

  it('draws about you, savings and family as separate closed subsections, about you first', async () => {
    const user = userEvent.setup();
    render(
      <OptionalQuestions
        questions={[birth, partner, rrsp]}
        year={2025}
        onChange={() => undefined}
      />,
    );
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    const names = ['About you', 'Your registered savings', 'Your family'];
    const details = names.map((n) => summaryOf(n).closest('details'));
    for (const d of details) expect(d).not.toHaveAttribute('open');
    const order = screen
      .getAllByText(/^(Your registered savings|About you|Your family)$/, {
        selector: 'summary',
      })
      .map((el) => el.textContent);
    expect(order).toEqual(names);
    await user.click(summaryOf('Your family'));
    expect(details[2]).toHaveAttribute('open');
    expect(details[2]).toContainElement(
      screen.getByRole('group', { name: 'Did you have a partner?' }),
    );
    expect(details[0]).not.toHaveAttribute('open');
  });

  it('gives a subsection a caret summary, and keeps the main toggle the box', async () => {
    const user = userEvent.setup();
    render(
      <OptionalQuestions
        questions={[birth]}
        year={2025}
        onChange={() => undefined}
      />,
    );
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    expect(summaryOf('About you').className).toContain('sectionSummary');
    expect(
      screen.getByText(strings.optionalQuestions.toggle).className,
    ).not.toContain('sectionSummary');
  });

  it('draws only the subsections that have a question', async () => {
    const user = userEvent.setup();
    render(
      <OptionalQuestions
        questions={[birth]}
        year={2025}
        onChange={() => undefined}
      />,
    );
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    expect(
      screen.queryByText('Your family', { selector: 'summary' }),
    ).toBeNull();
    expect(
      screen.queryByText('Your registered savings', { selector: 'summary' }),
    ).toBeNull();
    expect(screen.queryByText('Your home', { selector: 'summary' })).toBeNull();
    expect(summaryOf('About you').closest('details')).toContainElement(
      screen.getByLabelText('Year you were born'),
    );
  });

  it('draws no home subsection without a year', async () => {
    const user = userEvent.setup();
    render(
      <OptionalQuestions
        questions={[birth, rentBox]}
        onChange={() => undefined}
      />,
    );
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    expect(screen.queryByText('Your home', { selector: 'summary' })).toBeNull();
  });

  it('a stopped press opens the home subsection that holds the problem', async () => {
    const user = userEvent.setup();
    const props = {
      year: 2025,
      home: { rent: true, own: null },
      onChange: () => undefined,
    };
    const { rerender } = render(
      <OptionalQuestions questions={[birth, rentBox]} {...props} />,
    );
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    rerender(
      <OptionalQuestions
        questions={[birth, { ...rentBox, problem: 'Not an amount.' }]}
        blocked={1}
        {...props}
      />,
    );
    expect(summaryOf('Your home').closest('details')).toHaveAttribute('open');
    expect(summaryOf('About you').closest('details')).not.toHaveAttribute(
      'open',
    );
  });

  it('a stopped press opens a family subsection that holds the problem', async () => {
    const user = userEvent.setup();
    const bad = { ...partner, problem: 'Choose Yes or No.' };
    const { rerender } = render(
      <OptionalQuestions
        questions={[birth, bad]}
        year={2025}
        onChange={() => undefined}
      />,
    );
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    rerender(
      <OptionalQuestions
        questions={[birth, bad]}
        blocked={1}
        year={2025}
        onChange={() => undefined}
      />,
    );
    expect(summaryOf('Your family').closest('details')).toHaveAttribute('open');
  });

  it('a stopped press opens only the subsection that holds the problem', async () => {
    const user = userEvent.setup();
    const bad = { ...rrsp, value: 'x', problem: 'Not an amount.' };
    const { rerender } = render(
      <OptionalQuestions
        questions={[birth, bad]}
        year={2025}
        onChange={() => undefined}
      />,
    );
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    expect(
      summaryOf('Your registered savings').closest('details'),
    ).not.toHaveAttribute('open');
    rerender(
      <OptionalQuestions
        questions={[birth, bad]}
        blocked={1}
        year={2025}
        onChange={() => undefined}
      />,
    );
    expect(
      summaryOf('Your registered savings').closest('details'),
    ).toHaveAttribute('open');
    expect(summaryOf('About you').closest('details')).not.toHaveAttribute(
      'open',
    );
  });
});

describe('OptionalQuestions, follow-up questions', () => {
  const partner: QuestionView = {
    field: 'spouse_or_partner',
    label: 'Partner?',
    hint: 'h',
    value: '1',
    maxLength: 1,
    yesNo: true,
    family: true,
    problem: null,
  };
  const income: QuestionView = {
    field: 'partner_net_income',
    label: 'Partner income',
    hint: 'h',
    value: '',
    maxLength: 17,
    decimal: true,
    family: true,
    under: 'spouse_or_partner',
    problem: null,
  };

  it('draws a box its answer brought in indented under that question, and removes it again', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <OptionalQuestions
        questions={[partner, income]}
        onChange={() => undefined}
      />,
    );
    await user.click(screen.getByText(strings.optionalQuestions.toggle));
    await user.click(screen.getByText(strings.optionalQuestions.familyHeading));
    const box = screen.getByLabelText('Partner income');
    expect(box.closest('[class*="followUps"]')).not.toBeNull();
    rerender(
      <OptionalQuestions
        questions={[{ ...partner, value: '0' }]}
        onChange={() => undefined}
      />,
    );
    // jsdom cannot say it prefers less motion, so the box leaves at once.
    expect(screen.queryByLabelText('Partner income')).toBeNull();
  });

  it('keeps a box on the page while it fades out, then removes it', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    try {
      const { rerender } = render(
        <OptionalQuestions
          questions={[partner, income]}
          onChange={() => undefined}
        />,
      );
      await user.click(screen.getByText(strings.optionalQuestions.toggle));
      await user.click(
        screen.getByText(strings.optionalQuestions.familyHeading),
      );
      rerender(
        <OptionalQuestions
          questions={[{ ...partner, value: '0' }]}
          onChange={() => undefined}
        />,
      );
      const box = screen.getByLabelText('Partner income');
      const wrapper = box.closest('[aria-hidden="true"]');
      expect(wrapper).not.toBeNull();
      fireEvent.transitionEnd(box);
      expect(screen.getByLabelText('Partner income')).toBe(box);
      if (wrapper) fireEvent.transitionEnd(wrapper);
      expect(screen.queryByLabelText('Partner income')).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
