import type { SideBoard } from './power';
import { totalRowPower } from './power';
import type { RoundOutcome } from './turnOrder';

export function resolveRound(playerBoard: SideBoard, enemyBoard: SideBoard): RoundOutcome {
  const playerAll = [...playerBoard.indoor, ...playerBoard.outdoor];
  const enemyAll = [...enemyBoard.indoor, ...enemyBoard.outdoor];
  const playerPower = totalRowPower(playerAll, playerAll);
  const enemyPower = totalRowPower(enemyAll, enemyAll);
  if (playerPower > enemyPower) return 'player';
  if (enemyPower > playerPower) return 'enemy';
  return 'tie';
}

export function resolveStage(
  roundsWonPlayer: number,
  roundsWonEnemy: number,
  roundsPlayed: number,
): 'player' | 'enemy' | 'ongoing' {
  if (roundsWonPlayer >= 2) return 'player';
  if (roundsWonEnemy >= 2) return 'enemy';
  if (roundsPlayed >= 3) {
    return roundsWonPlayer >= roundsWonEnemy ? 'player' : 'enemy';
  }
  return 'ongoing';
}
