import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import { fetchBreeds } from './api/catApi';
import { audioManager } from './audio/audioManager';
import type { RawBreed } from './api/breedParser';

vi.mock('./api/catApi', () => ({ fetchBreeds: vi.fn() }));

vi.mock('./audio/audioManager', () => ({
  audioManager: { preload: vi.fn().mockResolvedValue(undefined), play: vi.fn(), setMuted: vi.fn() },
}));

vi.mock('./engine/deck', async (importActual) => {
  const actual = await importActual<typeof import('./engine/deck')>();
  return { ...actual, shuffle: <T,>(items: T[]): T[] => [...items].reverse() };
});

function makeRawBreeds(count: number): RawBreed[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `test${i}`,
    name: `Test Breed ${i}`,
    energy_level: 3,
    intelligence: 2,
    grooming: 10,
    indoor: i % 2,
    reference_image_id: `test-image-${i}`,
  }));
}

function renderApp() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.mocked(fetchBreeds).mockResolvedValue(makeRawBreeds(22));
  vi.mocked(audioManager.preload).mockClear();
});

describe('App', () => {
  it('renders the DeckBuilder once breed data loads', async () => {
    renderApp();
    await waitFor(() => expect(screen.getByText(/Total 0\/20–30/)).toBeInTheDocument());
  });

  it('renders the battle board after confirming a deck', async () => {
    renderApp();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Confirm Deck/ })).toBeInTheDocument()
    );
    const unitButtons = screen.getAllByRole('button', { name: /Test Breed/ });
    for (let i = 0; i < 20; i++) await userEvent.click(unitButtons[i]);
    await userEvent.click(screen.getByRole('button', { name: /Confirm Deck/ }));

    // Battle view renders both board labels.
    expect(screen.getByText('You')).toBeInTheDocument();
    expect(screen.getByText('Enemy')).toBeInTheDocument();
  });

  it('preloads audio SFX on confirming the deck', async () => {
    renderApp();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Confirm Deck/ })).toBeInTheDocument()
    );
    const unitButtons = screen.getAllByRole('button', { name: /Test Breed/ });
    for (let i = 0; i < 20; i++) await userEvent.click(unitButtons[i]);

    expect(audioManager.preload).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: /Confirm Deck/ }));
    expect(audioManager.preload).toHaveBeenCalledTimes(1);
  });

  it('does not start the battle until sfx preload resolves, so no sound is silently dropped', async () => {
    // Regression test: preload() used to be fire-and-forget, so the battle
    // could start (and the player could act) before sfx buffers were ready,
    // silently dropping the first sound(s). Confirm now awaits preload.
    let resolvePreload!: () => void;
    vi.mocked(audioManager.preload).mockReturnValueOnce(
      new Promise((resolve) => {
        resolvePreload = () => resolve(undefined);
      })
    );

    renderApp();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Confirm Deck/ })).toBeInTheDocument()
    );
    const unitButtons = screen.getAllByRole('button', { name: /Test Breed/ });
    for (let i = 0; i < 20; i++) await userEvent.click(unitButtons[i]);
    await userEvent.click(screen.getByRole('button', { name: /Confirm Deck/ }));

    // Still on DeckBuilder: preload hasn't resolved yet.
    expect(screen.queryByText('You')).toBeNull();

    resolvePreload();
    await waitFor(() => expect(screen.getByText('You')).toBeInTheDocument());
  });

  it('persists the confirmed deck to LocalStorage', async () => {
    renderApp();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Confirm Deck/ })).toBeInTheDocument()
    );
    const unitButtons = screen.getAllByRole('button', { name: /Test Breed/ });
    for (let i = 0; i < 20; i++) await userEvent.click(unitButtons[i]);
    await userEvent.click(screen.getByRole('button', { name: /Confirm Deck/ }));

    const raw = localStorage.getItem('catcard-save-v1');
    expect(raw).not.toBeNull();
    const saved = JSON.parse(raw!) as { squad: string[]; deckCardIds: string[] };
    expect(saved.squad).toHaveLength(20);
    expect(saved.deckCardIds).toHaveLength(20);
    for (const id of saved.squad) {
      expect(saved.deckCardIds).toContain(id);
    }
  });

  it('lets the player start targeting a special card and cancel it', async () => {
    renderApp();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Confirm Deck/ })).toBeInTheDocument()
    );

    // Select 16 units + all 4 owned specials = 20 cards.
    const unitButtons = screen.getAllByRole('button', { name: /Test Breed/ });
    for (let i = 0; i < 16; i++) await userEvent.click(unitButtons[i]);
    for (const name of ['Cakar Maut', 'Lari Tidur', 'Beri Vitamin', 'Mengeong Keras']) {
      await userEvent.click(screen.getByRole('button', { name: new RegExp(name) }));
    }
    await userEvent.click(screen.getByRole('button', { name: /Confirm Deck/ }));

    // Player moves first; hand contains the 4 specials (deck reversed on shuffle).
    await waitFor(() => expect(screen.getByText('You')).toBeInTheDocument());
    const handAttack = screen.getByRole('button', { name: /Cakar Maut/ });
    await userEvent.click(handAttack);

    // Targeting banner appears.
    expect(screen.getByText(/enemy card/i)).toBeInTheDocument();

    // Cancel closes it without playing.
    await userEvent.click(screen.getByRole('button', { name: /Cancel/i }));
    expect(screen.queryByText(/enemy card/i)).toBeNull();
  });

  it('dispatches a self-cast special immediately without opening the targeting banner', async () => {
    renderApp();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Confirm Deck/ })).toBeInTheDocument()
    );

    // Select 19 units + Tarik Napas (a self-cast "draw" special) = 20 cards.
    const unitButtons = screen.getAllByRole('button', { name: /Test Breed/ });
    for (let i = 0; i < 19; i++) await userEvent.click(unitButtons[i]);
    await userEvent.click(screen.getByRole('button', { name: /Tarik Napas/ }));
    await userEvent.click(screen.getByRole('button', { name: /Confirm Deck/ }));

    // Player moves first; hand contains Tarik Napas (deck reversed on shuffle).
    await waitFor(() => expect(screen.getByText('You')).toBeInTheDocument());
    await userEvent.click(screen.getByRole('button', { name: /Tarik Napas/ }));

    // No targeting banner opens for a self-cast card.
    expect(screen.queryByText(/no target/i)).toBeNull();
    // The card was consumed from hand (dispatched immediately).
    expect(screen.queryByRole('button', { name: /Tarik Napas/ })).toBeNull();
  });
});
