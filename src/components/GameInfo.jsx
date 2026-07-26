export default function GameInfo({ status, aiThinking, playerName, playerColor, aiColor }) {
  return (
    <div className="panel">
      <div className="panel__status">
        <span className={`status-dot ${aiThinking ? 'status-dot--thinking' : ''}`} />
        <span className="panel__status-text">{status}</span>
      </div>

      <div className="panel__legend">
        <div className="legend-item">
          <span className="legend-dot" style={{ background: playerColor }} /> {playerName}
        </div>
        <div className="legend-item">
          <span className="legend-dot" style={{ background: aiColor }} /> AI (Minimax + Alpha-Beta)
        </div>
      </div>
    </div>
  );
}
