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
  // Federal tax starts here, not near $19,000: the northern residents deduction takes part of the income off first.
  fedStart: 'e:24445',
  fedRate: 'h:marginal@24445',
  ntStart: 'e:24783',
  ntRate: 'h:marginal@25000',
  ntFirst: 'p:nt_bracket_1_rate',
  cap: 'l:20%',
  capAt: 'e:40000',
  capRate: 'h:marginal@41000',
  t2: 'h:marginal@62000',
  t2a: 'e:61000',
  ntSecond: 'p:nt_bracket_2_rate',
  t3: 'h:marginal@68000',
  t3a: 'e:67000',
  t4: 'h:marginal@120000',
  t4a: 'e:115000',
  ntThird: 'p:nt_bracket_3_rate',
  fedThird: 'p:fed_bracket_3_rate',
  t5: 'h:marginal@130000',
  t5a: 'e:126000',
  t6: 'h:marginal@182000',
  t6a: 'e:181000',
  ntTop: 'p:nt_bracket_4_rate',
  t7: 'h:marginal@184000',
  t7a: 'e:182000',
  fedFourth: 'p:fed_bracket_4_rate',
  t8: 'h:marginal@191000',
  t8a: 'e:190000',
  t9: 'h:marginal@260000',
  t9a: 'e:255000',
  fedFifth: 'p:fed_bracket_5_rate',
  t10: 'h:marginal@270000',
  t10a: 'e:265000',
};

export const northwestTerritories: ProvinceNotes = {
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
        'From $4,000 to about {fedStart} the rate is {low}: Canada Pension Plan and Employment Insurance, with no income tax yet. It is {fedRate} from {fedStart}, when federal income tax starts. It starts at this salary because the northern residents deduction takes part of your income off first, and your credits cover the rest. This assumes you lived in your own home in the north all year and made no trips.',
        pool,
      ),
    ]),
    note(
      'The Northwest Territories’ own {ntFirst} tax starts at {ntStart}, and the rate is {ntRate} from there. The northern residents deduction can be at most {cap} of your net income, so it grows as your net income does. That keeps the rate lower. It is {capRate} from {capAt}, where the deduction reaches its set amount and stops growing. The Northwest Territories have no tax reduction or premium that bends the line.',
      pool,
    ),
    note(
      'It steps up to {t2} at {t2a} (the second Northwest Territories bracket, {ntSecond}) and {t3} at {t3a} (the federal {fedBracketRate} bracket). From there it falls as Employment Insurance and the Canada Pension Plan stop: {afterEi} at {eiStop}, {afterCpp} at {cppStop} and {afterCpe} at {cpeStop}.',
      pool,
    ),
    note(
      'After that it only climbs, with three steps: {t4} from {t4a} (the third Northwest Territories bracket, {ntThird}), {t5} from {t5a} (the federal {fedThird} bracket), and {t6} from {t6a} (the top Northwest Territories bracket, {ntTop}).',
      pool,
    ),
    note(
      'From {t7a} the federal basic personal amount starts to shrink, which takes the rate to {t7}. The federal {fedFourth} bracket starts at {t8a} and takes it to {t8}. The shrinking ends at {t9a}, and the rate eases to {t9}.',
      pool,
    ),
    note(
      'The federal {fedFifth} bracket starts at {t10a}, which takes the rate to a top of {t10}. From there the line is straight.',
      pool,
    ),
  ],
};
