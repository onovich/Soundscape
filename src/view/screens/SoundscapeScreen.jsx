import { useRef } from 'react';
import { START_OVERLAY_COPY } from '../../data/soundscapeConfig';
import { useSoundscapeEngine } from '../../logic/hooks/useSoundscapeEngine';
import StartOverlay from '../components/StartOverlay';
import ToolSelector from '../components/ToolSelector';
import TrackPanel from '../components/TrackPanel';
import TransportPanel from '../components/TransportPanel';

export default function SoundscapeScreen() {
  const canvasRef = useRef(null);
  const { state, actions } = useSoundscapeEngine(canvasRef);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-slate-50 text-slate-600">
      <canvas
        ref={canvasRef}
        id="gameCanvas"
        className={state.currentTool === 'eraser' ? 'eraser-active' : ''}
        aria-label="Soundscape canvas"
      />

      <div id="ui-layer">
        <div className="pointer-events-auto flex w-full items-start justify-between p-6">
          <div className="text-xl font-light tracking-widest text-slate-400">{state.appTitle}</div>

          <div className="mode-switch shadow-sm">
            <button
              type="button"
              className={`mode-btn ${state.appMode === 'zen' ? 'active' : ''}`}
              data-mode="zen"
              onClick={() => actions.setMode('zen')}
            >
              禅模式
            </button>
            <button
              type="button"
              className={`mode-btn ${state.appMode === 'record' ? 'active' : ''}`}
              data-mode="record"
              onClick={() => actions.setMode('record')}
            >
              录制模式
            </button>
          </div>
        </div>

        <TrackPanel
          appMode={state.appMode}
          tracks={state.tracks}
          isGrooveActive={state.isGrooveActive}
          bpm={state.bpm}
          onToggleTrackMute={actions.toggleTrackMute}
          onClearTrack={actions.clearTrack}
          onToggleGroove={actions.toggleGroove}
          onBpmChange={actions.setBpm}
        />

        <div className="pointer-events-auto relative flex w-full flex-col items-center pb-6">
          <ToolSelector currentTool={state.currentTool} onSelect={actions.setTool} />

          <TransportPanel
            appMode={state.appMode}
            transportState={state.transportState}
            timelinePercent={state.timelinePercent}
            timeLabel={state.timeLabel}
            onReverse={actions.toggleReverse}
            onRewind={actions.rewind}
            onStop={actions.stop}
            onPlay={actions.togglePlay}
            onFastForward={actions.fastForward}
            onRecord={actions.toggleRecord}
          />

          <div id="hint-text" className="pointer-events-none mt-2 text-center text-sm font-light opacity-60">
            {state.hintText}
          </div>
        </div>
      </div>

      <StartOverlay
        visible={state.overlayVisible}
        buttonLabel={state.startButtonLabel}
        error={state.startError}
        disabled={state.startButtonLabel === START_OVERLAY_COPY.loadingButton}
        onStart={actions.start}
      />
    </main>
  );
}