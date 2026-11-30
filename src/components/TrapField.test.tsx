import { render } from '@testing-library/react';
import { createRef } from 'react';
import { readTrap, TrapField } from './TrapField';

function mount() {
  const ref = createRef<HTMLInputElement>();
  render(<TrapField inputRef={ref} />);
  const input = ref.current;
  if (!input) throw new Error('no trap field');
  return input;
}

describe('the trap field', () => {
  it('is out of the tab order, off for autofill and hidden from screen readers', () => {
    const input = mount();
    expect(input).toHaveAttribute('tabindex', '-1');
    expect(input).toHaveAttribute('autocomplete', 'off');
    expect(input).toHaveAttribute('inert');
    expect(input.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('has nothing a browser or password manager would recognise as a field to fill', () => {
    const input = mount();
    const clues = [
      input.name,
      input.id,
      input.placeholder,
      input.getAttribute('aria-label') ?? '',
      input.labels?.length ? 'label' : '',
    ].join(' ');
    expect(clues).not.toMatch(
      /web|site|url|link|home|mail|name|phone|tel|fax|address|city|zip|postal|company|org|user|login|pass|card/i,
    );
    expect(input.labels).toHaveLength(0);
    expect(input.type).toBe('text');
  });

  it('is not display:none, so a bot that fills every input still finds it', () => {
    const input = mount();
    expect(input.closest('[hidden]')).toBeNull();
    expect(input.getAttribute('style')).toBeNull();
  });

  it('reads as empty when empty, and as typed when a script set it', () => {
    const input = mount();
    expect(readTrap(input)).toBe('');
    input.value = 'bot was here';
    expect(readTrap(input)).toBe('bot was here');
  });

  it('reads as empty when the browser autofilled it, so a real person is never taken for a bot', () => {
    const input = mount();
    input.value = 'https://autofilled.example';
    const matches = vi
      .spyOn(input, 'matches')
      .mockImplementation((selector: string) => selector === ':autofill');
    expect(readTrap(input)).toBe('');
    matches.mockImplementation(
      (selector: string) => selector === ':-webkit-autofill',
    );
    expect(readTrap(input)).toBe('');
  });

  it('survives a browser that does not know the autofill selectors', () => {
    const input = mount();
    input.value = 'x';
    vi.spyOn(input, 'matches').mockImplementation(() => {
      throw new SyntaxError('not a selector');
    });
    expect(readTrap(input)).toBe('x');
  });

  it('reads as empty when there is no field', () => {
    expect(readTrap(null)).toBe('');
  });
});
