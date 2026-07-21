import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TargetingBanner } from './TargetingBanner';
import type { SpecialCard } from '../../types/game';

const attackCard: SpecialCard = {
  id: 's1',
  name: 'Cakar Maut',
  type: 'attack',
  value: 3,
  description: 'x',
};

describe('TargetingBanner', () => {
  it('shows the instruction for the special type and the card name', () => {
    render(<TargetingBanner special={attackCard} onSkip={() => {}} onCancel={() => {}} />);
    expect(screen.getByText(/enemy card/i)).toBeInTheDocument();
    expect(screen.getByText(/Cakar Maut/)).toBeInTheDocument();
  });

  it('calls onSkip when "Play with no target" is clicked', async () => {
    const onSkip = vi.fn();
    render(<TargetingBanner special={attackCard} onSkip={onSkip} onCancel={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: /Play with no target/i }));
    expect(onSkip).toHaveBeenCalledTimes(1);
  });

  it('calls onCancel when "Cancel" is clicked', async () => {
    const onCancel = vi.fn();
    render(<TargetingBanner special={attackCard} onSkip={() => {}} onCancel={onCancel} />);
    await userEvent.click(screen.getByRole('button', { name: /Cancel/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
