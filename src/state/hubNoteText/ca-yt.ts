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
  ytStart: 'e:24000',
  ytRate: 'h:marginal@30000',
  taxStart: 'e:24000',
  t1: 'h:marginal@41000',
  t1a: 'e:40000',
  t2: 'h:marginal@68000',
  t2a: 'e:67000',
  afterEi: 'h:marginal@69000',
  afterCpp: 'h:marginal@75000',
  afterCpe: 'h:marginal@85000',
  t3: 'h:marginal@127000',
  t3a: 'e:126000',
  t4: 'h:marginal@183000',
  t4a: 'e:182000',
  t5: 'h:marginal@191000',
  t5a: 'e:190000',
  t6: 'h:marginal@260000',
  t6a: 'e:255000',
  topRate: 'h:marginal@300000',
  flatFrom: `e:${shared.flatFrom}`,
};

export const yukon: ProvinceNotes = {
  takeHome: takeHomeNotes(shared),
  averageRate: averageRateNotes([
    note(
      'Up to about {taxStart} you pay no income tax, only Canada Pension Plan and Employment Insurance. The average is {avg10} at $10,000 and {avg20} at $20,000.',
      pool,
    ),
  ]),
  marginalRate: [
    ...marginalLowNotes([
      note(
        'From $4,000 to about {taxStart} the rate is {low}: Canada Pension Plan and Employment Insurance, with no income tax yet.',
        pool,
      ),
    ]),
    note(
      'Income tax starts at about {ytStart}. The rate is {ytRate} from {ytStart}. Yukon has no low-income tax reduction that bends the line, so there are no spikes.',
      pool,
    ),
    note(
      'It steps up to {t1} from {t1a} and to {t2} from {t2a}. From there it falls as Employment Insurance and the Canada Pension Plan stop: {afterEi} at {eiStop}, {afterCpp} at {cppStop} and {afterCpe} at {cpeStop}.',
      pool,
    ),
    note(
      'After that it climbs: {t3} from {t3a}, {t4} from {t4a} and {t5} from {t5a}. It dips to {t6} from {t6a}, then reaches its top rate of {topRate} from {flatFrom}, where the line is straight.',
      pool,
    ),
  ],
};
