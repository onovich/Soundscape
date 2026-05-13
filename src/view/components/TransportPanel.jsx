import { TRANSPORT_STATE } from '../../data/soundscapeConfig';

export default function TransportPanel({
  appMode,
  transportState,
  timelinePercent,
  timeLabel,
  onReverse,
  onRewind,
  onStop,
  onPlay,
  onFastForward,
  onRecord,
}) {
  const playActive = transportState === TRANSPORT_STATE.PLAYING;
  const recordActive = transportState === TRANSPORT_STATE.RECORDING;
  const reverseActive = transportState === TRANSPORT_STATE.REVERSING;
  const playLabel = playActive || recordActive ? '⏸️' : '▶️';

  return (
    <div id="transport-panel" className={`glass-panel pointer-events-auto relative ${appMode === 'record' ? '' : 'hidden-panel'}`}>
      <div id="timeline">
        <div id="timeline-progress" style={{ width: `${timelinePercent}%` }} />
      </div>
      <div className="w-12 text-right text-xs text-slate-400">{timeLabel}</div>

      <button type="button" className={`t-btn ${reverseActive ? 'playing' : ''}`} id="btn-reverse" title="倒放" onClick={onReverse}>
        ◀️
      </button>
      <button type="button" className="t-btn" id="btn-rewind" title="快退" onClick={onRewind}>
        ⏪
      </button>
      <button type="button" className="t-btn" id="btn-stop" title="停止" onClick={onStop}>
        ⏹️
      </button>
      <button type="button" className={`t-btn ${playActive ? 'playing' : ''}`} id="btn-play" title="播放/暂停" onClick={onPlay}>
        {playLabel}
      </button>
      <button type="button" className="t-btn" id="btn-forward" title="快进" onClick={onFastForward}>
        ⏩
      </button>

      <div className="mx-2 h-6 w-px bg-slate-300" />

      <button
        type="button"
        className={`t-btn ${recordActive ? 'recording' : ''}`}
        id="btn-record"
        title="录制"
        onClick={onRecord}
      >
        🔴
      </button>
    </div>
  );
}