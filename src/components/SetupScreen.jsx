import { useState } from 'react';
import { discGradient } from '../utils/color';

// AI's disc color — fixed so it's always visually distinct from the
// player's chosen color. Change this if you want the AI to use something
// other than yellow.
export const AI_COLOR = '#F2C94C';

export const COLOR_OPTIONS = [
  '#E8604C', // red
  '#F2994A', // orange
  '#33D6C0', // teal
  '#6BCB77', // green
  '#4C8DF2', // blue
  '#9B6BF2', // purple
  '#F2669B', // pink
  '#D8DEE9', // silver
];

// depth = how many moves ahead Minimax searches.
// mistakeChance = probability the AI ignores the search and plays a
// random column instead — this is what actually makes "Easy" easy,
// rather than just "shallow but still perfect at blocking you".
export const DIFFICULTIES = [
  { label: 'Easy', depth: 1, mistakeChance: 0.45, hint: 'Forgiving — good for learning the game' },
  { label: 'Medium', depth: 3, mistakeChance: 0.15, hint: 'A fair, moderate challenge' },
  { label: 'Hard', depth: 5, mistakeChance: 0, hint: 'Plays close to optimally' },
];

export default function SetupScreen({ onStart }) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(COLOR_OPTIONS[0]);
  const [difficulty, setDifficulty] = useState(DIFFICULTIES[0]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalName = name.trim() || 'Player';
    onStart({ name: finalName, color, difficulty });
  };

  return (
    <div className="setup">
      <p className="app__eyebrow">AI &middot; Adversarial Search</p>
      <h1 className="app__title">Connect Four</h1>
      <p className="app__subtitle">
        Minimax search with Alpha-Beta pruning as the opponent
      </p>

      <form className="setup__card" onSubmit={handleSubmit}>
        <div className="setup__field">
          <label className="panel__label" htmlFor="name">
            Your name
          </label>
          <input
            id="name"
            className="setup__input"
            type="text"
            placeholder="Enter your name"
            maxLength={16}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="setup__field">
          <label className="panel__label">Your disc color</label>
          <div className="color-grid">
            {COLOR_OPTIONS.map((c) => (
              <button
                type="button"
                key={c}
                className={`color-swatch ${color === c ? 'color-swatch--active' : ''}`}
                style={{ background: discGradient(c) }}
                onClick={() => setColor(c)}
                aria-label={`Choose color ${c}`}
              />
            ))}
          </div>
        </div>

        <div className="setup__field">
          <label className="panel__label">AI difficulty</label>
          <div className="difficulty-group">
            {DIFFICULTIES.map((opt) => (
              <button
                type="button"
                key={opt.label}
                className={`difficulty-btn ${difficulty.label === opt.label ? 'difficulty-btn--active' : ''}`}
                onClick={() => setDifficulty(opt)}
                title={opt.hint}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="panel__hint">{difficulty.hint}</p>
        </div>

        <button type="submit" className="setup__start-btn">
          Start game
        </button>
      </form>
    </div>
  );
}
