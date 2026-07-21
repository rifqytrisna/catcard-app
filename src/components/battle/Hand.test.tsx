import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Hand } from './Hand';
import { MOCK_BREEDS } from '../../data/mockBreeds';

describe('Hand', () => {
  it('renders one CardView per hand card', () => {
    render(
      <Hand
        cards={MOCK_BREEDS.slice(0, 2)}
        onPlayCard={() => {}}
        onPass={() => {}}
        onForfeitRound={() => {}}
        disabled={false}
      />
    );
    expect(screen.getByText('Persia')).toBeInTheDocument();
    expect(screen.getByText('Siamese')).toBeInTheDocument();
  });

  it('calls onPlayCard with the clicked card', async () => {
    const onPlayCard = vi.fn();
    render(
      <Hand
        cards={[MOCK_BREEDS[0]]}
        onPlayCard={onPlayCard}
        onPass={() => {}}
        onForfeitRound={() => {}}
        disabled={false}
      />
    );
    await userEvent.click(screen.getByText('Persia'));
    expect(onPlayCard).toHaveBeenCalledWith(MOCK_BREEDS[0]);
  });

  it('calls onPass when the Pass button is clicked', async () => {
    const onPass = vi.fn();
    render(
      <Hand
        cards={[]}
        onPlayCard={() => {}}
        onPass={onPass}
        onForfeitRound={() => {}}
        disabled={false}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Pass' }));
    expect(onPass).toHaveBeenCalledTimes(1);
  });

  it('calls onForfeitRound when the Forfeit Round button is clicked', async () => {
    const onForfeitRound = vi.fn();
    render(
      <Hand
        cards={[]}
        onPlayCard={() => {}}
        onPass={() => {}}
        onForfeitRound={onForfeitRound}
        disabled={false}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Forfeit Round' }));
    expect(onForfeitRound).toHaveBeenCalledTimes(1);
  });

  it('disables all interaction when disabled is true', async () => {
    const onPlayCard = vi.fn();
    const onPass = vi.fn();
    const onForfeitRound = vi.fn();
    render(
      <Hand
        cards={[MOCK_BREEDS[0]]}
        onPlayCard={onPlayCard}
        onPass={onPass}
        onForfeitRound={onForfeitRound}
        disabled
      />
    );
    expect(screen.getByRole('button', { name: 'Pass' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Forfeit Round' })).toBeDisabled();
  });
});
