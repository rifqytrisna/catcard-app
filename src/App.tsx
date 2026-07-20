import { useGameEngine } from './hooks/useGameEngine';
import { SquadSelect } from './components/squad/SquadSelect';
import { Board } from './components/battle/Board';
import { Hand } from './components/battle/Hand';
import { RoundStatusBar } from './components/battle/RoundStatusBar';
import { ENEMY_STAGES } from './data/enemies';
import { isCatCard } from './types/game';

export default function App() {
  const { state, dispatch } = useGameEngine();

  if (state.phase === 'SQUAD_SELECT') {
    return (
      <div className="min-h-screen bg-slate-900">
        <SquadSelect
          onConfirm={(squad, deck) => dispatch({ type: 'CONFIRM_SQUAD', squad, deck })}
        />
      </div>
    );
  }

  if (state.phase === 'GAME_OVER') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-900 text-white">
        <h1 className="text-2xl font-bold">Game Over</h1>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-slate-900"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (state.phase === 'RUN_COMPLETE') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-900 text-white">
        <h1 className="text-2xl font-bold">Run Complete!</h1>
        <p>Coins earned: {state.coins}</p>
      </div>
    );
  }

  if (state.phase === 'STAGE_RESULT') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-900 text-white">
        <h1 className="text-2xl font-bold">Stage cleared!</h1>
        <p>Coins: {state.coins}</p>
        <button
          type="button"
          onClick={() => dispatch({ type: 'ACKNOWLEDGE_STAGE' })}
          className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-slate-900"
        >
          Continue
        </button>
      </div>
    );
  }

  const stage = ENEMY_STAGES[state.currentStageIndex];
  const isPlayerTurn = state.phase === 'ROUND_PLAYER_TURN';

  return (
    <div className="flex min-h-screen flex-col gap-3 bg-slate-900 p-3">
      <RoundStatusBar
        stageName={stage.name}
        roundsWonPlayer={state.roundsWonPlayer}
        roundsWonEnemy={state.roundsWonEnemy}
        coins={state.coins}
      />
      <Board board={state.enemyBoard} label="Enemy" />
      <Board board={state.playerBoard} label="You" />
      <Hand
        cards={state.playerHand}
        disabled={!isPlayerTurn || state.playerPassed}
        onPass={() => dispatch({ type: 'PASS', side: 'player' })}
        onPlayCard={(card) => {
          if (isCatCard(card)) {
            dispatch({ type: 'PLAY_CARD', side: 'player', card });
          }
          // Targeted specials (attack/heal/defend/debuff) are wired to
          // explicit target selection in a later polish pass; for now
          // they default to the first available friendly/enemy card or row.
        }}
      />
    </div>
  );
}
