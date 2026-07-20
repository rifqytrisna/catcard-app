import { describe, it, expect, vi, afterEach } from 'vitest';
import { fetchBreeds } from './catApi';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchBreeds', () => {
  it('returns parsed JSON on a successful response', async () => {
    const mockBreeds = [{ id: 'beng', name: 'Bengal' }];
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(mockBreeds) })
    );
    const result = await fetchBreeds();
    expect(result).toEqual(mockBreeds);
    expect(fetch).toHaveBeenCalledWith('https://api.thecatapi.com/v1/breeds');
  });

  it('throws when the response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    await expect(fetchBreeds()).rejects.toThrow('Cat API request failed with status 500');
  });
});
