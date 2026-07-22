import type { SideBoard } from './power';
import { totalRowPower } from './power';
import type { RoundOutcome } from './turnOrder';

export function resolveRound(
  playerBoard: SideBoard,
  enemyBoard: SideBoard,
  playerModifierAmount = 0,
  enemyModifierAmount = 0
): RoundOutcome {
  const playerAll = [...playerBoard.indoor, ...playerBoard.outdoor];
  const enemyAll = [...enemyBoard.indoor, ...enemyBoard.outdoor];
  const playerPower = totalRowPower(playerAll, playerAll) + playerModifierAmount;
  const enemyPower = totalRowPower(enemyAll, enemyAll) + enemyModifierAmount;
  if (playerPower > enemyPower) return 'player';
  if (enemyPower > playerPower) return 'enemy';
  return 'tie';
}

export function resolveStage(
  roundsWonPlayer: number,
  roundsWonEnemy: number,
  roundsPlayed: number
): 'player' | 'enemy' | 'ongoing' {
  if (roundsWonPlayer >= 2) return 'player';
  if (roundsWonEnemy >= 2) return 'enemy';
  if (roundsPlayed >= 3) {
    return roundsWonPlayer >= roundsWonEnemy ? 'player' : 'enemy';
  }
  return 'ongoing';
}
