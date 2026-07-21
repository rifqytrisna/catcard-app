import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CardView } from './CardView';
import { MOCK_BREEDS } from '../../data/mockBreeds';

describe('CardView', () => {
  it('renders the card name', () => {
    render(<CardView card={MOCK_BREEDS[0]} />);
    expect(screen.getByText('Persia')).toBeInTheDocument();
  });

  it('calls onClick when clicked', async () => {
    const onClick = vi.fn();
    render(<CardView card={MOCK_BREEDS[0]} onClick={onClick} />);
    await userEvent.click(screen.getByText('Persia'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', async () => {
    const onClick = vi.fn();
    render(<CardView card={MOCK_BREEDS[0]} onClick={onClick} disabled />);
    await userEvent.click(screen.getByText('Persia'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('exposes aria-pressed when ariaPressed is provided', () => {
    const { rerender } = render(<CardView card={MOCK_BREEDS[0]} ariaPressed={false} />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');

    rerender(<CardView card={MOCK_BREEDS[0]} ariaPressed={true} />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });

  it('omits aria-pressed when ariaPressed is not provided', () => {
    render(<CardView card={MOCK_BREEDS[0]} />);
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-pressed');
  });

  it('applies tabIndex to the underlying button when provided', () => {
    render(<CardView card={MOCK_BREEDS[0]} tabIndex={-1} />);
    expect(screen.getByRole('button')).toHaveAttribute('tabindex', '-1');
  });
});
