import type { EnemyStage } from '../types/game';
import { MOCK_BREEDS } from './mockBreeds';
import { SPECIAL_CARDS } from './specialCards';

const [
  persian,
  siamese,
  maineCoon,
  sphynx,
  bengal,
  ragdoll,
  abyssinian,
  britishShorthair,
  scottishFold,
  savannah,
] = MOCK_BREEDS;
const [cakarMaut, , beriVitamin, mengeongKeras] = SPECIAL_CARDS;

export const ENEMY_STAGES: EnemyStage[] = [
  {
    id: 'stage-1-kutu-nakal',
    name: 'Kutu Nakal',
    deck: [ragdoll, britishShorthair, scottishFold, persian, cakarMaut, mengeongKeras],
    mechanic: {
      id: 'lowest-power-drain',
      description: "Reduces power of the player's lowest-power card each round.",
    },
  },
  {
    id: 'stage-2-kuman-jahat',
    name: 'Kuman Jahat',
    deck: [sphynx, abyssinian, siamese, maineCoon, cakarMaut, mengeongKeras, beriVitamin],
    mechanic: {
      id: 'stacking-drain',
      description: 'Power-reduction effect that worsens each round it remains active.',
    },
  },
  {
    id: 'stage-3-jadwal-mandi',
    name: 'Jadwal Mandi',
    deck: [bengal, savannah, maineCoon, bengal, savannah, cakarMaut, mengeongKeras, beriVitamin],
    mechanic: {
      id: 'row-wipe-ultimate',
      description: 'Once per match, halves power of one entire player row.',
    },
  },
];
