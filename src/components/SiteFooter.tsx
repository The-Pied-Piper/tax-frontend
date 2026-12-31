import styles from './SiteFooter.module.css';
import { strings } from '../strings';
import {
  ABOUT_SLUG,
  COMPARE_SLUG,
  CONTACT_SLUG,
  contentPath,
  FOOTER_PROVINCE_SLUGS,
  METHODOLOGY_SLUG,
  PRIVACY_SLUG,
} from '../state/siteLinks';

// The footer is on a page once, so its heading ids are fixed: the same markup is pre-built into the static pages.
const ABOUT_ID = 'footer-about';
const PROVINCES_ID = 'footer-provinces';
const HELP_ID = 'footer-help';

export function SiteFooter({
  storesMessage = false,
}: {
  storesMessage?: boolean;
}) {
  return (
    <footer className="page-footer">
      <nav aria-label={strings.siteNav.label} className={styles.nav}>
        <div className={styles.group}>
          <p id={ABOUT_ID} className={styles.heading}>
            {strings.siteNav.about}
          </p>
          <ul className={styles.list} aria-labelledby={ABOUT_ID}>
            <li>
              <a href={contentPath(METHODOLOGY_SLUG)}>
                {strings.siteNav.methodology}
              </a>
            </li>
            <li>
              <a href={contentPath(COMPARE_SLUG)}>{strings.siteNav.compare}</a>
            </li>
            <li>
              <a href={contentPath(ABOUT_SLUG)}>{strings.siteNav.aboutSite}</a>
            </li>
            <li>
              <a href={contentPath(PRIVACY_SLUG)}>{strings.siteNav.privacy}</a>
            </li>
          </ul>
        </div>
        <div className={styles.provinces}>
          <p id={PROVINCES_ID} className={styles.heading}>
            {strings.siteNav.provinces}
          </p>
          <ul className={styles.list} aria-labelledby={PROVINCES_ID}>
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
          <p id={HELP_ID} className={styles.heading}>
            {strings.siteNav.help}
          </p>
          <ul className={styles.list} aria-labelledby={HELP_ID}>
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
