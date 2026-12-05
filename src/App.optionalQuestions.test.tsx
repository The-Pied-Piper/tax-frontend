import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { createApiClient, type ComputeTakeHomeCalculationRequest } from './api';
import computeBc from './api/fixtures/compute-bc-2025-70000.json';
import computeOn from './api/fixtures/compute-on-2025-70000.json';
import computeOn2026 from './api/fixtures/compute-on-2026-70000.json';
import jurisdictions from './api/fixtures/jurisdictions.json';
import { strings } from './strings';
import type { SalaryPageData } from './state/useTakeHome';

const copy = strings.optionalQuestions;
const clock2025 = () => new Date(2025, 5, 15);
const ontario = jurisdictions.jurisdictions[0];
if (!ontario) throw new Error('fixture has no jurisdiction');
const places = [
  ontario,
  { ...ontario, code: 'CA-BC', name: 'British Columbia' },
  { ...ontario, code: 'CA-NU', name: 'Nunavut' },
];

// A real client over a fake network that records the body of each calculation.
function setup() {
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
            JSON.stringify({ jurisdictions: places, next_page_token: '' }),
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
            body.jurisdiction_code === 'CA-BC' ? computeBc : computeOn,
          ),
        ),
      );
    },
  });
  return { sent, client };
}

async function ready(client: ReturnType<typeof setup>['client']) {
  const user = userEvent.setup();
  render(<App client={client} clock={clock2025} />);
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

const calculate = () =>
  screen.getByRole('button', { name: strings.form.calculate });

describe('the optional questions on the calculator page', () => {
  it('is closed and asks only birth year in Ontario; the request is salary only', async () => {
    const { client, sent } = setup();
    const user = await ready(client);
    const toggle = screen.getByText(copy.toggle);
    expect(toggle.closest('details')).not.toHaveAttribute('open');
    await user.click(calculate());
    await screen.findByRole('heading', { name: strings.answer.heading });
    expect(sent).toHaveLength(1);
    expect(Object.keys(sent[0] ?? {}).sort()).toEqual([
      'include_trace',
      'jurisdiction_code',
      'language_code',
      'salary',
      'year',
    ]);
    expect(screen.queryByText(copy.basedOn.lead, { exact: false })).toBeNull();
    await user.click(toggle);
    expect(
      screen.getByRole('textbox', { name: copy.birthYear.label }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', { name: copy.rentMonths.label(2025) }),
    ).toBeNull();
  });

  it('shows rent months in British Columbia only and days in Nunavut only', async () => {
    const { client } = setup();
    const user = await ready(client);
    const place = screen.getByRole('combobox', { name: strings.form.place });
    await user.click(screen.getByText(copy.toggle));
    await user.selectOptions(place, 'CA-BC');
    expect(
      screen.getByRole('textbox', { name: copy.rentMonths.label(2025) }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', { name: copy.territoryDays.label(2025) }),
    ).toBeNull();
    await user.selectOptions(place, 'CA-NU');
    expect(
      screen.getByRole('textbox', { name: copy.territoryDays.label(2025) }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', { name: copy.rentMonths.label(2025) }),
    ).toBeNull();
  });

  it('sends the filled answers, names them on the answer and goes back to salary only', async () => {
    const { client, sent } = setup();
    const user = await ready(client);
    await user.selectOptions(
      screen.getByRole('combobox', { name: strings.form.place }),
      'CA-BC',
    );
    await user.click(screen.getByText(copy.toggle));
    await user.type(
      screen.getByRole('textbox', { name: copy.birthYear.label }),
      '1950',
    );
    await user.type(
      screen.getByRole('textbox', { name: copy.rentMonths.label(2025) }),
      '12',
    );
    await user.click(calculate());
    await screen.findByText('Based on: born 1950 · rent paid for 12 months ·', {
      exact: false,
    });
    expect(sent[0]).toMatchObject({
      jurisdiction_code: 'CA-BC',
      birth_year: 1950,
      months_rent_paid: 12,
    });
    expect(window.location.search).toBe('');
    expect(window.location.hash).toBe('');

    await user.click(screen.getByRole('button', { name: copy.basedOn.back }));
    await waitFor(() => {
      expect(sent).toHaveLength(2);
    });
    expect(sent[1]).not.toHaveProperty('birth_year');
    expect(sent[1]).not.toHaveProperty('months_rent_paid');
    await waitFor(() => {
      expect(
        screen.queryByText(copy.basedOn.lead, { exact: false }),
      ).toBeNull();
    });
    expect(
      screen.getByRole('textbox', { name: copy.birthYear.label }),
    ).toHaveValue('');
  });

  it('refuses a bad answer before sending, naming it beside its box', async () => {
    const { client, sent } = setup();
    const user = await ready(client);
    await user.click(screen.getByText(copy.toggle));
    await user.type(
      screen.getByRole('textbox', { name: copy.birthYear.label }),
      '2030',
    );
    await user.click(calculate());
    expect(sent).toHaveLength(0);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      copy.birthYear.outOfRange(2025),
    );
  });
});

describe('a pre-built salary page', () => {
  it('stays salary-only: no optional section', () => {
    const { client } = setup();
    const data: SalaryPageData = {
      jurisdictions: places,
      response: computeOn2026 as SalaryPageData['response'],
      jurisdictionCode: 'CA-ON',
      year: 2026,
      salary: '70000',
    };
    render(<App client={client} initial={data} />);
    const form = screen
      .getByRole('button', { name: strings.form.calculate })
      .closest('form');
    expect(form).not.toBeNull();
    if (form) {
      expect(within(form).queryByText(copy.toggle)).toBeNull();
    }
  });
});
