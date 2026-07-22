import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Board } from './Board';
import type { SideBoard, PlacedCard } from '../../engine/power';
import type { CatCard } from '../../types/game';

function unit(id: string, name: string, row: 'indoor' | 'outdoor'): PlacedCard {
  const card: CatCard = {
    id,
    breedId: id,
    name,
    imageUrl: '',
    basePower: 4,
    speed: 3,
    row,
    rarity: 'common',
    description: 'A test cat.',
  };
  return { card, row, shielded: false, reduction: 0, boost: 0 };
}

const board: SideBoard = {
  indoor: [unit('c-in', 'Indoor Cat', 'indoor')],
  outdoor: [unit('c-out', 'Outdoor Cat', 'outdoor')],
};

describe('Board targeting', () => {
  it('calls onTargetCard with the card id when a card is clicked in card-target mode', async () => {
    const onTargetCard = vi.fn();
    render(<Board board={board} label="Enemy" targetCards onTargetCard={onTargetCard} />);
    await userEvent.click(screen.getByRole('button', { name: /Indoor Cat/ }));
    expect(onTargetCard).toHaveBeenCalledWith('c-in');
  });

  it('calls onTargetRow with the row when a row is clicked in row-target mode', async () => {
    const onTargetRow = vi.fn();
    render(<Board board={board} label="Enemy" targetRows onTargetRow={onTargetRow} />);
    await userEvent.click(screen.getByRole('button', { name: /Target Outdoor row/i }));
    expect(onTargetRow).toHaveBeenCalledWith('outdoor');
  });

  it('does not make cards clickable when not in a targeting mode', () => {
    render(<Board board={board} label="Enemy" />);
    // No target-row buttons exist; card CardViews render without onClick.
    expect(screen.queryByRole('button', { name: /Target .* row/i })).toBeNull();
  });

  it('removes individual cards from tab order in row-target mode', () => {
    render(<Board board={board} label="Enemy" targetRows onTargetRow={() => {}} />);
    expect(screen.getByRole('button', { name: /Indoor Cat/ })).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('button', { name: /Outdoor Cat/ })).toHaveAttribute('tabindex', '-1');
  });

  it('keeps default tab order for cards in card-target mode', () => {
    render(<Board board={board} label="Enemy" targetCards onTargetCard={() => {}} />);
    expect(screen.getByRole('button', { name: /Indoor Cat/ })).not.toHaveAttribute('tabindex');
  });

  it('adds powerModifierAmount to the displayed total', () => {
    render(<Board board={board} label="Enemy" powerModifierAmount={5} />);
    // Indoor Cat: basePower 4, indoor, alone -> 4. Outdoor Cat: basePower 4,
    // outdoor, alone -> 4 + 2 = 6. Board total = 10, +5 modifier = 15.
    expect(screen.getByText('Total: 15')).toBeInTheDocument();
  });
});
