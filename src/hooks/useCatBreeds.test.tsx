import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useCatBreeds } from './useCatBreeds';
import { LOCAL_BREED_FIXTURE } from '../data/localBreedFixture';

vi.mock('../api/catApi', () => ({
  fetchBreeds: vi.fn(),
}));

import { fetchBreeds } from '../api/catApi';

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

afterEach(() => {
  vi.resetAllMocks();
});

describe('useCatBreeds', () => {
  it('returns parsed cards from the API on success', async () => {
    vi.mocked(fetchBreeds).mockResolvedValue([
      { id: 'beng', name: 'Bengal', energy_level: 5, intelligence: 4, grooming: 5, indoor: 0 },
    ]);
    const { result } = renderHook(() => useCatBreeds(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.[0].name).toBe('Bengal');
  });

  it('falls back to the local fixture when the API call fails', async () => {
    vi.mocked(fetchBreeds).mockRejectedValue(new Error('network error'));
    const { result } = renderHook(() => useCatBreeds(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(LOCAL_BREED_FIXTURE.length);
  });
});
