export default function TrackPanel({
  appMode,
  tracks,
  isGrooveActive,
  bpm,
  onToggleTrackMute,
  onClearTrack,
  onToggleGroove,
  onBpmChange,
}) {
  return (
    <div id="track-panel" className={`glass-panel pointer-events-auto ${appMode === 'record' ? '' : 'hidden-panel'}`}>
      <div className="border-b border-slate-200/50 p-3 text-xs font-semibold tracking-wider text-slate-500">音轨控制</div>
      <div className="space-y-1 p-2">
        {tracks.map((track) => (
          <div key={track.id} className="track-row" data-track={track.id}>
            <div className="flex items-center">
              <div className="track-dot" style={{ backgroundColor: track.color }} />
              <div>
                <div className="text-sm text-slate-600">{track.name}</div>
                <div className="text-[10px] text-slate-400">{track.eventCount} events</div>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                className={`icon-btn ${track.muted ? 'muted' : ''}`}
                title="静音"
                onClick={() => onToggleTrackMute(track.id)}
              >
                {track.muted ? '🔇' : '🔊'}
              </button>
              <button type="button" className="icon-btn" title="清空此轨" onClick={() => onClearTrack(track.id)}>
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-b-2xl border-t border-slate-200/50 bg-slate-50/50 p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-600">律动 (BPM)</span>
          <button
            type="button"
            id="toggle-groove"
            onClick={onToggleGroove}
            className={`rounded px-2 py-1 text-xs transition-colors ${isGrooveActive ? 'bg-slate-600 text-white' : 'bg-slate-200 hover:bg-slate-300'}`}
          >
            {isGrooveActive ? '关闭' : '开启'}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">40</span>
          <input
            id="bpm-slider"
            type="range"
            min="40"
            max="100"
            value={bpm}
            className="flex-1"
            onChange={(event) => onBpmChange(event.target.value)}
          />
          <span className="text-xs text-slate-400">100</span>
        </div>
      </div>
    </div>
  );
}