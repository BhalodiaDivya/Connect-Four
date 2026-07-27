import { useState, useEffect, useCallback } from 'react';
import Board from './components/Board';
import GameInfo from './components/GameInfo';
import TopBar from './components/TopBar';
import ResultOverlay from './components/ResultOverlay';
import ConfirmModal from './components/ConfirmModal';
import ThemeToggle from './components/ThemeToggle';
import SetupScreen, { AI_COLOR, DIFFICULTIES } from './components/SetupScreen';
import {
  createBoard,
  dropPiece,
  checkWin,
  isBoardFull,
  getBestMove,
  isValidColumn,
  PLAYER,
  AI,
} from './ai/minimax';
import './App.css';

export default function App() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark';
    return localStorage.getItem('c4-theme') || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('c4-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  const [phase, setPhase] = useState('setup'); // 'setup' | 'game'
  const [playerName, setPlayerName] = useState('Player');
  const [playerColor, setPlayerColor] = useState('#E8604C');
  const [difficulty, setDifficulty] = useState(DIFFICULTIES[0]);

  const [board, setBoard] = useState(createBoard());
  const [turn, setTurn] = useState(PLAYER);
  const [winner, setWinner] = useState(null); // null | PLAYER | AI | 'draw'
  const [winningCells, setWinningCells] = useState([]);
  const [lastMoveIndex, setLastMoveIndex] = useState(null);
  const [aiThinking, setAiThinking] = useState(false);

  // 'exit' | 'restart' | null — which confirmation dialog is showing
  const [confirmAction, setConfirmAction] = useState(null);

  const gameOver = winner !== null;

  const handleStart = ({ name, color, difficulty: chosenDifficulty }) => {
    setPlayerName(name);
    setPlayerColor(color);
    setDifficulty(chosenDifficulty);
    setBoard(createBoard());
    setTurn(PLAYER);
    setWinner(null);
    setWinningCells([]);
    setLastMoveIndex(null);
    setAiThinking(false);
    setPhase('game');
  };

  const handleColumnClick = (col) => {
    if (gameOver || turn !== PLAYER || aiThinking) return;
    if (!isValidColumn(board, col)) return;
    playMove(col, PLAYER);
  };

  const playMove = (col, player) => {
    const { board: nextBoard, row } = dropPiece(board, col, player);
    if (row === -1) return;

    const flatIndex = row * 7 + col;
    setBoard(nextBoard);
    setLastMoveIndex(flatIndex);

    const result = checkWin(nextBoard, player);
    if (result.win) {
      setWinner(player);
      setWinningCells(result.cells);
      return;
    }
    if (isBoardFull(nextBoard)) {
      setWinner('draw');
      return;
    }
    setTurn(player === PLAYER ? AI : PLAYER);
  };

  useEffect(() => {
    if (turn !== AI || gameOver || phase !== 'game') return;

    setAiThinking(true);
    const timer = setTimeout(() => {
      const col = getBestMove(board, {
        depth: difficulty.depth,
        mistakeChance: difficulty.mistakeChance,
      });
      setAiThinking(false);
      if (col !== null && col !== undefined) {
        playMove(col, AI);
      }
    }, 350);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, phase]);

  const resetBoardOnly = useCallback(() => {
    setBoard(createBoard());
    setTurn(PLAYER);
    setWinner(null);
    setWinningCells([]);
    setLastMoveIndex(null);
    setAiThinking(false);
  }, []);

  const goToMenu = useCallback(() => {
    setPhase('setup');
    resetBoardOnly();
  }, [resetBoardOnly]);

  // Top-bar buttons only ever open a confirmation dialog — the actual
  // action runs from handleConfirm below once the player confirms.
  const requestRestart = () => setConfirmAction('restart');
  const requestExit = () => setConfirmAction('exit');

  const handleConfirm = () => {
    if (confirmAction === 'restart') resetBoardOnly();
    if (confirmAction === 'exit') goToMenu();
    setConfirmAction(null);
  };

  const handleCancelConfirm = () => setConfirmAction(null);

  let status;
  if (winner === PLAYER) status = `${playerName} wins! 🎉`;
  else if (winner === AI) status = 'AI wins this round.';
  else if (winner === 'draw') status = "It's a draw — board is full.";
  else if (aiThinking) status = 'AI is thinking…';
  else status = turn === PLAYER ? 'Your turn — pick a column' : "AI's turn";

  const outcome = winner === PLAYER ? 'win' : winner === AI ? 'lose' : winner === 'draw' ? 'draw' : null;

  if (phase === 'setup') {
    return (
      <div className="app app--setup" data-theme={theme}>
        <div className="floating-theme-toggle">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
        <SetupScreen onStart={handleStart} />
      </div>
    );
  }

  return (
    <div className="app app--game" data-theme={theme}>
      <TopBar
        playerName={playerName}
        onExit={requestExit}
        onRestart={requestRestart}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <header className="app__header app__header--compact">
        <h1 className="app__title app__title--compact">Connect Four</h1>
        <p className="app__subtitle">Minimax search with Alpha-Beta pruning as the opponent</p>
        <span className="mode-badge">{difficulty.label} mode</span>
      </header>

      <main className="app__main">
        <Board
          board={board}
          onColumnClick={handleColumnClick}
          winningCells={winningCells}
          lastMoveIndex={lastMoveIndex}
          disabled={gameOver || turn !== PLAYER || aiThinking}
          playerColor={playerColor}
          aiColor={AI_COLOR}
        />
        <GameInfo
          status={status}
          aiThinking={aiThinking}
          playerName={playerName}
          playerColor={playerColor}
          aiColor={AI_COLOR}
        />
      </main>

      <ResultOverlay outcome={outcome} playerName={playerName} onRestart={resetBoardOnly} onExit={goToMenu} />

      <ConfirmModal
        open={confirmAction !== null}
        title={confirmAction === 'exit' ? 'Exit to menu?' : 'Restart game?'}
        message={
          confirmAction === 'exit'
            ? 'This will end the current game and take you back to the setup screen.'
            : 'This will clear the board and start a new game with the same settings.'
        }
        confirmLabel={confirmAction === 'exit' ? 'Exit' : 'Restart'}
        onConfirm={handleConfirm}
        onCancel={handleCancelConfirm}
      />
    </div>
  );
}
