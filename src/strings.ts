// All user-facing text lives here (English only for now).
export const languageCode = 'en';

export const strings = {
  title: 'What will I take home?',
  intro:
    'Estimate your yearly take-home from a salary before tax. We work out the pension, Employment Insurance (EI) and income tax and show every step.',
  footer:
    'This is an estimate, not tax advice. Your actual take-home depends on your own situation and what your employer withholds. Nothing you enter is saved.',
  // The Contact us page stores the message you send, so its footer leaves out the last sentence.
  footerStoresMessage:
    'This is an estimate, not tax advice. Your actual take-home depends on your own situation and what your employer withholds.',
  siteNav: {
    label: 'Site',
    breadcrumb: 'Breadcrumb',
    home: 'Home',
    methodology: 'How we calculate',
    compare: 'Compare provinces',
    contact: 'Contact us',
    privacy: 'Privacy',
    aboutSite: 'About this site',
    about: 'About',
    provinces: 'Provinces',
    help: 'Help',
    provinceNames: {
      'ca-on': 'Ontario',
      'ca-ab': 'Alberta',
      'ca-bc': 'British Columbia',
      'ca-mb': 'Manitoba',
      'ca-sk': 'Saskatchewan',
      'ca-nl': 'Newfoundland and Labrador',
      'ca-nb': 'New Brunswick',
      'ca-ns': 'Nova Scotia',
      'ca-pe': 'Prince Edward Island',
      'ca-qc': 'Québec',
      'ca-yt': 'Yukon',
      'ca-nt': 'Northwest Territories',
      'ca-nu': 'Nunavut',
    },
  },
  hubCharts: {
    perYear: 'Per year',
    perMonth: 'Per month',
    // The label beside the marker, as the approved mockup draws it: "$70,000: 23.2%".
    hover: (salary: string, value: string) => `${salary}: ${value}`,
    // Read aloud when the marker moves; not shown.
    readout: (salary: string) => `Salary ${salary} a year`,
    salaryAxis: 'Salary before tax',
    percent: 'Percent',
    dollarsYear: 'Dollars a year',
    dollarsMonth: 'Dollars a month',
    chartLabel: (title: string, from: string, to: string) =>
      `Line chart: ${title} against salary, from ${from} to ${to}.`,
    note: 'These are estimates for a single person whose only income is a salary.',
    // Added to the marginal rate's line on a hub whose province has a tax reduction that shrinks to zero (not Alberta or Saskatchewan).
    marginalReduction:
      'In some provinces it also rises across a band of lower salaries, while a tax reduction shrinks to zero.',
    // One entry per chart: its title (the section heading, or for take-home a sub-heading in the existing section) and its one line.
    charts: {
      takeHome: {
        title: 'Take-home pay',
        text: 'Your salary minus income tax, Canada Pension Plan and Employment Insurance. It is before any credits paid to you when you file.',
      },
      averageRate: {
        title: 'Average tax rate',
        // {place} is the province's name.
        text: 'The share of your salary that goes to income tax, Canada Pension Plan and Employment Insurance together. Federal and {place} income tax both count.',
      },
      marginalRate: {
        title: 'Marginal tax rate',
        text: 'Out of your next dollar of salary, the share that goes to income tax, Canada Pension Plan and Employment Insurance. The rate steps up where a new tax bracket starts.',
      },
    },
    // The province comparison on a hub; amounts come from money/format.
    comparison: {
      heading: 'Compare provinces at one salary',
      toggleLabel: 'Compare by',
      measures: {
        takeHome: 'Take-home pay',
        takenOff: 'Tax and contributions',
        averageRate: 'Average tax rate',
      },
      // Shorter wording for the toggle on narrow phones only, where the full label does not fit one line.
      measuresPhone: {
        takeHome: 'Take-home pay',
        takenOff: 'Tax and payments',
        averageRate: 'Average tax rate',
      },
      measureNotes: {
        takeHome:
          'Your salary minus income tax, pension plan payments and Employment Insurance. Pension plan payments are Canada Pension Plan payments, or Québec Pension Plan payments in Québec, where Québec Parental Insurance Plan premiums and the drug insurance premium are taken off too. Tax cuts count, such as the Ontario LIFT Credit and the Québec abatement.',
        takenOff:
          'Income tax, pension plan payments and Employment Insurance added together, which is your salary minus your take-home pay. In Québec the pension plan is the Québec Pension Plan, and Québec Parental Insurance Plan premiums are added too. Income tax includes the Ontario Health Premium in Ontario. In Québec it includes the prescription drug insurance premium, which we assume you pay because you have no drug plan at work, and the federal tax is after the Québec abatement.',
        averageRate: 'Tax and contributions divided by your salary.',
      },
      // The line after the measure notes, linked to the methodology page.
      creditsNote: 'Credits paid to you when you file are not counted.',
      caption: (salary: string, year: number) =>
        `Bars are for a ${salary} salary in ${String(year)}, lowest tax and contributions first. Provinces with the same amount are listed in the usual order.`,
      // In place of the caption when no province takes any tax or contributions at the chosen salary.
      tied: 'At this salary no province takes any tax or contributions, so the provinces are not ranked.',
      // Spoken when the slider is let go, or after an arrow-key press or a typed salary.
      reordered: (salary: string) =>
        `Provinces re-ordered by tax and contributions, lowest first, for a ${salary} salary.`,
      reorderedTied: (salary: string) =>
        `No province takes any tax or contributions at ${salary}, so the provinces are not ranked.`,
      // The accessible name of a bar's link: to the province's page for the salary shown, or to its hub when there is no such page.
      barLinkSalaryPage: (
        place: string,
        measure: string,
        value: string,
        salary: string,
      ) =>
        `${place}: ${measure} ${value} for a ${salary} salary. Open the ${place} page for this salary.`,
      barLinkHub: (
        place: string,
        measure: string,
        value: string,
        salary: string,
      ) =>
        `${place}: ${measure} ${value} for a ${salary} salary. Open the ${place} hub page.`,
      salaryLabel: 'Salary a year',
      salaryValueText: (salary: string) => `${salary} a year`,
      hint: 'Drag the slider, or use the arrow keys, to pick a salary. The bars and the order of the list change as you drag.',
      stepNote:
        'The slider moves in steps of $1,000 up to $250,000, and $5,000 above that.',
      typedLabel: 'Or type a salary',
      typedNote: 'A salary you type is shown at the nearest point we have.',
      salaryError: (lowest: string, highest: string) =>
        `Enter a salary from ${lowest} to ${highest}.`,
      chartLabel: (measure: string, salary: string, tableToggle: string) =>
        `Bar chart: ${measure} for a ${salary} salary, by province. These figures, and every other salary, are in the table under “${tableToggle}”.`,
      tableToggle: 'Show the figures as a table',
      tableProvince: 'Province',
      // The one table under the toggle: every salary the chart can show, three figures for each province.
      table: {
        note: 'The table shows take-home pay, tax and contributions, and average tax rate in each province at every salary the chart can show, for a single person whose only income is a salary. Take-home pay is salary minus income tax, pension plan payments and Employment Insurance, and in Québec Québec Parental Insurance Plan premiums. Income tax includes the Ontario Health Premium in Ontario. In Québec it includes the prescription drug insurance premium, and the federal tax is after the Québec abatement. Tax and contributions is income tax, pension plan payments and Employment Insurance, and in Québec Québec Parental Insurance Plan premiums, added together. It is your salary minus your take-home pay. The average tax rate is that amount divided by your salary.',
        caption: (year: number, count: number) =>
          `Take-home pay, tax and contributions, and average tax rate by salary and province, ${year.toString()}: all ${count.toString()} salaries behind the chart.`,
        salaryHeader: 'Salary a year',
        takeHomeHeader: 'Take-home pay',
        takenOffHeader: 'Tax and contributions',
        averageRateHeader: 'Average tax rate',
        // Shown on narrow screens only.
        scrollHint:
          'This table is wide. Scroll sideways to see every province.',
        scrollLabel:
          'Table of take-home pay, tax and contributions, and average tax rate by salary and province. Scroll sideways to see every province.',
      },
    },
  },
  aboutPage: {
    title: 'About this site',
    description:
      'Who runs aftertaxlens.com and why: one engineer in Ontario, an open-source tax engine, and no hidden steps.',
    heading: 'About this site',
    intro:
      "I'm Umar Khan, a software engineer in Ontario, and I run aftertaxlens.com on my own. I built it because I wanted to do some personal finance modelling. Tax is one of the biggest costs most of us have, and I couldn't model it with calculators that give an answer and hide how they got it.",
    engineBefore:
      'The numbers come from an open-source engine I designed. It follows the federal, provincial and territorial tax forms one line at a time, and anyone can ',
    engineLink: 'read or run it on GitHub',
    engineMiddle:
      '. How the results are checked, and where they stop being reliable, is on the ',
    methodologyLink: 'How we calculate',
    engineEnd: ' page.',
    disclaimerBefore:
      "I'm not an accountant and this isn't tax advice. If a number looks wrong, tell me through the ",
    contactLink: 'Contact us',
    disclaimerEnd: " page and I'll look into it.",
  },
  // The Contact us page and its two forms (wording approved in the mockup, 27 Nov 2026) and the privacy page.
  contactPage: {
    title: 'Contact us',
    description:
      'Tell us about a wrong number, suggest an improvement, or ask to use or share our content. We read every message ourselves.',
    heading: 'Contact us',
    lede: 'Found a wrong number, want something added, or want to use our work? Tell us below. AfterTaxLens is free, has no ads, and does not track you.',
    kindLegend: 'What is this about?',
    kinds: {
      bug: {
        title: 'Something is wrong',
        hint: 'A number, a page or a button',
      },
      improvement: {
        title: 'Suggest an improvement',
        hint: 'A feature, province or tax topic',
      },
      content: {
        title: 'Use or share our content',
        hint: 'Permission, partnership or press',
      },
      general: { title: 'Something else', hint: 'A question or a note' },
    },
    // The label, help and placeholder of every field; the same field has the same words in every kind that shows it, except the email help.
    fields: {
      message: {
        bug: {
          label: 'What went wrong?',
          help: 'Say what you expected and what you saw instead.',
        },
        improvement: {
          label: 'What would you like to see?',
          help: 'A short description is enough.',
        },
        content: {
          label: 'What would you like to do with our content?',
          help: 'For example, quote a figure, embed a chart or write about us.',
        },
        general: { label: 'Your message', help: '' },
      },
      pageAddress: {
        label: 'Page address',
        help: 'Paste the link from your browser, or leave this blank.',
        placeholder: 'https://aftertaxlens.com/…',
      },
      benefit: { label: 'How would it help you?', help: '' },
      organisation: { label: 'Your name or organisation', help: '' },
      whereItAppears: {
        label: 'Where will it appear?',
        help: 'A link, or a short description.',
      },
      email: {
        label: 'Email',
        help: 'Only if you would like a reply. We use it for nothing else.',
        helpContent:
          'So we can reply about your request. We use it for nothing else.',
        placeholder: 'you@example.com',
      },
    },
    optional: 'optional',
    required: 'required',
    // How the service names a field in its own refusals ("Please fill in your message."); the form words its checks the same way.
    fieldNames: {
      message: 'your message',
      pageAddress: 'the page address',
      benefit: 'the benefit',
      organisation: 'the organisation',
      whereItAppears: 'where it will appear',
      email: 'your email address',
    },
    emailRequiredReason: 'Please give an email address so we can reply.',
    countLeft: (left: number) =>
      `${left.toLocaleString('en-CA')} characters left`,
    countOver: (over: number) =>
      `${over.toLocaleString('en-CA')} characters over the limit`,
    privacyLine:
      'Please do not type your salary, SIN or other tax details. We do not need them. We read every message ourselves, keep it for up to 12 months, and never share it. We do not use cookies or tracking, and there is no captcha.',
    privacyLink: 'Read how we handle your data',
    send: 'Send message',
    sending: 'Sending…',
    problemsHeading: 'Please check the form',
    sentHeading: 'Thank you',
    sentBody:
      'Your message has arrived. We read every message ourselves, and we will reply only if you asked for a reply.',
    sendAnother: 'Send another message',
    tooMany:
      'Too many messages have arrived in the last hour. Please try again in an hour.',
    unreachable:
      'We could not reach the service. Your message is still here. Please try again.',
    refused: 'The service could not take your message. Please try again later.',
  },
  removeData: {
    heading: 'Remove my data',
    help: 'Enter the email address you used. We delete every message sent with it right away. There are no backup copies.',
    emailLabel: 'Email',
    emailPlaceholder: 'you@example.com',
    emailNeeded: 'Please enter the email address you used.',
    emailName: 'your email address',
    note: 'Messages sent without an email cannot be linked to anyone, so we cannot find them; they are deleted after 12 months like the rest.',
    button: 'Remove my data',
    working: 'Removing…',
    doneHeading: 'Done',
    done: 'If we held any messages from this address, they are deleted.',
    tooMany: 'Too many requests have arrived. Please try again in an hour.',
    unreachable:
      'We could not confirm that your messages were deleted. Please try again; asking twice does no harm.',
    refused:
      'We could not confirm that your messages were deleted. Please try again later; asking twice does no harm.',
  },
  privacyPage: {
    title: 'Privacy and your data',
    description:
      'What the Contact us form collects, why, how long we keep it, and how to have it deleted. There are no cookies or tracking on this site.',
    heading: 'Privacy',
    lede: 'What we collect, why, and how to have it deleted. In short: we collect only what you choose to send us, plus the server logs described below.',
    sections: {
      collect: {
        heading: 'What the Contact us form collects',
        paragraphs: [
          'When you send a message through the Contact us form we receive what you type: your message, and a page address, name or organisation, or email address only if you choose to give them.',
          'Please do not type your salary, SIN or other tax details. We do not need them, and the calculator does not save what you enter.',
        ],
      },
      email: {
        heading: 'Why we ask for an email address',
        paragraphs: [
          'An email address is optional, except when you ask to use or share our content, because then we need a way to reply.',
          'We use it only to reply to you, and for nothing else.',
        ],
      },
      keep: {
        heading: 'How long we keep it',
        paragraphs: [
          'We keep a message for up to 12 months and then delete it. There are no backup copies.',
          'You can have everything sent with your email address deleted at any time with the Remove my data button on the Contact us page.',
          'A message sent without an email address cannot be linked to anyone, so that button cannot find it. It is deleted after 12 months like the rest.',
        ],
      },
      who: {
        heading: 'Who reads it',
        paragraphs: [
          'We read every message ourselves. We never share a message and never publish it.',
          'If we write a GitHub issue from a message, we write it ourselves and leave out your email address.',
        ],
      },
      tracking: {
        heading: 'Page views, cookies and tracking',
        paragraphs: [
          'We count page views without knowing who you are: one count each time a page is opened, with no identifier and no record of the page you came from.',
          'Like most websites, our hosting keeps server logs that include your IP address and browser type. We use them only to keep the site running and to spot abuse, and they are deleted after 30 days.',
          'This site uses no cookies, no analytics services and no tracking. The Light and Dark switch remembers your choice in your own browser only; it is never sent to us.',
        ],
      },
      responsible: {
        heading: 'Who is responsible for privacy',
        // `contactLink` is the words that link to the Contact us page.
        before:
          "Under Québec's Law 25, the person responsible for privacy on this site is the ",
        role: 'site owner',
        after: '. You can reach the site owner through the ',
        contactLink: 'Contact us form',
        end: '.',
      },
    },
  },
  // The page that compares every province: /compare-provinces/ (copy thread, compare-provinces-copy-final.md).
  comparePage: {
    heading: (year: number) =>
      `Compare take-home pay and tax across provinces, ${year.toString()}`,
    title: (year: number) =>
      `Compare take-home pay and tax across provinces, ${year.toString()}`,
    description: (year: number) =>
      `Compare take-home pay, tax and contributions across provinces at a salary you choose. Estimates for ${year.toString()}, for a single person whose only income is a salary.`,
    breadcrumb: 'Compare provinces',
    sectionHeading: 'Compare by salary',
    intro: `Pick a salary and see how the provinces compare. The provinces are always listed with the lowest tax and contributions first, whichever of the three figures you compare. Every bar is this site's own estimate for a single person whose only income is a salary.`,
    linksLead: 'See a province in detail:',
    linksHeading: 'Provinces',
  },
  ratesPage: {
    // What a cause form is called on a "Caused by" chip.
    causes: {
      t1: 'Form T1',
      on428: 'Form ON428',
      on428a: 'Schedule ON428-A',
      ab428: 'Form AB428',
      sk428: 'Form SK428',
      bc428: 'Form BC428',
      mb428: 'Form MB428',
      mb428a: 'Schedule MB428-A',
      nl428: 'Form NL428',
      nb428: 'Form NB428',
      ns428: 'Form NS428',
      pe428: 'Form PE428',
      yt428: 'Form YT428',
      nt428: 'Form NT428',
      nu428: 'Form NU428',
      t2204: 'Form T2204',
      schedule8: 'Schedule 8',
      tp1: 'Form TP-1',
      scheduleU: 'Schedule U',
      scheduleK: 'Schedule K',
      workChart201: 'Work Chart 201',
      workChart401: 'Work Chart 401',
    },
    chartHeading: 'Your tax rates at every salary',
    countedHeading: 'What is counted',
    jumpLabel: 'Jump to:',
    othersHeading: 'Tax rates by salary in other provinces',
    otherLink: (province: string) => `${province} tax rates by salary`,
    // The phrase in the basis paragraph that links to the Methodology page.
    creditsPhrase: 'credits paid to you when you file',
    marginal: 'Marginal rate',
    average: 'Average rate',
    salaryAxis: 'Salary before tax',
    percent: 'Percent',
    hint: 'Hover or tap the chart to read a salary.',
    readout: (salary: string, marginal: string, average: string) =>
      `At ${salary}: marginal rate ${marginal}, average rate ${average}`,
    linkToSalary: 'Link to this salary',
    sliderLabel: 'Show salaries up to',
    sliderValueText: (salary: string) => `Salaries up to ${salary}`,
    // The words near the top of the plot where the Employment Insurance band leaves it: its rate and the salaries it runs from and to.
    topNote: (rate: string, from: string, to: string) =>
      `Off the top: ${rate} from ${from} to ${to}`,
    chartLabel: (from: string, to: string) =>
      `Line chart: marginal rate and average rate against salary, from ${from} to ${to}. The same figures are in the table below the chart.`,
    tableShow: 'Show the figures as a table',
    tableHide: 'Hide the table',
    tableCaption: (place: string, year: number, count: number) =>
      `Rates by salary, ${place}, ${year.toString()}: all ${count.toString()} figures behind the chart`,
    salaryHeader: 'Salary',
    marginalHeader: 'Marginal rate',
    averageHeader: 'Average rate',
    causedBy: 'Caused by:',
    howToRead: 'How to read these salaries',
    notesHeading: 'What moves the rate, by salary',
    bracketsHeading: 'Brackets by salary',
  },
  fold: {
    more: 'See more',
    less: 'See less',
  },
  formPage: {
    contents: 'On this page',
    permalink: (heading: string) => `Link to ${heading}`,
    notice: (year: number, salary: string) =>
      `Our calculator follows the published form. It is made for a single person whose only income is a salary. This page covers only the lines it uses, with figures from the ${year.toString()} form. Examples use a ${salary} salary. This is an estimate, not tax advice.`,
    example: (salary: string) => `At ${salary}`,
    related: 'Related',
    hub: (place: string, withSalaries = true) =>
      withSalaries ? `${place} forms and salary pages` : `${place} forms`,
    salaryExample: (salary: string) => `See a ${salary} example`,
    // Federal pages show the Ontario example; Ontario is the province the figures use.
    federalSalaryExample: (salary: string) =>
      `See an Ontario ${salary} example`,
  },
  summaryHeading: 'About this estimate',
  themeLabel: 'Theme',
  themeLight: 'Light',
  themeDark: 'Dark',
  starLink: 'Star the engine on GitHub',
  starNote:
    'The calculations are open source. A star helps other people find it.',
  // Shown only when the API response carries no unit.
  fallbackUnit: {
    name: 'fallback',
    placement: 'before',
    singular: '$',
    plural: '$',
    spaced: false,
    as_percentage: false,
  } as const,
  payPeriod: {
    legend: 'Show amounts',
    weekly: 'Weekly',
    biweekly: 'Bi-weekly',
    monthly: 'Monthly',
    annually: 'Annually',
  },
  form: {
    place: 'Where do you work?',
    year: 'Tax year',
    salary: 'Yearly salary (before tax)',
    salaryHint: (whole: string, cents: string) =>
      `For example ${whole} or ${cents}`,
    calculate: 'Calculate',
    calculating: 'Calculating…',
    comingSoon: 'Coming Soon',
    loadingPlaces: 'Loading places…',
    placesFailed: 'Could not load the list of places. Please reload the page.',
    salaryEmpty: 'Enter your yearly salary.',
    salaryInvalid:
      'Enter the salary as a plain number with up to two decimals, like 70000 or 70000.50.',
    salaryZero: 'Enter a salary above zero.',
  },
  // Optional questions under the form. Every answer may be left blank.
  optionalQuestions: {
    toggle: 'Make it more accurate (optional)',
    // Opens a long explanation under a question.
    moreHelp: 'More about this question',
    intro: 'You can leave any question blank.',
    personalHeading: 'About you',
    familyHeading: 'Your family',
    homeHeading: 'Your home',
    savingsHeading: 'Your registered savings',
    birthYear: {
      label: 'Year you were born',
      hint: 'Used for the tax credit for people 65 or older at the end of the year, and for pension plan payments, which start the month after you turn 18 and stop after the month you turn 70.',
      invalid: 'Enter the year you were born as four digits, like 1958.',
      outOfRange: (taxYear: number) =>
        `Enter a year from 1900 to ${String(taxYear)}.`,
    },
    birthMonth: {
      label: 'Month you were born',
      hint: 'Enter 1 for January up to 12 for December. Pension plan payments start the month after you turn 18. Where the plan has an age 70 stop, they end after the month you turn 70. So the month you were born changes how many months of payments count this year. Needed to work out your result.',
      invalid: 'Enter the month you were born as a number from 1 to 12.',
    },
    // Yes or no questions; an answer is sent as 1 or 0, unanswered is not sent.
    yesNoInvalid: 'Choose Yes or No.',
    spouse: {
      label: (taxYear: number) =>
        `Did you have a spouse or common-law partner on December 31, ${String(taxYear)}, or did your partner die during ${String(taxYear)}?`,
      hint: 'Answer Yes if you were married or common-law on December 31 and were not separated for 90 days or more, including December 31, because the relationship broke down. Also answer Yes if your spouse or common-law partner died during the year. It sets your partner-related credits and, if you were under 19, your age-based credits. If you answer Yes because your partner was alive on December 31, you can also give your partner’s income below.',
    },
    parent: {
      label: 'Are you a parent?',
      hint: 'Answer Yes if you are a parent of a child, whatever your own age. For the Canada workers benefit, a child also includes your spouse or common-law partner’s child. It also includes a person in your custody and control who was wholly dependent on you for support. And it includes a child you lived with and cared for under a kinship or close relationship program, unless you get the Children’s Special Allowance for them. A Yes counts you as a parent for credits that depend on it, such as the Canada workers benefit and some provincial credits, and shows the questions about your children below.',
    },
    // Family questions. The two partner incomes show only after Yes to the partner question above.
    partnerNetIncome: {
      label: (taxYear: number) =>
        `Your partner’s income for ${String(taxYear)}, after deductions`,
      hint: 'Their income for the whole year, in dollars, after deductions such as retirement savings. It is the net income on their tax return. If they did not file, give what it would have been. A loss can start with a minus sign. Enter 0 if they had no income. If you were living together on December 31, use their income for the whole year, even if you were apart for part of it. If they are temporarily outside Canada but still a resident of Canada, give their income from all countries. The partner amount applies only if you supported them, and only one of you can claim it. Needed to work out your result.',
      invalid:
        'Enter your partner’s income in dollars as a plain number with up to two decimals, like 15000 or 15000.50. A loss can start with a minus sign.',
    },
    partnerWorkingIncome: {
      label: (taxYear: number) =>
        `Your partner’s working income for ${String(taxYear)}`,
      hint: 'Counted only if your partner lived with you on December 31 and was a resident of Canada all year. It does not count if they were a full-time student for more than 13 weeks (unless you had an eligible dependant), in prison for 90 days or more, or exempt from tax as a foreign officer. In dollars: wages and other employment income, taxable scholarships and bursaries, and profit from self-employment (not losses). Leave out investment, pension and benefit income. Income earned on a reserve that is tax-exempt can be included, but only if you include yours. Used for the Canada workers benefit, which is paid on top of your take-home. Needed to work out your result. Enter 0 if they had none.',
      invalid:
        'Enter your partner’s working income as an amount of zero or more.',
    },
    // Québec's work premium counts less of the partner's income than the shared hint lists.
    partnerWorkingIncomeQuebec: {
      hint: 'Counted only if your partner lived with you on December 31 and was a resident of Canada all year. It does not count if they were a full-time student for more than 13 weeks (unless you had an eligible dependant), in prison for 90 days or more, or exempt from tax as a foreign officer. In dollars: wages and other employment income, and profit from self-employment (not losses). Leave out scholarships, bursaries, tax-exempt income earned on a reserve, and investment, pension and benefit income. Used for the Canada workers benefit and the Québec work premium, which are paid on top of your take-home. Needed to work out your result. Enter 0 if they had none.',
    },
    // Asked only after Yes to the partner question above. Yes is sent as 1; unanswered counts as Yes.
    partnerLivedWith: {
      label: (taxYear: number) =>
        `Throughout ${String(taxYear)}, were you living with your partner, supporting them, or being supported by them?`,
      hint: 'Answer No if, at any point in the year, none of these was true: you were living with your spouse or common-law partner, you were supporting them, or they were supporting you. Otherwise answer Yes. It is one of the conditions for the amount for an eligible dependant. Leave blank to count it as Yes.',
    },
    // Québec only: asked right after the partner's income, and needed before the answer can be worked out.
    partnerQuebecIncome: {
      label: (taxYear: number) =>
        `Your partner’s net income for ${String(taxYear)} on their Québec return`,
      hint: 'Their net income for the whole year on their Québec tax return, after deductions. If they did not file, work out what it would have been; it is usually close to their income above, and it is never below 0. Enter 0 if they had no income. Needed to work out your Québec credits that depend on your family income.',
      invalid:
        'Enter your partner’s Québec income as an amount of zero or more, like 15000 or 15000.50.',
    },
    // A box the answer cannot be worked out without.
    requiredBox: 'Answer this question to see your result.',
    // Savings: contributions the person made. Savings means money put into registered savings accounts (RRSP, FHSA), never tax saved. It comes out of take-home; the tax deduction it earns lowers what is taken off.
    rrspContributions: {
      label: (taxYear: number) =>
        `RRSP contributions you made in ${String(taxYear)}, after the first 60 days of the year`,
      hint: (taxYear: number) =>
        `Money you put into your own RRSP, or your spouse’s or common-law partner’s (a spousal RRSP), in dollars. Contributions made in the first 60 days of ${String(taxYear)} go on your ${String(taxYear - 1)} return, so leave them out. Put contributions made in the first 60 days of ${String(taxYear + 1)} in the next question. Money put into a registered savings account like this is what we call Savings: we do not count it as spent, but it comes out of your take-home and shows as its own amount called Savings. It also gives you a tax deduction, up to your RRSP deduction limit, and that lowers what is taken off. Leave blank for none.`,
      invalid:
        'Enter the contributions as an amount of zero or more, like 3000 or 3000.50.',
    },
    rrspContributionsEarly: {
      label: (taxYear: number) =>
        `RRSP contributions you made in the first 60 days of ${String(taxYear + 1)}`,
      hint: (taxYear: number) =>
        `The first 60 days of ${String(taxYear + 1)} count for ${String(taxYear)}. Enter what you put into your own or your spouse’s or common-law partner’s RRSP in that time, even if you are not sure you will deduct it this year. Same rules as the question above. Like the rest of your RRSP contributions, it counts as Savings, the money you put into registered savings accounts, and comes out of your take-home. Leave blank for none.`,
      invalid:
        'Enter the contributions as an amount of zero or more, like 3000 or 3000.50.',
    },
    rrspLimit: {
      label: (taxYear: number) =>
        `Your RRSP deduction limit for ${String(taxYear)}`,
      hint: () =>
        'It is printed on your latest notice of assessment from the Canada Revenue Agency. If you leave it blank, we assume your contributions fit and deduct everything you entered above.',
      invalid:
        'Enter your RRSP deduction limit as an amount of zero or more, like 12000 or 12000.50.',
    },
    fhsaContributions: {
      label: (taxYear: number) =>
        `FHSA contributions you made in ${String(taxYear)}`,
      hint: () =>
        'The total put into your first home savings accounts during the year, in dollars. It is on the tax slip your bank sends you for the account. We work out how much you can deduct from that. Money put into a registered savings account like this is what we call Savings: we do not count it as spent, but it comes out of your take-home and shows as its own amount called Savings. It also gives you a tax deduction, up to your limit, and that lowers what is taken off. Leave blank for none.',
      invalid:
        'Enter the contributions as an amount of zero or more, like 8000 or 8000.50.',
    },
    children: {
      label: (taxYear: number) =>
        `How many dependent children did you have in ${String(taxYear)}?`,
      hint: 'Children of yours, or of your spouse or common-law partner, who lived with you, were 18 or younger on December 31, and had no spouse of their own. The age rule differs a little by province. Count only children you can claim on your province or territory form. No one else can claim them. With a partner, only one of you can claim. Do not count a child you get the Children’s Special Allowance for. If you answered Yes to the single parent question, still include that child in this number: where your province’s form leaves that child out, we take them off for you. Leave blank for none.',
      invalid: 'Enter a whole number of children, like 0, 1 or 2.',
    },
    // Québec: two counts of children for the solidarity tax credit, which is paid on top of take-home.
    solidarityChildren: {
      label: (taxYear: number) =>
        `How many children under 18 on December 31, ${String(taxYear)}, are not in shared custody?`,
      hint: 'Count each child under 18 for whom you or your spouse or common-law partner received the Family Allowance, which Retraite Québec pays. Children in shared custody go in the next question. Used for the solidarity tax credit, which is paid on top of your take-home. Leave blank for none.',
      invalid: 'Enter a whole number of children, like 0, 1 or 2.',
    },
    solidaritySharedCustody: {
      label: (taxYear: number) =>
        `How many children under 18 on December 31, ${String(taxYear)}, are in shared custody?`,
      hint: 'Count each child under 18 for whom you or your spouse or common-law partner received the Family Allowance and who are in shared custody. Do not count them in the question above. Used for the solidarity tax credit, which is paid on top of your take-home. Leave blank for none.',
      invalid: 'Enter a whole number of children, like 0, 1 or 2.',
    },
    singleParentChild: {
      label: (taxYear: number) =>
        `Single parent: did a child under 18 live with you and depend on you in ${String(taxYear)}?`,
      hint: 'A Yes claims one child as your eligible dependant, even if you have several. This is for parents with no partner, or a partner you were not living with, supporting, or being supported by. You supported the child and lived with them in a home you pay for (a visit does not count). You usually cannot claim if you had to pay child support for them, or if someone else claims them. Only one person in a household can claim, even with several children, and not together with a partner amount. We assume the child had no income of their own.',
    },
    // Nunavut: the cost of living supplement for single parents goes by custody, at any time in the year.
    childCustody: {
      label: (taxYear: number) =>
        `At any time in ${String(taxYear)} while you were single, or living apart because your relationship broke down, did you have custody of a child at least half the time?`,
      hint: 'The child was under 18, or was 18 or older and depended on you because of a mental or physical impairment. Shared custody counts when the child was with you at least half the time. Used for the Nunavut cost of living credit for single parents, which is paid on top of your take-home.',
    },
    singleAtAnyTime: {
      label: (taxYear: number) =>
        `Were you single, or living apart because your relationship broke down, at any time in ${String(taxYear)}?`,
      hint: 'Answer Yes if this was true for any part of the year, even if you had a spouse or common-law partner on December 31. Used for the Nunavut cost of living credit for single parents.',
    },
    // Québec: yes or no questions on the children who count for two payments made on top of take-home.
    eligibleDependant: {
      label: (taxYear: number) =>
        `Did you have a child under 19 who lived with you on December 31, ${String(taxYear)}?`,
      hint: 'A child of yours, or of your spouse or common-law partner, who was under 19 and lived with you on December 31. The child must not be entitled to the Canada workers benefit themselves. Used for the Canada workers benefit, which is paid on top of your take-home.',
    },
    designatedChild: {
      label: (taxYear: number) =>
        `Did you have a child who counted as your dependent child in ${String(taxYear)}?`,
      hint: 'A child of yours, or of your spouse or common-law partner, on December 31 who got the Family Allowance for December. Also a child who was a full-time student and counts as your dependant, or who was under 18, lived with you, had no child of their own at home and was not an emancipated minor. We assume you had no spouse or common-law partner. Used for Québec’s work premium, which is paid on top of your take-home.',
    },
    rentMonths: {
      label: (taxYear: number) => `Months you paid rent in ${String(taxYear)}`,
      hint: 'Leave blank if you did not rent. You need at least 6 months of rent paid to someone you are not related to.',
      invalid: 'Enter a whole number of months from 0 to 12.',
    },
    // The home questions: each is Yes / No and Yes shows its boxes. Manitoba asks rent and own, British Columbia only rent.
    home: {
      rent: (taxYear: number) =>
        `Did you rent your home in ${String(taxYear)}?`,
      own: (taxYear: number) => `Did you own your home in ${String(taxYear)}?`,
      yes: 'Yes',
      no: 'No',
      clear: 'Clear answer',
    },
    rentMonthsManitoba: {
      hint: 'Leave blank if you did not rent. Count a month only if you qualified and lived there for more than half of it. Do not count a month if you shared the home with its owner or also claimed it as an owner. If you rented more than one home, add the months together. Only one person can claim a home for a month. Without the months, no rent credit is counted.',
    },
    rentPaid: {
      label: (taxYear: number) => `Rent you paid in ${String(taxYear)}`,
      hint: 'The total rent you paid for your home in Manitoba, in dollars. If you rented more than one home, add them up. In a personal care home, enter half of the daily fees you did not claim as a medical expense. Leave blank if you did not rent. Give the months too, or no rent credit is counted.',
    },
    schoolTaxes: {
      label: (taxYear: number) =>
        `School taxes for your home in ${String(taxYear)}`,
      hint: 'The school taxes on your property tax statement, in dollars, minus the advance shown there, if any, or minus the credit added to your tax account for a late designation of your principal residence. Enter that advance in the next question. If part of the property is farm or business, use only the part for your home. If you owned two homes in the year, include only the taxes for the time you lived in each. If you own a mobile home, other amounts may apply. Leave blank if you did not own your principal residence. If you have a spouse or common-law partner, only one of you can claim for the same home. Give the days too, or no homeowner credit is counted.',
    },
    taxAdvance: {
      label: 'Homeowners credit advance on your property tax statement',
      hint: 'The advance shown on your statement, in dollars, or the credit added to your tax account for a late designation of your principal residence. If you owned the home for only part of the year, enter only the part for the time you owned it. If you got advances on more than one home, add those parts together. Leave blank if you did not get one.',
    },
    daysAtAddress: {
      label: (taxYear: number) =>
        `Days in ${String(taxYear)} that you qualified for the homeowners credit`,
      hint: 'The number of days in the year you qualified for this home. If you owned more than one home, add up the days for each. Without the days, no homeowner credit is counted.',
      invalid: (maxDays: number) =>
        `Enter a whole number of days from 1 to ${String(maxDays)}.`,
    },
    amountInvalid:
      'Enter the amount in dollars as a plain number with up to two decimals, like 1200 or 1200.50.',
    amountNegative: 'Enter an amount of zero or more.',
    territoryDays: {
      label: (taxYear: number) =>
        `Days you lived in the territory in ${String(taxYear)}`,
      hint: 'Leave blank for the whole year. Whatever you enter, we assume you lived there in a home of your own, rented is fine, and that no one else in your household claims the northern residents deduction for it.',
      invalid: (maxDays: number) =>
        `Enter a whole number of days from 1 to ${String(maxDays)}.`,
    },
    basedOn: {
      lead: 'Based on:',
      rentPaid: (amount: string) => `rent paid ${amount}`,
      schoolTaxes: (amount: string) => `school taxes ${amount}`,
      creditAdvance: (amount: string) => `credit advance ${amount}`,
      daysAtAddress: (days: number) =>
        days === 1
          ? 'lived in your home 1 day'
          : `lived in your home ${String(days)} days`,
      born: (year: string) => `born ${year}`,
      monthNames: [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
      ],
      bornMonth: (month: number) =>
        `born in ${strings.optionalQuestions.basedOn.monthNames[month - 1] ?? ''}`,
      spouse: (yes: boolean) =>
        yes ? 'with a spouse or partner' : 'no spouse or partner',
      eligibleDependant: (yes: boolean) =>
        yes ? 'a child under 19 lived with you' : 'no child under 19 at home',
      designatedChild: (yes: boolean) =>
        yes ? 'a dependent child' : 'no dependent child',
      parent: (yes: boolean) => (yes ? 'a parent' : 'not a parent'),
      partnerLivedWith: (yes: boolean) =>
        yes
          ? 'living with, supporting or supported by your partner'
          : 'at some point, none of living with, supporting or being supported by your partner',
      partnerNetIncome: (amount: string) => `partner’s income ${amount}`,
      partnerWorkingIncome: (amount: string) =>
        `partner’s working income ${amount}`,
      partnerQuebecIncome: (amount: string) =>
        `partner’s Québec income ${amount}`,
      rrspContributions: (amount: string) => `RRSP contributions ${amount}`,
      rrspContributionsEarly: (amount: string) =>
        `RRSP contributions early next year ${amount}`,
      rrspLimit: (amount: string) => `RRSP deduction limit ${amount}`,
      fhsaContributions: (amount: string) => `FHSA contributions ${amount}`,
      children: (count: number) =>
        count === 1
          ? '1 dependent child'
          : `${String(count)} dependent children`,
      solidarityChildren: (count: number) =>
        count === 1
          ? '1 child under 18, not in shared custody'
          : `${String(count)} children under 18, not in shared custody`,
      solidaritySharedCustodyChildren: (count: number) =>
        count === 1
          ? '1 child in shared custody'
          : `${String(count)} children in shared custody`,
      childCustody: (yes: boolean) =>
        yes ? 'custody of a child' : 'no custody of a child',
      singleAtAnyTime: (yes: boolean) =>
        yes ? 'single for part of the year' : 'not single during the year',
      singleParentChild: (yes: boolean) =>
        yes ? 'a dependent child lived with you' : 'no dependent child at home',
      rentMonths: (months: number) =>
        months === 1
          ? 'rent paid for 1 month'
          : `rent paid for ${String(months)} months`,
      territoryDays: (days: number) =>
        days === 1
          ? 'lived in the territory 1 day'
          : `lived in the territory ${String(days)} days`,
      back: 'Back to salary only',
    },
    // Headings for the lists of money paid on top of take-home. The return
    // benefits and other benefits lists both use these words.
    paid: {
      returnBenefits: {
        heading: 'Paid to you when you file',
        note: 'Not part of take-home. These credits come off the tax you owe when you file. If they are more than the tax you owe, the rest comes back to you as a refund.',
      },
      otherBenefits: {
        heading: 'Other benefits you may get',
        note: 'Not part of take-home. These benefits are worked out from your tax return, so you need to file one to get them.',
      },
      rentCreditNote:
        'A rent credit does not change your take-home. It comes off the tax you owe when you file, and any extra is refunded to you.',
    },
  },
  // The credits and benefits card under the take-home card. Amounts are yearly
  // and are not counted in take-home.
  benefitsCard: {
    heading: 'Credits and benefits you can claim',
    yearlyNote:
      'Yearly amounts. They are not counted in your take-home, and the pay-period switch does not change them.',
    returnSection: 'Claimed on your return',
    otherSection: 'Paid to you separately, not with your refund',
    total: 'Total',
    zeroDisclosure: 'No amount for you in these',
    allZero:
      'Checked for credits and benefits you can claim: $0 at this salary',
    rows: {
      canadaWorkersBenefit: {
        name: 'Canada workers benefit',
        claimed: 'Claimed with Schedule 6',
      },
      provincialCredits: {
        name: 'Provincial or territorial credits',
        claimed:
          'Claimed on your province or territory credit form, filed with your return',
      },
      quebecWorkPremium: {
        name: 'Québec work premium',
        claimed:
          'Claimed on your Québec return. Schedule P makes sure you get the full amount',
      },
      quebecSolidarity: {
        name: 'Québec solidarity tax credit',
        claimed:
          'Claimed with Schedule D, and you must be registered for direct deposit. Revenu Québec pays it monthly, four times a year or once a year.',
      },
      medicalExpenseSupplement: {
        name: 'Medical expense supplement',
        claimed:
          'Worked out for you when you file your federal return. You may be able to claim it if you claimed medical expenses, were 18 or older at the end of the year, lived in Canada all year, earned enough money from work, and have a low family income.',
      },
    },
  },
  answer: {
    heading: 'Your estimate',
    label: {
      weekly: 'Estimated take-home each week',
      biweekly: 'Estimated take-home every two weeks',
      monthly: 'Estimated take-home each month',
      annually: 'Estimated take-home each year',
    },
    outOf: (salary: string, place: string, year: number) =>
      `out of ${salary}, ${place}, ${String(year)}`,
    salary: 'Salary before tax',
    takeHomeRow: 'Take-home',
    savings: {
      name: 'Savings (RRSP and FHSA)',
      help: 'Money you put into registered savings accounts: an RRSP (yours, or your spouse’s or common-law partner’s) and your first home savings account (FHSA). We do not count it as spent, but it comes out of your take-home. This is not tax saved. The tax deduction these contributions give you, up to your limits, is already taken into account in what is taken off.',
    },
    takenOff: {
      name: 'Taken off (tax and payroll deductions)',
      help: 'Income tax, Canada Pension Plan and Employment Insurance added together.',
    },
    averageRate: {
      name: 'Average rate',
      help: 'Income tax, Canada Pension Plan and Employment Insurance, divided by your salary. It is the share of your salary that comes off.',
    },
    marginalRate: {
      name: 'Marginal rate',
      help: 'Of your next dollar of salary, the share that goes to income tax, Canada Pension Plan and Employment Insurance, counting any surtax or health premium.',
    },
    estimateNote:
      'This is an estimate for a single yearly salary. Your own situation may differ.',
  },
  // Per-page wording for the pre-built salary pages and the live page heading.
  // Place and year come from the API's list and the request, never from code.
  pageText: {
    title: (salary: string, place: string, year: number) =>
      `${salary} After Tax in ${place} (${String(year)} Take-Home Pay)`,
    // Used only when the title above would reach the length limit (a long place name).
    shortTitle: (salary: string, place: string, year: number) =>
      `${salary} After Tax in ${place} (${String(year)})`,
    description: (
      salary: string,
      place: string,
      year: number,
      takeHome: string,
    ) =>
      `On a ${salary} salary in ${place} in ${String(year)}, you take home an estimated ${takeHome} a year after income tax, pension and Employment Insurance.`,
    heading: (salary: string, place: string, year: number) =>
      `${salary} After Tax in ${place} (${String(year)} Take-Home Pay)`,
    paragraph: (
      salary: string,
      place: string,
      year: number,
      takeHome: string,
      takenOff: string,
      averageRate: string,
      marginalRate: string,
    ) =>
      `On a salary of ${salary} in ${place} in ${String(year)}, this estimate puts your take-home at ${takeHome} for the year. ${takenOff} is taken off for income tax, Canada Pension Plan and Employment Insurance. Your average rate is ${averageRate}, and your marginal rate is ${marginalRate}: the share of your next dollar of salary that goes to income tax, Canada Pension Plan and Employment Insurance. It is an estimate for a single person, not tax advice.`,
  },
  // Navigation between the pre-built salary pages; amounts come from displayMoney.
  salaryLinks: {
    label: 'More salaries',
    previous: (salary: string, takeHome: string) =>
      `Previous: ${salary} salary, ${takeHome} take-home a year`,
    next: (salary: string, takeHome: string) =>
      `Next: ${salary} salary, ${takeHome} take-home a year`,
    other: (salary: string, takeHome: string) =>
      `${salary} salary, ${takeHome} take-home a year`,
    calculator: 'Back to the calculator',
    others: 'Other salaries',
  },
  learnMore: {
    label: 'Learn more about this estimate',
    form: (name: string) => `What is ${name}?`,
  },
  // The links to a province's rates page, worded by the copy thread (rates-page final copy, "Link lines").
  ratesLink: {
    // A hub's one line: the link, then the rest of the sentence.
    hubLink: (place: string) =>
      `Marginal and average tax rate by salary in ${place}`,
    hubRest:
      ': how much of each extra dollar goes to tax, and what causes every step, from $0 to $500,000.',
    // A salary page's one line: the words, then the link.
    salaryLead: 'See how the rate changes with salary:',
    salaryLink: (place: string) => `${place} tax rates by salary`,
    salaryRest: '.',
  },
  // The hub's one line that points at the compare page (copy thread).
  compareLink: {
    lead: 'Compare take-home pay, tax and contributions, and the average tax rate across the provinces we cover: ',
    rest: '.',
    // A salary page's one line: the words with the page's own salary, then the link to the compare page (its heading, with the year), then a full stop.
    salaryLead: (salary: string) =>
      `See how a ${salary} salary compares across the provinces:`,
    salaryRest: '.',
  },
  breakdown: {
    toggle: 'Show how this was worked out',
    helpButton: (name: string) => `What is ${name}?`,
  },
  advanced: {
    toggle: 'Advanced view: every line from the tax forms',
    note: 'Advanced view shows yearly amounts, as printed on the forms.',
    lineCount: (count: number) =>
      count === 1 ? '1 line' : `${String(count)} lines`,
    formLink: 'What is this form?',
    reference: 'Form reference',
    noDetail: 'The service gave no further detail for this line.',
    lineNumber: (reference: string) => `Line ${reference}`,
    noAmount: '—',
    noAmountSpoken: 'No amount',
  },
  errors: {
    salaryRejected:
      'The service did not accept this salary. Enter it as a plain number, like 70000 or 70000.50.',
    rejected:
      'The service could not calculate an estimate for these details. Please check them and try again.',
    tooManyRequests:
      'Too many requests right now. Please wait a moment and try again.',
    serverProblem:
      'The service had a problem and could not calculate your estimate. Please try again in a moment.',
    unreachable:
      'Could not reach the service. Please check your connection and try again.',
    timeout: 'The service took too long to answer. Please try again.',
    unknown: 'Something went wrong. Please try again.',
  },
  adapters: {
    caFederal: {
      groups: {
        pension: 'Pension',
        ei: 'Employment Insurance',
        incomeTax: 'Income tax',
      },
      cpp: {
        name: 'Canada Pension Plan',
        help: 'Your contribution to the Canada Pension Plan (the regular contribution, plus the extra enhanced part up to the first yearly ceiling), taken off your pay for a pension when you retire.',
      },
      cpp2: {
        name: 'Canada Pension Plan, second additional contribution',
        help: (zero: string) =>
          `An extra Canada Pension Plan contribution on earnings above the first yearly ceiling. It is ${zero} if your pay is below that ceiling.`,
      },
      ei: {
        name: 'Employment Insurance',
        help: 'Your Employment Insurance premium, taken off your pay to cover benefits if you lose your job.',
      },
      eiRefundedNote: (salary: string) =>
        `On a salary of ${salary} the premium is refunded when you file, so none is counted in this estimate. A pay slip would still show it withheld during the year, and it comes back at tax time.`,
      federalTax: {
        name: 'Federal income tax',
        help: 'Income tax owed to the federal government after the federal credits that apply to you.',
      },
      totalTakenOff: {
        name: 'Total taken off',
        help: 'Income tax, Canada Pension Plan and Employment Insurance added together. Your salary minus this, minus any Savings (money you put into your RRSP or FHSA), is your estimated take-home pay.',
      },
    },
    caOn: {
      cpp2Zero: '$0.00',
      ontarioTax: {
        name: 'Ontario income tax',
        help: 'Income tax owed to Ontario, including the Ontario Health Premium, after the Ontario credits that apply to you.',
      },
      totalTax: {
        name: 'Total income tax',
        help: 'Federal and Ontario income tax added together.',
      },
    },
    caAb: {
      cpp2Zero: 'nothing',
      albertaTax: {
        name: 'Alberta income tax',
        help: 'Income tax owed to Alberta after the Alberta credits that apply to you.',
      },
      totalTax: {
        name: 'Total income tax',
        help: 'Federal and Alberta income tax added together.',
      },
    },
    caBc: {
      cpp2Zero: 'nothing',
      britishColumbiaTax: {
        name: 'British Columbia income tax',
        help: 'Income tax owed to British Columbia after the British Columbia credits that apply to you.',
      },
      totalTax: {
        name: 'Total income tax',
        help: 'Federal and British Columbia income tax added together.',
      },
    },
    caSk: {
      cpp2Zero: 'nothing',
      saskatchewanTax: {
        name: 'Saskatchewan income tax',
        help: 'Income tax owed to Saskatchewan after the Saskatchewan credits that apply to you.',
      },
      totalTax: {
        name: 'Total income tax',
        help: 'Federal and Saskatchewan income tax added together.',
      },
    },
    caMb: {
      cpp2Zero: 'nothing',
      manitobaTax: {
        name: 'Manitoba income tax',
        help: 'Income tax owed to Manitoba after the Manitoba credits that apply to you.',
      },
      totalTax: {
        name: 'Total income tax',
        help: 'Federal and Manitoba income tax added together.',
      },
    },
    caQc: {
      // The engine's Schedule 8 is the Canada Pension Plan form; for a Québec filer it is the QPP form, so its title is ours.
      schedule8Title: 'Schedule 8: Québec Pension Plan Contributions',
      // Engine text rewritten for Québec. The order matters: the exemption label goes before the plan's name.
      rewrite: {
        province: { from: 'Quebec', to: 'Québec' },
        exemption: {
          from: 'Canada Pension Plan exemption',
          to: 'basic exemption',
        },
        plan: { from: 'Canada Pension Plan', to: 'Québec Pension Plan' },
        planAcronym: { from: 'CPP', to: 'QPP' },
      },
      groups: {
        pension: 'Québec Pension Plan',
        ei: 'Employment Insurance',
        parentalInsurance: 'Québec Parental Insurance Plan',
        incomeTax: 'Income tax',
        drugPremium: 'Prescription drug insurance premium',
      },
      qpp: {
        name: 'Québec Pension Plan',
        help: 'Your contribution to the Québec Pension Plan, taken off your pay to build your pension. It has a base part and an extra, or enhanced, part. Both are charged on pay above a small starting amount, up to the first yearly limit.',
      },
      qpp2: {
        name: 'Québec Pension Plan, second additional contribution',
        help: (zero: string) =>
          `An extra Québec Pension Plan contribution on pay between the first yearly limit and a higher second limit. It is ${zero} if your pay is below the first limit.`,
      },
      zero: 'nothing',
      // Quebec words what is taken off itself: the card's help texts and the page's description and paragraph.
      wording: {
        answer: {
          takenOff:
            'Income tax after the Québec abatement, Québec Pension Plan, Employment Insurance, Québec Parental Insurance Plan premiums and the drug insurance premium added together.',
          averageRate:
            'Income tax, Québec Pension Plan, Employment Insurance, parental insurance and drug insurance premiums, divided by your salary.',
          marginalRate:
            'Of your next dollar, the share that goes to income tax, Québec Pension Plan, Employment Insurance, parental insurance and drug insurance premiums.',
        },
        pageText: {
          description: (
            salary: string,
            place: string,
            year: number,
            takeHome: string,
          ) =>
            `On a ${salary} salary in ${place} in ${String(year)}, you take home an estimated ${takeHome} a year after income tax, pension, parental insurance, EI and the drug premium.`,
          paragraph: (
            salary: string,
            place: string,
            year: number,
            takeHome: string,
            takenOff: string,
            averageRate: string,
            marginalRate: string,
          ) =>
            `On a salary of ${salary} in ${place} in ${String(year)}, this estimate puts your take-home at ${takeHome} for the year. ${takenOff} is taken off for income tax, Québec Pension Plan, Québec Parental Insurance Plan premiums, Employment Insurance and the premium for Québec’s prescription drug insurance plan. Your average rate is ${averageRate}, and your marginal rate is ${marginalRate}: the share of your next dollar of salary that goes to income tax, Québec Pension Plan, Employment Insurance, Québec Parental Insurance Plan premiums and the drug insurance premium. It is an estimate for a single person, not tax advice.`,
        },
      },
      qpip: {
        name: 'Québec Parental Insurance Plan',
        help: 'Your Québec Parental Insurance Plan premium, taken off your pay to cover benefits when you have or adopt a child. You pay none if your pay for the year is below a set amount. Above it, the premium is charged on all your pay, up to a yearly limit.',
      },
      ei: {
        name: 'Employment Insurance',
        help: 'Your Employment Insurance premium at the lower Québec rate, taken off your pay to cover benefits if you lose your job. None is counted if your pay is below a set amount.',
      },
      federalTax: {
        name: 'Federal income tax after the Québec abatement',
        help: 'Federal income tax after the federal credits that apply to you, less the Québec abatement, a credit worked out as a share of that tax, for people who live in Québec.',
      },
      quebecTax: {
        name: 'Québec income tax',
        help: 'Income tax owed to Québec on your Québec return, after the Québec credits that apply to you.',
      },
      drugPremium: {
        name: 'Prescription drug insurance premium',
        help: 'The yearly premium for Québec’s public prescription drug insurance plan, paid on your Québec return if you are not in a group drug plan, usually one through work. It rises with your income up to a yearly maximum. We assume you are not in a group plan.',
      },
      totalTax: {
        name: 'Total income tax',
        help: 'Federal income tax after the abatement and Québec income tax added together.',
      },
      totalTakenOff: {
        name: 'Total taken off',
        help: 'Income tax after the Québec abatement, Québec Pension Plan, Employment Insurance, Québec Parental Insurance Plan premiums and the drug insurance premium added together. Your salary minus this, minus any Savings (money you put into your RRSP or FHSA), is your estimated take-home pay.',
      },
    },
  },
};
