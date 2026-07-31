import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CatCardFace } from './CatCardFace';
import type { CatCard } from '../../types/game';

function makeCard(overrides: Partial<CatCard> = {}): CatCard {
  return {
    id: 'cat-1',
    breedId: 'breed-1',
    name: 'Persia',
    imageUrl: 'https://cdn2.thecatapi.com/images/abc.jpg',
    basePower: 5,
    speed: 3,
    row: 'indoor',
    rarity: 'common',
    description: 'A calm, affectionate breed that loves to lounge in sunny spots.',
    ...overrides,
  };
}

describe('CatCardFace', () => {
  it('renders the card name, power, speed, and indoor row icon', () => {
    render(<CatCardFace card={makeCard()} power={7} variant="full" />);
    expect(screen.getByText('Persia')).toBeInTheDocument();
    expect(screen.getByText(/7/)).toBeInTheDocument();
    expect(screen.getByText(/3/)).toBeInTheDocument();
    expect(screen.getByText('🏠')).toBeInTheDocument();
  });

  it('renders the outdoor row icon for an outdoor card', () => {
    render(<CatCardFace card={makeCard({ row: 'outdoor' })} power={5} variant="full" />);
    expect(screen.getByText('🌳')).toBeInTheDocument();
  });

  it.each([
    ['common', 'text-slate-400'],
    ['uncommon', 'text-sky-400'],
    ['epic', 'text-fuchsia-400'],
    ['legendary', 'text-amber-400'],
  ] as const)('renders the %s rarity badge', (rarity, expectedClass) => {
    render(<CatCardFace card={makeCard({ rarity })} power={5} variant="full" />);
    const badge = screen.getByTitle(rarity);
    expect(badge).toHaveClass(expectedClass);
    expect(badge).toHaveTextContent('♦');
  });

  it('renders no emerald border when not selected', () => {
    const { container } = render(<CatCardFace card={makeCard()} power={5} variant="full" />);
    expect(container.firstChild).not.toHaveClass('border-emerald-400');
  });

  it('renders an emerald border when selected', () => {
    const { container } = render(
      <CatCardFace card={makeCard()} power={5} variant="full" selected />
    );
    expect(container.firstChild).toHaveClass('border-emerald-400');
  });

  it('renders a full variant wider than a compact variant', () => {
    const { container: full } = render(<CatCardFace card={makeCard()} power={5} variant="full" />);
    const { container: compact } = render(
      <CatCardFace card={makeCard()} power={5} variant="compact" />
    );
    expect(full.firstChild).toHaveClass('w-40');
    expect(compact.firstChild).toHaveClass('w-24');
  });

  it('renders the breed image with the card name as alt text', () => {
    render(<CatCardFace card={makeCard()} power={5} variant="full" />);
    const img = screen.getByRole('img', { name: 'Persia' }) as HTMLImageElement;
    expect(img.src).toBe('https://cdn2.thecatapi.com/images/abc.jpg');
  });

  it('renders a paw fallback when imageUrl is empty', () => {
    render(<CatCardFace card={makeCard({ imageUrl: '' })} power={5} variant="full" />);
    expect(screen.queryByRole('img', { name: 'Persia' })).not.toBeInTheDocument();
    expect(screen.getByText('🐾')).toBeInTheDocument();
  });

  it('swaps to the paw fallback when the image fails to load', () => {
    render(<CatCardFace card={makeCard()} power={5} variant="full" />);
    const img = screen.getByRole('img', { name: 'Persia' });
    fireEvent.error(img);
    expect(screen.queryByRole('img', { name: 'Persia' })).not.toBeInTheDocument();
    expect(screen.getByText('🐾')).toBeInTheDocument();
  });
});

describe('CatCardFace description', () => {
  it('renders the description on the full variant', () => {
    render(
      <CatCardFace
        card={makeCard({ description: 'A calm, affectionate breed.' })}
        power={5}
        variant="full"
      />
    );
    expect(screen.getByText('A calm, affectionate breed.')).toBeInTheDocument();
  });

  it('does not render the description on the compact variant', () => {
    render(
      <CatCardFace
        card={makeCard({ description: 'A calm, affectionate breed.' })}
        power={5}
        variant="compact"
      />
    );
    expect(screen.queryByText('A calm, affectionate breed.')).not.toBeInTheDocument();
  });
});

describe('CatCardFace fusion badge', () => {
  it('renders a fusion badge when fusionLevel is set', () => {
    render(<CatCardFace card={makeCard({ fusionLevel: 3 })} power={8} variant="full" />);
    expect(screen.getByText('✦3')).toBeInTheDocument();
  });

  it('does not render a fusion badge when fusionLevel is absent', () => {
    render(<CatCardFace card={makeCard()} power={5} variant="full" />);
    expect(screen.queryByText(/✦/)).not.toBeInTheDocument();
  });
});
