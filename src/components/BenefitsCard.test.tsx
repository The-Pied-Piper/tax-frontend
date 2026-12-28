import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { BenefitRow, BenefitsView } from '../adapters';
import { strings } from '../strings';
import { cad } from '../test/units';
import { BenefitsCard } from './BenefitsCard';

const copy = strings.benefitsCard;
const rows = copy.rows;

function row(
  id: string,
  words: { name: string; claimed: string },
  amount: string,
): BenefitRow {
  return { id, name: words.name, claimed: words.claimed, amount, unit: cad };
}

const cwb = (amount: string) => row('cwb', rows.canadaWorkersBenefit, amount);
const provincial = (amount: string) =>
  row('provincial', rows.provincialCredits, amount);
const premium = (amount: string) =>
  row('premium', rows.quebecWorkPremium, amount);

describe('BenefitsCard', () => {
  it('lists the part above $0 and keeps the $0 parts in a closed disclosure', async () => {
    const user = userEvent.setup();
    const view: BenefitsView = {
      returnRows: [cwb('1665.00')],
      returnTotal: null,
      otherRows: [],
      zeroRows: [premium('0.00'), provincial('0.00')],
    };
    render(<BenefitsCard view={view} />);
    expect(
      screen.getByRole('heading', { name: copy.heading, level: 2 }),
    ).toBeInTheDocument();
    expect(screen.getByText('$1,665.00')).toBeInTheDocument();
    expect(
      screen.getByText(rows.canadaWorkersBenefit.claimed),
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
      within(details).getByText(rows.provincialCredits.name),
    ).toBeInTheDocument();
  });

  it('is only the closed disclosure when every part is $0', () => {
    const view: BenefitsView = {
      returnRows: [],
      returnTotal: null,
      otherRows: [],
      zeroRows: [premium('0.00'), cwb('0.00'), provincial('0.00')],
    };
    render(<BenefitsCard view={view} />);
    expect(screen.getByText(copy.allZero)).toBeInTheDocument();
    expect(screen.queryByText(copy.yearlyNote)).not.toBeInTheDocument();
    expect(screen.queryByText(copy.total)).not.toBeInTheDocument();
    expect(
      (screen.getByText(copy.allZero).closest('details') as HTMLDetailsElement)
        .open,
    ).toBe(false);
  });

  it('draws two labelled sections and the total of the first', () => {
    const view: BenefitsView = {
      returnRows: [
        cwb('1689.07'),
        row('premium', rows.quebecWorkPremium, '111.02'),
      ],
      returnTotal: { amount: '1800.09', unit: cad },
      otherRows: [row('solidarity', rows.quebecSolidarity, '363.00')],
      zeroRows: [],
    };
    render(<BenefitsCard view={view} />);
    expect(screen.getByText(copy.returnSection)).toBeInTheDocument();
    expect(screen.getByText(copy.otherSection)).toBeInTheDocument();
    expect(screen.getByText(copy.total).nextSibling).toHaveTextContent(
      '$1,800.09',
    );
    expect(screen.getByText('$363.00')).toBeInTheDocument();
    expect(screen.getByText(rows.quebecSolidarity.claimed)).toBeInTheDocument();
    expect(screen.queryByText(copy.zeroDisclosure)).not.toBeInTheDocument();
  });

  it('shows a part with no words as sent, with no claimed line', () => {
    const view: BenefitsView = {
      returnRows: [
        {
          id: 'x',
          name: 'Made-up credit',
          claimed: null,
          amount: '5.00',
          unit: cad,
        },
      ],
      returnTotal: null,
      otherRows: [],
      zeroRows: [],
    };
    const { container } = render(<BenefitsCard view={view} />);
    expect(screen.getByText('Made-up credit')).toBeInTheDocument();
    expect(container.querySelectorAll('li p')).toHaveLength(0);
  });
});
