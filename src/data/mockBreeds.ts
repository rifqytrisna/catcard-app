import type { CatCard } from '../types/game';

export const MOCK_BREEDS: CatCard[] = [
  { id: 'cat-persian', breedId: 'pers', name: 'Persia', imageUrl: '/mock/persian.png', basePower: 5, speed: 2, row: 'indoor', rarity: 'uncommon' },
  { id: 'cat-siamese', breedId: 'siam', name: 'Siamese', imageUrl: '/mock/siamese.png', basePower: 4, speed: 5, row: 'outdoor', rarity: 'common' },
  { id: 'cat-maine-coon', breedId: 'mcoo', name: 'Maine Coon', imageUrl: '/mock/mainecoon.png', basePower: 7, speed: 3, row: 'outdoor', rarity: 'epic' },
  { id: 'cat-sphynx', breedId: 'sphy', name: 'Sphynx', imageUrl: '/mock/sphynx.png', basePower: 6, speed: 4, row: 'indoor', rarity: 'uncommon' },
  { id: 'cat-bengal', breedId: 'beng', name: 'Bengal', imageUrl: '/mock/bengal.png', basePower: 8, speed: 5, row: 'outdoor', rarity: 'legendary' },
  { id: 'cat-ragdoll', breedId: 'ragd', name: 'Ragdoll', imageUrl: '/mock/ragdoll.png', basePower: 4, speed: 2, row: 'indoor', rarity: 'common' },
  { id: 'cat-abyssinian', breedId: 'abys', name: 'Abyssinian', imageUrl: '/mock/abyssinian.png', basePower: 5, speed: 5, row: 'outdoor', rarity: 'uncommon' },
  { id: 'cat-british-shorthair', breedId: 'brsh', name: 'British Shorthair', imageUrl: '/mock/britishshorthair.png', basePower: 4, speed: 2, row: 'indoor', rarity: 'common' },
  { id: 'cat-scottish-fold', breedId: 'sfol', name: 'Scottish Fold', imageUrl: '/mock/scottishfold.png', basePower: 5, speed: 3, row: 'indoor', rarity: 'uncommon' },
  { id: 'cat-savannah', breedId: 'sava', name: 'Savannah', imageUrl: '/mock/savannah.png', basePower: 9, speed: 5, row: 'outdoor', rarity: 'legendary' },
];
