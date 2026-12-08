import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComputeTakeHomeCalculationResponse } from '../api';
import { adaptBenefits } from '../adapters/benefits';
import on20000 from '../api/fixtures/compute-on-2026-20000.json';
import on70000 from '../api/fixtures/compute-on-2026-70000.json';
import nu50000 from '../api/fixtures/compute-nu-2025-50000.json';
import qc25000 from '../api/fixtures/compute-qc-2025-25000.json';
import { strings } from '../strings';
import { BenefitsCard } from './BenefitsCard';

const copy = strings.benefitsCard;
const view = (saved: unknown) =>
  adaptBenefits(saved as ComputeTakeHomeCalculationResponse);

describe('BenefitsCard', () => {
  it('lists the part above $0 and keeps the $0 parts in a closed disclosure (Ontario $20,000)', async () => {
    const user = userEvent.setup();
    render(<BenefitsCard view={view(on20000)} />);
    expect(
      screen.getByRole('heading', { name: copy.heading, level: 2 }),
    ).toBeInTheDocument();
    expect(screen.getByText('$1,665.00')).toBeInTheDocument();
    expect(
      screen.getByText(copy.rows.canadaWorkersBenefit.claimed),
    ).toBeInTheDocument();
    // Section labels only appear when there are two sections.
    expect(screen.queryByText(copy.returnSection)).not.toBeInTheDocument();
    const details = screen
      .getByText(copy.zeroDisclosure)
      .closest('details') as HTMLDetailsElement;
    expect(details.open).toBe(false);
    await user.click(screen.getByText(copy.zeroDisclosure));
    expect(details.open).toBe(true);
    expect(within(details).getAllByText('$0.00')).toHaveLength(2);
    expect(
      within(details).getByText(copy.rows.provincialCredits.name),
    ).toBeInTheDocument();
  });

  it('is only the closed disclosure when every part is $0 (Ontario $70,000)', () => {
    render(<BenefitsCard view={view(on70000)} />);
    expect(screen.getByText(copy.allZero)).toBeInTheDocument();
    expect(screen.queryByText(copy.yearlyNote)).not.toBeInTheDocument();
    expect(screen.queryByText(copy.total)).not.toBeInTheDocument();
    expect(
      (screen.getByText(copy.allZero).closest('details') as HTMLDetailsElement)
        .open,
    ).toBe(false);
  });

  it('draws two labelled sections and the total of the first (Québec $25,000)', () => {
    render(<BenefitsCard view={view(qc25000)} />);
    expect(screen.getByText(copy.returnSection)).toBeInTheDocument();
    expect(screen.getByText(copy.otherSection)).toBeInTheDocument();
    expect(screen.getByText(copy.total).nextSibling).toHaveTextContent(
      '$1,800.09',
    );
    expect(screen.getByText('$363.00')).toBeInTheDocument();
    expect(
      screen.getByText(copy.rows.quebecSolidarity.claimed),
    ).toBeInTheDocument();
  });

  it('shows the cost of living credit inside the provincial row (Nunavut $50,000)', () => {
    render(<BenefitsCard view={view(nu50000)} />);
    expect(screen.getByText('$990.70')).toBeInTheDocument();
    expect(
      screen.getByText(copy.rows.provincialCredits.name),
    ).toBeInTheDocument();
    expect(screen.queryByText(/cost of living/i)).not.toBeInTheDocument();
  });

  it('never shows a line number or a form name', () => {
    const { container } = render(<BenefitsCard view={view(qc25000)} />);
    expect(container).not.toHaveTextContent(/\b(BC479|MB479|NU479|NT479)\b/);
    expect(container).not.toHaveTextContent(/\b\d{5}\b/);
  });
});
