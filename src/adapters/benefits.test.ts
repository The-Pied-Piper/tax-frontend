import type { ComputeTakeHomeCalculationResponse } from '../api';
import on20000 from '../api/fixtures/compute-on-2026-20000.json';
import on70000 from '../api/fixtures/compute-on-2026-70000.json';
import nu50000 from '../api/fixtures/compute-nu-2025-50000.json';
import qc25000 from '../api/fixtures/compute-qc-2025-25000.json';
import { strings } from '../strings';
import { adaptBenefits } from './benefits';

const answer = (saved: unknown) => saved as ComputeTakeHomeCalculationResponse;
const rows = strings.benefitsCard.rows;

describe('adaptBenefits', () => {
  it('lists the part above $0 and puts the two at $0 together (Ontario $20,000)', () => {
    const view = adaptBenefits(answer(on20000));
    expect(view.returnRows.map((r) => [r.name, r.amount, r.claimed])).toEqual([
      [
        rows.canadaWorkersBenefit.name,
        '1665.00',
        rows.canadaWorkersBenefit.claimed,
      ],
    ]);
    expect(view.returnTotal).toBeNull();
    expect(view.otherRows).toEqual([]);
    expect(view.zeroRows.map((r) => r.name)).toEqual([
      rows.eiOverpayment.name,
      rows.provincialCredits.name,
    ]);
  });

  it('has only parts at $0 when the salary gets nothing (Ontario $70,000)', () => {
    const view = adaptBenefits(answer(on70000));
    expect(view.returnRows).toEqual([]);
    expect(view.otherRows).toEqual([]);
    expect(view.zeroRows).toHaveLength(3);
  });

  it('keeps the two lists apart and totals only the return (Québec $25,000)', () => {
    const view = adaptBenefits(answer(qc25000));
    expect(view.returnRows.map((r) => [r.name, r.amount])).toEqual([
      [rows.canadaWorkersBenefit.name, '1689.07'],
      [rows.quebecWorkPremium.name, '111.02'],
    ]);
    expect(view.returnTotal?.amount).toBe('1800.09');
    expect(view.otherRows.map((r) => [r.name, r.amount])).toEqual([
      [rows.quebecSolidarity.name, '363.00'],
    ]);
    expect(view.zeroRows.map((r) => r.name)).toEqual([
      rows.quebecEiOverpayment.name,
      rows.quebecMedicalSupplement.name,
    ]);
  });

  it('keeps the cost of living credit inside the provincial row (Nunavut $50,000)', () => {
    const view = adaptBenefits(answer(nu50000));
    expect(view.returnRows.map((r) => [r.name, r.amount])).toEqual([
      [rows.canadaWorkersBenefit.name, '712.88'],
      [rows.provincialCredits.name, '990.70'],
    ]);
    expect(view.returnTotal?.amount).toBe('1703.58');
  });

  it('moves a part between the lists when its amount changes', () => {
    const base = answer(on70000);
    const [first, ...rest] = base.return_benefits;
    if (first === undefined) throw new Error('fixture has no parts');
    const view = adaptBenefits({
      ...base,
      return_benefits: [{ ...first, amount: '12.50' }, ...rest],
    });
    expect(view.returnRows.map((r) => r.amount)).toEqual(['12.50']);
    expect(view.zeroRows).toHaveLength(2);
  });

  it('shows a title it has no words for as sent, with no claimed line', () => {
    const base = answer(on70000);
    const [first] = base.return_benefits;
    if (first === undefined) throw new Error('fixture has no parts');
    const view = adaptBenefits({
      ...base,
      return_benefits: [
        {
          ...first,
          title: 'Made-up credit',
          amount: '5.00',
        },
      ],
      other_benefits: [],
    });
    expect(view.returnRows[0]).toMatchObject({
      name: 'Made-up credit',
      claimed: null,
    });
  });
});
