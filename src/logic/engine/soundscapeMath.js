import { SCALE, TRACK_CONFIG } from '../../data/soundscapeConfig';

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function jitter(value, amount = 0.05) {
  return value * (1 + (Math.random() - 0.5) * amount);
}

export function createTracksData() {
  return Object.fromEntries(
    Object.keys(TRACK_CONFIG).map((key) => [key, { muted: false, events: [] }]),
  );
}

export function computeRippleNote(y, height) {
  const noteIndex = clamp(Math.floor((1 - y / height) * SCALE.length), 0, SCALE.length - 1);
  return SCALE[noteIndex];
}

export function computeRippleColor(x, width) {
  const red = Math.floor((x / width) * 100) + 100;
  return `${red}, 180, 220`;
}

export function computeWindIntensity(speed) {
  return clamp(speed / 20, 0, 1);
}

export function shouldPlayEvent(eventTime, start, end, direction) {
  if (direction > 0) {
    return eventTime >= start && eventTime < end;
  }

  return eventTime <= start && eventTime > end;
}

export function computeTimelinePercent(playTime, maxRecordTime) {
  if (maxRecordTime <= 0) {
    return 0;
  }

  return clamp((playTime / maxRecordTime) * 100, 0, 100);
}

export function formatTimeLabel(playTime) {
  return `${playTime.toFixed(1)}s`;
}

export function isPointNearEvent(pointX, pointY, event, radius) {
  if (event.x === undefined || event.y === undefined) {
    return false;
  }

  return Math.hypot(event.x - pointX, event.y - pointY) <= radius;
}