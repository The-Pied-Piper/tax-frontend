import { useId, type ReactNode } from 'react';
import type { Rate } from '../api';
import type { Unit, Wording } from '../adapters';
import { displayMoney, displayRate } from '../money/format';
import { isZero } from '../money/sign';
import type { PayPeriod } from '../money/payPeriod';
import { strings } from '../strings';
import styles from './AnswerCard.module.css';
import { HelpTerm } from './HelpTerm';
import { PayPeriodSwitch } from './PayPeriodSwitch';

type Props = {
  salary: string;
  totalDeductions: string;
  /** Money put into registered savings accounts; its row is left out when it is zero. */
  totalSavings: string;
  takeHome: string;
  /** The unit of the three amounts above. */
  unit: Unit;
  /** Average and marginal income tax rate; the same for every pay period. */
  averageRate: Rate;
  marginalRate: Rate;
  /** The place and year the answer is for, as asked. */
  place: string;
  year: number;
  /** The jurisdiction's own help texts, when it words them itself. */
  wording?: Wording;
  payPeriod: PayPeriod;
  onPayPeriodChange: (period: PayPeriod) => void;
  /** The optional answers the estimate used, already worded; empty for a salary-only estimate. */
  basedOn?: readonly string[];
  /** Clears the answers and asks again with the salary alone. */
  onBackToSalaryOnly?: () => void;
  /** The disclosures that sit under the split, inside this panel. */
  children?: ReactNode;
};

// An amount we cannot read is shown as sent, so only a real zero hides the row.
function isNoSavings(amount: string): boolean {
  try {
    return isZero(amount);
  } catch {
    return false;
  }
}

// Display only: the yearly amounts arrive as text and are divided into the
// chosen pay period by money/, never parsed to numbers here.
export function AnswerCard({
  salary,
  totalDeductions,
  totalSavings,
  takeHome,
  unit,
  averageRate,
  marginalRate,
  place,
  year,
  wording,
  payPeriod,
  onPayPeriodChange,
  basedOn = [],
  onBackToSalaryOnly,
  children,
}: Props) {
  const words = {
    takenOff: {
      ...strings.answer.takenOff,
      help: wording?.answer.takenOff ?? strings.answer.takenOff.help,
    },
    averageRate: {
      ...strings.answer.averageRate,
      help: wording?.answer.averageRate ?? strings.answer.averageRate.help,
    },
    marginalRate: {
      ...strings.answer.marginalRate,
      help: wording?.answer.marginalRate ?? strings.answer.marginalRate.help,
    },
  };
  const headingId = useId();
  const show = (yearly: string) => displayMoney(yearly, payPeriod, unit);
  return (
    <section className={styles.card} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.visuallyHidden}>
        {strings.answer.heading}
      </h2>
      <div className={styles.topRow}>
        <p className={styles.label}>{strings.answer.label[payPeriod]}</p>
        <PayPeriodSwitch value={payPeriod} onChange={onPayPeriodChange} />
      </div>
      <p className={styles.amount}>{show(takeHome)}</p>
      <p className={styles.sub}>
        {strings.answer.outOf(show(salary), place, year)}
      </p>
      {basedOn.length > 0 && onBackToSalaryOnly && (
        <p className={styles.basedOn}>
          {strings.optionalQuestions.basedOn.lead} {basedOn.join(' · ')} ·{' '}
          <button
            type="button"
            className={styles.back}
            onClick={onBackToSalaryOnly}
          >
            {strings.optionalQuestions.basedOn.back}
          </button>
        </p>
      )}
      <dl className={styles.rows}>
        <div className={styles.row}>
          <dt>{strings.answer.salary}</dt>
          <dd>{show(salary)}</dd>
        </div>
        <div className={styles.row}>
          <dt>
            <HelpTerm name={words.takenOff.name} help={words.takenOff.help} />
          </dt>
          <dd>{show(totalDeductions)}</dd>
        </div>
        {!isNoSavings(totalSavings) && (
          <div className={styles.row}>
            <dt>
              <HelpTerm
                name={strings.answer.savings.name}
                help={strings.answer.savings.help}
              />
            </dt>
            <dd>{show(totalSavings)}</dd>
          </div>
        )}
        <div className={styles.totalRow}>
          <dt>{strings.answer.takeHomeRow}</dt>
          <dd>{show(takeHome)}</dd>
        </div>
        {[
          { text: words.averageRate, rate: averageRate },
          { text: words.marginalRate, rate: marginalRate },
        ].map(({ text, rate }) => (
          <div className={styles.row} key={text.name}>
            <dt>
              <HelpTerm name={text.name} help={text.help} />
            </dt>
            <dd>{displayRate(rate.amount, rate.unit)}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.estimate}>{strings.answer.estimateNote}</p>
      <div className={styles.extras}>{children}</div>
    </section>
  );
}
