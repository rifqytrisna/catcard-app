export type Row = 'indoor' | 'outdoor';
export type Rarity = 'common' | 'uncommon' | 'epic' | 'legendary';

export interface CatCard {
  id: string;
  breedId: string;
  name: string;
  imageUrl: string;
  basePower: number;
  speed: number;
  row: Row;
  rarity: Rarity;
  description: string;
  fusionLevel?: number;
}

export type SpecialCardType =
  | 'attack'
  | 'defend'
  | 'heal'
  | 'debuff'
  | 'stun'
  | 'draw'
  | 'unshield'
  | 'discard'
  | 'rally'
  | 'curse'
  | 'cleanse'
  | 'purge';

export interface SpecialCard {
  id: string;
  name: string;
  type: SpecialCardType;
  value: number;
  description: string;
}

export type DeckCard = CatCard | SpecialCard;

export function isCatCard(card: DeckCard): card is CatCard {
  return 'row' in card;
}

export type GamePhase =
  | 'SQUAD_SELECT'
  | 'ROUND_PLAYER_TURN'
  | 'ROUND_ENEMY_TURN'
  | 'ROUND_RESOLUTION'
  | 'STAGE_RESULT'
  | 'RUN_COMPLETE'
  | 'GAME_OVER';

export type EnemyMechanicId = 'lowest-power-drain' | 'stacking-drain' | 'row-wipe-ultimate';

export interface EnemyMechanic {
  id: EnemyMechanicId;
  description: string;
}

export interface EnemyStage {
  id: string;
  name: string;
  initialHandSize: number;
  deck: DeckCard[];
  mechanic: EnemyMechanic;
}
