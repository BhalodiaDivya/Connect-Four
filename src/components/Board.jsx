import { ROWS, COLS } from '../ai/minimax';
import { discGradient } from '../utils/color';

// board: flat array, row 0 = bottom
// winningCells: array of flat indices that are part of the winning line
// lastMoveIndex: flat index of the most recently placed disc (for drop animation)
export default function Board({ board, onColumnClick, winningCells, lastMoveIndex, disabled, playerColor, aiColor }) {
  const cellAt = (row, col) => board[row * COLS + col];
  const cellIndex = (row, col) => row * COLS + col;

  return (
    <div className={`board ${disabled ? 'board--disabled' : ''}`}>
      {Array.from({ length: COLS }).map((_, col) => (
        <button
          key={col}
          className="board__column"
          onClick={() => onColumnClick(col)}
          disabled={disabled}
          aria-label={`Drop piece in column ${col + 1}`}
        >
          {/* Render top row (ROWS-1) first, down to bottom row (0) */}
          {Array.from({ length: ROWS }).map((_, i) => {
            const row = ROWS - 1 - i;
            const value = cellAt(row, col);
            const flatIndex = cellIndex(row, col);
            const isWinning = winningCells.includes(flatIndex);
            const isLastMove = flatIndex === lastMoveIndex;
            const style =
              value === 1
                ? { background: discGradient(playerColor), '--glow-color': playerColor }
                : value === 2
                ? { background: discGradient(aiColor), '--glow-color': aiColor }
                : undefined;
            return (
              <div className="cell" key={row}>
                <div
                  className={[
                    'disc',
                    value === 0 ? 'disc--empty' : '',
                    isWinning ? 'disc--winning' : '',
                    isLastMove ? 'disc--dropped' : '',
                  ].join(' ').trim()}
                  style={style}
                />
              </div>
            );
          })}
        </button>
      ))}
    </div>
  );
}
