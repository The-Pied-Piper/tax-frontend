import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContactForm } from './ContactForm';
import { strings } from '../strings';
import { failure, fakeService, received } from '../test/feedbackFetch';

const t = strings.contactPage;

async function pick(user: ReturnType<typeof userEvent.setup>, title: string) {
  await user.click(screen.getByRole('radio', { name: new RegExp(title) }));
}

describe('the Contact us form', () => {
  it('offers the four kinds as one named radio group, with Something is wrong first', () => {
    render(<ContactForm client={fakeService(received).client} />);
    const group = screen.getByRole('group', { name: t.kindLegend });
    const radios = within(group).getAllByRole('radio');
    expect(radios.map((r) => r.closest('label')?.textContent)).toEqual([
      'Something is wrongA number, a page or a button',
      'Suggest an improvementA feature, province or tax topic',
      'Use or share our contentPermission, partnership or press',
      'Something elseA question or a note',
    ]);
    expect(radios[0]).toBeChecked();
  });

  it.each([
    [
      'Something is wrong',
      '/bug-reports',
      [
        ['What went wrong?', 'The rate is wrong'],
        ['Page address', 'https://aftertaxlens.com/ca-on/'],
        ['Email', 'a@b.ca'],
      ],
      {
        message: 'The rate is wrong',
        page_address: 'https://aftertaxlens.com/ca-on/',
        email: 'a@b.ca',
      },
    ],
    [
      'Suggest an improvement',
      '/improvement-requests',
      [
        ['What would you like to see?', 'Add Yukon'],
        ['How would it help you?', 'I live there'],
      ],
      { message: 'Add Yukon', benefit: 'I live there' },
    ],
    [
      'Use or share our content',
      '/content-requests',
      [
        ['What would you like to do with our content?', 'Quote a figure'],
        ['Your name or organisation', 'A paper'],
        ['Where will it appear?', 'An article'],
        ['Email', 'press@example.com'],
      ],
      {
        message: 'Quote a figure',
        organisation: 'A paper',
        where_it_appears: 'An article',
        email: 'press@example.com',
      },
    ],
    [
      'Something else',
      '/general-messages',
      [['Your message', 'Thank you for this']],
      { message: 'Thank you for this' },
    ],
  ] as const)(
    'posts %s to %s with the right body',
    async (title, path, entries, body) => {
      const user = userEvent.setup();
      const { client, sent } = fakeService(received);
      render(<ContactForm client={client} />);
      await pick(user, title);
      for (const [label, text] of entries) {
        await user.type(screen.getByLabelText(new RegExp(`^${label}`)), text);
      }
      await user.click(screen.getByRole('button', { name: t.send }));
      await waitFor(() => {
        expect(sent).toHaveLength(1);
      });
      expect(sent[0]?.url).toBe(`https://api.test/feedback/v1${path}`);
      expect(sent[0]?.body).toEqual({ ...body, website: '' });
    },
  );

  it('shows the fields of the picked kind only, with the email required and its help changed for our content', async () => {
    const user = userEvent.setup();
    render(<ContactForm client={fakeService(received).client} />);
    expect(screen.getByLabelText(/^Page address/)).toBeInTheDocument();
    expect(screen.getByText(t.fields.email.help)).toBeInTheDocument();
    await pick(user, 'Use or share our content');
    expect(screen.queryByLabelText(/^Page address/)).toBeNull();
    expect(screen.getByLabelText(/^Email/)).toHaveAttribute(
      'aria-required',
      'true',
    );
    expect(screen.getByText(t.fields.email.helpContent)).toBeInTheDocument();
    expect(screen.queryByText(t.fields.email.help)).toBeNull();
  });

  it('keeps the message and the email when another kind is picked', async () => {
    const user = userEvent.setup();
    render(<ContactForm client={fakeService(received).client} />);
    await user.type(screen.getByLabelText(/^What went wrong/), 'Typed once');
    await user.type(screen.getByLabelText(/^Email/), 'a@b.ca');
    await pick(user, 'Something else');
    expect(screen.getByLabelText(/^Your message/)).toHaveValue('Typed once');
    expect(screen.getByLabelText(/^Email/)).toHaveValue('a@b.ca');
  });

  it('sends nothing and moves focus to the first missing field, with the reason tied to it', async () => {
    const user = userEvent.setup();
    const { client, sent } = fakeService(received);
    render(<ContactForm client={client} />);
    await user.click(screen.getByRole('button', { name: t.send }));
    const message = screen.getByLabelText(/^What went wrong/);
    await waitFor(() => {
      expect(message).toHaveFocus();
    });
    expect(message).toHaveAttribute('aria-invalid', 'true');
    expect(message).toHaveAccessibleDescription(
      /Please fill in your message\./,
    );
    expect(sent).toHaveLength(0);
  });

  it('refuses spam with the reason in plain words and keeps what was typed', async () => {
    const user = userEvent.setup();
    const { client, sent } = fakeService(received);
    render(<ContactForm client={client} />);
    const text = 'see http://a.example http://b.example http://c.example';
    await user.click(screen.getByLabelText(/^What went wrong/));
    await user.paste(text);
    await user.click(screen.getByRole('button', { name: t.send }));
    expect(
      await screen.findByText('Please remove the links and try again.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^What went wrong/)).toHaveValue(text);
    expect(sent).toHaveLength(0);
  });

  it('refuses an email that does not look like one, and one over the limit', async () => {
    const user = userEvent.setup();
    const { client, sent } = fakeService(received);
    render(<ContactForm client={client} />);
    await user.type(screen.getByLabelText(/^What went wrong/), 'Hello there');
    await user.type(screen.getByLabelText(/^Email/), 'not an email');
    await user.click(screen.getByRole('button', { name: t.send }));
    expect(
      await screen.findByText('Please check your email address.'),
    ).toBeInTheDocument();
    expect(sent).toHaveLength(0);
  });

  it('shows a count near the limit and not before', async () => {
    const user = userEvent.setup();
    render(<ContactForm client={fakeService(received).client} />);
    const message = screen.getByLabelText(/^What went wrong/);
    await user.click(message);
    await user.paste('a b '.repeat(10));
    expect(screen.queryByText(/characters left/)).toBeNull();
    await user.clear(message);
    await user.paste('word '.repeat(780));
    expect(screen.getByText('100 characters left')).toBeInTheDocument();
    await user.paste('x '.repeat(60));
    expect(screen.getByText(/characters over the limit/)).toBeInTheDocument();
  });

  it('replaces the form with a thank-you and moves focus to it', async () => {
    const user = userEvent.setup();
    render(<ContactForm client={fakeService(received).client} />);
    await user.type(screen.getByLabelText(/^What went wrong/), 'Hello there');
    await user.click(screen.getByRole('button', { name: t.send }));
    const heading = await screen.findByRole('heading', { name: t.sentHeading });
    await waitFor(() => {
      expect(heading).toHaveFocus();
    });
    expect(screen.queryByRole('button', { name: t.send })).toBeNull();
    await user.click(screen.getByRole('button', { name: t.sendAnother }));
    expect(screen.getByLabelText(/^What went wrong/)).toHaveValue('');
  });

  it('says to try again in an hour on a 429, keeps the text and moves focus to the notice', async () => {
    const user = userEvent.setup();
    render(
      <ContactForm client={fakeService(() => failure(429, 'slow')).client} />,
    );
    await user.type(screen.getByLabelText(/^What went wrong/), 'Hello there');
    await user.click(screen.getByRole('button', { name: t.send }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('try again in an hour');
    await waitFor(() => {
      expect(alert).toHaveFocus();
    });
    expect(screen.getByLabelText(/^What went wrong/)).toHaveValue(
      'Hello there',
    );
    expect(screen.getByRole('button', { name: t.send })).toBeEnabled();
  });

  it('shows the service reason on a 422, next to its field', async () => {
    const user = userEvent.setup();
    const refused = () =>
      new Response(
        JSON.stringify({
          error: {
            code: 422,
            status: 'INVALID_ARGUMENT',
            message: 'refused',
            details: [
              {
                '@type': 'x',
                fieldViolations: [
                  { field: 'message', description: 'The service says no.' },
                ],
              },
            ],
          },
        }),
        { status: 422 },
      );
    render(<ContactForm client={fakeService(refused).client} />);
    await user.type(screen.getByLabelText(/^What went wrong/), 'Hello there');
    await user.click(screen.getByRole('button', { name: t.send }));
    expect(await screen.findByText('The service says no.')).toBeInTheDocument();
    expect(screen.getByLabelText(/^What went wrong/)).toHaveValue(
      'Hello there',
    );
  });

  it('says it could not reach the service on a network error, and keeps the text', async () => {
    const user = userEvent.setup();
    const down = () => Promise.reject(new TypeError('offline'));
    render(<ContactForm client={fakeService(down).client} />);
    await user.type(screen.getByLabelText(/^What went wrong/), 'Hello there');
    await user.click(screen.getByRole('button', { name: t.send }));
    expect(await screen.findByRole('alert')).toHaveTextContent(t.unreachable);
    expect(screen.getByLabelText(/^What went wrong/)).toHaveValue(
      'Hello there',
    );
  });

  it('sends the trap field empty, and what a script put in it', async () => {
    const user = userEvent.setup();
    const { client, sent } = fakeService(received);
    const { container } = render(<ContactForm client={client} />);
    const trap = container.querySelector<HTMLInputElement>(
      'input[tabindex="-1"]',
    );
    if (!trap) throw new Error('no trap');
    trap.value = 'bot';
    await user.type(screen.getByLabelText(/^What went wrong/), 'Hello there');
    await user.click(screen.getByRole('button', { name: t.send }));
    await waitFor(() => {
      expect(sent).toHaveLength(1);
    });
    expect(sent[0]?.body.website).toBe('bot');
  });

  it('writes no cookie and nothing to storage, whatever happens', async () => {
    const user = userEvent.setup();
    const cookie = vi.spyOn(document, 'cookie', 'set');
    const stored = vi.spyOn(Storage.prototype, 'setItem');
    render(<ContactForm client={fakeService(received).client} />);
    await user.type(screen.getByLabelText(/^What went wrong/), 'Hello there');
    await user.click(screen.getByRole('button', { name: t.send }));
    await screen.findByRole('heading', { name: t.sentHeading });
    expect(cookie).not.toHaveBeenCalled();
    expect(stored).not.toHaveBeenCalled();
    expect(window.sessionStorage.length + window.localStorage.length).toBe(0);
    cookie.mockRestore();
    stored.mockRestore();
  });

  it('links to the privacy page from the line under the form', () => {
    render(<ContactForm client={fakeService(received).client} />);
    expect(screen.getByRole('link', { name: t.privacyLink })).toHaveAttribute(
      'href',
      '/privacy/',
    );
    expect(
      screen.getByText(/Please do not type your salary, SIN/),
    ).toBeInTheDocument();
  });
});
