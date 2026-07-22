import { useQuery } from '@tanstack/react-query';
import { fetchBreeds } from '../api/catApi';
import { parseBreedToCard } from '../api/breedParser';
import { LOCAL_BREED_FIXTURE } from '../data/localBreedFixture';
import type { CatCard } from '../types/game';

export function useCatBreeds() {
  return useQuery<CatCard[]>({
    queryKey: ['cat-breeds'],
    queryFn: async () => {
      try {
        const raw = await fetchBreeds();
        return raw.map(parseBreedToCard).filter((card) => card.imageUrl !== '');
      } catch {
        return LOCAL_BREED_FIXTURE.map(parseBreedToCard).filter((card) => card.imageUrl !== '');
      }
    },
    staleTime: Infinity,
  });
}
