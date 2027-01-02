import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import type { ComponentProps } from 'react';
import { App as RealApp } from './App';
import { AdapterRegistry, advancedGroups, COMING_SOON } from './adapters';
import { responseUnit } from './adapters/fallback';
import {
  ApiError,
  createApiClient,
  NetworkError,
  RequestTimeoutError,
  type ApiClient,
  type ComputeTakeHomeCalculationRequest,
} from './api';
import compute2026 from './api/fixtures/compute-on-2026-70000.json';
import compute2025 from './api/fixtures/compute-on-2025-70000.json';
import computeOn20000 from './api/fixtures/compute-on-2026-20000.json';
import computeAb2025 from './api/fixtures/compute-ab-2025-70000.json';
import computeAb2026 from './api/fixtures/compute-ab-2026-70000.json';
import computeBc2025 from './api/fixtures/compute-bc-2025-70000.json';
import invalidSalary from './api/fixtures/error-invalid-salary.json';
import jurisdictions from './api/fixtures/jurisdictions.json';
import { server } from './mocks/server';
import { strings } from './strings';
import { fixtureClient } from './test/fixtureClient';
import { renderSalaryApp } from '../build/salaryPages/prerender';
import type { SalaryPageData } from './state/useTakeHome';

// Most tests below were written when the first listed year, 2025, was the
// default: App here takes a 2025 clock unless a test passes its own.
const clock2025 = () => new Date(2025, 5, 15);
function App(props: ComponentProps<typeof RealApp>) {
  return <RealApp clock={clock2025} {...props} />;
}

describe('App form', () => {
  it('shows the page title', () => {
    render(<App client={fixtureClient()} />);
    expect(
      screen.getByRole('heading', { name: strings.title, level: 1 }),
    ).toBeInTheDocument();
  });

  it('keeps the form above the answer on the calculator page', async () => {
    const user = userEvent.setup();
    render(<App client={fixtureClient()} />);
    const form = await screen.findByLabelText(strings.form.place);
    await waitFor(() => {
      expect(form).toBeEnabled();
    });
    await user.type(screen.getByLabelText(strings.form.salary), '70000');
    await user.click(
      screen.getByRole('button', { name: strings.form.calculate }),
    );
    const answer = await screen.findByRole('heading', {
      name: strings.answer.heading,
    });
    expect(
      form.compareDocumentPosition(answer) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { level: 1, name: strings.title }),
    ).toBeInTheDocument();
    expect(document.querySelector('.page-summary')).toBeNull();
  });

  it('shows the intro and the estimate footer', () => {
    render(<App client={fixtureClient()} />);
    expect(screen.getByText(strings.intro)).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toHaveTextContent(strings.footer);
  });

  it('shows the whole form, busy, until the places arrive', async () => {
    render(<App client={fixtureClient()} />);
    const place = screen.getByRole('combobox', { name: strings.form.place });
    expect(place).toBeDisabled();
    expect(place.closest('form')).toHaveAttribute('aria-busy', 'true');
    expect(place).toHaveDisplayValue(strings.form.loadingPlaces);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent(strings.form.loadingPlaces);
    expect(place.closest('form')).toContainElement(status);
    expect(screen.getAllByRole('status')).toHaveLength(1);
    await waitFor(() => {
      expect(place).toBeEnabled();
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(place.closest('form')).not.toHaveAttribute('aria-busy');
  });

  it('fills places and years from the API', async () => {
    render(<App client={fixtureClient()} />);
    const place = await screen.findByRole('combobox', {
      name: strings.form.place,
    });
    expect(place).toHaveValue('CA-ON');
    expect(
      within(place).getByRole('option', { name: 'Ontario' }),
    ).toBeInTheDocument();
    const year = screen.getByRole('combobox', { name: strings.form.year });
    expect(year).toHaveValue('2025');
    expect(
      screen.getByRole('option', {
        name: '2026',
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '2025' })).toBeInTheDocument();
  });

  it('sends the trimmed salary text with the trace requested', async () => {
    const sent: ComputeTakeHomeCalculationRequest[] = [];
    const user = userEvent.setup();
    render(<App client={fixtureClient((b) => sent.push(b))} />);
    await user.selectOptions(
      await screen.findByRole('combobox', { name: strings.form.year }),
      '2026',
    );
    await user.type(
      screen.getByRole('textbox', { name: strings.form.salary }),
      ' 70000.00 ',
    );
    await user.click(
      screen.getByRole('button', { name: strings.form.calculate }),
    );
    expect(
      await screen.findByRole('heading', { name: strings.answer.heading }),
    ).toBeInTheDocument();
    expect(sent).toEqual([
      {
        jurisdiction_code: 'CA-ON',
        year: 2026,
        salary: '70000.00',
        language_code: 'en',
        include_trace: true,
      },
    ]);
  });

  it.each([
    ['70000', '70,000', '70000'],
    ['70000.50', '70,000.50', '70000.50'],
    ['70,000.50', '70,000.50', '70000.50'],
  ])(
    'shows %s as %s in the box and sends the plain text',
    async (typed, shown, plain) => {
      const sent: ComputeTakeHomeCalculationRequest[] = [];
      const user = userEvent.setup();
      render(<App client={fixtureClient((b) => sent.push(b))} />);
      const input = await screen.findByRole('textbox', {
        name: strings.form.salary,
      });
      await user.type(input, typed);
      expect(input).toHaveValue(shown);
      await user.click(
        screen.getByRole('button', { name: strings.form.calculate }),
      );
      await screen.findByRole('heading', { name: strings.answer.heading });
      expect(sent.map((r) => r.salary)).toEqual([plain]);
    },
  );

  it('writes the hint example with the same separators', async () => {
    render(<App client={fixtureClient()} />);
    expect(
      await screen.findByText('For example 70,000 or 70,000.50'),
    ).toBeInTheDocument();
  });

  it('deleting the last digit of 1,000 gives 100', async () => {
    const user = userEvent.setup();
    render(<App client={fixtureClient()} />);
    const input = await screen.findByRole('textbox', {
      name: strings.form.salary,
    });
    await user.type(input, '1000{Backspace}');
    expect(input).toHaveValue('100');
  });

  it('reads a pasted 70 000,50 as 70,000.50', async () => {
    const user = userEvent.setup();
    render(<App client={fixtureClient()} />);
    const input = await screen.findByRole('textbox', {
      name: strings.form.salary,
    });
    await user.click(input);
    await user.paste('70 000,50');
    expect(input).toHaveValue('70,000.50');
  });

  it('a one-digit paste into the middle stays a digit', async () => {
    const user = userEvent.setup();
    render(<App client={fixtureClient()} />);
    const input = await screen.findByRole('textbox', {
      name: strings.form.salary,
    });
    await user.type(input, '12345');
    if (!(input instanceof HTMLInputElement)) throw new Error('not an input');
    input.setSelectionRange(4, 6);
    await user.paste('6');
    expect(input).toHaveValue('1,236');
  });

  it('puts the caret after a pasted decimal number', async () => {
    const user = userEvent.setup();
    render(<App client={fixtureClient()} />);
    const input = await screen.findByRole('textbox', {
      name: strings.form.salary,
    });
    await user.click(input);
    await user.paste('70 000,50');
    expect(input).toHaveProperty('selectionStart', 9);
  });

  it('backspace next to a separator moves the caret before it', async () => {
    const user = userEvent.setup();
    render(<App client={fixtureClient()} />);
    const input = await screen.findByRole('textbox', {
      name: strings.form.salary,
    });
    await user.type(input, '70000');
    await user.type(input, '{Backspace}', {
      initialSelectionStart: 3,
      initialSelectionEnd: 3,
    });
    expect(input).toHaveValue('70,000');
    expect(input).toHaveProperty('selectionStart', 2);
  });

  it('keeps the caret in place when typing in the middle', async () => {
    const user = userEvent.setup();
    render(<App client={fixtureClient()} />);
    const input = await screen.findByRole('textbox', {
      name: strings.form.salary,
    });
    await user.type(input, '7000');
    expect(input).toHaveValue('7,000');
    await user.type(input, '9', {
      initialSelectionStart: 1,
      initialSelectionEnd: 1,
    });
    expect(input).toHaveValue('79,000');
    expect(input).toHaveProperty('selectionStart', 2);
  });

  it.each([
    ['', strings.form.salaryEmpty],
    ['70,0,00x', strings.form.salaryInvalid],
    ['70000.123', strings.form.salaryInvalid],
    ['0.00', strings.form.salaryZero],
    ['0', strings.form.salaryZero],
  ])('refuses %j before sending', async (text, message) => {
    const sent: ComputeTakeHomeCalculationRequest[] = [];
    const user = userEvent.setup();
    render(<App client={fixtureClient((b) => sent.push(b))} />);
    const input = await screen.findByRole('textbox', {
      name: strings.form.salary,
    });
    if (text) await user.type(input, text);
    await user.click(
      screen.getByRole('button', { name: strings.form.calculate }),
    );
    expect(screen.getByText(message)).toBeInTheDocument();
    expect(input).toBeInvalid();
    expect(sent).toEqual([]);
    await user.type(input, '1');
    expect(screen.queryByText(message)).not.toBeInTheDocument();
  });

  it('disables the button while waiting and clears the old answer', async () => {
    const user = userEvent.setup();
    let release: () => void = () => {};
    const base = fixtureClient();
    let calls = 0;
    const client: ApiClient = {
      listJurisdictions: (query) => base.listJurisdictions(query),
      computeTakeHomeCalculation: (body) => {
        calls += 1;
        if (calls === 1) return base.computeTakeHomeCalculation(body);
        return new Promise((resolve) => {
          release = () => {
            resolve(base.computeTakeHomeCalculation(body));
          };
        });
      },
    };
    render(<App client={client} />);
    const input = await screen.findByRole('textbox', {
      name: strings.form.salary,
    });
    await user.type(input, '70000');
    await user.click(
      screen.getByRole('button', { name: strings.form.calculate }),
    );
    await screen.findByRole('heading', { name: strings.answer.heading });

    await user.click(
      screen.getByRole('button', { name: strings.form.calculate }),
    );
    const busy = screen.getByRole('button', { name: strings.form.calculating });
    expect(busy).toBeDisabled();
    expect(
      screen.queryByRole('heading', { name: strings.answer.heading }),
    ).not.toBeInTheDocument();
    expect(input).toBeEnabled();
    release();
    await screen.findByRole('heading', { name: strings.answer.heading });
    expect(
      screen.getByRole('button', { name: strings.form.calculate }),
    ).toBeEnabled();
  });

  describe('when the request fails', () => {
    async function failWith(error: Error) {
      const user = userEvent.setup();
      const base = fixtureClient();
      let calls = 0;
      const client: ApiClient = {
        listJurisdictions: (query) => base.listJurisdictions(query),
        computeTakeHomeCalculation: (body) => {
          calls += 1;
          return calls === 1
            ? base.computeTakeHomeCalculation(body)
            : Promise.reject(error);
        },
      };
      render(<App client={client} />);
      const input = await screen.findByRole('textbox', {
        name: strings.form.salary,
      });
      await user.type(input, '70000');
      const calculate = () =>
        user.click(
          screen.getByRole('button', { name: strings.form.calculate }),
        );
      await calculate();
      await screen.findByRole('heading', { name: strings.answer.heading });
      await calculate();
      return { user, input };
    }

    it('shows a notice and hides the previous answer', async () => {
      await failWith(new ApiError(400, invalidSalary));
      expect(
        await screen.findByText(strings.errors.rejected),
      ).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveTextContent(
        strings.errors.rejected,
      );
      expect(
        screen.queryByRole('heading', { name: strings.answer.heading }),
      ).not.toBeInTheDocument();
      expect(screen.queryByText('$53,468.68')).not.toBeInTheDocument();
    });

    it('puts a salary problem under the salary box', async () => {
      const { user, input } = await failWith(
        new ApiError(400, { ...invalidSalary, field: 'salary' }),
      );
      expect(
        await screen.findByText(strings.errors.salaryRejected),
      ).toBeInTheDocument();
      expect(input).toBeInvalid();
      expect(
        screen.queryByText(strings.errors.rejected),
      ).not.toBeInTheDocument();
      await user.type(input, '1');
      expect(
        screen.queryByText(strings.errors.salaryRejected),
      ).not.toBeInTheDocument();
    });

    it('says the service could not be reached', async () => {
      await failWith(new NetworkError('offline'));
      expect(
        await screen.findByText(strings.errors.unreachable),
      ).toBeInTheDocument();
    });

    it('says the service took too long', async () => {
      await failWith(new RequestTimeoutError());
      expect(
        await screen.findByText(strings.errors.timeout),
      ).toBeInTheDocument();
    });

    it('lets the person try again after a failure', async () => {
      const user = userEvent.setup();
      let fail = true;
      const base = fixtureClient();
      const client: ApiClient = {
        listJurisdictions: (query) => base.listJurisdictions(query),
        computeTakeHomeCalculation: (body) =>
          fail
            ? Promise.reject(new ApiError(503, null))
            : base.computeTakeHomeCalculation(body),
      };
      render(<App client={client} />);
      await user.type(
        await screen.findByRole('textbox', { name: strings.form.salary }),
        '70000',
      );
      const calculate = () =>
        user.click(
          screen.getByRole('button', { name: strings.form.calculate }),
        );
      await calculate();
      await screen.findByText(strings.errors.serverProblem);
      fail = false;
      await calculate();
      await screen.findByRole('heading', { name: strings.answer.heading });
      expect(
        screen.queryByText(strings.errors.serverProblem),
      ).not.toBeInTheDocument();
    });
  });

  it('says so when the list of places cannot be loaded', async () => {
    const client: ApiClient = {
      listJurisdictions: () => Promise.reject(new NetworkError('offline')),
      computeTakeHomeCalculation: () => Promise.reject(new Error('unused')),
    };
    render(<App client={client} />);
    await waitFor(() => {
      expect(screen.getByText(strings.form.placesFailed)).toBeInTheDocument();
    });
  });

  it('shows the place code when its name is blank', async () => {
    const client: ApiClient = {
      listJurisdictions: () =>
        Promise.resolve({
          jurisdictions: [
            {
              code: 'CA-ON',
              name: '  ',
              years: [{ year: 2025, provisional: false }],
            },
          ],
          next_page_token: '',
        }),
      computeTakeHomeCalculation: () => Promise.reject(new Error('unused')),
    };
    render(<App client={client} />);
    const place = await screen.findByRole('combobox', {
      name: strings.form.place,
    });
    expect(
      within(place).getByRole('option', { name: 'CA-ON' }),
    ).toBeInTheDocument();
  });

  const only = (codes: [string, string][]): ApiClient => ({
    listJurisdictions: () =>
      Promise.resolve({
        jurisdictions: codes.map(([code, name]) => ({
          code,
          name,
          years: [{ year: 2025, provisional: false }],
        })),
        next_page_token: '',
      }),
    computeTakeHomeCalculation: () => Promise.reject(new Error('unused')),
  });

  it('lists every place, with only Ontario selectable when the API returns it alone', async () => {
    render(<App client={only([['CA-ON', 'Ontario']])} />);
    const place = await screen.findByRole('combobox', {
      name: strings.form.place,
    });
    await waitFor(() => {
      expect(within(place).getAllByRole('option')).toHaveLength(
        COMING_SOON.length + 1,
      );
    });
    const options = within(place).getAllByRole('option');
    const ontario = within(place).getByRole('option', { name: 'Ontario' });
    expect(ontario).toBeEnabled();
    expect(ontario).toHaveProperty('selected', true);
    const others = options.filter((o) => o !== ontario);
    expect(others).toHaveLength(COMING_SOON.length);
    for (const o of others) {
      expect(o).toBeDisabled();
      expect(o.textContent).toMatch(
        new RegExp(` \\(${strings.form.comingSoon}\\)$`),
      );
    }
  });

  it('enables Alberta when the API also returns it', async () => {
    render(
      <App
        client={only([
          ['CA-ON', 'Ontario'],
          ['CA-AB', 'Alberta'],
        ])}
      />,
    );
    const place = await screen.findByRole('combobox', {
      name: strings.form.place,
    });
    expect(
      await within(place).findByRole('option', { name: 'Alberta' }),
    ).toBeEnabled();
    expect(
      within(place).getByRole('option', {
        name: 'Nova Scotia (Coming Soon)',
      }),
    ).toBeDisabled();
  });

  it('keeps Calculate off when no place has a year to choose', async () => {
    const client: ApiClient = {
      listJurisdictions: () =>
        Promise.resolve({
          jurisdictions: [{ code: 'CA-ON', name: 'Ontario', years: [] }],
          next_page_token: '',
        }),
      computeTakeHomeCalculation: () => Promise.reject(new Error('unused')),
    };
    render(<App client={client} />);
    expect(
      await screen.findByRole('button', { name: strings.form.calculate }),
    ).toBeDisabled();
  });
});

describe('App answer card', () => {
  async function calculate(client: ApiClient, year?: string) {
    const user = userEvent.setup();
    // No adapter, so only the answer card shows these figures.
    render(<App client={client} registry={new AdapterRegistry()} />);
    if (year) {
      await user.selectOptions(
        await screen.findByRole('combobox', { name: strings.form.year }),
        year,
      );
    }
    await user.type(
      await screen.findByRole('textbox', { name: strings.form.salary }),
      '70000',
    );
    await user.click(
      screen.getByRole('button', { name: strings.form.calculate }),
    );
    await screen.findByRole('heading', { name: strings.answer.heading });
    return user;
  }

  it('shows the 2025 figures with no note', async () => {
    await calculate(fixtureClient());
    expect(screen.getAllByText('$53,468.68')).toHaveLength(2);
    expect(screen.getAllByText('$70,000.00')[0]).toBeVisible();
    expect(screen.getByText('$16,531.32')).toBeInTheDocument();
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });

  it('shows a plain dollar sign before the amount, a year or a month', async () => {
    const user = await calculate(fixtureClient());
    expect(screen.getAllByText('$53,468.68')).toHaveLength(2);
    await user.click(
      screen.getByRole('radio', { name: strings.payPeriod.monthly }),
    );
    expect(screen.getAllByText('$4,455.72')).toHaveLength(2);
    expect(document.body.textContent).not.toContain('CA$');
  });

  it('still renders a response without a unit, with the fallback unit', async () => {
    // The response and every money line without a unit, as an older API sends it.
    const noUnit: unknown = JSON.parse(
      JSON.stringify(compute2025),
      (key, value: unknown) =>
        key === 'unit' && !JSON.stringify(value).includes('core/percent')
          ? undefined
          : value,
    );
    await calculate(fixtureClient(() => {}, noUnit));
    expect(screen.getAllByText('$53,468.68')).toHaveLength(2);
    expect(screen.getByText('$16,531.32')).toBeInTheDocument();
    expect(
      screen.getByText('out of $70,000.00, Ontario, 2025'),
    ).toBeInTheDocument();
  });

  it('names the place and year that were asked', async () => {
    await calculate(fixtureClient());
    expect(
      screen.getByText('out of $70,000.00, Ontario, 2025'),
    ).toBeInTheDocument();
  });

  it('shows the 2026 figures with no note', async () => {
    await calculate(fixtureClient(undefined, compute2026), '2026');
    expect(screen.getAllByText('$53,786.25')).toHaveLength(2);
    expect(screen.getByText('$16,213.75')).toBeInTheDocument();
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });

  it('divides all three amounts when the pay period changes', async () => {
    const user = await calculate(fixtureClient());
    await user.click(
      screen.getByRole('radio', { name: strings.payPeriod.monthly }),
    );
    expect(screen.getAllByText('$4,455.72')).toHaveLength(2);
    expect(screen.getByText('$5,833.33')).toBeInTheDocument();
    expect(screen.getByText('$1,377.61')).toBeInTheDocument();
    expect(screen.getByText(strings.answer.label.monthly)).toBeInTheDocument();
  });

  it('shows the two rates in the summary, whatever the pay period', async () => {
    const user = await calculate(fixtureClient());
    expect(screen.getByText('23.62%')).toBeInTheDocument();
    expect(screen.getByText('34.34%')).toBeInTheDocument();
    await user.click(
      screen.getByRole('radio', { name: strings.payPeriod.monthly }),
    );
    expect(screen.getByText('23.62%')).toBeInTheDocument();
    expect(screen.getByText('34.34%')).toBeInTheDocument();
  });

  it('shows the 2026 rates as sent', async () => {
    await calculate(fixtureClient(undefined, compute2026), '2026');
    expect(screen.getByText('23.16%')).toBeInTheDocument();
    expect(screen.getByText('34.36%')).toBeInTheDocument();
  });

  it('keeps the chosen pay period for the next answer', async () => {
    const user = await calculate(fixtureClient());
    await user.click(
      screen.getByRole('radio', { name: strings.payPeriod.monthly }),
    );
    await user.click(
      screen.getByRole('button', { name: strings.form.calculate }),
    );
    await screen.findByRole('heading', { name: strings.answer.heading });
    expect(
      screen.getByRole('radio', { name: strings.payPeriod.monthly }),
    ).toBeChecked();
    expect(screen.getAllByText('$4,455.72')).toHaveLength(2);
  });
});

describe('App breakdown', () => {
  const code = jurisdictions.jurisdictions[0]?.code ?? '';
  const registry = new AdapterRegistry();
  registry.register({
    jurisdictionCode: code,
    adapt: (response) => ({
      rows: [
        {
          id: 'salary',
          name: 'Salary before tax',
          help: 'What you earn before anything is taken off.',
          amount: response.salary,
          unit: responseUnit(response),
        },
      ],
      totals: [
        {
          id: 'taken-off',
          name: 'Total taken off',
          help: 'Tax and contributions together.',
          amount: response.total_deductions,
          unit: responseUnit(response),
        },
      ],
      advanced: advancedGroups(response),
      unit: responseUnit(response),
    }),
  });

  async function calculate(reg: AdapterRegistry) {
    const user = userEvent.setup();
    render(<App client={fixtureClient()} registry={reg} />);
    await user.type(
      await screen.findByRole('textbox', { name: strings.form.salary }),
      '70000',
    );
    await user.click(
      screen.getByRole('button', { name: strings.form.calculate }),
    );
    await screen.findByRole('heading', { name: strings.answer.heading });
    return user;
  }

  it('shows a folded breakdown from the adapter under the answer', async () => {
    const user = await calculate(registry);
    const details = screen
      .getByText(strings.breakdown.toggle)
      .closest('details');
    expect(details).not.toHaveAttribute('open');
    await user.click(screen.getByText(strings.breakdown.toggle));
    expect(details).toHaveAttribute('open');
    expect(screen.getByText('Total taken off')).toBeVisible();
    expect(
      within(details as HTMLElement).getByText('$16,531.32'),
    ).toBeVisible();
  });

  it('keeps the breakdown inside the answer panel', async () => {
    await calculate(registry);
    const panel = screen
      .getByRole('heading', { name: strings.answer.heading })
      .closest('section');
    expect(
      within(panel as HTMLElement).getByText(strings.breakdown.toggle),
    ).toBeInTheDocument();
  });

  it('shows no breakdown when no adapter is registered', async () => {
    await calculate(new AdapterRegistry());
    expect(
      screen.queryByText(strings.breakdown.toggle),
    ).not.toBeInTheDocument();
  });

  it('shows the error notice and stays usable when an adapter throws', async () => {
    const broken = new AdapterRegistry();
    broken.register({
      jurisdictionCode: code,
      adapt: () => {
        throw new Error('unreadable trace');
      },
    });
    const user = userEvent.setup();
    render(<App client={fixtureClient()} registry={broken} />);
    await user.type(
      await screen.findByRole('textbox', { name: strings.form.salary }),
      '70000',
    );
    await user.click(
      screen.getByRole('button', { name: strings.form.calculate }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      strings.errors.unknown,
    );
    expect(
      screen.getByRole('button', { name: strings.form.calculate }),
    ).toBeEnabled();
  });
});

describe('App advanced view', () => {
  async function calculate(period?: string) {
    const user = userEvent.setup();
    render(<App client={fixtureClient()} registry={new AdapterRegistry()} />);
    await user.type(
      await screen.findByRole('textbox', { name: strings.form.salary }),
      '70000',
    );
    await user.click(
      screen.getByRole('button', { name: strings.form.calculate }),
    );
    await screen.findByRole('heading', { name: strings.answer.heading });
    if (period) await user.click(screen.getByLabelText(period));
    return user;
  }

  it('is folded under the answer and lists every form from the trace', async () => {
    const user = await calculate();
    expect(
      screen.getByRole('group', { name: strings.advanced.toggle }),
    ).not.toHaveAttribute('open');
    await user.click(screen.getByText(strings.advanced.toggle));
    // Forms with no numbered line are not listed; forms of one name are one entry.
    const names = new Set(
      compute2025.trace
        .filter((form) =>
          form.lines.some((l) => (l.reference ?? '').trim() !== ''),
        )
        .map((form) => form.name),
    );
    for (const name of names) {
      expect(screen.getByText(name)).toBeVisible();
    }
  });

  it('puts every numbered trace line in the page once all forms are opened', async () => {
    const user = await calculate();
    await user.click(screen.getByText(strings.advanced.toggle));
    const numbered = compute2025.trace
      .map((form) => ({
        ...form,
        lines: form.lines.filter((l) => (l.reference ?? '').trim() !== ''),
      }))
      .filter((form) => form.lines.length > 0);
    for (const name of new Set(numbered.map((form) => form.name))) {
      await user.click(screen.getByText(name));
    }
    const lines = within(
      screen.getByRole('group', { name: strings.advanced.toggle }),
    ).getAllByRole('term');
    const expected = numbered.reduce(
      (count, form) => count + form.lines.length,
      0,
    );
    expect(lines).toHaveLength(expected);
    expect(expected).toBe(379);
    expect(
      screen.getAllByRole('button', {
        name: strings.breakdown.helpButton('Line 2'),
      }).length,
    ).toBeGreaterThan(0);
  });

  it('shows the yearly figures from the engine whatever the pay period', async () => {
    const user = await calculate(strings.payPeriod.monthly);
    await user.click(screen.getByText(strings.advanced.toggle));
    await user.click(screen.getByText('Return summary'));
    const form = screen.getByText('Return summary').closest('details');
    expect(form).not.toBeNull();
    expect(within(form as HTMLElement).getByText('$11,497.09')).toBeVisible();
  });
});

describe('App, Alberta page through the mock service', () => {
  const alberta = {
    jurisdictions: [
      {
        code: 'CA-AB',
        name: 'Alberta',
        years: [
          { year: 2025, provisional: false },
          { year: 2026, provisional: true },
        ],
      },
    ],
    next_page_token: '',
  };

  function serveAlberta() {
    server.use(
      http.get('*/tax/v1/jurisdictions', () => HttpResponse.json(alberta)),
      http.post(
        '*/tax/v1/take-home-calculations\\:compute',
        async ({ request }) => {
          const body = (await request.json()) as { year?: unknown };
          return HttpResponse.json(
            body.year === 2026 ? computeAb2026 : computeAb2025,
          );
        },
      ),
    );
  }

  async function calculateAlberta(year?: string) {
    serveAlberta();
    const user = userEvent.setup();
    render(<App />);
    const place = await screen.findByRole('combobox', {
      name: strings.form.place,
    });
    await within(place).findByRole('option', { name: 'Alberta' });
    await user.selectOptions(place, 'CA-AB');
    if (year) {
      await user.selectOptions(
        screen.getByRole('combobox', { name: strings.form.year }),
        year,
      );
    }
    await user.type(
      screen.getByRole('textbox', { name: strings.form.salary }),
      '70000',
    );
    await user.click(
      screen.getByRole('button', { name: strings.form.calculate }),
    );
    await screen.findByRole('heading', { name: strings.answer.heading });
    return user;
  }

  function breakdownOf() {
    return within(
      screen
        .getByText(strings.breakdown.toggle)
        .closest('details') as HTMLElement,
    );
  }

  it('shows the breakdown card with Alberta tax and take-home for 2025', async () => {
    const user = await calculateAlberta();
    expect(screen.getAllByText('$53,782.01')).toHaveLength(2);
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    await user.click(screen.getByText(strings.breakdown.toggle));
    expect(
      screen.getByText(strings.adapters.caAb.albertaTax.name),
    ).toBeVisible();
    expect(breakdownOf().getByText('$3,598.12')).toBeVisible();
    expect(breakdownOf().getByText('$7,585.64')).toBeVisible();
    const details = screen
      .getByText(strings.breakdown.toggle)
      .closest('details');
    expect(
      within(details as HTMLElement).getByText('$16,217.99'),
    ).toBeVisible();
  });

  it('shows the 2026 take-home with no note', async () => {
    const user = await calculateAlberta('2026');
    expect(screen.getAllByText('$54,107.20')).toHaveLength(2);
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    await user.click(screen.getByText(strings.breakdown.toggle));
    expect(breakdownOf().getByText('$3,534.79')).toBeVisible();
    const details = screen
      .getByText(strings.breakdown.toggle)
      .closest('details');
    expect(
      within(details as HTMLElement).getByText('$15,892.80'),
    ).toBeVisible();
  });
});

describe('App default year', () => {
  const clockAt = (year: number) => () => new Date(year, 5, 15);

  it('opens on the current year and still lists every year', async () => {
    render(<App client={fixtureClient()} clock={clockAt(2026)} />);
    const year = await screen.findByRole('combobox', {
      name: strings.form.year,
    });
    await waitFor(() => {
      expect(year).toHaveValue('2026');
    });
    expect(within(year).getAllByRole('option')).toHaveLength(2);
    expect(screen.getByRole('option', { name: '2025' })).toBeInTheDocument();
  });

  it('opens on the nearest listed year when the current year is not listed', async () => {
    render(<App client={fixtureClient()} clock={clockAt(2030)} />);
    const year = await screen.findByRole('combobox', {
      name: strings.form.year,
    });
    await waitFor(() => {
      expect(year).toHaveValue('2026');
    });
  });

  it('shows no note after Calculate on a first load that lands on a 2026 year', async () => {
    const user = userEvent.setup();
    render(
      <App
        client={fixtureClient(undefined, compute2026)}
        registry={new AdapterRegistry()}
        clock={clockAt(2026)}
      />,
    );
    await waitFor(() => {
      expect(
        screen.getByRole('combobox', { name: strings.form.year }),
      ).toHaveValue('2026');
    });
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    await user.type(
      screen.getByRole('textbox', { name: strings.form.salary }),
      '70000',
    );
    await user.click(
      screen.getByRole('button', { name: strings.form.calculate }),
    );
    await screen.findByRole('heading', { name: strings.answer.heading });
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });
});

describe('App, British Columbia page through the mock service', () => {
  it('shows the breakdown card with British Columbia tax and take-home for 2025', async () => {
    server.use(
      http.get('*/tax/v1/jurisdictions', () =>
        HttpResponse.json({
          jurisdictions: [
            {
              code: 'CA-BC',
              name: 'British Columbia',
              years: [{ year: 2025, provisional: false }],
            },
          ],
          next_page_token: '',
        }),
      ),
      http.post('*/tax/v1/take-home-calculations\\:compute', () =>
        HttpResponse.json(computeBc2025),
      ),
    );
    const user = userEvent.setup();
    render(<App />);
    const place = await screen.findByRole('combobox', {
      name: strings.form.place,
    });
    await within(place).findByRole('option', { name: 'British Columbia' });
    await user.selectOptions(place, 'CA-BC');
    await user.type(
      screen.getByRole('textbox', { name: strings.form.salary }),
      '70000',
    );
    await user.click(
      screen.getByRole('button', { name: strings.form.calculate }),
    );
    await screen.findByRole('heading', { name: strings.answer.heading });
    expect(screen.getAllByText('$54,217.74')).toHaveLength(2);
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    await user.click(screen.getByText(strings.breakdown.toggle));
    const card = within(
      screen
        .getByText(strings.breakdown.toggle)
        .closest('details') as HTMLElement,
    );
    expect(
      screen.getByText(strings.adapters.caBc.britishColumbiaTax.name),
    ).toBeVisible();
    expect(card.getByText('$3,162.39')).toBeVisible();
    expect(card.getByText('$15,782.26')).toBeVisible();
  });
});

describe.each(['light', 'dark'] as const)(
  'App site footer in the %s theme',
  (theme) => {
    beforeEach(() => {
      document.documentElement.dataset.theme = theme;
    });
    afterEach(() => {
      delete document.documentElement.dataset.theme;
    });

    it('has the site links above the disclaimer on the calculator', () => {
      render(<App client={fixtureClient()} />);
      const footer = screen.getByRole('contentinfo');
      const nav = within(footer).getByRole('navigation', {
        name: strings.siteNav.label,
      });
      expect(
        within(nav)
          .getAllByRole('link')
          .map((a) => [a.textContent, a.getAttribute('href')]),
      ).toEqual([
        ['How we calculate', '/methodology/'],
        ['Compare provinces', '/compare-provinces/'],
        ['About this site', '/about/'],
        ['Privacy', '/privacy/'],
        ['Ontario', '/ca-on/'],
        ['Alberta', '/ca-ab/'],
        ['British Columbia', '/ca-bc/'],
        ['Manitoba', '/ca-mb/'],
        ['Saskatchewan', '/ca-sk/'],
        ['Newfoundland and Labrador', '/ca-nl/'],
        ['New Brunswick', '/ca-nb/'],
        ['Nova Scotia', '/ca-ns/'],
        ['Prince Edward Island', '/ca-pe/'],
        ['Québec', '/ca-qc/'],
        ['Yukon', '/ca-yt/'],
        ['Northwest Territories', '/ca-nt/'],
        ['Nunavut', '/ca-nu/'],
        ['Contact us', '/contact-us/'],
      ]);
      expect(nav).toHaveTextContent('Provinces');
      expect(footer).toHaveTextContent(strings.footer);
    });

    it('has the same footer links in the pre-rendered salary page', () => {
      const data: SalaryPageData = {
        jurisdictions: jurisdictions.jurisdictions,
        response: compute2026 as unknown as SalaryPageData['response'],
        jurisdictionCode: 'CA-ON',
        year: 2026,
        salary: '70000',
      };
      const page = new DOMParser().parseFromString(
        renderSalaryApp(data),
        'text/html',
      );
      const hrefs = [
        ...page.querySelectorAll(
          `footer nav[aria-label="${strings.siteNav.label}"] a[href]`,
        ),
      ].map((a) => a.getAttribute('href'));
      expect(hrefs).toEqual([
        '/methodology/',
        '/compare-provinces/',
        '/about/',
        '/privacy/',
        '/ca-on/',
        '/ca-ab/',
        '/ca-bc/',
        '/ca-mb/',
        '/ca-sk/',
        '/ca-nl/',
        '/ca-nb/',
        '/ca-ns/',
        '/ca-pe/',
        '/ca-qc/',
        '/ca-yt/',
        '/ca-nt/',
        '/ca-nu/',
        '/contact-us/',
      ]);
      expect(page.querySelector('footer')?.textContent).toContain(
        strings.footer,
      );
    });
  },
);

const optionalCopy = strings.optionalQuestions;
const ontario = jurisdictions.jurisdictions[0];
if (!ontario) throw new Error('fixture has no jurisdiction');
const optionalPlaces = [
  ontario,
  { ...ontario, code: 'CA-BC', name: 'British Columbia' },
  { ...ontario, code: 'CA-NU', name: 'Nunavut' },
];

// A real client over a fake network that records the body of each calculation.
function setupOptional() {
  const sent: ComputeTakeHomeCalculationRequest[] = [];
  const client = createApiClient({
    baseUrl: 'http://test/tax/v1',
    fetch: (input, init) => {
      const url =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.href
            : input.url;
      if (url.endsWith('/jurisdictions')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              jurisdictions: optionalPlaces,
              next_page_token: '',
            }),
          ),
        );
      }
      const body = JSON.parse(
        typeof init?.body === 'string' ? init.body : '',
      ) as ComputeTakeHomeCalculationRequest;
      sent.push(body);
      return Promise.resolve(
        new Response(
          JSON.stringify(
            body.jurisdiction_code === 'CA-BC' ? computeBc2025 : compute2025,
          ),
        ),
      );
    },
  });
  return { sent, client };
}

async function readyOptional(
  client: ReturnType<typeof setupOptional>['client'],
) {
  const user = userEvent.setup();
  render(<App client={client} />);
  await waitFor(() => {
    expect(
      screen.getByRole('combobox', { name: strings.form.place }),
    ).toBeEnabled();
  });
  await user.type(
    screen.getByRole('textbox', { name: strings.form.salary }),
    '70000',
  );
  return user;
}

const calculateOptional = () =>
  screen.getByRole('button', { name: strings.form.calculate });

describe('the optional questions on the calculator page', () => {
  it('is closed and asks only birth year in Ontario; the request is salary only', async () => {
    const { client, sent } = setupOptional();
    const user = await readyOptional(client);
    const toggle = screen.getByText(optionalCopy.toggle);
    expect(toggle.closest('details')).not.toHaveAttribute('open');
    await user.click(calculateOptional());
    await screen.findByRole('heading', { name: strings.answer.heading });
    expect(sent).toHaveLength(1);
    expect(Object.keys(sent[0] ?? {}).sort()).toEqual([
      'include_trace',
      'jurisdiction_code',
      'language_code',
      'salary',
      'year',
    ]);
    expect(
      screen.queryByText(optionalCopy.basedOn.lead, { exact: false }),
    ).toBeNull();
    await user.click(toggle);
    expect(
      screen.getByRole('textbox', { name: optionalCopy.birthYear.label }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', {
        name: optionalCopy.rentMonths.label(2025),
      }),
    ).toBeNull();
  });

  it('shows rent months in British Columbia only and days in Nunavut only', async () => {
    const { client } = setupOptional();
    const user = await readyOptional(client);
    const place = screen.getByRole('combobox', { name: strings.form.place });
    await user.click(screen.getByText(optionalCopy.toggle));
    await user.selectOptions(place, 'CA-BC');
    expect(
      screen.queryByRole('textbox', {
        name: optionalCopy.rentMonths.label(2025),
      }),
    ).toBeNull();
    await user.click(
      within(
        screen.getByRole('group', { name: optionalCopy.home.rent(2025) }),
      ).getByRole('radio', { name: optionalCopy.home.yes }),
    );
    expect(
      screen.getByRole('textbox', {
        name: optionalCopy.rentMonths.label(2025),
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', {
        name: optionalCopy.territoryDays.label(2025),
      }),
    ).toBeNull();
    await user.selectOptions(place, 'CA-NU');
    expect(
      screen.getByRole('textbox', {
        name: optionalCopy.territoryDays.label(2025),
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', {
        name: optionalCopy.rentMonths.label(2025),
      }),
    ).toBeNull();
  });

  it('sends the filled answers, names them on the answer and goes back to salary only', async () => {
    const { client, sent } = setupOptional();
    const user = await readyOptional(client);
    await user.selectOptions(
      screen.getByRole('combobox', { name: strings.form.place }),
      'CA-BC',
    );
    await user.click(screen.getByText(optionalCopy.toggle));
    await user.type(
      screen.getByRole('textbox', { name: optionalCopy.birthYear.label }),
      '1950',
    );
    expect(
      screen.getByRole('group', { name: optionalCopy.home.rent(2025) }),
    ).toBeInTheDocument();
    await user.click(
      within(
        screen.getByRole('group', { name: optionalCopy.home.rent(2025) }),
      ).getByRole('radio', { name: optionalCopy.home.yes }),
    );
    await user.type(
      screen.getByRole('textbox', {
        name: optionalCopy.rentMonths.label(2025),
      }),
      '12',
    );
    await user.click(calculateOptional());
    await screen.findByText('Based on: born 1950 · rent paid for 12 months ·', {
      exact: false,
    });
    expect(sent[0]).toMatchObject({
      jurisdiction_code: 'CA-BC',
      answers: [
        { name: 'ca/birth_year', value: '1950' },
        { name: 'ca-bc/bc479_renters_months_line_37', value: '12' },
      ],
    });
    expect(window.location.search).toBe('');
    expect(window.location.hash).toBe('');

    await user.click(
      screen.getByRole('button', { name: optionalCopy.basedOn.back }),
    );
    await waitFor(() => {
      expect(sent).toHaveLength(2);
    });
    expect(sent[1]).not.toHaveProperty('answers');
    await waitFor(() => {
      expect(
        screen.queryByText(optionalCopy.basedOn.lead, { exact: false }),
      ).toBeNull();
    });
    expect(
      screen.getByRole('textbox', { name: optionalCopy.birthYear.label }),
    ).toHaveValue('');
  });

  it('refuses a bad answer before sending, naming it beside its box', async () => {
    const { client, sent } = setupOptional();
    const user = await readyOptional(client);
    await user.click(screen.getByText(optionalCopy.toggle));
    await user.type(
      screen.getByRole('textbox', { name: optionalCopy.birthYear.label }),
      '2030',
    );
    await user.click(calculateOptional());
    expect(sent).toHaveLength(0);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      optionalCopy.birthYear.outOfRange(1905, 2025),
    );
    // Closed by hand, a second press opens the section again with the reason.
    const toggle = screen.getByText(optionalCopy.toggle);
    await user.click(toggle);
    expect(toggle.closest('details')).not.toHaveAttribute('open');
    await user.click(calculateOptional());
    expect(toggle.closest('details')).toHaveAttribute('open');
  });
});

describe('the optional questions on a pre-built salary page', () => {
  it('offers the same section and recalculates with the answer', async () => {
    const { client, sent } = setupOptional();
    const data: SalaryPageData = {
      jurisdictions: optionalPlaces,
      response: compute2026 as unknown as SalaryPageData['response'],
      jurisdictionCode: 'CA-ON',
      year: 2026,
      salary: '70000',
    };
    const user = userEvent.setup();
    render(<App client={client} initial={data} />);
    const toggle = screen.getByText(optionalCopy.toggle);
    expect(toggle.closest('details')).not.toHaveAttribute('open');
    await user.click(toggle);
    await user.type(
      screen.getByRole('textbox', { name: optionalCopy.birthYear.label }),
      '1950',
    );
    await user.click(calculateOptional());
    await waitFor(() => {
      expect(sent).toHaveLength(1);
    });
    expect(sent[0]?.answers).toEqual([
      { name: 'ca/birth_year', value: '1950' },
    ]);
    await screen.findByText(optionalCopy.basedOn.lead, { exact: false });
    await user.click(
      screen.getByRole('button', { name: optionalCopy.basedOn.back }),
    );
    await waitFor(() => {
      expect(sent).toHaveLength(2);
    });
    expect(sent[1]?.answers).toBeUndefined();
    await waitFor(() => {
      expect(
        screen.queryByText(optionalCopy.basedOn.lead, { exact: false }),
      ).toBeNull();
    });
  });
});

describe('the credits and benefits card', () => {
  const copy = strings.benefitsCard;
  const salaryPage = (answer: unknown): SalaryPageData => ({
    jurisdictions: jurisdictions.jurisdictions,
    response: answer as SalaryPageData['response'],
    jurisdictionCode: 'CA-ON',
    year: 2026,
    salary: '20000',
  });

  const cardOf = () =>
    screen
      .getByRole('heading', { name: copy.heading })
      .closest('section') as HTMLElement;

  it('sits under the take-home card, which keeps its own figures', () => {
    render(<App initial={salaryPage(computeOn20000)} />);
    const answer = screen
      .getByRole('heading', { name: strings.answer.heading })
      .closest('section');
    const card = screen
      .getByRole('heading', { name: copy.heading })
      .closest('section');
    expect(answer).not.toBeNull();
    expect(card).not.toBeNull();
    expect(answer).not.toContainElement(card);
    expect(
      (answer as Node).compareDocumentPosition(card as Node) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(within(card as HTMLElement).getByText('$1,665.00')).toBeVisible();
    expect(
      within(answer as HTMLElement).getAllByText('$18,588.76'),
    ).not.toHaveLength(0);
  });

  it('does not change when the pay period changes', async () => {
    const user = userEvent.setup();
    render(<App initial={salaryPage(computeOn20000)} />);
    await user.click(
      screen.getByRole('radio', { name: strings.payPeriod.monthly }),
    );
    const card = cardOf();
    expect(within(card).getByText('$1,665.00')).toBeVisible();
    expect(within(card).queryByText('$138.75')).toBeNull();
  });

  it('is drawn after a calculation on the calculator page', async () => {
    const user = userEvent.setup();
    render(<App client={fixtureClient(undefined, computeOn20000)} />);
    await user.type(
      await screen.findByRole('textbox', { name: strings.form.salary }),
      '20000',
    );
    await user.click(
      screen.getByRole('button', { name: strings.form.calculate }),
    );
    expect(
      await screen.findByRole('heading', { name: copy.heading }),
    ).toBeVisible();
    expect(within(cardOf()).getByText('$1,665.00')).toBeVisible();
  });
});
