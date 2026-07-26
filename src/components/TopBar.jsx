import ThemeToggle from './ThemeToggle';

export default function TopBar({ playerName, onExit, onRestart, theme, onToggleTheme }) {
  return (
    <div className="topbar">
      <button className="topbar__btn topbar__btn--exit" onClick={onExit}>
        ← Exit
      </button>

      <div className="topbar__title">
        <span className="topbar__name topbar__name--player">{playerName}</span>
        <span className="topbar__vs">vs</span>
        <span className="topbar__name topbar__name--ai">AI</span>
      </div>

      <div className="topbar__right">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <button className="topbar__btn topbar__btn--restart" onClick={onRestart}>
          Restart ↻
        </button>
      </div>
    </div>
  );
}
