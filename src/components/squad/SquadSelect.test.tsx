import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SquadSelect } from './SquadSelect';
import { MOCK_BREEDS } from '../../data/mockBreeds';
import { SPECIAL_CARDS } from '../../data/specialCards';

describe('SquadSelect', () => {
  it('disables Confirm until exactly 3 cats are selected', async () => {
    render(
      <SquadSelect
        availableCards={MOCK_BREEDS}
        availableSpecials={SPECIAL_CARDS}
        onConfirm={() => {}}
      />
    );
    const confirmButton = screen.getByRole('button', { name: 'Confirm Squad' });
    expect(confirmButton).toBeDisabled();

    await userEvent.click(screen.getByText('Persia'));
    await userEvent.click(screen.getByText('Siamese'));
    expect(confirmButton).toBeDisabled();

    await userEvent.click(screen.getByText('Maine Coon'));
    expect(confirmButton).toBeEnabled();
  });

  it('calls onConfirm with the 3 selected cats and a 15-card deck', async () => {
    const onConfirm = vi.fn();
    render(
      <SquadSelect
        availableCards={MOCK_BREEDS}
        availableSpecials={SPECIAL_CARDS}
        onConfirm={onConfirm}
      />
    );
    await userEvent.click(screen.getByText('Persia'));
    await userEvent.click(screen.getByText('Siamese'));
    await userEvent.click(screen.getByText('Maine Coon'));
    await userEvent.click(screen.getByRole('button', { name: 'Confirm Squad' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    const [squad, deck] = onConfirm.mock.calls[0];
    expect(squad).toHaveLength(3);
    expect(deck).toHaveLength(15);
  });
});
