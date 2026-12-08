import { useId } from 'react';
import type { BenefitRow, BenefitsView } from '../adapters';
import { displayMoney } from '../money/format';
import { strings } from '../strings';
import styles from './BenefitsCard.module.css';

type Props = {
  view: BenefitsView;
};

const copy = strings.benefitsCard;

// Display only: the card under the take-home card. Amounts are yearly and
// never change with the pay period; the parts above $0 and the total come
// from the adapter, so nothing is added here.
export function BenefitsCard({ view }: Props) {
  const headingId = useId();
  const allZero = view.returnRows.length === 0 && view.otherRows.length === 0;
  const zeros = (
    <ZeroRows
      rows={view.zeroRows}
      label={allZero ? copy.allZero : copy.zeroDisclosure}
    />
  );
  return (
    <section className={styles.card} aria-labelledby={headingId}>
      <h2
        id={headingId}
        className={allZero ? styles.visuallyHidden : styles.heading}
      >
        {copy.heading}
      </h2>
      {allZero ? (
        zeros
      ) : (
        <>
          <p className={styles.note}>{copy.yearlyNote}</p>
          {view.returnRows.length > 0 && (
            <Section
              label={view.otherRows.length > 0 ? copy.returnSection : null}
              rows={view.returnRows}
              total={view.returnTotal}
            />
          )}
          {view.otherRows.length > 0 && (
            <Section
              label={copy.otherSection}
              rows={view.otherRows}
              total={null}
            />
          )}
          {view.zeroRows.length > 0 && zeros}
        </>
      )}
    </section>
  );
}

function Section({
  label,
  rows,
  total,
}: {
  label: string | null;
  rows: readonly BenefitRow[];
  total: BenefitsView['returnTotal'];
}) {
  return (
    <div className={styles.section}>
      {label !== null && <h3 className={styles.sectionLabel}>{label}</h3>}
      <Rows rows={rows} />
      {total !== null && (
        <dl className={styles.rows}>
          <div className={styles.totalRow}>
            <dt>{copy.total}</dt>
            <dd>{displayMoney(total.amount, 'annually', total.unit)}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}

function Rows({ rows }: { rows: readonly BenefitRow[] }) {
  return (
    <ul className={styles.list}>
      {rows.map((row) => (
        <li className={styles.item} key={row.id}>
          <div className={styles.row}>
            <span className={styles.name}>{row.name}</span>
            <span className={styles.amount}>
              {displayMoney(row.amount, 'annually', row.unit)}
            </span>
          </div>
          {row.claimed !== null && (
            <p className={styles.claimed}>{row.claimed}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

function ZeroRows({
  rows,
  label,
}: {
  rows: readonly BenefitRow[];
  label: string;
}) {
  if (rows.length === 0) return null;
  return (
    <details className={styles.zero}>
      <summary className={styles.summary}>{label}</summary>
      <Rows rows={rows} />
    </details>
  );
}
