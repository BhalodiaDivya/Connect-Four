# Connect Four — Minimax AI (React)

An AI-subject project: play Connect Four against a computer opponent that
picks its moves using **Minimax search with Alpha-Beta pruning**.

## How to run it

You need [Node.js](https://nodejs.org) installed (version 18 or higher).

1. Unzip the project and open a terminal in the project folder.
2. Install dependencies:
   ```
   npm install
   ```
3. Start the dev server:
   ```
   npm run dev
   ```
4. Open the URL it prints (usually `http://localhost:5173`) in your browser.

To build a production version (a static site you can deploy anywhere, e.g. Vercel/Netlify):
```
npm run build
npm run preview
```

## Project structure

```
connect-four-react/
├── src/
│   ├── ai/
│   │   └── minimax.js       ← THE IMPORTANT FILE. All AI logic lives here.
│   ├── components/
│   │   ├── SetupScreen.jsx  ← Pre-game screen: name, disc color, difficulty
│   │   ├── TopBar.jsx       ← Exit (left), "Name vs AI" (center), Restart (right)
│   │   ├── Board.jsx        ← Renders the grid, handles column clicks
│   │   ├── GameInfo.jsx     ← Turn status + color legend, shown beside the board
│   │   └── ResultOverlay.jsx← Win/lose/draw overlay with confetti + shake animations
│   ├── utils/
│   │   └── color.js         ← Builds a disc's radial-gradient sphere look from any hex color
│   ├── App.jsx              ← Game state: setup vs playing, whose turn, win check, triggers AI
│   ├── App.css              ← Visual styling
│   └── main.jsx             ← React entry point
├── index.html
├── package.json
└── vite.config.js
```

## Game flow

1. **Setup screen** — enter your name, pick your disc color from the palette,
   and choose AI difficulty. The AI's own disc color is fixed (yellow) so
   it's always visually distinct from whatever you pick. A light/dark theme
   toggle sits in the top-right corner.
2. **Game screen** — a slim top bar (Exit / "YourName vs AI" / theme toggle +
   Restart) sits above a large board that fills most of the page. The side
   panel shows whose turn it is and a small color legend.
   - **Exit** and **Restart** both open a confirmation dialog first — neither
     acts immediately, so you can't lose a game in progress by a stray click.
3. **End of game** — a two-stage reveal so you can actually see what
   happened before anything covers the board:
   - **Stage 1:** the winning four discs pulse/glow right where they are on
     the board, and (on a win) confetti starts falling — nothing dims or
     blocks the board yet.
   - **Stage 2** (~1.5s later): the backdrop dims and a result card fades in
     — trophy + win message, a shake + "sorry" message on a loss, or a
     neutral draw message — with "Play again" / "Exit to menu".

## The part that matters for your AI project: `src/ai/minimax.js`

This file is where all the actual "artificial intelligence" content lives —
everything else is just UI plumbing to make it playable. If your evaluator
asks about the AI, this is the file to walk them through:

- **`checkWin(board, player)`** — scans all four directions (horizontal,
  vertical, both diagonals) for four discs in a row.
- **`scorePosition(board, player)`** — the heuristic evaluation function.
  Scores the board by checking every possible 4-cell "window" and rewarding
  the AI for having 2 or 3 in a row with room to complete it, while
  penalizing the same for the opponent. Also gives a small bonus for centre
  column control, since centre discs are involved in more possible winning
  lines.
- **`minimax(board, depth, alpha, beta, maximizingPlayer)`** — the core
  search algorithm. It recursively simulates future moves: on the AI's
  turn it picks the move that **maximizes** its score, and on the
  simulated human turn it assumes the opponent picks the move that
  **minimizes** the AI's score (i.e., plays optimally against it). This is
  the textbook Minimax algorithm.
- **Alpha-Beta pruning** — the `alpha` and `beta` bounds passed through the
  recursion. Whenever `alpha >= beta`, the remaining branches at that node
  are skipped (`break`) because they cannot change the final decision.
  This is what makes it possible to search several moves ahead without
  exploring the whole game tree.
- **`getBestMove(board, difficulty)`** — the function the UI calls. Higher
  `difficulty` = deeper search = a stronger (but slower) AI.

## Where to make changes

- **Change how strong/easy the AI is:** In `SetupScreen.jsx`, the
  `DIFFICULTIES` array has `depth` (how many moves ahead Minimax searches)
  and `mistakeChance` (probability the AI ignores its search and plays a
  random column instead). `mistakeChance` is what actually makes Easy mode
  beatable — a shallow search alone still blocks your obvious threats, so
  don't rely on `depth` by itself to tune difficulty down.
- **Change the color palette on offer:** `COLOR_OPTIONS` in
  `SetupScreen.jsx`. `AI_COLOR` (also exported from that file) is the AI's
  fixed disc color — defaults to yellow.
- **Add/remove theme colors:** Every color is a CSS variable on `.app` in
  `App.css` (dark values) and under `.app[data-theme='light']` (light
  overrides) — edit those two blocks to restyle either theme.
- **Change the win-reveal delay:** `CARD_DELAY_MS` at the top of
  `ResultOverlay.jsx` controls how long the board/confetti are visible
  before the result card (with Play again / Exit) fades in.
- **Change the AI's strategy/heuristic:** Edit `evaluateWindow()` and
  `scorePosition()` in `minimax.js`. For example, you could weight
  diagonal threats differently, or add a heuristic for "double threats"
  (two ways to win at once).
- **Change board size:** Edit `ROWS` and `COLS` constants at the top of
  `minimax.js`. (Note: win-checking and evaluation loops are written
  generically against these constants, so this should work, but a
  non-standard board isn't the traditional Connect Four game.)
- **Change the look:** All styling is in `App.css` — colors are defined as
  CSS variables at the top of the file (`--player`, `--ai`, `--accent`,
  etc.) so you can re-theme the whole board by changing a handful of
  values.
- **Who moves first / player vs AI symbols:** `PLAYER = 1` and `AI = 2`
  constants are exported from `minimax.js` and used throughout — change
  the initial `turn` state in `App.jsx` if you want the AI to move first.

## For your project report / viva

You can honestly describe this project as implementing:
- **Adversarial search** (two-player, zero-sum game)
- **Minimax algorithm** (Unit: Game Playing)
- **Alpha-Beta pruning** as a search optimization (Unit: Game Playing)
- A **heuristic evaluation function** for non-terminal board states
  (used when the search depth limit is reached before the game ends)
