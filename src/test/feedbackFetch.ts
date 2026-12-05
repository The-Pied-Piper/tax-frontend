// Test data only: a fake `fetch` for the feedback service, so the forms are tried through the real client.
import { createFeedbackClient } from '../api';

export type Sent = { url: string; body: Record<string, string> };

/** A fetch that answers every call with `answer` and records what was sent. */
export function fakeService(answer: () => Promise<Response> | Response): {
  client: ReturnType<typeof createFeedbackClient>;
  sent: Sent[];
} {
  const sent: Sent[] = [];
  const fetcher: typeof fetch = async (input, init) => {
    const body = init?.body;
    sent.push({
      url: input instanceof Request ? input.url : input.toString(),
      body: JSON.parse(typeof body === 'string' ? body : '{}') as Record<
        string,
        string
      >,
    });
    return Promise.resolve(answer());
  };
  return {
    client: createFeedbackClient({
      baseUrl: 'https://api.test/feedback/v1',
      fetch: fetcher,
    }),
    sent,
  };
}

export const received = () =>
  new Response(JSON.stringify({ id: '1b4e28ba-2fa1-11d2-883f-0016d3cca427' }), {
    status: 201,
  });

export const removed = () =>
  new Response(JSON.stringify({ status: 'done' }), { status: 200 });

export const failure = (status: number, message: string) =>
  new Response(
    JSON.stringify({
      type: 'about:blank',
      title: 'X',
      status,
      detail: message,
    }),
    { status },
  );
