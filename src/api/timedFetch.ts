/** The default time limit of a request, in milliseconds. */
export const DEFAULT_TIMEOUT_MS = 15000;

/**
 * One request with a time limit, shared by the API clients: a `fetch` raced against a timer, so a fetch that
 * ignores the abort signal still cannot hang the page; whichever settles first decides the error. The body is
 * read as text, so the caller decides how to parse it. A failure to get an answer is thrown as the error the
 * caller's client defines.
 */
export async function timedFetch(
  doFetch: typeof fetch,
  url: string,
  init: RequestInit,
  timeoutMs: number,
  errors: {
    network: (cause: unknown) => Error;
    timeout: () => Error;
  },
): Promise<{ response: Response; text: string }> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const expired = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(errors.timeout());
    }, timeoutMs);
  });
  const exchange = async () => {
    try {
      const answer = await doFetch(url, { ...init, signal: controller.signal });
      return { response: answer, text: await answer.text() };
    } catch (cause) {
      throw errors.network(cause);
    }
  };
  try {
    return await Promise.race([exchange(), expired]);
  } finally {
    clearTimeout(timer);
  }
}
