import { useMemo, useState, useEffect } from 'react';

const CONFETTI_COLORS = ['#33D6C0', '#E8604C', '#F2C94C', '#4C8DF2', '#F2669B', '#6BCB77'];

function useConfettiPieces(count) {
  return useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        delay: Math.random() * 0.5,
        duration: 2.6 + Math.random() * 1.6,
        size: 6 + Math.random() * 8,
        rotate: Math.random() * 360,
      })),
    [count]
  );
}

// Reveals in two stages so the player can actually see the winning line
// (or the final board) before anything blocks the view:
//   1. "cells"  — board stays fully visible; confetti falls (win only);
//                 no dark backdrop yet.
//   2. "card"   — backdrop fades in with the result card and actions.
const CARD_DELAY_MS = 1500;

export default function ResultOverlay({ outcome, playerName, onRestart, onExit }) {
  const [stage, setStage] = useState('cells');
  const confetti = useConfettiPieces(outcome === 'win' ? 80 : 0);

  useEffect(() => {
    if (!outcome) {
      setStage('cells');
      return;
    }
    setStage('cells');
    const timer = setTimeout(() => setStage('card'), CARD_DELAY_MS);
    return () => clearTimeout(timer);
  }, [outcome]);

  if (!outcome) return null;

  const isWin = outcome === 'win';
  const isDraw = outcome === 'draw';
  const showCard = stage === 'card';

  return (
    <div className={`overlay ${showCard ? 'overlay--dim' : 'overlay--clear'}`}>
      {isWin &&
        confetti.map((p) => (
          <span
            key={p.id}
            className="confetti"
            style={{
              left: `${p.left}%`,
              backgroundColor: p.color,
              width: p.size,
              height: p.size * 0.4,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              transform: `rotate(${p.rotate}deg)`,
            }}
          />
        ))}

      {showCard && (
        <div
          className={`overlay__card ${!isWin && !isDraw ? 'overlay__card--shake' : ''} ${
            isWin ? 'overlay__card--win' : isDraw ? 'overlay__card--draw' : 'overlay__card--lose'
          }`}
        >
          <div className="overlay__icon">{isWin ? '🏆' : isDraw ? '🤝' : '😔'}</div>
          <h2 className="overlay__title">
            {isWin ? `${playerName} wins!` : isDraw ? "It's a draw" : 'AI wins this round'}
          </h2>
          <p className="overlay__subtitle">
            {isWin
              ? 'Nice reads — you beat the Minimax search.'
              : isDraw
              ? 'The board filled up with no four in a row.'
              : "Sorry, the AI's search found the better line this time."}
          </p>
          <div className="overlay__actions">
            <button className="overlay__btn overlay__btn--primary" onClick={onRestart}>
              Play again
            </button>
            <button className="overlay__btn overlay__btn--ghost" onClick={onExit}>
              Exit to menu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
