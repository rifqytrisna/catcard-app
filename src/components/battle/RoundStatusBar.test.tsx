import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RoundStatusBar } from './RoundStatusBar';

describe('RoundStatusBar', () => {
  it('renders the stage name, round pips, and coin count', () => {
    render(
      <RoundStatusBar stageName="Kutu Nakal" roundsWonPlayer={1} roundsWonEnemy={0} coins={50} />
    );
    expect(screen.getByText('Kutu Nakal')).toBeInTheDocument();
    expect(screen.getByText('You: 1')).toBeInTheDocument();
    expect(screen.getByText('Enemy: 0')).toBeInTheDocument();
    expect(screen.getByText('50')).toBeInTheDocument();
  });
});
