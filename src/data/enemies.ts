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

const cakarMaut = SPECIAL_CARDS.find((c) => c.id === 'special-cakar-maut')!;
const beriVitamin = SPECIAL_CARDS.find((c) => c.id === 'special-beri-vitamin')!;
const mengeongKeras = SPECIAL_CARDS.find((c) => c.id === 'special-mengeong-keras')!;
const semangatTim = SPECIAL_CARDS.find((c) => c.id === 'special-semangat-tim')!;
const wabahPenyakit = SPECIAL_CARDS.find((c) => c.id === 'special-wabah-penyakit')!;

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
    deck: [
      sphynx,
      abyssinian,
      siamese,
      maineCoon,
      cakarMaut,
      mengeongKeras,
      beriVitamin,
      wabahPenyakit,
    ],
    mechanic: {
      id: 'stacking-drain',
      description: 'Power-reduction effect that worsens each round it remains active.',
    },
  },
  {
    id: 'stage-3-jadwal-mandi',
    name: 'Jadwal Mandi',
    deck: [
      bengal,
      savannah,
      maineCoon,
      bengal,
      savannah,
      cakarMaut,
      mengeongKeras,
      beriVitamin,
      wabahPenyakit,
      semangatTim,
    ],
    mechanic: {
      id: 'row-wipe-ultimate',
      description: 'Once per match, halves power of one entire player row.',
    },
  },
];
