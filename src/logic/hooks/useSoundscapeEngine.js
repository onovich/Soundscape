import { useEffect, useRef, useState } from 'react';
import { createInitialUiState } from '../../data/soundscapeConfig';
import { SoundscapeEngine } from '../engine/SoundscapeEngine';

export function useSoundscapeEngine(canvasRef) {
  const engineRef = useRef(null);
  const [state, setState] = useState(createInitialUiState);

  useEffect(() => {
    if (!canvasRef.current) {
      return undefined;
    }

    const engine = new SoundscapeEngine({
      canvas: canvasRef.current,
      onStateChange: setState,
    });

    engineRef.current = engine;
    engine.attach();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [canvasRef]);

  return {
    state,
    actions: {
      start: () => engineRef.current?.start(),
      setMode: (mode) => engineRef.current?.setMode(mode),
      setTool: (tool) => engineRef.current?.setTool(tool),
      toggleTrackMute: (trackId) => engineRef.current?.toggleTrackMute(trackId),
      clearTrack: (trackId) => engineRef.current?.clearTrack(trackId),
      toggleGroove: () => engineRef.current?.toggleGroove(),
      setBpm: (value) => engineRef.current?.setBpm(value),
      togglePlay: () => engineRef.current?.togglePlay(),
      stop: () => engineRef.current?.stopTransport(),
      toggleRecord: () => engineRef.current?.toggleRecord(),
      toggleReverse: () => engineRef.current?.toggleReverse(),
      rewind: () => engineRef.current?.rewind(),
      fastForward: () => engineRef.current?.fastForward(),
    },
  };
}