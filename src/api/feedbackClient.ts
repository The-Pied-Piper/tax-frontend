import { feedbackBaseUrl } from './config';

// Written by hand from the feedback service's published spec (its `openapi/openapi.yml`): five
// POST endpoints. Nothing here is read back from the service except an error's words.

/** The four kinds of message the service takes, each with its own endpoint. */
export type FeedbackKind = 'bug' | 'improvement' | 'content' | 'general';

/** What a message carries to the service: only fields that were filled in, plus the trap field `website`. */
export type FeedbackBody = Record<string, string>;

const PATHS: Record<FeedbackKind, string> = {
  bug: '/bug-reports',
  improvement: '/improvement-requests',
  content: '/content-requests',
  general: '/general-messages',
};

const REMOVAL_PATH = '/data-removal-requests';

/** One field the service refused, with the reason in plain words. */
export type FieldViolation = { field: string; description: string };

/** The service answered with an error status. `violations` are its field reasons (a 422), when it sent them. */
export class FeedbackError extends Error {
  readonly status: number;
  readonly violations: FieldViolation[];

  constructor(status: number, message: string, violations: FieldViolation[]) {
    super(message);
    this.name = 'FeedbackError';
    this.status = status;
    this.violations = violations;
  }
}

/** The request never got an answer (offline, blocked, connection reset or too slow). */
export class FeedbackNetworkError extends Error {
  constructor(cause: unknown) {
    super('Could not reach the service', { cause });
    this.name = 'FeedbackNetworkError';
  }
}

export interface FeedbackClient {
  send(kind: FeedbackKind, body: FeedbackBody): Promise<void>;
  removeData(body: FeedbackBody): Promise<void>;
}

export interface FeedbackClientOptions {
  baseUrl?: string;
  fetch?: typeof fetch;
  /** Give up after this many milliseconds. Default 15000. */
  timeoutMs?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** The field reasons of an AIP-193 error body, or none when the body is not one. */
function violationsOf(body: unknown): FieldViolation[] {
  const details =
    isRecord(body) && isRecord(body.error) ? body.error.details : null;
  if (!Array.isArray(details)) return [];
  return details.flatMap((detail: unknown) => {
    const found =
      isRecord(detail) && Array.isArray(detail.fieldViolations)
        ? detail.fieldViolations
        : [];
    return found.flatMap((violation: unknown) =>
      isRecord(violation) &&
      typeof violation.field === 'string' &&
      typeof violation.description === 'string'
        ? [{ field: violation.field, description: violation.description }]
        : [],
    );
  });
}

function messageOf(body: unknown, status: number): string {
  return isRecord(body) &&
    isRecord(body.error) &&
    typeof body.error.message === 'string'
    ? body.error.message
    : `Request failed with status ${status.toString()}`;
}

export function createFeedbackClient(
  options: FeedbackClientOptions = {},
): FeedbackClient {
  const baseUrl = (options.baseUrl ?? feedbackBaseUrl()).replace(/\/+$/, '');
  const timeoutMs = options.timeoutMs ?? 15000;
  const doFetch = options.fetch ?? ((input, init) => fetch(input, init));

  async function post(path: string, body: FeedbackBody): Promise<void> {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      controller.abort();
    }, timeoutMs);
    let response: Response;
    let text: string;
    try {
      // No cookie goes with the request and no Referer, and nothing is stored by the page.
      response = await doFetch(`${baseUrl}${path}`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        cache: 'no-store',
        signal: controller.signal,
      });
      text = await response.text();
    } catch (cause) {
      throw new FeedbackNetworkError(cause);
    } finally {
      clearTimeout(timer);
    }
    if (response.ok) return;
    let parsed: unknown = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      // An answer that is not JSON still counts as the failure it is.
    }
    throw new FeedbackError(
      response.status,
      messageOf(parsed, response.status),
      violationsOf(parsed),
    );
  }

  return {
    send: (kind, body) => post(PATHS[kind], body),
    removeData: (body) => post(REMOVAL_PATH, body),
  };
}
