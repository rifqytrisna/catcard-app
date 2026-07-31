import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RoundStatusBar } from './RoundStatusBar';

describe('RoundStatusBar', () => {
  it('renders the stage name, round pips, and coin count', () => {
    render(
      <RoundStatusBar
        stageName="Kutu Nakal"
        roundsWonPlayer={1}
        roundsWonEnemy={0}
        coins={50}
        muted={false}
        onToggleMute={() => {}}
      />
    );
    expect(screen.getByText('Kutu Nakal')).toBeInTheDocument();
    expect(screen.getByText('You: 1')).toBeInTheDocument();
    expect(screen.getByText('Enemy: 0')).toBeInTheDocument();
    expect(screen.getByText('50')).toBeInTheDocument();
  });

  it('shows an unmuted speaker icon and calls onToggleMute when clicked', async () => {
    const onToggleMute = vi.fn();
    render(
      <RoundStatusBar
        stageName="Kutu Nakal"
        roundsWonPlayer={0}
        roundsWonEnemy={0}
        coins={0}
        muted={false}
        onToggleMute={onToggleMute}
      />
    );
    const button = screen.getByRole('button', { name: /mute sound/i });
    expect(button).toHaveTextContent('🔊');
    await userEvent.click(button);
    expect(onToggleMute).toHaveBeenCalledTimes(1);
  });

  it('shows a muted speaker icon when muted is true', () => {
    render(
      <RoundStatusBar
        stageName="Kutu Nakal"
        roundsWonPlayer={0}
        roundsWonEnemy={0}
        coins={0}
        muted={true}
        onToggleMute={() => {}}
      />
    );
    expect(screen.getByRole('button', { name: /unmute sound/i })).toHaveTextContent('🔇');
  });
});
