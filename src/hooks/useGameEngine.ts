import { useCallback, useEffect, useReducer } from 'react';
import { gameReducer, initialGameState, type GameAction } from '../engine/gameReducer';
import { decideEnemyAction } from '../engine/enemyAI';
import { totalRowPower, type PlacedCard } from '../engine/power';
import { isCatCard } from '../types/game';
import { audioManager, type SfxName } from '../audio/audioManager';
import { useScreenShake } from './useScreenShake';

const AI_DELAY_MS = 700;
const ROUND_RESOLUTION_DELAY_MS = 1200;

function playSfxForAction(action: GameAction): void {
  if (action.type === 'PASS') {
    audioManager.play('pass');
    return;
  }
  if (action.type !== 'PLAY_CARD') return;
  if (isCatCard(action.card)) {
    audioManager.play('meow');
  } else {
    // Every SpecialCard in SPECIAL_CARDS has a matching entry in SFX_FILES
    // (see audioManager.ts), so this id is always a valid SfxName.
    audioManager.play(action.card.id as SfxName);
  }
}

export function useGameEngine() {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);
  const { shaking, triggerShake } = useScreenShake();

  const dispatchWithEffects = useCallback(
    (action: GameAction) => {
      playSfxForAction(action);
      if (action.type === 'PLAY_CARD' && !isCatCard(action.card) && action.card.type === 'attack') {
        triggerShake();
      }
      dispatch(action);
    },
    [triggerShake]
  );

  useEffect(() => {
    if (state.phase !== 'ROUND_ENEMY_TURN') return;
    const timer = setTimeout(() => {
      const enemyAll = [...state.enemyBoard.indoor, ...state.enemyBoard.outdoor];
      const playerAll = [...state.playerBoard.indoor, ...state.playerBoard.outdoor];
      const enemyPower = totalRowPower(enemyAll, enemyAll);
      const playerPower = totalRowPower(playerAll, playerAll);
      const decision = decideEnemyAction(state.enemyHand, enemyPower, playerPower);

      if (decision.action === 'pass') {
        dispatchWithEffects({ type: 'PASS', side: 'enemy' });
        return;
      }

      const card = decision.card;
      let action: GameAction;
      if (isCatCard(card)) {
        action = { type: 'PLAY_CARD', side: 'enemy', card };
      } else if (card.type === 'attack' || card.type === 'unshield') {
        action = {
          type: 'PLAY_CARD',
          side: 'enemy',
          card,
          targetCardId: pickAttackTarget(playerAll),
        };
      } else if (card.type === 'heal' || card.type === 'defend') {
        action = { type: 'PLAY_CARD', side: 'enemy', card, targetCardId: enemyAll[0]?.card.id };
      } else if (card.type === 'debuff') {
        action = {
          type: 'PLAY_CARD',
          side: 'enemy',
          card,
          targetRow: pickWeakerPlayerRow(playerAll),
        };
      } else {
        action = { type: 'PLAY_CARD', side: 'enemy', card };
      }

      dispatchWithEffects(action);
    }, AI_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state.phase, state.enemyHand, state.enemyBoard, state.playerBoard, dispatchWithEffects]);

  useEffect(() => {
    if (state.phase !== 'ROUND_PLAYER_TURN' || !state.playerForfeitedRound) return;
    const timer = setTimeout(() => {
      dispatchWithEffects({ type: 'PASS', side: 'player', forfeitRound: true });
    }, AI_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state.phase, state.playerForfeitedRound, dispatchWithEffects]);

  useEffect(() => {
    if (state.phase !== 'ROUND_RESOLUTION') return;
    const timer = setTimeout(
      () => dispatch({ type: 'ACKNOWLEDGE_ROUND' }),
      ROUND_RESOLUTION_DELAY_MS
    );
    return () => clearTimeout(timer);
  }, [state.phase]);

  return { state, dispatch: dispatchWithEffects, shaking };
}

function pickAttackTarget(playerAll: PlacedCard[]): string | undefined {
  if (playerAll.length === 0) return undefined;
  return [...playerAll].sort(
    (a, b) => totalRowPower([b], playerAll) - totalRowPower([a], playerAll)
  )[0]?.card.id;
}

function pickWeakerPlayerRow(playerAll: PlacedCard[]): 'indoor' | 'outdoor' {
  const indoor = playerAll.filter((p) => p.row === 'indoor');
  const outdoor = playerAll.filter((p) => p.row === 'outdoor');
  return totalRowPower(indoor, playerAll) >= totalRowPower(outdoor, playerAll)
    ? 'indoor'
    : 'outdoor';
}
