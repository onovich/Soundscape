export const APP_TITLE = 'SOUNDSCAPE';

export const TRANSPORT_STATE = {
  STOPPED: 'stopped',
  PLAYING: 'playing',
  PAUSED: 'paused',
  RECORDING: 'recording',
  REVERSING: 'reversing',
};

export const DEFAULT_BPM = 65;
export const DEFAULT_MAX_RECORD_TIME = 10;

export const BPM_RANGE = {
  min: 40,
  max: 100,
};

export const SCALE = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6'];

export const TRACK_CONFIG = {
  ripple: { name: '涟漪', color: '#60a5fa', swatchClass: 'bg-blue-400', hasUI: true },
  chimes: { name: '风铃', color: '#94a3b8', swatchClass: 'bg-slate-400', hasUI: true },
  woodfish: { name: '木鱼', color: '#d97706', swatchClass: 'bg-amber-600', hasUI: true },
  frog: { name: '青蛙', color: '#22c55e', swatchClass: 'bg-green-500', hasUI: true },
  cricket: { name: '蟋蟀', color: '#a3e635', swatchClass: 'bg-lime-400', hasUI: true },
  wind: { name: '风声', color: '#d1d5db', swatchClass: 'bg-gray-300', hasUI: true },
};

export const TOOL_OPTIONS = [
  { id: 'ripple', label: '涟漪', swatchClass: 'bg-blue-400' },
  { id: 'chimes', label: '风铃', swatchClass: 'bg-slate-400' },
  { id: 'woodfish', label: '木鱼', swatchClass: 'bg-amber-600' },
  { id: 'frog', label: '青蛙', swatchClass: 'bg-green-500' },
  { id: 'cricket', label: '蟋蟀', swatchClass: 'bg-lime-400' },
  { id: 'wind', label: '风声', swatchClass: 'bg-gray-300' },
  { id: 'eraser', label: '局部擦除', icon: '🧹', accentClass: 'text-red-500', hasDividerBefore: true },
];

export const START_OVERLAY_COPY = {
  title: APP_TITLE,
  description: [
    '一个安静的音乐角落。',
    '禅模式：与自然的随机声音共鸣。',
    '录制模式：创造并留存你自己的音景。',
    '带上耳机体验更佳。',
  ],
  idleButton: '进入空间',
  loadingButton: '连接空间中...',
  errorButton: '音频初始化失败，请重试',
};

export const HINT_COPY = {
  zen: '【禅模式】点击或滑动感受声音，倾听自然的随机回响',
  record: '【录制模式】选择乐器，点击底部红点开始录制你的音景',
};

export function createInitialUiState() {
  return {
    appTitle: APP_TITLE,
    appMode: 'zen',
    currentTool: 'ripple',
    isSystemReady: false,
    overlayVisible: true,
    startButtonLabel: START_OVERLAY_COPY.idleButton,
    startError: '',
    hintText: HINT_COPY.zen,
    isGrooveActive: false,
    bpm: DEFAULT_BPM,
    transportState: TRANSPORT_STATE.STOPPED,
    timelinePercent: 0,
    timeLabel: '0.0s',
    tracks: Object.entries(TRACK_CONFIG)
      .filter(([, config]) => config.hasUI)
      .map(([id, config]) => ({
        id,
        name: config.name,
        color: config.color,
        muted: false,
        eventCount: 0,
      })),
  };
}