import { useEffect, useReducer } from 'react';
import { gameReducer, initialGameState, type GameAction } from '../engine/gameReducer';
import { decideEnemyAction } from '../engine/enemyAI';
import { totalRowPower, type PlacedCard } from '../engine/power';
import { isCatCard } from '../types/game';

const AI_DELAY_MS = 700;
const ROUND_RESOLUTION_DELAY_MS = 1200;

export function useGameEngine() {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);

  useEffect(() => {
    if (state.phase !== 'ROUND_ENEMY_TURN') return;
    const timer = setTimeout(() => {
      const enemyAll = [...state.enemyBoard.indoor, ...state.enemyBoard.outdoor];
      const playerAll = [...state.playerBoard.indoor, ...state.playerBoard.outdoor];
      const enemyPower = totalRowPower(enemyAll, enemyAll);
      const playerPower = totalRowPower(playerAll, playerAll);
      const decision = decideEnemyAction(state.enemyHand, enemyPower, playerPower);

      if (decision.action === 'pass') {
        dispatch({ type: 'PASS', side: 'enemy' });
        return;
      }

      const card = decision.card;
      const action: GameAction = isCatCard(card)
        ? { type: 'PLAY_CARD', side: 'enemy', card }
        : card.type === 'attack'
          ? { type: 'PLAY_CARD', side: 'enemy', card, targetCardId: pickAttackTarget(playerAll) }
          : card.type === 'heal' || card.type === 'defend'
            ? { type: 'PLAY_CARD', side: 'enemy', card, targetCardId: enemyAll[0]?.card.id }
            : { type: 'PLAY_CARD', side: 'enemy', card, targetRow: pickWeakerPlayerRow(playerAll) };

      dispatch(action);
    }, AI_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state.phase, state.enemyHand, state.enemyBoard, state.playerBoard]);

  useEffect(() => {
    if (state.phase !== 'ROUND_RESOLUTION') return;
    const timer = setTimeout(
      () => dispatch({ type: 'ACKNOWLEDGE_ROUND' }),
      ROUND_RESOLUTION_DELAY_MS
    );
    return () => clearTimeout(timer);
  }, [state.phase]);

  return { state, dispatch };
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
