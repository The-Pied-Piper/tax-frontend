import { act, renderHook, waitFor } from '@testing-library/react';
import type { ApiClient, ComputeTakeHomeCalculationResponse } from '../api';
import computeFixture from '../api/fixtures/compute-on-2026-70000.json';
import jurisdictions from '../api/fixtures/jurisdictions.json';
import { ontarioTargets } from '../test/pageLinks';
import { strings } from '../strings';
import { useTakeHome, type SalaryPageData } from './useTakeHome';

const compute = computeFixture as unknown as ComputeTakeHomeCalculationResponse;

const initial: SalaryPageData = {
  jurisdictions: jurisdictions.jurisdictions,
  response: compute,
  jurisdictionCode: 'CA-ON',
  year: 2026,
  salary: '70000',
};

function fakeClient() {
  const listJurisdictions = vi.fn<ApiClient['listJurisdictions']>(() =>
    Promise.resolve(jurisdictions),
  );
  const computeTakeHomeCalculation = vi.fn<
    ApiClient['computeTakeHomeCalculation']
  >(() => Promise.resolve(compute));
  const client: ApiClient = { listJurisdictions, computeTakeHomeCalculation };
  return { client, listJurisdictions, computeTakeHomeCalculation };
}

// What every place asks before the partner and parent questions are answered; Ontario, the default place, also asks the children once Yes to the parent question.
const SHARED_ALL = [
  'birth_year',
  'spouse_or_partner',
  'parent_of_a_child',
  'rrsp_contributions',
  'rrsp_contributions_early',
  'rrsp_limit',
  'fhsa_contributions',
];
const SHARED = SHARED_ALL;

describe('useTakeHome with an initial state (a pre-built salary page)', () => {
  it('starts ready, pre-filled, with the result already shown', () => {
    const { client } = fakeClient();
    const { result } = renderHook(() =>
      useTakeHome(client, undefined, initial),
    );
    expect(result.current.jurisdictionsState.status).toBe('ready');
    expect(result.current.values).toEqual({
      jurisdictionCode: 'CA-ON',
      year: 2026,
      salary: '70000',
    });
    const { request } = result.current;
    expect(request.status).toBe('success');
    if (request.status !== 'success') return;
    expect(request.response.take_home).toBe('53786.25');
    expect(request.asked).toEqual({
      jurisdictionName: 'Ontario',
      year: 2026,
      jurisdictionCode: 'CA-ON',
    });
    expect(request).not.toHaveProperty('jurisdictionCode');
    expect(request.adapted.rows.length).toBeGreaterThan(0);
  });

  it('makes no API request on load', async () => {
    const { client, listJurisdictions, computeTakeHomeCalculation } =
      fakeClient();
    renderHook(() => useTakeHome(client, undefined, initial));
    await act(async () => {
      await Promise.resolve();
    });
    expect(listJurisdictions).not.toHaveBeenCalled();
    expect(computeTakeHomeCalculation).not.toHaveBeenCalled();
  });

  it('calls the API only when the salary changes and is submitted', async () => {
    const { client, listJurisdictions, computeTakeHomeCalculation } =
      fakeClient();
    const { result } = renderHook(() =>
      useTakeHome(client, undefined, initial),
    );
    act(() => {
      result.current.setSalary('80000');
    });
    expect(computeTakeHomeCalculation).not.toHaveBeenCalled();
    await act(async () => {
      result.current.submit();
      await Promise.resolve();
    });
    expect(computeTakeHomeCalculation).toHaveBeenCalledTimes(1);
    expect(computeTakeHomeCalculation).toHaveBeenCalledWith(
      expect.objectContaining({
        jurisdiction_code: 'CA-ON',
        year: 2026,
        salary: '80000',
      }),
    );
    expect(listJurisdictions).not.toHaveBeenCalled();
  });
});

// What the page was built with is kept for the life of the page.
describe('useTakeHome built-with heading and breadcrumb', () => {
  const links = {
    calculator: '/',
    previous: { salary: '65000', href: '/ca-on/65000/', takeHome: '49976.45' },
    next: { salary: '75000', href: '/ca-on/75000/', takeHome: '57611.80' },
    others: [{ salary: '60000', href: '/ca-on/60000/', takeHome: '46000.10' }],
    ...ontarioTargets,
  };

  it('has the heading and the trail of the pre-built page', () => {
    const { client } = fakeClient();
    const { result } = renderHook(() =>
      useTakeHome(client, undefined, { ...initial, links }),
    );
    expect(result.current.built?.heading).toBe(
      '$70,000 After Tax in Ontario (2026 Take-Home Pay)',
    );
    expect(result.current.built?.crumb?.current).toBe('$70,000');
    expect(result.current.built?.crumb?.steps.at(-1)).toEqual(links.hub);
  });

  it('has the links and the unit of the pre-built page', () => {
    const { client } = fakeClient();
    const { result } = renderHook(() =>
      useTakeHome(client, undefined, { ...initial, links }),
    );
    expect(result.current.built?.links).toEqual(links);
    expect(result.current.built?.unit).toEqual(
      result.current.request.status === 'success'
        ? result.current.request.adapted.unit
        : undefined,
    );
  });

  it('has a heading but no trail when the page came without links', () => {
    const { client } = fakeClient();
    const { result } = renderHook(() =>
      useTakeHome(client, undefined, initial),
    );
    expect(result.current.built?.heading).toMatch(/^\$70,000 After Tax/);
    expect(result.current.built?.crumb).toBeNull();
    expect(result.current.built?.links).toBeNull();
  });

  it('is unchanged by a new calculation', async () => {
    const { client } = fakeClient();
    const { result } = renderHook(() =>
      useTakeHome(client, undefined, { ...initial, links }),
    );
    const before = result.current.built;
    act(() => {
      result.current.setSalary('80000');
    });
    await act(async () => {
      result.current.submit();
      await Promise.resolve();
    });
    expect(result.current.built).toBe(before);
  });

  it('is null on the calculator page', () => {
    const { client } = fakeClient();
    const { result } = renderHook(() => useTakeHome(client));
    expect(result.current.built).toBeNull();
  });
});

describe('useTakeHome default year (the first load and a change of place)', () => {
  const place = (code: string, ...years: number[]) => ({
    code,
    name: code,
    years: years.map((year) => ({ year, provisional: year > 2025 })),
  });
  const clockAt = (year: number) => () => new Date(year, 5, 15);

  function clientListing(...list: ReturnType<typeof place>[]) {
    const { client } = fakeClient();
    return {
      ...client,
      listJurisdictions: () =>
        Promise.resolve({ jurisdictions: list, next_page_token: '' }),
    } satisfies ApiClient;
  }

  async function load(client: ApiClient, year: number) {
    const hook = renderHook(() =>
      useTakeHome(client, undefined, undefined, clockAt(year)),
    );
    await waitFor(() => {
      expect(hook.result.current.jurisdictionsState.status).toBe('ready');
    });
    return hook;
  }

  it('opens on the current year when the place lists it', async () => {
    const { result } = await load(
      clientListing(place('CA-ON', 2025, 2026)),
      2026,
    );
    expect(result.current.values.year).toBe(2026);
  });

  it('opens on the nearest listed year when the current year is not listed', async () => {
    const { result } = await load(
      clientListing(place('CA-ON', 2025, 2026)),
      2027,
    );
    expect(result.current.values.year).toBe(2026);
  });

  it('opens on the only year of a single-year place', async () => {
    const { result } = await load(clientListing(place('CA-ON', 2025)), 2026);
    expect(result.current.values.year).toBe(2025);
  });

  it('picks again for the new place when the place changes', async () => {
    const { result } = await load(
      clientListing(place('CA-ON', 2025, 2026), place('CA-AB', 2024, 2025)),
      2026,
    );
    expect(result.current.values.year).toBe(2026);
    act(() => {
      result.current.setJurisdictionCode('CA-AB');
    });
    expect(result.current.values.year).toBe(2025);
    act(() => {
      result.current.setJurisdictionCode('CA-ON');
    });
    expect(result.current.values.year).toBe(2026);
  });

  it('leaves the year of a pre-built page as it was', () => {
    const { client } = fakeClient();
    const { result } = renderHook(() =>
      useTakeHome(client, undefined, initial, clockAt(2025)),
    );
    expect(result.current.values.year).toBe(2026);
  });

  it('does not change a year the visitor picked when the clock changes or the hook re-renders', async () => {
    const client = clientListing(place('CA-ON', 2025, 2026));
    const listed = vi.spyOn(client, 'listJurisdictions');
    let year = 2026;
    const hook = renderHook(() =>
      useTakeHome(client, undefined, undefined, () => new Date(year, 5, 15)),
    );
    await waitFor(() => {
      expect(hook.result.current.jurisdictionsState.status).toBe('ready');
    });
    act(() => {
      hook.result.current.setYear(2025);
    });
    year = 2027;
    hook.rerender();
    await act(async () => {
      await Promise.resolve();
    });
    expect(listed).toHaveBeenCalledTimes(1);
    expect(hook.result.current.values.year).toBe(2025);
  });
});

describe('useTakeHome optional answers', () => {
  const place = (code: string) => ({
    code,
    name: code,
    years: [{ year: 2025, provisional: false }],
  });
  const clock = () => new Date(2025, 5, 15);

  async function load() {
    const { client, computeTakeHomeCalculation } = fakeClient();
    const listing = {
      ...client,
      listJurisdictions: () =>
        Promise.resolve({
          jurisdictions: [
            place('CA-ON'),
            place('CA-BC'),
            place('CA-MB'),
            place('CA-NU'),
            place('CA-QC'),
          ],
          next_page_token: '',
        }),
    } satisfies ApiClient;
    const hook = renderHook(() =>
      useTakeHome(listing, undefined, undefined, clock),
    );
    await waitFor(() => {
      expect(hook.result.current.jurisdictionsState.status).toBe('ready');
    });
    act(() => {
      hook.result.current.setSalary('70000');
    });
    return { hook, computeTakeHomeCalculation };
  }

  const fields = (hook: Awaited<ReturnType<typeof load>>['hook']) =>
    hook.result.current.questions.map((q) => q.field);

  it('asks each place its own questions', async () => {
    const { hook } = await load();
    expect(fields(hook)).toEqual(SHARED);
    act(() => {
      hook.result.current.setJurisdictionCode('CA-BC');
    });
    expect(fields(hook)).toEqual([...SHARED_ALL, 'months_rent_paid']);
    act(() => {
      hook.result.current.setJurisdictionCode('CA-NU');
    });
    expect(fields(hook)).toEqual([...SHARED_ALL, 'days_lived_in_territory']);
  });

  it('asks for the birth month only when the birth year is 18 or 70 years back, and sends it', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setAnswer('birth_year', '1980');
    });
    expect(fields(hook)).not.toContain('birth_month');
    act(() => {
      hook.result.current.setAnswer('birth_year', '1955');
    });
    expect(fields(hook)).toContain('birth_month');
    act(() => {
      hook.result.current.setAnswer('birth_month', '4');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    expect(computeTakeHomeCalculation.mock.calls[0]?.[0]?.answers).toEqual([
      { name: 'ca/birth_year', value: '1955' },
      { name: 'ca/birth_month', value: '4' },
    ]);
  });

  it('holds the request while the asked birth month is blank', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setAnswer('birth_year', '1955');
    });
    act(() => {
      hook.result.current.submit();
    });
    expect(computeTakeHomeCalculation).not.toHaveBeenCalled();
    expect(
      hook.result.current.questions.find((q) => q.field === 'birth_month')
        ?.problem,
    ).toBe(strings.optionalQuestions.requiredBox);
    act(() => {
      hook.result.current.setAnswer('birth_month', '4');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
  });

  it('does not send a typed month once the birth year no longer matches', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setAnswer('birth_year', '2007');
    });
    act(() => {
      hook.result.current.setAnswer('birth_month', '4');
    });
    act(() => {
      hook.result.current.setAnswer('birth_year', '1980');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    expect(computeTakeHomeCalculation.mock.calls[0]?.[0]?.answers).toEqual([
      { name: 'ca/birth_year', value: '1980' },
    ]);
  });

  it('asks Manitoba its home questions', async () => {
    const { hook } = await load();
    act(() => {
      hook.result.current.setJurisdictionCode('CA-MB');
    });
    expect(fields(hook)).toEqual([
      ...SHARED_ALL,
      'rent_paid',
      'months_rent_paid',
      'school_taxes_paid',
      'homeowner_credit_advance',
      'days_at_address',
    ]);
  });

  it('sends Manitoba dollars as text and days as numbers, leaving blank boxes out', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setJurisdictionCode('CA-MB');
    });
    act(() => {
      hook.result.current.tickHome('own', true);
    });
    act(() => {
      hook.result.current.setAnswer('school_taxes_paid', '1500.00');
      hook.result.current.setAnswer('homeowner_credit_advance', '  ');
      hook.result.current.setAnswer('days_at_address', '200');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    const body = computeTakeHomeCalculation.mock.calls[0]?.[0];
    expect(body?.answers).toEqual([
      { name: 'ca-mb/mb479_school_taxes_line_20', value: '1500.00' },
      { name: 'ca-mb/mb479_days_at_address_line_24', value: '200' },
    ]);
    expect(body).not.toHaveProperty('school_taxes_paid');
  });

  it('shows the partner incomes only after Yes to the partner question, and holds the request until the partner’s income is given', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    expect(fields(hook)).not.toContain('partner_net_income');
    expect(fields(hook)).not.toContain('partner_lived_with');
    expect(fields(hook)).not.toContain('single_parent_child');
    act(() => {
      hook.result.current.setAnswer('parent_of_a_child', '1');
    });
    expect(fields(hook)).toContain('single_parent_child');
    act(() => {
      hook.result.current.setAnswer('spouse_or_partner', '1');
    });
    expect(fields(hook)).toContain('partner_net_income');
    expect(fields(hook)).toContain('partner_lived_with');
    expect(fields(hook)).not.toContain('single_parent_child');
    act(() => {
      hook.result.current.setAnswer('partner_working_income', '30000');
      hook.result.current.setAnswer('eligible_dependant', '1');
      hook.result.current.setAnswer('children', '2');
    });
    act(() => {
      hook.result.current.submit();
    });
    expect(computeTakeHomeCalculation).not.toHaveBeenCalled();
    expect(
      hook.result.current.questions.find(
        (q) => q.field === 'partner_net_income',
      )?.problem,
    ).toBe(strings.optionalQuestions.requiredBox);
    act(() => {
      hook.result.current.setAnswer('partner_net_income', '0');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    expect(computeTakeHomeCalculation.mock.calls[0]?.[0]?.answers).toEqual([
      { name: 'ca/spouse_or_common_law_partner_on_december_31', value: '1' },
      { name: 'ca/spouse_net_income_line_4', value: '0' },
      { name: 'ca/cwb_spouse_working_income', value: '30000' },
      { name: 'ca/parent_of_a_child', value: '1' },
      { name: 'ca/cwb_eligible_dependant_line_38100', value: '1' },
      { name: 'ca-on/on428_dependent_children_number_line_75', value: '2' },
    ]);
  });

  it('holds a Québec request with a partner until the partner’s Québec income is given, then sends it', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setJurisdictionCode('CA-QC');
    });
    expect(fields(hook)).not.toContain('partner_quebec_income');
    act(() => {
      hook.result.current.setAnswer('spouse_or_partner', '1');
    });
    expect(fields(hook)).toContain('partner_quebec_income');
    act(() => {
      hook.result.current.submit();
    });
    expect(computeTakeHomeCalculation).not.toHaveBeenCalled();
    expect(
      hook.result.current.questions.find(
        (q) => q.field === 'partner_quebec_income',
      )?.problem,
    ).toBe(strings.optionalQuestions.requiredBox);
    act(() => {
      hook.result.current.setAnswer('partner_net_income', '0');
      hook.result.current.setAnswer('partner_working_income', '0');
      hook.result.current.setAnswer('partner_quebec_income', '12000');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    expect(computeTakeHomeCalculation.mock.calls[0]?.[0]?.answers).toEqual([
      { name: 'ca/spouse_or_common_law_partner_on_december_31', value: '1' },
      { name: 'ca/spouse_net_income_line_4', value: '0' },
      { name: 'ca-qc/cwb_spouse_working_income', value: '0' },
      { name: 'ca-qc/schedule_p_spouse_line_30', value: '0' },
      { name: 'ca-qc/spouse_net_income_line_275', value: '12000' },
    ]);
  });

  it('asks the child-at-home question of every province after Yes to parent, holds the request until it is answered, and sends 0 for No', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    expect(fields(hook)).not.toContain('eligible_dependant');
    act(() => {
      hook.result.current.setAnswer('parent_of_a_child', '1');
    });
    expect(fields(hook)).toContain('eligible_dependant');
    act(() => {
      hook.result.current.submit();
    });
    expect(computeTakeHomeCalculation).not.toHaveBeenCalled();
    expect(
      hook.result.current.questions.find(
        (q) => q.field === 'eligible_dependant',
      )?.problem,
    ).toBe(strings.optionalQuestions.requiredBox);
    act(() => {
      hook.result.current.setAnswer('eligible_dependant', '0');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    expect(
      computeTakeHomeCalculation.mock.calls[0]?.[0]?.answers,
    ).toContainEqual({
      name: 'ca/cwb_eligible_dependant_line_38100',
      value: '0',
    });
  });

  it('asks its child questions after Yes to parent, in Québec too, and sends 1 for yes and 0 for no', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setJurisdictionCode('CA-QC');
    });
    act(() => {
      hook.result.current.setAnswer('parent_of_a_child', '1');
      hook.result.current.setAnswer('eligible_dependant', '1');
      hook.result.current.setAnswer('designated_child', '0');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    expect(computeTakeHomeCalculation.mock.calls[0]?.[0]?.answers).toEqual([
      { name: 'ca/parent_of_a_child', value: '1' },
      { name: 'ca-qc/cwb_eligible_dependant_line_38100', value: '1' },
      { name: 'ca-qc/schedule_p_designated_child_line_50', value: '0' },
    ]);
  });

  it('sends Nunavut’s custody input with a Yes to the single parent question', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setJurisdictionCode('CA-NU');
    });
    act(() => {
      hook.result.current.setAnswer('parent_of_a_child', '1');
      hook.result.current.setAnswer('single_parent_child', '1');
      hook.result.current.setAnswer('eligible_dependant', '0');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    expect(
      computeTakeHomeCalculation.mock.calls[0]?.[0]?.answers,
    ).toContainEqual({
      name: 'ca-nu/nu479_custody_of_a_child',
      value: '1',
    });
  });

  it('stops sending the children answers when the parent answer is changed to No', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setAnswer('parent_of_a_child', '1');
      hook.result.current.setAnswer('children', '2');
    });
    act(() => {
      hook.result.current.setAnswer('parent_of_a_child', '0');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    expect(computeTakeHomeCalculation.mock.calls[0]?.[0]?.answers).toEqual([
      { name: 'ca/parent_of_a_child', value: '0' },
    ]);
  });

  it('sends Québec’s two solidarity children counts to their own engine lines', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setJurisdictionCode('CA-QC');
    });
    act(() => {
      hook.result.current.setAnswer('parent_of_a_child', '1');
      hook.result.current.setAnswer('eligible_dependant', '0');
      hook.result.current.setAnswer('solidarity_children', '2');
      hook.result.current.setAnswer('solidarity_shared_custody_children', '1');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    expect(computeTakeHomeCalculation.mock.calls[0]?.[0]?.answers).toEqual([
      { name: 'ca/parent_of_a_child', value: '1' },
      { name: 'ca-qc/cwb_eligible_dependant_line_38100', value: '0' },
      { name: 'ca-qc/solidarity_children', value: '2' },
      { name: 'ca-qc/solidarity_shared_custody_children', value: '1' },
    ]);
  });

  it("names Manitoba's months of rent as its own line, not British Columbia's", async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setJurisdictionCode('CA-MB');
    });
    act(() => {
      hook.result.current.tickHome('rent', true);
    });
    act(() => {
      hook.result.current.setAnswer('months_rent_paid', '12');
      hook.result.current.setAnswer('rent_paid', '9000.5');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    expect(computeTakeHomeCalculation.mock.calls[0]?.[0]?.answers).toEqual([
      { name: 'ca-mb/mb479_rent_paid_line_30', value: '9000.5' },
      { name: 'ca-mb/mb479_months_rented_line_37', value: '12' },
    ]);
  });

  it('starts with nothing ticked, and drops answers in a home group that is not ticked, with no problem shown', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setJurisdictionCode('CA-MB');
    });
    expect(hook.result.current.home).toEqual({ rent: null, own: null });
    act(() => {
      hook.result.current.setAnswer('rent_paid', '9000');
      hook.result.current.setAnswer('days_at_address', 'abc');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    const body = computeTakeHomeCalculation.mock.calls[0]?.[0];
    expect(body).not.toHaveProperty('answers');
    expect(JSON.stringify(body)).not.toContain('home');
  });

  it('sends the owner answers for Own, the rent answers for Rent, and both when both are ticked', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setJurisdictionCode('CA-MB');
    });
    act(() => {
      hook.result.current.setAnswer('rent_paid', '9000');
      hook.result.current.setAnswer('days_at_address', '200');
      hook.result.current.setAnswer('school_taxes_paid', '1500');
      hook.result.current.tickHome('own', true);
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    expect(
      computeTakeHomeCalculation.mock.calls[0]?.[0]?.answers?.map(
        (a) => a.name,
      ),
    ).toEqual([
      'ca-mb/mb479_school_taxes_line_20',
      'ca-mb/mb479_days_at_address_line_24',
    ]);
    act(() => {
      hook.result.current.tickHome('own', false);
      hook.result.current.tickHome('rent', true);
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(computeTakeHomeCalculation).toHaveBeenCalledTimes(2);
    });
    expect(
      computeTakeHomeCalculation.mock.calls[1]?.[0]?.answers?.map(
        (a) => a.name,
      ),
    ).toEqual(['ca-mb/mb479_rent_paid_line_30']);
    act(() => {
      hook.result.current.tickHome('own', true);
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(computeTakeHomeCalculation).toHaveBeenCalledTimes(3);
    });
    expect(
      computeTakeHomeCalculation.mock.calls[2]?.[0]?.answers?.map(
        (a) => a.name,
      ),
    ).toEqual([
      'ca-mb/mb479_rent_paid_line_30',
      'ca-mb/mb479_school_taxes_line_20',
      'ca-mb/mb479_days_at_address_line_24',
    ]);
  });

  it('sends one days answer as both lines of the northern residents deduction', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setJurisdictionCode('CA-NU');
    });
    act(() => {
      hook.result.current.setAnswer('days_lived_in_territory', '200');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    expect(computeTakeHomeCalculation.mock.calls[0]?.[0]?.answers).toEqual([
      { name: 'ca/t2222_line_1_days', value: '200' },
      { name: 'ca/t2222_line_2_days', value: '200' },
    ]);
  });

  it('sends a salary-only request exactly as before when nothing is typed', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    expect(computeTakeHomeCalculation).toHaveBeenCalledWith({
      jurisdiction_code: 'CA-ON',
      year: 2025,
      salary: '70000',
      language_code: expect.any(String) as string,
      include_trace: true,
    });
    const body = computeTakeHomeCalculation.mock.calls[0]?.[0];
    expect(Object.keys(body ?? {})).not.toContain('birth_year');
  });

  it('sends only the filled boxes, as whole numbers, and keeps them on the answer', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setJurisdictionCode('CA-BC');
    });
    act(() => {
      hook.result.current.tickHome('rent', true);
    });
    act(() => {
      hook.result.current.setAnswer('birth_year', ' 1950 ');
      hook.result.current.setAnswer('months_rent_paid', '12');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    const body = computeTakeHomeCalculation.mock.calls[0]?.[0];
    expect(body?.answers).toEqual([
      { name: 'ca/birth_year', value: '1950' },
      { name: 'ca-bc/bc479_renters_months_line_37', value: '12' },
    ]);
    expect(body).not.toHaveProperty('birth_year');
    const { request } = hook.result.current;
    expect(request.status === 'success' && request.used).toEqual({
      birth_year: 1950,
      months_rent_paid: 12,
    });
  });

  it('does not send when an answer is bad, and names it', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setAnswer('birth_year', '58');
    });
    act(() => {
      hook.result.current.submit();
    });
    expect(computeTakeHomeCalculation).not.toHaveBeenCalled();
    expect(hook.result.current.questions[0]?.problem).toBe(
      strings.optionalQuestions.birthYear.invalid,
    );
    act(() => {
      hook.result.current.setAnswer('birth_year', '1958');
    });
    expect(hook.result.current.questions[0]?.problem).toBeNull();
  });

  it('drops answers the new place does not ask and keeps the shared one', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setJurisdictionCode('CA-BC');
    });
    act(() => {
      hook.result.current.setAnswer('birth_year', '1950');
      hook.result.current.setAnswer('months_rent_paid', '12');
    });
    act(() => {
      hook.result.current.setJurisdictionCode('CA-ON');
    });
    expect(hook.result.current.questions.map((q) => q.value)).toEqual([
      '1950',
      ...Array<string>(6).fill(''),
    ]);
    act(() => {
      hook.result.current.setJurisdictionCode('CA-BC');
    });
    expect(hook.result.current.questions.map((q) => q.value)).toEqual([
      '1950',
      ...Array<string>(7).fill(''),
    ]);
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(computeTakeHomeCalculation).toHaveBeenCalled();
    });
    expect(computeTakeHomeCalculation.mock.calls[0]?.[0]?.answers).toEqual([
      { name: 'ca/birth_year', value: '1950' },
    ]);
  });

  it('goes back to salary only: clears the answers and asks again without them', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setAnswer('birth_year', '1950');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    act(() => {
      hook.result.current.backToSalaryOnly();
    });
    await waitFor(() => {
      expect(computeTakeHomeCalculation).toHaveBeenCalledTimes(2);
    });
    expect(computeTakeHomeCalculation.mock.calls[1]?.[0]).not.toHaveProperty(
      'answers',
    );
    await waitFor(() => {
      const { request } = hook.result.current;
      expect(request.status === 'success' && request.used).toEqual({});
    });
    expect(hook.result.current.questions[0]?.value).toBe('');
  });

  it('goes back for the place, year and salary of the answer on screen, not of the edited form', async () => {
    const { hook, computeTakeHomeCalculation } = await load();
    act(() => {
      hook.result.current.setAnswer('birth_year', '1950');
    });
    act(() => {
      hook.result.current.submit();
    });
    await waitFor(() => {
      expect(hook.result.current.request.status).toBe('success');
    });
    act(() => {
      hook.result.current.setJurisdictionCode('CA-NU');
      hook.result.current.setSalary('90000');
    });
    act(() => {
      hook.result.current.backToSalaryOnly();
    });
    await waitFor(() => {
      expect(computeTakeHomeCalculation).toHaveBeenCalledTimes(2);
    });
    expect(computeTakeHomeCalculation.mock.calls[1]?.[0]).toMatchObject({
      jurisdiction_code: 'CA-ON',
      year: 2025,
    });
    await waitFor(() => {
      expect(hook.result.current.values.jurisdictionCode).toBe('CA-ON');
    });
    expect(hook.result.current.values.salary).toBe('70000.00');
  });

  it('asks the same questions on a pre-built salary page', () => {
    const { client } = fakeClient();
    const { result } = renderHook(() =>
      useTakeHome(client, undefined, initial),
    );
    expect(result.current.questions.map((q) => q.field)).toEqual(SHARED);
  });
});
