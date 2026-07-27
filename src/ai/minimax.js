// =============================================================
// Connect Four AI — Minimax with Alpha-Beta Pruning
// This is the core "AI Subject" logic file. Everything the game
// needs for board rules and the AI opponent lives here.
// =============================================================

export const ROWS = 6;
export const COLS = 7;
export const EMPTY = 0;
export const PLAYER = 1;   // human
export const AI = 2;       // computer

// ---------------------------------------------------------------
// Board helpers
// ---------------------------------------------------------------

// Board is a flat array of ROWS*COLS, indexed as row * COLS + col.
// row 0 = bottom row, row ROWS-1 = top row (so gravity makes sense).
export function createBoard() {
  return new Array(ROWS * COLS).fill(EMPTY);
}

function idx(row, col) {
  return row * COLS + col;
}

export function isValidColumn(board, col) {
  return board[idx(ROWS - 1, col)] === EMPTY;
}

export function getValidColumns(board) {
  const valid = [];
  for (let c = 0; c < COLS; c++) {
    if (isValidColumn(board, c)) valid.push(c);
  }
  return valid;
}

// Returns the row a piece would land in for a given column, or -1 if full.
function getNextOpenRow(board, col) {
  for (let r = 0; r < ROWS; r++) {
    if (board[idx(r, col)] === EMPTY) return r;
  }
  return -1;
}

// Returns a NEW board with the piece dropped (does not mutate original).
export function dropPiece(board, col, player) {
  const row = getNextOpenRow(board, col);
  if (row === -1) return { board, row: -1 }; // invalid, column full
  const next = board.slice();
  next[idx(row, col)] = player;
  return { board: next, row };
}

export function isBoardFull(board) {
  return getValidColumns(board).length === 0;
}

// ---------------------------------------------------------------
// Win detection
// ---------------------------------------------------------------

// Checks all four directions (horizontal, vertical, both diagonals)
// for four-in-a-row belonging to `player`.
export function checkWin(board, player) {
  // Horizontal
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      if (
        board[idx(r, c)] === player &&
        board[idx(r, c + 1)] === player &&
        board[idx(r, c + 2)] === player &&
        board[idx(r, c + 3)] === player
      ) return { win: true, cells: [idx(r,c), idx(r,c+1), idx(r,c+2), idx(r,c+3)] };
    }
  }
  // Vertical
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r <= ROWS - 4; r++) {
      if (
        board[idx(r, c)] === player &&
        board[idx(r + 1, c)] === player &&
        board[idx(r + 2, c)] === player &&
        board[idx(r + 3, c)] === player
      ) return { win: true, cells: [idx(r,c), idx(r+1,c), idx(r+2,c), idx(r+3,c)] };
    }
  }
  // Diagonal (up-right)
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      if (
        board[idx(r, c)] === player &&
        board[idx(r + 1, c + 1)] === player &&
        board[idx(r + 2, c + 2)] === player &&
        board[idx(r + 3, c + 3)] === player
      ) return { win: true, cells: [idx(r,c), idx(r+1,c+1), idx(r+2,c+2), idx(r+3,c+3)] };
    }
  }
  // Diagonal (down-right)
  for (let r = 3; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      if (
        board[idx(r, c)] === player &&
        board[idx(r - 1, c + 1)] === player &&
        board[idx(r - 2, c + 2)] === player &&
        board[idx(r - 3, c + 3)] === player
      ) return { win: true, cells: [idx(r,c), idx(r-1,c+1), idx(r-2,c+2), idx(r-3,c+3)] };
    }
  }
  return { win: false, cells: [] };
}

// ---------------------------------------------------------------
// Heuristic evaluation (used when Minimax hits max depth)
// ---------------------------------------------------------------

// Scores a 4-cell "window" from the perspective of `player`.
function evaluateWindow(window, player) {
  const opponent = player === PLAYER ? AI : PLAYER;
  let score = 0;

  const playerCount = window.filter((v) => v === player).length;
  const emptyCount = window.filter((v) => v === EMPTY).length;
  const opponentCount = window.filter((v) => v === opponent).length;

  if (playerCount === 4) score += 100000;
  else if (playerCount === 3 && emptyCount === 1) score += 100;
  else if (playerCount === 2 && emptyCount === 2) score += 10;

  if (opponentCount === 3 && emptyCount === 1) score -= 120; // block urgency
  else if (opponentCount === 2 && emptyCount === 2) score -= 8;

  return score;
}

// Scores the entire board from the perspective of `player`.
// This is the heuristic that stands in for "how good is this
// position" once we stop searching deeper.
export function scorePosition(board, player) {
  let score = 0;

  // Centre column control is valuable in Connect Four
  const centreCol = Math.floor(COLS / 2);
  let centreCount = 0;
  for (let r = 0; r < ROWS; r++) {
    if (board[idx(r, centreCol)] === player) centreCount++;
  }
  score += centreCount * 6;

  // Horizontal windows
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const window = [board[idx(r,c)], board[idx(r,c+1)], board[idx(r,c+2)], board[idx(r,c+3)]];
      score += evaluateWindow(window, player);
    }
  }
  // Vertical windows
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r <= ROWS - 4; r++) {
      const window = [board[idx(r,c)], board[idx(r+1,c)], board[idx(r+2,c)], board[idx(r+3,c)]];
      score += evaluateWindow(window, player);
    }
  }
  // Diagonal (up-right) windows
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const window = [board[idx(r,c)], board[idx(r+1,c+1)], board[idx(r+2,c+2)], board[idx(r+3,c+3)]];
      score += evaluateWindow(window, player);
    }
  }
  // Diagonal (down-right) windows
  for (let r = 3; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const window = [board[idx(r,c)], board[idx(r-1,c+1)], board[idx(r-2,c+2)], board[idx(r-3,c+3)]];
      score += evaluateWindow(window, player);
    }
  }

  return score;
}

function isTerminalNode(board) {
  return (
    checkWin(board, PLAYER).win ||
    checkWin(board, AI).win ||
    isBoardFull(board)
  );
}

// ---------------------------------------------------------------
// Minimax with Alpha-Beta Pruning
// ---------------------------------------------------------------
// depth: how many moves ahead to look (this is your "difficulty")
// alpha/beta: the pruning bounds — branches that can't change the
//             outcome get skipped, which is what makes this fast
//             enough to run in the browser.
// maximizingPlayer: true when it's the AI's turn to pick the best
//             move for itself; false when simulating the human's
//             best response.
export function minimax(board, depth, alpha, beta, maximizingPlayer) {
  const validColumns = getValidColumns(board);
  const terminal = isTerminalNode(board);

  if (depth === 0 || terminal) {
    if (terminal) {
      if (checkWin(board, AI).win) return { column: null, score: 10000000 };
      if (checkWin(board, PLAYER).win) return { column: null, score: -10000000 };
      return { column: null, score: 0 }; // board full, draw
    }
    return { column: null, score: scorePosition(board, AI) };
  }

  // Try the centre columns first — better moves get explored earlier,
  // which means alpha-beta pruning cuts off more of the tree sooner.
  const ordered = [...validColumns].sort(
    (a, b) => Math.abs(a - Math.floor(COLS / 2)) - Math.abs(b - Math.floor(COLS / 2))
  );

  if (maximizingPlayer) {
    let value = -Infinity;
    let bestCol = ordered[0];
    for (const col of ordered) {
      const { board: nextBoard } = dropPiece(board, col, AI);
      const { score } = minimax(nextBoard, depth - 1, alpha, beta, false);
      if (score > value) {
        value = score;
        bestCol = col;
      }
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break; // beta cut-off: prune remaining branches
    }
    return { column: bestCol, score: value };
  } else {
    let value = Infinity;
    let bestCol = ordered[0];
    for (const col of ordered) {
      const { board: nextBoard } = dropPiece(board, col, PLAYER);
      const { score } = minimax(nextBoard, depth - 1, alpha, beta, true);
      if (score < value) {
        value = score;
        bestCol = col;
      }
      beta = Math.min(beta, value);
      if (alpha >= beta) break; // alpha cut-off: prune remaining branches
    }
    return { column: bestCol, score: value };
  }
}

// Convenience wrapper used by the UI.
// `options.depth` sets how many moves ahead Minimax searches.
// `options.mistakeChance` (0-1) is the probability the AI ignores its
// own search and just plays a random valid column instead — this is
// what makes "Easy" genuinely easy rather than just "shallow but still
// perfect at blocking your threats".
export function getBestMove(board, options = {}) {
  const { depth = 5, mistakeChance = 0 } = options;
  const validColumns = getValidColumns(board);

  // Non-negotiable, regardless of difficulty: if any column wins the
  // game immediately, take it. No mistake-chance roll, no search — a
  // real game-ending move is never skipped or randomised away.
  for (const col of validColumns) {
    const { board: nextBoard, row } = dropPiece(board, col, AI);
    if (row !== -1 && checkWin(nextBoard, AI).win) {
      return col;
    }
  }

  if (mistakeChance > 0 && Math.random() < mistakeChance) {
    return validColumns[Math.floor(Math.random() * validColumns.length)];
  }

  const { column } = minimax(board, depth, -Infinity, Infinity, true);
  return column;
}