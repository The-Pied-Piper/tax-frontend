import type { ComputeTakeHomeCalculationResponse } from '../api';
import { adaptBenefits } from './benefits';
import { fallbackResult } from './fallback';
import {
  DEFAULT_BIRTH_MONTH_AGES,
  ENGINE_NAMES,
  SHARED_QUESTIONS,
} from './questions';
import type { AdaptedResult, AnswerField, JurisdictionAdapter } from './types';

/** Adapters keyed by `jurisdiction_code`, and by year where labels change. */
export class AdapterRegistry {
  private readonly adapters = new Map<string, JurisdictionAdapter[]>();

  register(input: JurisdictionAdapter): void {
    if (input.jurisdictionCode.trim() === '') {
      throw new Error('An adapter needs a jurisdiction code');
    }
    if (input.years?.length === 0) {
      throw new Error(
        `The adapter for ${input.jurisdictionCode} lists no years; leave years out to cover every year`,
      );
    }
    // Copy the years so later changes by the caller cannot bypass the overlap check.
    const adapter: JurisdictionAdapter = {
      jurisdictionCode: input.jurisdictionCode,
      years: input.years && [...input.years],
      questions: input.questions && [...input.questions],
      birthMonthAges: input.birthMonthAges && [...input.birthMonthAges],
      leavesClaimedChildOutOfCount: input.leavesClaimedChildOutOfCount,
      answerNames: input.answerNames && { ...input.answerNames },
      alsoYes: input.alsoYes && { ...input.alsoYes },
      adapt: (response) => input.adapt(response),
    };
    const existing = this.adapters.get(adapter.jurisdictionCode) ?? [];
    for (const other of existing) {
      if (overlaps(other, adapter)) {
        throw new Error(
          `An adapter for ${adapter.jurisdictionCode} already covers the same year`,
        );
      }
    }
    this.adapters.set(adapter.jurisdictionCode, [...existing, adapter]);
  }

  /** The adapter for this jurisdiction and year, or undefined. */
  find(
    jurisdictionCode: string,
    year: number,
  ): JurisdictionAdapter | undefined {
    const candidates = this.adapters.get(jurisdictionCode) ?? [];
    return (
      candidates.find((a) => a.years?.includes(year)) ??
      candidates.find((a) => a.years === undefined)
    );
  }

  /** The optional answers to ask for this jurisdiction and year: its adapter's own list, else the shared ones. */
  questions(jurisdictionCode: string, year: number): readonly AnswerField[] {
    return this.find(jurisdictionCode, year)?.questions ?? SHARED_QUESTIONS;
  }

  /** The ages at which this jurisdiction and year ask for the birth month. */
  birthMonthAges(jurisdictionCode: string, year: number): readonly number[] {
    return (
      this.find(jurisdictionCode, year)?.birthMonthAges ??
      DEFAULT_BIRTH_MONTH_AGES
    );
  }

  /** Whether this jurisdiction and year leave the child claimed as an eligible dependant out of the dependent children count. */
  leavesClaimedChildOutOfCount(
    jurisdictionCode: string,
    year: number,
  ): boolean {
    return (
      this.find(jurisdictionCode, year)?.leavesClaimedChildOutOfCount === true
    );
  }

  /** The engine input names an answer sets for this jurisdiction and year, as the service's `answers` list takes them. */
  answerNames(
    jurisdictionCode: string,
    year: number,
    field: AnswerField,
  ): readonly string[] {
    return (
      this.find(jurisdictionCode, year)?.answerNames?.[field] ??
      ENGINE_NAMES[field]
    );
  }

  /** The further engine inputs a Yes to this answer sets to 1 for this jurisdiction and year. */
  alsoYes(
    jurisdictionCode: string,
    year: number,
    field: AnswerField,
  ): readonly string[] {
    return this.find(jurisdictionCode, year)?.alsoYes?.[field] ?? [];
  }

  /** Adapts a response; falls back to the plain advanced view when no adapter matches. */
  adapt(
    jurisdictionCode: string,
    year: number,
    response: ComputeTakeHomeCalculationResponse,
  ): AdaptedResult {
    const adapter = this.find(jurisdictionCode, year);
    const output = adapter ? adapter.adapt(response) : fallbackResult(response);
    return { ...output, benefits: adaptBenefits(response) };
  }
}

function overlaps(a: JurisdictionAdapter, b: JurisdictionAdapter): boolean {
  if (a.years === undefined || b.years === undefined) {
    return a.years === b.years;
  }
  return a.years.some((year) => b.years?.includes(year));
}
