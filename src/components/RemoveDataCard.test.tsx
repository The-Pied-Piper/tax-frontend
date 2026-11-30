import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RemoveDataCard } from './RemoveDataCard';
import { strings } from '../strings';
import { failure, fakeService, removed } from '../test/feedbackFetch';

const t = strings.removeData;

async function ask(
  service: ReturnType<typeof fakeService>,
  email = 'me@example.com',
) {
  const user = userEvent.setup();
  render(<RemoveDataCard client={service.client} />);
  if (email !== '') await user.type(screen.getByLabelText(t.emailLabel), email);
  await user.click(screen.getByRole('button', { name: t.button }));
  return user;
}

describe('the Remove my data card', () => {
  it('has the approved words and a heading that names the card', () => {
    render(<RemoveDataCard client={fakeService(removed).client} />);
    expect(
      screen.getByRole('heading', { name: 'Remove my data' }),
    ).toBeInTheDocument();
    expect(screen.getByText(t.help)).toBeInTheDocument();
    expect(screen.getByText(t.note)).toBeInTheDocument();
  });

  it('posts the address and the empty trap field to the removal endpoint', async () => {
    const service = fakeService(removed);
    await ask(service, ' Me@Example.com ');
    await waitFor(() => {
      expect(service.sent).toHaveLength(1);
    });
    expect(service.sent[0]).toEqual({
      url: 'https://api.test/feedback/v1/data-removal-requests',
      body: { email: 'Me@Example.com', website: '' },
    });
  });

  it('shows one neutral confirmation, with focus on it', async () => {
    await ask(fakeService(removed));
    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent(
      'If we held any messages from this address, they are deleted.',
    );
    await waitFor(() => {
      expect(status).toHaveFocus();
    });
  });

  it('asks for an address first, and checks its format, sending nothing', async () => {
    const service = fakeService(removed);
    await ask(service, '');
    const input = screen.getByLabelText(t.emailLabel);
    expect(await screen.findByText(t.emailNeeded)).toBeInTheDocument();
    await waitFor(() => {
      expect(input).toHaveFocus();
    });
    expect(input).toHaveAccessibleDescription(t.emailNeeded);
    expect(service.sent).toHaveLength(0);
    const user = userEvent.setup();
    await user.type(input, 'nope');
    await user.click(screen.getByRole('button', { name: t.button }));
    expect(
      await screen.findByText('Please check your email address.'),
    ).toBeInTheDocument();
    expect(service.sent).toHaveLength(0);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it.each([
    ['a 429', () => failure(429, 'slow'), t.tooMany],
    ['a server error', () => failure(500, 'broke'), t.refused],
    [
      'a network error',
      () => Promise.reject(new TypeError('offline')),
      t.unreachable,
    ],
  ])(
    'never says it is done after %s, and says nothing was deleted',
    async (_name, answer, words) => {
      await ask(fakeService(answer));
      const alert = await screen.findByRole('alert');
      expect(alert).toHaveTextContent(words);
      expect(screen.queryByRole('status')).toBeNull();
      expect(document.body).not.toHaveTextContent('they are deleted.');
    },
  );

  it('writes no cookie and nothing to storage', async () => {
    const cookie = vi.spyOn(document, 'cookie', 'set');
    const stored = vi.spyOn(Storage.prototype, 'setItem');
    await ask(fakeService(removed));
    await screen.findByRole('status');
    expect(cookie).not.toHaveBeenCalled();
    expect(stored).not.toHaveBeenCalled();
    cookie.mockRestore();
    stored.mockRestore();
  });

  it('treats a trap the browser autofilled as empty, so a real person is never told "done" for nothing', async () => {
    const service = fakeService(removed);
    const user = userEvent.setup();
    const { container } = render(<RemoveDataCard client={service.client} />);
    const trap = container.querySelector<HTMLInputElement>(
      'input[tabindex="-1"]',
    );
    if (!trap) throw new Error('no trap');
    trap.value = 'https://autofilled.example';
    vi.spyOn(trap, 'matches').mockImplementation(
      (s: string) => s === ':autofill',
    );
    await user.type(screen.getByLabelText(t.emailLabel), 'me@example.com');
    await user.click(screen.getByRole('button', { name: t.button }));
    await waitFor(() => {
      expect(service.sent).toHaveLength(1);
    });
    expect(service.sent[0]?.body.website).toBe('');
  });

  it('stops saying done once the address is edited', async () => {
    const user = await ask(fakeService(removed));
    await screen.findByRole('status');
    await user.type(screen.getByLabelText(t.emailLabel), 'x');
    expect(screen.queryByRole('status')).toBeNull();
  });
});
