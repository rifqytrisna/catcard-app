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
});
