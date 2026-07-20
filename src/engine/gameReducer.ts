import type { CatCard, DeckCard, GamePhase, Row } from '../types/game';
import { isCatCard } from '../types/game';
import type { PlacedCard, SideBoard } from './power';
import { resolveRound, resolveStage } from './roundResolution';
import {
  determineFirstRoundOrder,
  determineNextRoundOrder,
  type Side,
  type RoundOutcome,
} from './turnOrder';
import { shuffle, drawCards } from './deck';
import { INITIAL_HAND_SIZE, ROUND_REPLENISH_SIZE, STAGE_COUNT, STAGE_REWARDS } from './constants';
import { ENEMY_STAGES } from '../data/enemies';

export interface GameState {
  phase: GamePhase;
  squad: CatCard[];
  deck: DeckCard[];
  playerHand: DeckCard[];
  enemyHand: DeckCard[];
  playerBoard: SideBoard;
  enemyBoard: SideBoard;
  playerPassed: boolean;
  enemyPassed: boolean;
  activeSide: Side;
  roundStarter: Side;
  roundsWonPlayer: number;
  roundsWonEnemy: number;
  roundsPlayed: number;
  currentStageIndex: number;
  coins: number;
  lastRoundOutcome: RoundOutcome | null;
}

export type GameAction =
  | { type: 'CONFIRM_SQUAD'; squad: CatCard[]; deck: DeckCard[]; startingCoins?: number }
  | { type: 'PLAY_CARD'; side: Side; card: DeckCard; targetCardId?: string; targetRow?: Row }
  | { type: 'PASS'; side: Side }
  | { type: 'ACKNOWLEDGE_ROUND' }
  | { type: 'ACKNOWLEDGE_STAGE' };

export const initialGameState: GameState = {
  phase: 'SQUAD_SELECT',
  squad: [],
  deck: [],
  playerHand: [],
  enemyHand: [],
  playerBoard: { indoor: [], outdoor: [] },
  enemyBoard: { indoor: [], outdoor: [] },
  playerPassed: false,
  enemyPassed: false,
  activeSide: 'player',
  roundStarter: 'player',
  roundsWonPlayer: 0,
  roundsWonEnemy: 0,
  roundsPlayed: 0,
  currentStageIndex: 0,
  coins: 0,
  lastRoundOutcome: null,
};

function averageSpeed(cards: CatCard[]): number {
  if (cards.length === 0) return 0;
  return cards.reduce((sum, c) => sum + c.speed, 0) / cards.length;
}

function applyToTarget(
  board: SideBoard,
  targetCardId: string,
  mutate: (p: PlacedCard) => PlacedCard
): SideBoard {
  return {
    indoor: board.indoor.map((p) => (p.card.id === targetCardId ? mutate(p) : p)),
    outdoor: board.outdoor.map((p) => (p.card.id === targetCardId ? mutate(p) : p)),
  };
}

function applyToRow(board: SideBoard, row: Row, mutate: (p: PlacedCard) => PlacedCard): SideBoard {
  return { ...board, [row]: board[row].map(mutate) };
}

function opponentOf(side: Side): Side {
  return side === 'player' ? 'enemy' : 'player';
}

function emptyBoard(): SideBoard {
  return { indoor: [], outdoor: [] };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'CONFIRM_SQUAD': {
      const shuffled = shuffle(action.deck);
      const { drawn, remaining } = drawCards(shuffled, INITIAL_HAND_SIZE);
      const stage = ENEMY_STAGES[0];
      const roundStarter = determineFirstRoundOrder(
        averageSpeed(action.squad),
        averageSpeed(stage.deck.filter(isCatCard))
      );
      return {
        ...initialGameState,
        squad: action.squad,
        deck: remaining,
        playerHand: drawn,
        enemyHand: [...stage.deck],
        roundStarter,
        activeSide: roundStarter,
        coins: action.startingCoins ?? 0,
        phase: roundStarter === 'player' ? 'ROUND_PLAYER_TURN' : 'ROUND_ENEMY_TURN',
      };
    }

    case 'PLAY_CARD': {
      if (state.phase !== 'ROUND_PLAYER_TURN' && state.phase !== 'ROUND_ENEMY_TURN') {
        return state;
      }
      if (action.side !== state.activeSide) {
        return state;
      }

      const { side, card, targetCardId, targetRow } = action;
      const hand = side === 'player' ? state.playerHand : state.enemyHand;
      const ownBoard = side === 'player' ? state.playerBoard : state.enemyBoard;
      const opponentBoard = side === 'player' ? state.enemyBoard : state.playerBoard;

      let nextOwnBoard = ownBoard;
      let nextOpponentBoard = opponentBoard;

      if (isCatCard(card)) {
        const placed: PlacedCard = { card, row: card.row, shielded: false, reduction: 0, boost: 0 };
        nextOwnBoard = { ...ownBoard, [card.row]: [...ownBoard[card.row], placed] };
      } else if (card.type === 'attack' && targetCardId) {
        nextOpponentBoard = applyToTarget(opponentBoard, targetCardId, (p) => ({
          ...p,
          reduction: p.reduction + card.value,
        }));
      } else if (card.type === 'defend' && targetCardId) {
        nextOwnBoard = applyToTarget(ownBoard, targetCardId, (p) => ({ ...p, shielded: true }));
      } else if (card.type === 'heal' && targetCardId) {
        nextOwnBoard = applyToTarget(ownBoard, targetCardId, (p) => ({
          ...p,
          boost: p.boost + card.value,
        }));
      } else if (card.type === 'debuff' && targetRow) {
        nextOpponentBoard = applyToRow(opponentBoard, targetRow, (p) => ({
          ...p,
          reduction: p.reduction + card.value,
        }));
      }

      const nextHand = hand.filter((c) => c.id !== card.id);
      const otherPassed = side === 'player' ? state.enemyPassed : state.playerPassed;
      const nextActiveSide: Side = otherPassed ? side : opponentOf(side);

      return {
        ...state,
        playerHand: side === 'player' ? nextHand : state.playerHand,
        enemyHand: side === 'enemy' ? nextHand : state.enemyHand,
        playerBoard: side === 'player' ? nextOwnBoard : nextOpponentBoard,
        enemyBoard: side === 'enemy' ? nextOwnBoard : nextOpponentBoard,
        activeSide: nextActiveSide,
        phase: nextActiveSide === 'player' ? 'ROUND_PLAYER_TURN' : 'ROUND_ENEMY_TURN',
      };
    }

    case 'PASS': {
      if (state.phase !== 'ROUND_PLAYER_TURN' && state.phase !== 'ROUND_ENEMY_TURN') {
        return state;
      }
      if (action.side !== state.activeSide) {
        return state;
      }

      const playerPassed = action.side === 'player' ? true : state.playerPassed;
      const enemyPassed = action.side === 'enemy' ? true : state.enemyPassed;

      if (playerPassed && enemyPassed) {
        const outcome = resolveRound(state.playerBoard, state.enemyBoard);
        return {
          ...state,
          playerPassed,
          enemyPassed,
          roundsWonPlayer: state.roundsWonPlayer + (outcome === 'player' ? 1 : 0),
          roundsWonEnemy: state.roundsWonEnemy + (outcome === 'enemy' ? 1 : 0),
          roundsPlayed: state.roundsPlayed + 1,
          lastRoundOutcome: outcome,
          phase: 'ROUND_RESOLUTION',
        };
      }

      const nextActiveSide = opponentOf(action.side);
      return {
        ...state,
        playerPassed,
        enemyPassed,
        activeSide: nextActiveSide,
        phase: nextActiveSide === 'player' ? 'ROUND_PLAYER_TURN' : 'ROUND_ENEMY_TURN',
      };
    }

    case 'ACKNOWLEDGE_ROUND': {
      const stageResult = resolveStage(
        state.roundsWonPlayer,
        state.roundsWonEnemy,
        state.roundsPlayed
      );
      if (stageResult === 'enemy') {
        return { ...state, phase: 'GAME_OVER' };
      }
      if (stageResult === 'player') {
        const reward = STAGE_REWARDS[state.currentStageIndex] ?? 0;
        return { ...state, phase: 'STAGE_RESULT', coins: state.coins + reward };
      }
      const nextRoundStarter = determineNextRoundOrder(
        state.lastRoundOutcome ?? 'tie',
        state.roundStarter
      );
      const { drawn, remaining } = drawCards(state.deck, ROUND_REPLENISH_SIZE);
      return {
        ...state,
        deck: remaining,
        playerHand: [...state.playerHand, ...drawn],
        playerBoard: emptyBoard(),
        enemyBoard: emptyBoard(),
        playerPassed: false,
        enemyPassed: false,
        roundStarter: nextRoundStarter,
        activeSide: nextRoundStarter,
        phase: nextRoundStarter === 'player' ? 'ROUND_PLAYER_TURN' : 'ROUND_ENEMY_TURN',
        lastRoundOutcome: null,
      };
    }

    case 'ACKNOWLEDGE_STAGE': {
      const nextStageIndex = state.currentStageIndex + 1;
      if (nextStageIndex >= STAGE_COUNT) {
        return { ...state, phase: 'RUN_COMPLETE' };
      }
      const stage = ENEMY_STAGES[nextStageIndex];
      const roundStarter = determineFirstRoundOrder(
        averageSpeed(state.squad),
        averageSpeed(stage.deck.filter(isCatCard))
      );
      return {
        ...state,
        currentStageIndex: nextStageIndex,
        enemyHand: [...stage.deck],
        roundsWonPlayer: 0,
        roundsWonEnemy: 0,
        roundsPlayed: 0,
        roundStarter,
        activeSide: roundStarter,
        playerBoard: emptyBoard(),
        enemyBoard: emptyBoard(),
        playerPassed: false,
        enemyPassed: false,
        phase: roundStarter === 'player' ? 'ROUND_PLAYER_TURN' : 'ROUND_ENEMY_TURN',
      };
    }

    default:
      return state;
  }
}
