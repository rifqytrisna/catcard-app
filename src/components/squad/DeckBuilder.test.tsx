import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DeckBuilder } from './DeckBuilder';
import { makeUnitPool, makeSpecialPool } from '../../test/deckFixtures';

const units = makeUnitPool(22);
const specials = makeSpecialPool(4);

// DOM button order is: [Confirm, ...unit cards, ...special cards].
// So buttons[1..22] are the 22 unit cards.
function unitButtons() {
  return screen.getAllByRole('button').slice(1, 1 + units.length);
}

describe('DeckBuilder', () => {
  it('keeps Confirm disabled until at least 20 cards are selected', async () => {
    render(
      <DeckBuilder availableCards={units} availableSpecials={specials} onConfirm={() => {}} />
    );
    const confirm = screen.getByRole('button', { name: /Confirm Deck/ });
    const btns = unitButtons();
    expect(confirm).toBeDisabled();

    for (let i = 0; i < 19; i++) await userEvent.click(btns[i]);
    expect(confirm).toBeDisabled();

    await userEvent.click(btns[19]); // 20th unit
    expect(confirm).toBeEnabled();
  });

  it('calls onConfirm with the selected units and a matching deck', async () => {
    const onConfirm = vi.fn();
    render(
      <DeckBuilder availableCards={units} availableSpecials={specials} onConfirm={onConfirm} />
    );
    const btns = unitButtons();
    for (let i = 0; i < 20; i++) await userEvent.click(btns[i]);
    await userEvent.click(screen.getByRole('button', { name: /Confirm Deck/ }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    const [squad, deck] = onConfirm.mock.calls[0];
    expect(squad).toHaveLength(20);
    expect(deck).toHaveLength(20);
  });

  it('marks selected cards as pressed via aria-pressed', async () => {
    render(
      <DeckBuilder availableCards={units} availableSpecials={specials} onConfirm={() => {}} />
    );
    const first = unitButtons()[0];
    expect(first).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(first);
    expect(first).toHaveAttribute('aria-pressed', 'true');
  });

  it('prefills selection from initialSelectedIds (owned ids only)', () => {
    const preselected = units.slice(0, 21).map((c) => c.id);
    render(
      <DeckBuilder
        availableCards={units}
        availableSpecials={specials}
        initialSelectedIds={[...preselected, 'not-owned-id']}
        onConfirm={() => {}}
      />
    );
    // 21 valid units preselected -> already a valid deck -> Confirm enabled.
    expect(screen.getByRole('button', { name: /Confirm Deck/ })).toBeEnabled();
  });
});
