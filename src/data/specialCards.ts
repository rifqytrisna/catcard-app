import type { SpecialCard } from '../types/game';

export const SPECIAL_CARDS: SpecialCard[] = [
  {
    id: 'special-cakar-maut',
    name: 'Cakar Maut',
    type: 'attack',
    value: 3,
    description: "Reduce a target enemy card's power by 3.",
  },
  {
    id: 'special-lari-tidur',
    name: 'Lari Tidur',
    type: 'defend',
    value: 0,
    description: 'Shield a friendly card from power-reduction for the rest of the round.',
  },
  {
    id: 'special-beri-vitamin',
    name: 'Beri Vitamin',
    type: 'heal',
    value: 3,
    description: "Boost a friendly card's power by 3.",
  },
  {
    id: 'special-mengeong-keras',
    name: 'Mengeong Keras',
    type: 'debuff',
    value: 2,
    description: 'Reduce power of every card in an enemy row by 2.',
  },
];
