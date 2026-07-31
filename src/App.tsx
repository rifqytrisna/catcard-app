import { useState } from 'react';
import { useGameEngine } from './hooks/useGameEngine';
import { useCatBreeds } from './hooks/useCatBreeds';
import { usePlayerSave } from './hooks/usePlayerSave';
import { useMuted } from './hooks/useMuted';
import { audioManager } from './audio/audioManager';
import { DeckBuilder } from './components/squad/DeckBuilder';
import { GachaScreen } from './components/gacha/GachaScreen';
import { Board } from './components/battle/Board';
import { EnemyHand } from './components/battle/EnemyHand';
import { Hand } from './components/battle/Hand';
import { RoundStatusBar } from './components/battle/RoundStatusBar';
import { TargetingBanner } from './components/battle/TargetingBanner';
import { ENEMY_STAGES } from './data/enemies';
import { SPECIAL_CARDS } from './data/specialCards';
import {
  isCatCard,
  type CatCard,
  type Row,
  type SpecialCard,
  type SpecialCardType,
} from './types/game';

const GACHA_PULL_COST = 50;

const SELF_CAST_TYPES: ReadonlySet<SpecialCardType> = new Set([
  'stun',
  'draw',
  'discard',
  'rally',
  'curse',
  'cleanse',
  'purge',
]);

export default function App() {
  const { data: catPool, isLoading } = useCatBreeds();

  if (isLoading || !catPool) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900 text-white">
        Loading cats…
      </div>
    );
  }

  // Rendered only once catPool has resolved, so usePlayerSave's initial
  // LocalStorage load always sees the real starter card pool instead of an
  // empty placeholder (its internal useState initializer only runs once).
  return <GameApp catPool={catPool} />;
}

function GameApp({ catPool }: { catPool: CatCard[] }) {
  const { save, addCoins, addPulledCardToOwned, setSquad, setDeck } = usePlayerSave(
    catPool,
    SPECIAL_CARDS
  );
  const { state, dispatch, shaking } = useGameEngine();
  const { muted, toggleMuted } = useMuted();
  const [pendingSpecial, setPendingSpecial] = useState<SpecialCard | null>(null);

  if (state.phase === 'SQUAD_SELECT') {
    return (
      <div className="min-h-screen bg-slate-900">
        <DeckBuilder
          availableCards={save.ownedCards}
          availableSpecials={save.ownedSpecialCards}
          initialSelectedIds={save.deckCardIds}
          onConfirm={async (squad, deck) => {
            // Confirming the squad is the guaranteed first user gesture each
            // game, satisfying browsers' autoplay-policy requirement for
            // starting an AudioContext. Awaited so battle never starts before
            // sfx buffers are ready — otherwise the first sounds a player
            // triggers (e.g. an immediate Pass) silently no-op.
            await audioManager.preload().catch(() => {});
            setSquad(squad.map((c) => c.id));
            setDeck(deck.map((c) => c.id));
            dispatch({ type: 'CONFIRM_SQUAD', squad, deck, startingCoins: save.coins });
          }}
        />
        <div className="p-4">
          <GachaScreen
            pool={catPool}
            coins={save.coins}
            cost={GACHA_PULL_COST}
            onSpendCoins={(amount) => addCoins(-amount)}
            onPulled={(card) => addPulledCardToOwned(card)}
          />
        </div>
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
          onClick={() => {
            addCoins(state.coins - save.coins);
            dispatch({ type: 'ACKNOWLEDGE_STAGE' });
          }}
          className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-slate-900"
        >
          Continue
        </button>
      </div>
    );
  }

  const stage = ENEMY_STAGES[state.currentStageIndex];
  const isPlayerTurn = state.phase === 'ROUND_PLAYER_TURN';

  function playPendingSpecial(target?: { targetCardId?: string; targetRow?: Row }) {
    if (!pendingSpecial) return;
    dispatch({ type: 'PLAY_CARD', side: 'player', card: pendingSpecial, ...target });
    setPendingSpecial(null);
  }

  const isTargeting = pendingSpecial !== null;
  const targetingEnemyCard =
    pendingSpecial?.type === 'attack' || pendingSpecial?.type === 'unshield';
  const targetingEnemyRow = pendingSpecial?.type === 'debuff';
  const targetingFriendlyCard =
    pendingSpecial?.type === 'heal' || pendingSpecial?.type === 'defend';

  return (
    <div
      className={`flex min-h-screen flex-col gap-3 bg-slate-900 p-3 ${shaking ? 'animate-shake' : ''}`}
    >
      <RoundStatusBar
        stageName={stage.name}
        roundsWonPlayer={state.roundsWonPlayer}
        roundsWonEnemy={state.roundsWonEnemy}
        coins={save.coins}
        muted={muted}
        onToggleMute={toggleMuted}
      />
      {pendingSpecial && (
        <TargetingBanner
          special={pendingSpecial}
          onSkip={() => playPendingSpecial()}
          onCancel={() => setPendingSpecial(null)}
        />
      )}
      <EnemyHand count={state.enemyHand.length} />
      <Board
        board={state.enemyBoard}
        label="Enemy"
        targetCards={targetingEnemyCard}
        targetRows={targetingEnemyRow}
        onTargetCard={(targetCardId) => playPendingSpecial({ targetCardId })}
        onTargetRow={(targetRow) => playPendingSpecial({ targetRow })}
        powerModifierAmount={state.enemyPowerModifier?.amount ?? 0}
      />
      <Board
        board={state.playerBoard}
        label="You"
        targetCards={targetingFriendlyCard}
        onTargetCard={(targetCardId) => playPendingSpecial({ targetCardId })}
        powerModifierAmount={state.playerPowerModifier?.amount ?? 0}
      />
      <Hand
        cards={state.playerHand}
        disabled={!isPlayerTurn || isTargeting || state.playerForfeitedRound}
        onPass={() => dispatch({ type: 'PASS', side: 'player' })}
        onForfeitRound={() => dispatch({ type: 'PASS', side: 'player', forfeitRound: true })}
        onPlayCard={(card) => {
          if (isCatCard(card) || SELF_CAST_TYPES.has(card.type)) {
            dispatch({ type: 'PLAY_CARD', side: 'player', card });
          } else {
            setPendingSpecial(card);
          }
        }}
      />
    </div>
  );
}
