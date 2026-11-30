import {
  createFeedbackClient,
  FeedbackError,
  FeedbackNetworkError,
  FeedbackTimeoutError,
} from './feedbackClient';
import { feedbackBaseUrl } from './config';

function answer(status: number, body: unknown): typeof fetch {
  return vi.fn(() =>
    Promise.resolve(new Response(JSON.stringify(body), { status })),
  );
}

describe('feedbackBaseUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('is the calculator host with /feedback/v1 in place of /tax/v1', () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test/tax/v1/');
    expect(feedbackBaseUrl()).toBe('https://api.example.test/feedback/v1');
  });

  it('is /feedback/v1 when the calculator address is not set or has another shape', () => {
    vi.stubEnv('VITE_API_BASE_URL', '');
    expect(feedbackBaseUrl()).toBe('/feedback/v1');
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test/other');
    expect(feedbackBaseUrl()).toBe('/feedback/v1');
  });
});

describe('createFeedbackClient', () => {
  it.each([
    ['bug', '/bug-reports'],
    ['improvement', '/improvement-requests'],
    ['content', '/content-requests'],
    ['general', '/general-messages'],
  ] as const)(
    'posts a %s message to %s as JSON, with no cookie and no Referer',
    async (kind, path) => {
      const fetcher = answer(201, {
        id: '1b4e28ba-2fa1-11d2-883f-0016d3cca427',
      });
      await createFeedbackClient({
        baseUrl: 'https://x.test/feedback/v1',
        fetch: fetcher,
      }).send(kind, { message: 'hello', website: '' });
      expect(fetcher).toHaveBeenCalledOnce();
      const [url, init] = vi.mocked(fetcher).mock.calls[0] ?? [];
      expect(url).toBe(`https://x.test/feedback/v1${path}`);
      expect(init?.method).toBe('POST');
      expect(init?.body).toBe(
        JSON.stringify({ message: 'hello', website: '' }),
      );
      expect(init?.credentials).toBe('omit');
      expect(init?.referrerPolicy).toBe('no-referrer');
    },
  );

  it('posts a removal request to /data-removal-requests', async () => {
    const fetcher = answer(200, { status: 'done' });
    await createFeedbackClient({
      baseUrl: '/feedback/v1',
      fetch: fetcher,
    }).removeData({
      email: 'a@b.ca',
      website: '',
    });
    expect(vi.mocked(fetcher).mock.calls[0]?.[0]).toBe(
      '/feedback/v1/data-removal-requests',
    );
  });

  it('throws the service reason and its field violations on a 422', async () => {
    const fetcher = answer(422, {
      error: {
        code: 422,
        status: 'INVALID_ARGUMENT',
        message: 'Please remove the links and try again.',
        details: [
          {
            '@type': 'type.googleapis.com/google.rpc.BadRequest',
            fieldViolations: [
              {
                field: 'message',
                description: 'Please remove the links and try again.',
              },
            ],
          },
        ],
      },
    });
    const sent = createFeedbackClient({ fetch: fetcher }).send('bug', {
      message: 'x',
    });
    await expect(sent).rejects.toBeInstanceOf(FeedbackError);
    await expect(sent).rejects.toMatchObject({
      status: 422,
      violations: [
        {
          field: 'message',
          description: 'Please remove the links and try again.',
        },
      ],
    });
  });

  it('throws the status on a 429, and on an answer that is not JSON', async () => {
    await expect(
      createFeedbackClient({
        fetch: answer(429, {
          error: { code: 429, status: 'X', message: 'slow down' },
        }),
      }).send('bug', {}),
    ).rejects.toMatchObject({
      status: 429,
      message: 'slow down',
      violations: [],
    });
    const html: typeof fetch = () =>
      Promise.resolve(new Response('<html>', { status: 502 }));
    await expect(
      createFeedbackClient({ fetch: html }).send('bug', {}),
    ).rejects.toMatchObject({ status: 502 });
  });

  it('throws a network error when no answer comes', async () => {
    const down: typeof fetch = () => Promise.reject(new TypeError('offline'));
    await expect(
      createFeedbackClient({ fetch: down }).send('bug', {}),
    ).rejects.toBeInstanceOf(FeedbackNetworkError);
  });

  it('times out even when fetch ignores the abort signal, with its own error', async () => {
    const stuck: typeof fetch = () => new Promise(() => undefined);
    await expect(
      createFeedbackClient({ fetch: stuck, timeoutMs: 5 }).send('bug', {}),
    ).rejects.toBeInstanceOf(FeedbackTimeoutError);
  });

  it('counts a removal as done only when the service says "done"', async () => {
    const empty: typeof fetch = () =>
      Promise.resolve(new Response(null, { status: 204 }));
    const html: typeof fetch = () =>
      Promise.resolve(new Response('<html>', { status: 200 }));
    for (const fetcher of [empty, html]) {
      await expect(
        createFeedbackClient({ fetch: fetcher }).removeData({
          email: 'a@b.ca',
        }),
      ).rejects.toBeInstanceOf(FeedbackError);
    }
  });
});
