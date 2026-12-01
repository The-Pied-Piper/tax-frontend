import styles from './SiteFooter.module.css';
import { strings } from '../strings';
import {
  COMPARE_SLUG,
  CONTACT_SLUG,
  contentPath,
  FOOTER_PROVINCE_SLUGS,
  METHODOLOGY_SLUG,
  PRIVACY_SLUG,
} from '../state/siteLinks';

export function SiteFooter({
  storesMessage = false,
}: {
  storesMessage?: boolean;
}) {
  return (
    <footer className="page-footer">
      <nav aria-label={strings.siteNav.label} className={styles.nav}>
        <div className={styles.group}>
          <h2 className={styles.heading}>{strings.siteNav.about}</h2>
          <ul className={styles.list}>
            <li>
              <a href={contentPath(METHODOLOGY_SLUG)}>
                {strings.siteNav.methodology}
              </a>
            </li>
            <li>
              <a href={contentPath(COMPARE_SLUG)}>{strings.siteNav.compare}</a>
            </li>
            <li>
              <a href={contentPath(PRIVACY_SLUG)}>{strings.siteNav.privacy}</a>
            </li>
          </ul>
        </div>
        <div className={styles.provinces}>
          <h2 className={styles.heading}>{strings.siteNav.provinces}</h2>
          <ul className={styles.list}>
            {FOOTER_PROVINCE_SLUGS.map((slug) => (
              <li key={slug}>
                <a href={contentPath(slug)}>
                  {strings.siteNav.provinceNames[slug]}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.group}>
          <h2 className={styles.heading}>{strings.siteNav.help}</h2>
          <ul className={styles.list}>
            <li>
              <a href={contentPath(CONTACT_SLUG)}>{strings.siteNav.contact}</a>
            </li>
          </ul>
        </div>
      </nav>
      <p className={styles.disclaimer}>
        {storesMessage ? strings.footerStoresMessage : strings.footer}
      </p>
    </footer>
  );
}
