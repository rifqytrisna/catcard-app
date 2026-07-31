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
const lariTidur = SPECIAL_CARDS.find((c) => c.id === 'special-lari-tidur')!;
const beriVitamin = SPECIAL_CARDS.find((c) => c.id === 'special-beri-vitamin')!;
const mengeongKeras = SPECIAL_CARDS.find((c) => c.id === 'special-mengeong-keras')!;
const cakarGanda = SPECIAL_CARDS.find((c) => c.id === 'special-cakar-ganda')!;
const gigitanKilat = SPECIAL_CARDS.find((c) => c.id === 'special-gigitan-kilat')!;
const perisaiKokoh = SPECIAL_CARDS.find((c) => c.id === 'special-perisai-kokoh')!;
const susuHangat = SPECIAL_CARDS.find((c) => c.id === 'special-susu-hangat')!;
const amukanLiar = SPECIAL_CARDS.find((c) => c.id === 'special-amukan-liar')!;
const desisanMarah = SPECIAL_CARDS.find((c) => c.id === 'special-desisan-marah')!;
const cakarBeku = SPECIAL_CARDS.find((c) => c.id === 'special-cakar-beku')!;
const tarikNapas = SPECIAL_CARDS.find((c) => c.id === 'special-tarik-napas')!;
const copotPerisai = SPECIAL_CARDS.find((c) => c.id === 'special-copot-perisai')!;
const curiKartu = SPECIAL_CARDS.find((c) => c.id === 'special-curi-kartu')!;
const semangatTim = SPECIAL_CARDS.find((c) => c.id === 'special-semangat-tim')!;
const wabahPenyakit = SPECIAL_CARDS.find((c) => c.id === 'special-wabah-penyakit')!;
const mandiBersih = SPECIAL_CARDS.find((c) => c.id === 'special-mandi-bersih')!;
const vitaminSuper = SPECIAL_CARDS.find((c) => c.id === 'special-vitamin-super')!;
const curiSemangat = SPECIAL_CARDS.find((c) => c.id === 'special-curi-semangat')!;

export const ENEMY_STAGES: EnemyStage[] = [
  {
    id: 'stage-1-kutu-nakal',
    name: 'Kutu Nakal',
    initialHandSize: 8,
    deck: [
      ragdoll,
      ragdoll,
      ragdoll,
      britishShorthair,
      britishShorthair,
      scottishFold,
      scottishFold,
      persian,
      persian,
      siamese,
      siamese,
      abyssinian,
      abyssinian,
      abyssinian,
      cakarMaut,
      mengeongKeras,
      lariTidur,
      susuHangat,
      copotPerisai,
      curiKartu,
      gigitanKilat,
      curiSemangat,
    ],
    mechanic: {
      id: 'lowest-power-drain',
      description: "Reduces power of the player's lowest-power card each round.",
    },
  },
  {
    id: 'stage-2-kuman-jahat',
    name: 'Kuman Jahat',
    initialHandSize: 10,
    deck: [
      sphynx,
      sphynx,
      sphynx,
      abyssinian,
      abyssinian,
      abyssinian,
      siamese,
      siamese,
      siamese,
      maineCoon,
      maineCoon,
      maineCoon,
      persian,
      persian,
      persian,
      scottishFold,
      scottishFold,
      scottishFold,
      cakarMaut,
      mengeongKeras,
      beriVitamin,
      wabahPenyakit,
      cakarGanda,
      amukanLiar,
      desisanMarah,
      tarikNapas,
    ],
    mechanic: {
      id: 'stacking-drain',
      description: 'Power-reduction effect that worsens each round it remains active.',
    },
  },
  {
    id: 'stage-3-jadwal-mandi',
    name: 'Jadwal Mandi',
    initialHandSize: 12,
    deck: [
      bengal,
      bengal,
      bengal,
      bengal,
      bengal,
      bengal,
      savannah,
      savannah,
      savannah,
      savannah,
      savannah,
      savannah,
      maineCoon,
      maineCoon,
      maineCoon,
      ragdoll,
      ragdoll,
      ragdoll,
      britishShorthair,
      britishShorthair,
      britishShorthair,
      cakarMaut,
      mengeongKeras,
      beriVitamin,
      wabahPenyakit,
      semangatTim,
      perisaiKokoh,
      cakarBeku,
      vitaminSuper,
      mandiBersih,
    ],
    mechanic: {
      id: 'row-wipe-ultimate',
      description: 'Once per match, halves power of one entire player row.',
    },
  },
];
