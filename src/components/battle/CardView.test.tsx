import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CardView } from './CardView';
import { MOCK_BREEDS } from '../../data/mockBreeds';
import type { SpecialCard } from '../../types/game';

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

const SPECIAL: SpecialCard = {
  id: 'special-x',
  name: 'Cakar Maut',
  type: 'attack',
  value: 3,
  description: "Reduce a target enemy card's power by 3.",
};

describe('CardView variant delegation', () => {
  it('renders a CatCardFace for a cat card', () => {
    render(<CardView card={MOCK_BREEDS[0]} />);
    expect(screen.getByText('🏠')).toBeInTheDocument(); // Persia is indoor
  });

  it('renders a SpecialCardFace for a special card', () => {
    render(<CardView card={SPECIAL} />);
    expect(screen.getByText('⚔️')).toBeInTheDocument();
  });

  it('defaults to the compact variant', () => {
    const { container } = render(<CardView card={MOCK_BREEDS[0]} />);
    expect(container.querySelector('.w-24')).not.toBeNull();
    expect(container.querySelector('.w-40')).toBeNull();
  });

  it('forwards variant="full" to the card face', () => {
    const { container } = render(<CardView card={MOCK_BREEDS[0]} variant="full" />);
    expect(container.querySelector('.w-40')).not.toBeNull();
    expect(container.querySelector('.w-24')).toBeNull();
  });
});
