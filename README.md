# Connect Four — Minimax AI

An interactive **Connect Four** web application built with **React 18** and **Vite**, featuring a computer opponent powered by **Minimax search with Alpha-Beta pruning**, a custom heuristic evaluation function, configurable difficulty levels, and a polished dark/light UI.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [How the Game Works](#how-the-game-works)
- [AI Engine (`src/ai/minimax.js`)](#ai-engine-srcaiminimaxjs)
  - [Board Representation](#board-representation)
  - [Win Detection](#win-detection)
  - [Heuristic Evaluation](#heuristic-evaluation)
  - [Minimax with Alpha-Beta Pruning](#minimax-with-alpha-beta-pruning)
  - [Center-First Move Ordering](#center-first-move-ordering)
  - [Difficulty Tuning](#difficulty-tuning)
- [UI Components & Utilities](#ui-components--utilities)
- [Theming & Styling](#theming--styling)
- [Customization Guide](#customization-guide)
- [Accessibility & Responsiveness](#accessibility--responsiveness)
- [Academic / Viva Notes](#academic--viva-notes)
- [Portfolio Project Details (Case Study Copy)](#portfolio-project-details-case-study-copy)

---

## Features

- **Adversarial AI Opponent**: Plays using recursive **Minimax** with **Alpha-Beta pruning** and center-first move ordering.
- **3 Difficulty Levels**: Choose between **Easy**, **Medium**, and **Hard** — controlled by both search depth and a probabilistic mistake chance.
- **Immediate Win Detection**: Regardless of difficulty, the AI always takes an immediately available winning move instead of skipping or randomizing it away.
- **Personalized Setup Screen**: Enter a player name (up to 16 characters, defaults to `Player`), choose from 8 disc colors, and pick a difficulty before starting.
- **Procedural Matte Disc Gradients**: Any chosen hex color is dynamically shaded into a soft diagonal gradient (`155deg`) rather than using hardcoded assets.
- **Dark & Light Themes**: Toggle between dark (default) and light mode from either screen; preference persists in `localStorage` (`c4-theme`).
- **Two-Stage Game Over Reveal**:
  - **Stage 1 (0–1.5s)**: Winning four discs pulse and glow in place on the clear board; 80 confetti pieces fall on a player win.
  - **Stage 2 (after 1.5s)**: A blurred backdrop fades in with a result card — bouncing trophy (win), shaking card (loss), or neutral card (draw) — offering **Play again** and **Exit to menu**.
- **Safe Navigation**: Both **Exit** and **Restart** trigger a confirmation modal to prevent accidental resets during an active game.
- **Smooth Micro-Animations**: Gravity-style disc drop bounce (`0.4s`), blinking AI thinking indicator (`350ms` turn delay), hover column highlights, and card entrance transitions.
- **Zero External UI Libraries**: Built purely with React, vanilla CSS custom properties, and Google Fonts (`Space Grotesk` and `Inter`).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 18 (`^18.2.0`) |
| Build Tool / Dev Server | Vite 5 (`^5.1.0`) + `@vitejs/plugin-react` |
| Styling | Vanilla CSS with CSS custom properties (theming & animations) |
| Typography | Google Fonts — `Space Grotesk` (headings/labels) & `Inter` (body) |
| State Persistence | Browser `localStorage` (theme preference) |
| AI Algorithm | Minimax with Alpha-Beta Pruning + Heuristic Window Evaluation |

---

## Getting Started

**Prerequisites:** [Node.js](https://nodejs.org) v18 or higher.

1. Move into the project folder:
   ```bash
   cd Connect-Four
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the local development server:
   ```bash
   npm run dev
   ```
4. Open the URL shown in the terminal (typically `http://localhost:5173`).

### Production Build

Generate a static bundle ready for deployment (Vercel, Netlify, GitHub Pages, etc.):

```bash
npm run build
npm run preview
```

---

## Project Structure

```text
Connect-Four/
├── index.html                  # App entry HTML & Google Fonts imports
├── package.json                # Dependencies and Vite scripts
├── vite.config.js              # Vite + React plugin configuration
├── README.md                   # Full project documentation & portfolio details
└── src/
    ├── main.jsx                # React root mount
    ├── index.css               # Global resets, base typography & button defaults
    ├── App.jsx                 # Root state machine (setup/game, turns, AI trigger, modals)
    ├── App.css                 # Theme variables, layout, board, overlays & animations
    ├── ai/
    │   └── minimax.js          # Board helpers, win check, heuristic & Minimax Alpha-Beta AI
    ├── components/
    │   ├── SetupScreen.jsx     # Pre-game form: name, 8-color palette & difficulty selector
    │   ├── TopBar.jsx          # Slim header: Exit, "Player vs AI", ThemeToggle & Restart
    │   ├── Board.jsx           # 7-column × 6-row interactive board with drop/win animations
    │   ├── GameInfo.jsx        # Side status panel with blinking dot & color legend
    │   ├── ResultOverlay.jsx   # Two-stage win/lose/draw reveal with confetti & shake
    │   ├── ConfirmModal.jsx    # Backdrop-dismissible confirmation dialog for Exit/Restart
    │   └── ThemeToggle.jsx     # Light/dark mode toggle button
    └── utils/
        └── color.js            # Dynamic hex shading & 155° linear disc gradient helper
```

---

## How the Game Works

1. **Setup Phase (`phase === 'setup'`)**
   - Player enters their name (max 16 chars; defaults to `"Player"`), selects one of 8 disc colors (`#E8604C`, `#F2994A`, `#33D6C0`, `#6BCB77`, `#4C8DF2`, `#9B6BF2`, `#F2669B`, `#D8DEE9`), and chooses **Easy**, **Medium**, or **Hard**.
   - The AI's disc color is fixed at `#F2C94C` (yellow) so it stays distinct from the player's selection.
   - A floating theme toggle sits in the top-right corner.

2. **Game Phase (`phase === 'game'`)**
   - The human (`PLAYER = 1`) moves first. Clicking any non-full column drops a disc to the lowest open row.
   - After each move, `App.jsx` checks for a win or a full board (draw).
   - If the game continues, control switches to the AI (`AI = 2`). A `350ms` delay runs before `getBestMove()` executes, displaying `"AI is thinking…"` with a pulsing indicator.
   - **Exit** and **Restart** open `ConfirmModal` before clearing state or returning to setup.

3. **Result Phase (`winner !== null`)**
   - Board interaction is disabled.
   - `ResultOverlay` runs a two-stage reveal with `CARD_DELAY_MS = 1500` so the player sees the winning four-in-a-row line clearly before the result card appears.
   - Player can **Play again** (resets board with same settings) or **Exit to menu**.

---

## AI Engine (`src/ai/minimax.js`)

All game rules and AI decision-making are isolated in `src/ai/minimax.js`, making it independent of React.

### Board Representation

- Flat 1D array of length `42` (`ROWS = 6`, `COLS = 7`).
- Indexed by `row * COLS + col`, where **`row = 0` is the bottom row** and **`row = 5` is the top row** so gravity follows ascending row indices.
- `Board.jsx` renders rows top-down (`ROWS - 1` down to `0`) so the visual layout matches physical Connect Four.
- Cell values: `EMPTY = 0`, `PLAYER = 1`, `AI = 2`.
- All board updates (`dropPiece`) are **immutable** (via `board.slice()`), preventing accidental state mutation during recursive search.

### Win Detection

`checkWin(board, player)` scans all four directions for four consecutive discs belonging to `player`:
- Horizontal
- Vertical
- Diagonal (up-right)
- Diagonal (down-right)

It returns `{ win: boolean, cells: number[] }` containing the flat indices of the winning four cells so the UI can highlight them directly.

### Heuristic Evaluation

When the search hits its depth limit on a non-terminal board, `scorePosition(board, player)` estimates board strength by summing:

1. **Center column control**: `+6` points per AI disc in the center column (`col = 3`), since center discs participate in more winning lines.
2. **4-cell sliding windows** across all horizontal, vertical, and diagonal lines via `evaluateWindow(window, player)`:

| Window Pattern | Score | Purpose |
| --- | ---: | --- |
| 4 AI discs | `+100,000` | Complete win |
| 3 AI discs + 1 empty | `+100` | Strong immediate threat |
| 2 AI discs + 2 empty | `+10` | Developing line |
| 3 Player discs + 1 empty | `-120` | Higher penalty to prioritize blocking |
| 2 Player discs + 2 empty | `-8` | Slight penalty for opponent setup |

Terminal nodes inside `minimax()` short-circuit with `+10,000,000` (AI win), `-10,000,000` (Player win), or `0` (draw).

### Minimax with Alpha-Beta Pruning

`minimax(board, depth, alpha, beta, maximizingPlayer)`:
- Recursively explores valid moves up to `depth` plies ahead.
- On the **maximizing** turn (`AI`), chooses the column with the highest score and updates `alpha = max(alpha, value)`.
- On the **minimizing** turn (`PLAYER`), assumes optimal human play, chooses the lowest score, and updates `beta = min(beta, value)`.
- Whenever `alpha >= beta`, remaining sibling branches are pruned (`break`) because they cannot influence the chosen move.

### Center-First Move Ordering

Before exploring columns at each node, `minimax()` sorts valid columns by distance from the center column:

```js
const ordered = [...validColumns].sort(
  (a, b) => Math.abs(a - Math.floor(COLS / 2)) - Math.abs(b - Math.floor(COLS / 2))
);
```

Evaluating stronger center moves first increases the frequency of early Alpha-Beta cut-offs, reducing the explored search tree.

### Difficulty Tuning

Configured in `src/components/SetupScreen.jsx`:

| Difficulty | Search Depth (`depth`) | Mistake Chance (`mistakeChance`) | Behavior |
| --- | ---: | ---: | --- |
| **Easy** | `1` | `0.45` (45%) | Forgiving — good for learning the game |
| **Medium** | `3` | `0.15` (15%) | Fair, moderate challenge |
| **Hard** | `5` | `0` (0%) | Plays close to optimally |

Why `mistakeChance`? In Connect Four, even a shallow depth-1 search reliably blocks obvious immediate threats. Adding a controlled probability of picking a random valid column makes Easy genuinely beatable — while `getBestMove()` still **always takes an immediate winning move** if one exists.

---

## UI Components & Utilities

| File | Responsibility |
| --- | --- |
| `src/App.jsx` | Manages `theme`, `phase`, player config, `board`, `turn`, `winner`, `winningCells`, `lastMoveIndex`, `aiThinking`, and `confirmAction`. |
| `src/components/SetupScreen.jsx` | Exports `AI_COLOR`, `COLOR_OPTIONS`, and `DIFFICULTIES`; renders the pre-game form. |
| `src/components/TopBar.jsx` | Renders **Exit**, `{playerName} vs AI`, `ThemeToggle`, and **Restart**. |
| `src/components/Board.jsx` | Renders 7 clickable `<button>` columns containing 6 cells each; applies drop and winning-glow classes. |
| `src/components/GameInfo.jsx` | Displays live turn/result status text, animated thinking indicator, and player/AI color legend. |
| `src/components/ResultOverlay.jsx` | Handles the 1.5s two-stage reveal, 80 memoized confetti pieces on win, shake animation on loss, and replay/exit buttons. |
| `src/components/ConfirmModal.jsx` | Accessible confirmation dialog that closes on Cancel or backdrop click. |
| `src/components/ThemeToggle.jsx` | Switches between dark and light themes with sun/moon indicator. |
| `src/utils/color.js` | `shadeColor(hex, percent)` clamps RGB lightness adjustments; `discGradient(hex)` outputs a soft `155deg` matte linear gradient. |

---

## Theming & Styling

All colors are driven by CSS custom properties in `src/App.css`:

- **Dark theme (default)** defined on `.app` (`--bg: #0B1220`, `--panel: #121B2E`, `--frame: #16243F`, `--slot: #0D1626`, `--accent: #33D6C0`, `--danger: #E8604C`).
- **Light theme** overridden on `.app[data-theme='light']` (`--bg: #F5F6FA`, `--panel: #FFFFFF`, `--frame: #E3E7EF`, `--slot: #ECEFF5`, `--accent: #17A092`, `--danger: #D14C39`).
- The selected disc's `--glow-color` variable dynamically tints the winning pulse shadow to match the winning player's disc color.

---

## Customization Guide

- **Adjust AI strength**: Edit `depth` and `mistakeChance` in `DIFFICULTIES` inside `src/components/SetupScreen.jsx`.
- **Change AI heuristics**: Modify weights in `evaluateWindow()` and center bonus in `scorePosition()` inside `src/ai/minimax.js`.
- **Change disc color options**: Edit `COLOR_OPTIONS` or `AI_COLOR` in `src/components/SetupScreen.jsx`.
- **Restyle themes**: Update the CSS custom properties in `.app` and `.app[data-theme='light']` inside `src/App.css`.
- **Change reveal timing**: Adjust `CARD_DELAY_MS` in `src/components/ResultOverlay.jsx`.
- **Change who moves first**: Update the initial `turn` state in `src/App.jsx` (`PLAYER` vs `AI`).
- **Change board dimensions**: Update `ROWS` and `COLS` in `src/ai/minimax.js` (win detection and evaluation loops scale dynamically with these constants).

> **Note:** If you change `COLS` from `7`, also update `flatIndex = row * 7 + col` in `src/App.jsx` to use `COLS`.

---

## Accessibility & Responsiveness

- Columns use semantic `<button>` elements with descriptive `aria-label` attributes (`Drop piece in column N`).
- Color swatches and the theme toggle include clear `aria-label` attributes.
- Responsive breakpoint at `@media (max-width: 700px)` tightens board padding, scales typography, shrinks top-bar buttons, and hides the text label inside the theme toggle for compact screens.

---

## Academic / Viva Notes

This project demonstrates core concepts from **Artificial Intelligence — Adversarial Search & Game Playing**:
- Modeling a **two-player, zero-sum, deterministic, perfect-information** board game.
- **Minimax algorithm** for optimal decision-making under worst-case opponent play.
- **Alpha-Beta pruning** with **center-first move ordering** for search-space optimization.
- **Heuristic evaluation** of non-terminal states when bounded by a depth limit.

---

## Portfolio Project Details (Case Study Copy)

Ready-to-paste content structured for a **Project Details / Case Study** page in a portfolio. Swap in your live demo URL, GitHub repo link, and screenshots/GIFs.

### Hero Section

- **Title:** Connect Four — Minimax AI
- **Tagline:** A modern browser-based Connect Four game powered by a Minimax + Alpha-Beta pruning AI engine, with customizable themes, colors, and difficulty levels.
- **Role:** Sole Developer / UI & AI Implementation
- **Category:** AI / Interactive Web App
- **Status:** Complete
- **Tech Stack Badges:** `React 18` · `Vite` · `JavaScript (ES6+)` · `CSS3` · `Minimax AI` · `Alpha-Beta Pruning`
- **Links:** `[Live Demo]` · `[Source Code]`

### Short Card Summary (For Portfolio Grid / Listing)

> Built an interactive Connect Four game in React featuring a custom adversarial-search AI powered by **Minimax with Alpha-Beta pruning**. Designed with 3 balanced difficulty tiers, procedural disc gradients, dark/light theming, and a two-stage win reveal with confetti and subtle micro-animations.

### Overview

Classic Connect Four is a solved two-player, zero-sum strategy game with trillions of possible board states — making it an ideal playground for implementing real-time adversarial search in the browser.

This project pairs a clean, responsive React interface with a standalone JavaScript AI engine (`minimax.js`) that runs entirely client-side with zero backend or external UI dependencies. Players can personalize their name, disc color, theme, and AI difficulty before facing an opponent that evaluates positions multiple moves ahead, prioritizes center control, blocks imminent threats, and never misses an immediate win.

### Key Highlights

- **Real-Time Minimax AI with Alpha-Beta Pruning:** Evaluates future game states recursively while pruning branches that cannot affect the final decision.
- **Center-First Move Ordering:** Sorts candidate columns from the center outward before recursing so stronger lines are checked first and Alpha-Beta cut-offs happen earlier.
- **3 Tuned Difficulty Modes:**
  - *Easy* (depth 1, 45% mistake chance) — forgiving for casual play while still grabbing guaranteed wins.
  - *Medium* (depth 3, 15% mistake chance) — balanced tactical challenge.
  - *Hard* (depth 5, 0% mistake chance) — plays close to optimally.
- **Custom Heuristic Evaluation:** Scores every 4-cell sliding window horizontally, vertically, and diagonally, weighting blocking threats (`-120`) slightly higher than building threats (`+100`) and rewarding center column control (`+6` per disc). Terminal wins and losses bypass heuristics with `±10,000,000`.
- **Thoughtful UX & Game Feel:** Two-stage end-of-game reveal (`1.5s` delay), glowing winning line, 80 confetti pieces on win, disc drop bounce animation, blinking AI thinking state (`350ms` turn delay), and confirmation modals for Exit/Restart.
- **Personalized Visuals & Theming:** 8 selectable player disc colors transformed dynamically into soft `155°` matte gradients via RGB shading utilities, plus a persistent dark/light theme toggle saved to `localStorage`.

### Challenges & Engineering Decisions

- **Making "Easy" Actually Beatable:** Even at depth 1, Minimax spots immediate 3-in-a-row blocks and feels punishing to beginners. Combining shallow depth with a configurable `mistakeChance` creates a natural difficulty curve — while a pre-check in `getBestMove()` guarantees the AI still takes an immediate winning move if one is available.
- **Clarity at Game Over:** Instant modal overlays hide the winning line players care about. Adding a 1.5-second two-stage reveal lets players see the glowing four-in-a-row and confetti before choosing to replay.
- **Lightweight, Dependency-Free Styling:** Avoiding heavy UI libraries kept the bundle minimal and made custom animations, dynamic winning-disc glow (`--glow-color`), and dark/light theming straightforward via CSS variables.
- **Preventing State Mutation During Search:** Using `board.slice()` inside `dropPiece` keeps recursive simulations pure and safe from React rendering side effects.

### Possible Future Enhancements

- Move the depth-5+ AI search into a **Web Worker** so deeper searches (depth 6–7) never block the main UI thread.
- Add **Local 2-Player mode** and an option to choose who moves first.
- Add a **scoreboard / win streak tracker** persisted in `localStorage`.
- Introduce subtle **undo move** support and optional sound effects.

### Media Suggestions for Your Portfolio Page

1. **Hero screenshot:** Active game board in dark mode showing a mid-game state with the side status panel.
2. **Setup screen shot:** Name input, 8-color matte disc swatches, and difficulty selector (optionally side-by-side in dark vs. light mode).
3. **Short GIF / clip:** Player dropping the winning disc → glowing four-in-a-row → confetti falling → result card fading in.
4. **Code highlight:** Snippet of `minimax()` showing Alpha-Beta pruning (`if (alpha >= beta) break`) and center-first column ordering.
