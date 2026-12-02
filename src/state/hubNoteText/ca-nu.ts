import type { ProvinceNotes } from '../hubNoteTypes';
import {
  averageRateNotes,
  marginalLowNotes,
  note,
  POOL,
  takeHomeNotes,
  type SharedFigures,
} from './shared';

const shared: SharedFigures = { flatFrom: '265000' };

const pool: Record<string, string> = {
  ...POOL,
  afterEi: 'h:marginal@69000',
  afterCpp: 'h:marginal@75000',
  afterCpe: 'h:marginal@85000',
  topRate: 'h:marginal@300000',
  // Nunavut income tax starts much later than the federal 14% alone would suggest: the northern residents deduction.
  fedStart: 'e:24000',
  fedFirst: 'h:marginal@25000',
  deductionShare: 'l:20%',
  nuStart: 'e:26000',
  nuStartRate: 'h:marginal@27000',
  nuLowRate: 'p:nu_bracket_1_rate',
  deductionEnd: 'e:40000',
  afterDeduction: 'h:marginal@41000',
  nuSecond: 'h:marginal@65000',
  nuSecondAt: 'e:64000',
  fedSecond: 'h:marginal@68000',
  fedSecondAt: 'e:67000',
  nuThird: 'h:marginal@121000',
  nuThirdAt: 'e:120000',
  fedThird: 'h:marginal@127000',
  fedThirdAt: 'e:126000',
  taperStart: 'e:182000',
  taperRate: 'h:marginal@183000',
  fourth: 'h:marginal@191000',
  fourthAt: 'e:190000',
  taperEnd: 'e:255000',
  taperEndRate: 'h:marginal@260000',
  fedTop: 'h:marginal@270000',
  fedTopAt: 'e:265000',
  flatFrom: `e:${shared.flatFrom}`,
};

export const nunavut: ProvinceNotes = {
  takeHome: takeHomeNotes(shared),
  averageRate: averageRateNotes([
    note(
      'Up to about {fedStart} you pay no income tax, only Canada Pension Plan and Employment Insurance. The average is {avg10} at $10,000 and {avg20} at $20,000.',
      pool,
    ),
  ]),
  marginalRate: [
    ...marginalLowNotes([
      note(
        'From $4,000 to about {fedStart} the rate is {low}: Canada Pension Plan and Employment Insurance, with no income tax yet. It is {fedFirst} from {fedStart}, when federal income tax starts. Federal tax starts at this salary because the northern residents deduction takes off up to {deductionShare} of your net income before tax is worked out. This assumes you lived in your own home in the north all year and made no trips.',
        pool,
      ),
    ]),
    note(
      'Nunavut’s own {nuLowRate} tax starts at about {nuStart}, and the rate steps up to {nuStartRate}.',
      pool,
    ),
    note(
      'It steps up again to {afterDeduction} from {deductionEnd}. The northern residents deduction grows with your pay up to there, which holds back the tax on each extra dollar. From there it stops growing.',
      pool,
    ),
    note(
      'It is {nuSecond} from {nuSecondAt} (the second Nunavut bracket) and {fedSecond} from {fedSecondAt} (the federal {fedBracketRate} bracket). Then it falls as Employment Insurance and the Canada Pension Plan stop: {afterEi} at {eiStop}, {afterCpp} at {cppStop} and {afterCpe} at {cpeStop}.',
      pool,
    ),
    note(
      'The third Nunavut bracket brings it to {nuThird} from {nuThirdAt}, and the third federal bracket to {fedThird} from {fedThirdAt}.',
      pool,
    ),
    note(
      'It is {taperRate} from {taperStart}, where the federal basic personal amount starts to shrink. It reaches {fourth} from {fourthAt}, when the fourth bracket starts both federally and in Nunavut. It eases to {taperEndRate} from {taperEnd}, once the basic personal amount has stopped shrinking.',
      pool,
    ),
    note(
      'After that it climbs to a top rate of {fedTop} from {fedTopAt} (the top federal bracket), where the line is straight.',
      pool,
    ),
  ],
};
