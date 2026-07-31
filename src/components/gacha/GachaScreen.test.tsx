import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GachaScreen } from './GachaScreen';
import { MOCK_BREEDS } from '../../data/mockBreeds';
import type { CatCard } from '../../types/game';
import type { PullResult } from '../../gacha/deckDuplicates';

function makeResult(overrides: Partial<PullResult> = {}): PullResult {
  return {
    owned: [],
    wasDuplicate: false,
    fused: false,
    capped: false,
    copiesOwned: 1,
    fusionLevel: 0,
    ...overrides,
  };
}

describe('GachaScreen', () => {
  it('shows the coin cost to open a pack', () => {
    render(
      <GachaScreen
        pool={MOCK_BREEDS}
        coins={100}
        cost={50}
        onPulled={() => makeResult()}
        onSpendCoins={() => {}}
      />
    );
    expect(screen.getByText(/50/)).toBeInTheDocument();
  });

  it('pulls a card and deducts coins when the player has enough', async () => {
    const onPulled = vi.fn((_card: CatCard) => makeResult());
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
        onPulled={() => makeResult()}
        onSpendCoins={() => {}}
      />
    );
    expect(screen.getByRole('button', { name: /Open Pack/i })).toBeDisabled();
  });

  it('shows a duplicate message with the Tight Bond copy count', async () => {
    render(
      <GachaScreen
        pool={MOCK_BREEDS}
        coins={100}
        cost={50}
        onPulled={() => makeResult({ wasDuplicate: true, copiesOwned: 2 })}
        onSpendCoins={() => {}}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /Open Pack/i }));
    expect(screen.getByText(/Duplicate! \(2\/3 for Tight Bond\)/)).toBeInTheDocument();
  });

  it('shows a fusion message with the power gain and total fusion level', async () => {
    render(
      <GachaScreen
        pool={MOCK_BREEDS}
        coins={100}
        cost={50}
        onPulled={() => makeResult({ fused: true, fusionLevel: 3 })}
        onSpendCoins={() => {}}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /Open Pack/i }));
    expect(screen.getByText(/Fusion!.*power \+1 \(total \+3\/5\)/)).toBeInTheDocument();
  });

  it('shows a fully-invested message when a breed is capped', async () => {
    render(
      <GachaScreen
        pool={MOCK_BREEDS}
        coins={100}
        cost={50}
        onPulled={() => makeResult({ capped: true, wasDuplicate: true, fusionLevel: 5 })}
        onSpendCoins={() => {}}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /Open Pack/i }));
    expect(screen.getByText(/is fully invested/)).toBeInTheDocument();
  });

  it('toggles the info panel open and closed when the info button is clicked', async () => {
    render(
      <GachaScreen
        pool={MOCK_BREEDS}
        coins={100}
        cost={50}
        onPulled={() => makeResult()}
        onSpendCoins={() => {}}
      />
    );
    expect(screen.queryByText(/Tight Bond/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /What is a Booster Pack/i }));
    expect(screen.getByText(/Tight Bond/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /What is a Booster Pack/i }));
    expect(screen.queryByText(/Tight Bond/)).not.toBeInTheDocument();
  });
});
