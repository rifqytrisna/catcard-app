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
    case 'unshield':
      return 'Select an enemy card to remove its shield';
    case 'stun':
    case 'draw':
    case 'discard':
    case 'rally':
    case 'curse':
    case 'cleanse':
    case 'purge':
      return 'This card requires no target';
  }
}
