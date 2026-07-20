import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GachaScreen } from './GachaScreen';
import { MOCK_BREEDS } from '../../data/mockBreeds';

describe('GachaScreen', () => {
  it('shows the coin cost to open a pack', () => {
    render(
      <GachaScreen
        pool={MOCK_BREEDS}
        coins={100}
        cost={50}
        onPulled={() => {}}
        onSpendCoins={() => {}}
      />
    );
    expect(screen.getByText(/50/)).toBeInTheDocument();
  });

  it('pulls a card and deducts coins when the player has enough', async () => {
    const onPulled = vi.fn();
    const onSpendCoins = vi.fn();
    render(
      <GachaScreen
        pool={MOCK_BREEDS}
        coins={100}
        cost={50}
        onPulled={onPulled}
        onSpendCoins={onSpendCoins}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /Open Pack/i }));
    expect(onSpendCoins).toHaveBeenCalledWith(50);
    expect(onPulled).toHaveBeenCalledTimes(1);
    expect(MOCK_BREEDS).toContainEqual(onPulled.mock.calls[0][0]);
  });

  it('disables the Open Pack button when coins are insufficient', () => {
    render(
      <GachaScreen
        pool={MOCK_BREEDS}
        coins={10}
        cost={50}
        onPulled={() => {}}
        onSpendCoins={() => {}}
      />
    );
    expect(screen.getByRole('button', { name: /Open Pack/i })).toBeDisabled();
  });
});
