import type { Benefit, ComputeTakeHomeCalculationResponse } from '../api';
import { isPositive } from '../money/sign';
import { sumAmounts } from '../money/sum';
import { strings } from '../strings';
import { responseUnit } from './fallback';
import type { BenefitRow, BenefitsView } from './types';

const rows = strings.benefitsCard.rows;

/**
 * The words for each part, by the title the engine gives it (the titles are the
 * engine's, so they are named here and nowhere else). A title with no entry is
 * shown as the engine sent it, with no "how it is claimed" line.
 */
const WORDS: Readonly<
  Record<string, { name: string; claimed: string } | undefined>
> = {
  'Employment insurance (EI) overpayment': rows.eiOverpayment,
  'Net EI overpayment': rows.quebecEiOverpayment,
  'Canada workers benefit (CWB)': rows.canadaWorkersBenefit,
  'Provincial or territorial credits': rows.provincialCredits,
  'Tax credits respecting the work premium': rows.quebecWorkPremium,
  'Solidarity Tax Credit': rows.quebecSolidarity,
  'Refundable medical expense supplement': rows.medicalExpenseSupplement,
};

function rowOf(part: Benefit): BenefitRow {
  const words = WORDS[part.title];
  return {
    id: part.title,
    name: words?.name ?? part.title,
    claimed: words?.claimed ?? null,
    amount: part.amount,
    // The API's "CA$" reads as "$", as everywhere else on the page.
    unit: responseUnit(part),
  };
}

/**
 * The credits and benefits card for one response: the parts above $0 of each
 * list, the parts at $0 together, and the exact sum of the return's own parts
 * when more than one is above $0. Nothing here is part of take-home.
 */
export function adaptBenefits(
  response: ComputeTakeHomeCalculationResponse,
): BenefitsView {
  const split = (parts: readonly Benefit[]) => ({
    above: parts.filter((p) => isPositive(p.amount)).map(rowOf),
    zero: parts.filter((p) => !isPositive(p.amount)).map(rowOf),
  });
  const returned = split(response.return_benefits);
  const other = split(response.other_benefits);
  const [first] = returned.above;
  return {
    returnRows: returned.above,
    returnTotal:
      first !== undefined && returned.above.length > 1
        ? {
            amount: sumAmounts(returned.above.map((r) => r.amount)),
            unit: first.unit,
          }
        : null,
    otherRows: other.above,
    zeroRows: [...returned.zero, ...other.zero],
  };
}
