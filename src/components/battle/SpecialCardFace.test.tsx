import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SpecialCardFace } from './SpecialCardFace';
import type { SpecialCard } from '../../types/game';

function makeCard(overrides: Partial<SpecialCard> = {}): SpecialCard {
  return {
    id: 'special-1',
    name: 'Cakar Maut',
    type: 'attack',
    value: 3,
    description: "Reduce a target enemy card's power by 3.",
    ...overrides,
  };
}

describe('SpecialCardFace', () => {
  it('renders the name, type icon, and value', () => {
    render(<SpecialCardFace card={makeCard()} variant="full" />);
    expect(screen.getByText('Cakar Maut')).toBeInTheDocument();
    expect(screen.getByText('⚔️')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('shows the description in full variant', () => {
    render(<SpecialCardFace card={makeCard()} variant="full" />);
    expect(screen.getByText("Reduce a target enemy card's power by 3.")).toBeInTheDocument();
  });

  it('hides the description in compact variant', () => {
    render(<SpecialCardFace card={makeCard()} variant="compact" />);
    expect(screen.queryByText("Reduce a target enemy card's power by 3.")).not.toBeInTheDocument();
  });

  it.each([
    ['attack', '⚔️', 'border-rose-400'],
    ['defend', '🛡️', 'border-sky-400'],
    ['heal', '💊', 'border-emerald-400'],
    ['debuff', '😾', 'border-fuchsia-400'],
    ['stun', '💫', 'border-amber-400'],
    ['draw', '🃏', 'border-cyan-400'],
    ['unshield', '🔓', 'border-orange-400'],
    ['discard', '🗑️', 'border-slate-400'],
    ['rally', '🎏', 'border-indigo-400'],
    ['curse', '👹', 'border-violet-400'],
    ['cleanse', '✨', 'border-teal-400'],
    ['purge', '🔥', 'border-red-400'],
  ] as const)('renders the %s icon and border color', (type, icon, expectedClass) => {
    const { container } = render(<SpecialCardFace card={makeCard({ type })} variant="full" />);
    expect(screen.getByText(icon)).toBeInTheDocument();
    expect(container.firstChild).toHaveClass(expectedClass);
  });
});
