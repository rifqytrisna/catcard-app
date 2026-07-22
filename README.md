# 🐈‍⬛ CatCard: The Roguelike Cat Battler

A PWA roguelike card battler built with Vite, React 19, TypeScript, and Tailwind CSS.
Collect real cat breeds from [The Cat API](https://thecatapi.com/) as unit cards, build
a squad and deck, and fight a 3-stage dungeon run using Gwent-style
power-accumulation combat.

---

## ✅ Status

**Playable.** The full game loop — squad/deck building, gacha, and the 3-stage battle
run — is implemented and covered by 224 passing tests. Runs as an installable,
offline-capable PWA.

---

## 🎮 Gameplay

- **🐱 Cat cards from real data.** Breeds are fetched live from The Cat API and
  converted into unit cards: **💪 Power** comes from a breed's energy + intelligence,
  **⚡ Speed** from its grooming stat, and its row (indoor / outdoor) from whether it's
  an indoor breed. Rarity (common → uncommon → epic → legendary) is derived from Power.
  Breeds without a reference image are filtered out so every card shows real art (with
  a 🐾 fallback if an image fails to load).
- **🃏 Deck building.** Assemble a deck of 20–30 cards, up to 10 of which may be special
  (ability) cards. Playing three or more copies of the same breed triggers a **Tight
  Bond** power multiplier (capped at 3 copies).
- **⚔️ Gwent-style combat.** Each stage is a best-of-3 match. Both sides play cards onto
  two rows (outdoor cards get a flat power bonus; indoor cards take reduced damage from
  power-reduction effects). A round ends when both sides pass in a row; the higher total
  power wins the round. First to two round wins takes the stage.
- **✨ 19 special cards, 12 effect types** — attack, defend, heal, debuff, stun, draw,
  unshield, discard, rally, curse, cleanse, and purge — played via in-battle target
  selection.
- **🏰 3-stage dungeon run** against escalating bosses, each with its own mechanic:
  - 🐛 **Kutu Nakal** — drains the power of your lowest-power card each round.
  - 🦠 **Kuman Jahat** — a stacking power-reduction that worsens every round.
  - 🛁 **Jadwal Mandi** (boss) — once per match, halves the power of an entire row.

  Enemies draw an opening hand and replenish cards each round, so they don't run dry
  before the match ends. Their hand is shown face-down 🐈‍⬛ so you can see how many
  cards they hold, not what they are.

- **🎰 Gacha & progression.** Winning stages earns 🏆 coins, which buy booster packs
  (50 coins each) to pull new breeds into your collection. Your collection, coins, and
  deck persist in the browser via LocalStorage.
- **🔊 Juice.** Sound effects (meow / scratch / chime / pass) via the Web Audio API and
  a screen-shake on power loss.

---

## 🛠️ Tech Stack

- Vite 6 + React 19 (TypeScript, strict mode)
- Tailwind CSS
- TanStack Query (Cat API fetching / caching)
- `vite-plugin-pwa` (installable, offline app shell, cached breed images)
- Web Audio API (sound effects)
- Vitest + Testing Library (224 tests)
- Pure `useReducer`-based game engine, decoupled from React and fully unit-tested

---

## 🚀 Getting Started

Requires [pnpm](https://pnpm.io/).

```bash
pnpm install
pnpm dev        # start the dev server
```

No API key is needed — The Cat API's public `/breeds` endpoint is used directly. If the
API is unreachable, the app falls back to a bundled offline breed fixture.

### 📜 Scripts

| Command           | Description                         |
| ----------------- | ----------------------------------- |
| `pnpm dev`        | Start the Vite dev server           |
| `pnpm build`      | Type-check and build for production |
| `pnpm preview`    | Preview the production build        |
| `pnpm test`       | Run the test suite                  |
| `pnpm test:watch` | Run tests in watch mode             |
| `pnpm lint`       | Lint with ESLint                    |
| `pnpm format`     | Format with Prettier                |

---

## 📁 Project Structure

```
src/
  api/          The Cat API client and breed → card parser
  engine/       Pure game engine: reducer, power/combat, turn order, deck logic
  hooks/        React bindings (game engine, breed fetching, save persistence)
  components/   UI — battle board, hand, cards, deck builder, gacha
  data/         Enemy stages, special cards, offline fixtures
  persistence/  LocalStorage-backed player save
  audio/        Web Audio SFX manager
  types/        Shared game types
```
