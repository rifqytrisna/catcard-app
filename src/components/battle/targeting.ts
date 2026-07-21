import type { SpecialCardType } from '../../types/game';

export function targetingInstruction(type: SpecialCardType): string {
  switch (type) {
    case 'attack':
      return 'Select an enemy card to attack';
    case 'defend':
      return 'Select a friendly card to shield';
    case 'heal':
      return 'Select a friendly card to boost';
    case 'debuff':
      return 'Select an enemy row to weaken';
  }
}
