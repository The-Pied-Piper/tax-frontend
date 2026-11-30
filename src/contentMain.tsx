import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { watchEngagement } from './beacon/engagementBeacon';
import { sendVisitBeacon } from './beacon/visitBeacon';
import { ProvinceComparison } from './components/ProvinceComparison';
import { RatesChart } from './components/RatesChart';
import { SalaryChart } from './components/SalaryChart';
import { ThemeToggle } from './components/ThemeToggle';
import { contentPageKind } from './state/pageKind';
import { HUB_CHART_IDS, parseHubChartsData } from './state/hubCharts';
import {
  CONTACT_FORMS_SLOT_ID,
  HUB_CHARTS_DATA_ID,
  HUB_CHART_SLOT_IDS,
  PROVINCE_COMPARISON_SLOT_ID,
  RATES_CHART_SLOT_ID,
} from './state/hubSlots';
import { FOOTER_PROVINCE_SLUGS } from './state/siteLinks';
import { strings } from './strings';
import { THEME_TOGGLE_SLOT_ID } from './state/themeSlot';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/global.css';
// The pre-built page uses these components' styles; the page itself is plain
// HTML, so only their stylesheets are needed here.
import './components/Breadcrumb.module.css';
import './components/ContactForm.module.css';
import './components/ContentPage.module.css';
import './components/ChartPeriodSwitch.module.css';
import './components/FoldingList.module.css';
import './components/FormSections.module.css';
import './components/LineChart.module.css';
import './components/RatesChart.module.css';
import './components/SalaryChart.module.css';
import './components/SiteFooter.module.css';

// The same two beacons as the calculator pages, so these pages are counted too:
// that the page ran JavaScript, and the first thing a person does on it. Started
// first, so nothing later on the page can stop them.
const kind = contentPageKind(window.location.pathname);
sendVisitBeacon(kind);
watchEngagement(kind);

// A pre-built content page has a slot for the Light/Dark switch: mount the
// switch there. No calculator.
const toggleSlot = document.getElementById(THEME_TOGGLE_SLOT_ID);
if (toggleSlot) {
  createRoot(toggleSlot).render(
    <StrictMode>
      <ThemeToggle />
    </StrictMode>,
  );
}

// A province hub has a slot for each salary chart, drawn in the page's HTML from the
// figures in its data block. Hydrate the same charts from that block: no fetch, no
// storage. The charts share their marker and period through state/hubChartView.
const chartsData = parseHubChartsData(
  document.getElementById(HUB_CHARTS_DATA_ID)?.textContent ?? null,
);
for (const chart of HUB_CHART_IDS) {
  const slot = document.getElementById(HUB_CHART_SLOT_IDS[chart]);
  const province = FOOTER_PROVINCE_SLUGS.find(
    (slug) => slug === slot?.dataset.province,
  );
  if (slot && chartsData && province) {
    hydrateRoot(
      slot,
      <StrictMode>
        <SalaryChart data={chartsData} province={province} chart={chart} />
      </StrictMode>,
    );
  }
}

// A province hub also has a slot for the province comparison, drawn from the same
// data block. Hydrate it from that block too: no fetch, no storage.
const comparisonSlot = document.getElementById(PROVINCE_COMPARISON_SLOT_ID);
const comparisonProvince = FOOTER_PROVINCE_SLUGS.find(
  (slug) => slug === comparisonSlot?.dataset.province,
);
// The compare page has no province: its slot has no data-province and its bars highlight none.
if (
  comparisonSlot &&
  chartsData &&
  (comparisonProvince !== undefined ||
    comparisonSlot.dataset.province === undefined)
) {
  hydrateRoot(
    comparisonSlot,
    <StrictMode>
      <ProvinceComparison data={chartsData} province={comparisonProvince} />
    </StrictMode>,
  );
}

// A rates page has a slot for its chart, drawn in the page's HTML from the same data block.
const ratesSlot = document.getElementById(RATES_CHART_SLOT_ID);
const ratesProvince = FOOTER_PROVINCE_SLUGS.find(
  (slug) => slug === ratesSlot?.dataset.province,
);
const ratesSweep = chartsData?.provinces.find(
  (sweep) => sweep.slug === ratesProvince,
);
if (ratesSlot && ratesProvince && ratesSweep) {
  hydrateRoot(
    ratesSlot,
    <StrictMode>
      <RatesChart
        sweep={ratesSweep}
        place={strings.siteNav.provinceNames[ratesProvince]}
      />
    </StrictMode>,
  );
}

// The Contact us page has a slot for its two forms, drawn in the page's HTML in their first state.
// Hydrate it: the forms keep nothing the person types, in no cookie and no storage. The forms, their
// state and the feedback client are their own chunk, fetched only when the slot is on the page, so no
// other reading page downloads them. The stylesheet is imported above, so the page is styled at once.
const contactSlot = document.getElementById(CONTACT_FORMS_SLOT_ID);
if (contactSlot) {
  void import('./components/ContactSection').then(({ ContactSection }) => {
    hydrateRoot(
      contactSlot,
      <StrictMode>
        <ContactSection />
      </StrictMode>,
    );
  });
}
