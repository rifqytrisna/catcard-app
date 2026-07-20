import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';

vi.mock('./api/catApi', () => ({
  fetchBreeds: vi.fn().mockRejectedValue(new Error('offline in tests, use local fixture')),
}));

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
});

describe('App', () => {
  it('renders SquadSelect once breed data loads', async () => {
    renderApp();
    await waitFor(() => expect(screen.getByText(/Choose your squad/)).toBeInTheDocument());
  });

  it('renders the battle board after confirming a squad', async () => {
    renderApp();
    await waitFor(() => expect(screen.getByText(/Choose your squad/)).toBeInTheDocument());
    const cards = screen.getAllByRole('button', { name: /./ }).slice(0, 3);
    await userEvent.click(cards[0]);
    await userEvent.click(cards[1]);
    await userEvent.click(cards[2]);
    await userEvent.click(screen.getByRole('button', { name: 'Confirm Squad' }));
    expect(screen.getByText('Kutu Nakal')).toBeInTheDocument();
  });

  it('persists the confirmed squad and deck selection to LocalStorage', async () => {
    renderApp();
    await waitFor(() => expect(screen.getByText(/Choose your squad/)).toBeInTheDocument());

    // Deliberately pick cards 4-6 in pool order (Sphynx, Bengal, Ragdoll),
    // NOT the first 3 (Persian, Siamese, Maine Coon) which is also the
    // starter squad createFreshSave would pick by default. This ensures the
    // assertion below can only pass if the player's actual selection was
    // persisted, not the untouched starter squad.
    const cardButtons = screen.getAllByRole('button', { name: /./ }).slice(3, 6);
    await userEvent.click(cardButtons[0]);
    await userEvent.click(cardButtons[1]);
    await userEvent.click(cardButtons[2]);
    await userEvent.click(screen.getByRole('button', { name: 'Confirm Squad' }));

    const raw = localStorage.getItem('catcard-save-v1');
    expect(raw).not.toBeNull();
    const saved = JSON.parse(raw!) as { squad: string[]; deckCardIds: string[] };

    const expectedSquadIds = ['cat-sphy', 'cat-beng', 'cat-ragd'];
    expect(saved.squad).toHaveLength(3);
    expect(new Set(saved.squad)).toEqual(new Set(expectedSquadIds));
    // Not the default starter squad (first 3 in pool order).
    expect(saved.squad).not.toEqual(['cat-pers', 'cat-siam', 'cat-mcoo']);

    expect(saved.deckCardIds).toHaveLength(15);
    for (const id of expectedSquadIds) {
      expect(saved.deckCardIds).toContain(id);
    }
  });
});
