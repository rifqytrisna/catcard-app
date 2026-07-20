import type { RawBreed } from './breedParser';

const API_BASE_URL = 'https://api.thecatapi.com/v1';

export async function fetchBreeds(): Promise<RawBreed[]> {
  const response = await fetch(`${API_BASE_URL}/breeds`);
  if (!response.ok) {
    throw new Error(`Cat API request failed with status ${response.status}`);
  }
  return response.json();
}
