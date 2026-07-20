export type Side = 'player' | 'enemy';
export type RoundOutcome = Side | 'tie';

export function determineFirstRoundOrder(playerAvgSpeed: number, enemyAvgSpeed: number): Side {
  return playerAvgSpeed >= enemyAvgSpeed ? 'player' : 'enemy';
}

export function determineNextRoundOrder(
  previousRoundOutcome: RoundOutcome,
  previousStarter: Side
): Side {
  if (previousRoundOutcome === 'tie') return previousStarter;
  return previousRoundOutcome === 'player' ? 'enemy' : 'player';
}
