import * as Tone from 'tone';
import {
  BPM_RANGE,
  DEFAULT_BPM,
  DEFAULT_MAX_RECORD_TIME,
  HINT_COPY,
  SCALE,
  START_OVERLAY_COPY,
  TRACK_CONFIG,
  TRANSPORT_STATE,
  createInitialUiState,
} from '../../data/soundscapeConfig';
import {
  clamp,
  computeRippleColor,
  computeRippleNote,
  computeTimelinePercent,
  computeWindIntensity,
  createTracksData,
  formatTimeLabel,
  isPointNearEvent,
  jitter,
  shouldPlayEvent,
} from './soundscapeMath';
import { ChimeLine, CricketVisual, FrogVisual, Ripple, WoodfishVisual } from './visualEntities';

const ERASE_RADIUS = 40;

export class SoundscapeEngine {
  constructor({ canvas, onStateChange }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onStateChange = onStateChange;

    this.width = 0;
    this.height = 0;
    this.appMode = 'zen';
    this.currentTool = 'ripple';
    this.isSystemReady = false;
    this.overlayVisible = true;
    this.startButtonLabel = START_OVERLAY_COPY.idleButton;
    this.startError = '';
    this.isInitializing = false;

    this.transportState = TRANSPORT_STATE.STOPPED;
    this.playTime = 0;
    this.maxRecordTime = DEFAULT_MAX_RECORD_TIME;
    this.lastFrameTime = 0;
    this.playSpeed = 1;
    this.lastTimelineLabel = '0.0s';
    this.lastTimelinePercent = 0;

    this.tracksData = createTracksData();
    this.entities = [];
    this.chimesObjects = [];
    this.windParticles = [];
    this.isWindActive = false;
    this.windIntensity = 0;
    this.isDragging = false;
    this.lastPointerX = 0;
    this.lastPointerY = 0;

    this.reverb = null;
    this.delay = null;
    this.filter = null;
    this.synths = {};
    this.grooveKick = null;
    this.grooveHat = null;
    this.grooveLoop = null;
    this.windNoise = null;
    this.windLfo = null;
    this.isGrooveActive = false;
    this.edgeFlashOpacity = 0;
    this.bpm = DEFAULT_BPM;

    this.rafId = 0;
    this.lastSnapshotKey = '';

    this.handleResize = this.handleResize.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.animate = this.animate.bind(this);
  }

  attach() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
    this.emitState(true);
  }

  handleResize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;

    if (this.chimesObjects.length > 0) {
      this.initChimesVisuals();
    }
  }

  async start() {
    if (this.isSystemReady || this.isInitializing) {
      return;
    }

    this.isInitializing = true;
    this.startButtonLabel = START_OVERLAY_COPY.loadingButton;
    this.startError = '';
    this.emitState();

    try {
      await this.initAudio();
      this.isSystemReady = true;
      this.overlayVisible = false;
      this.startButtonLabel = START_OVERLAY_COPY.idleButton;
      this.lastFrameTime = performance.now() / 1000;
      this.rafId = window.requestAnimationFrame(this.animate);
    } catch (error) {
      console.error(error);
      this.startButtonLabel = START_OVERLAY_COPY.errorButton;
      this.startError = error instanceof Error ? error.message : 'Audio initialization failed.';
    } finally {
      this.isInitializing = false;
      this.emitState(true);
    }
  }

  async initAudio() {
    await Tone.start();

    this.reverb = new Tone.Reverb({ decay: 4, preDelay: 0.1, wet: 0.5 }).toDestination();
    await this.reverb.generate();

    this.delay = new Tone.FeedbackDelay('8n', 0.3).connect(this.reverb);
    this.delay.wet.value = 0.2;
    Tone.Destination.volume.value = -3;

    this.synths.ripple = new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 3,
      modulationIndex: 5,
      oscillator: { type: 'sine' },
      envelope: { attack: 0.05, decay: 0.5, sustain: 0.1, release: 2 },
      modulation: { type: 'triangle' },
      volume: -8,
    }).connect(this.delay);

    this.synths.chimes = new Tone.PolySynth(Tone.MetalSynth, {
      frequency: 250,
      envelope: { attack: 0.001, decay: 1.5, release: 0.2 },
      harmonicity: 5.1,
      modulationIndex: 32,
      resonance: 4000,
      octaves: 1.5,
      volume: -14,
    }).connect(this.delay);

    this.synths.woodfish = new Tone.PolySynth(Tone.MembraneSynth, {
      pitchDecay: 0.02,
      octaves: 2,
      oscillator: { type: 'sine' },
      envelope: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.1 },
      volume: -2,
    }).connect(this.reverb);

    this.synths.frog = new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 0.5,
      modulationIndex: 15,
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.05, decay: 0.2, sustain: 0, release: 0.1 },
      modulation: { type: 'square' },
      modulationEnvelope: { attack: 0.05, decay: 0.2, sustain: 0, release: 0.1 },
      volume: -10,
    }).connect(this.reverb);

    this.synths.cricket = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'pulse', width: 0.2 },
      envelope: { attack: 0.01, decay: 0.05, sustain: 0, release: 0.01 },
      volume: -18,
    });

    const tremolo = new Tone.Tremolo(40, 0.8).start().connect(this.reverb);
    this.synths.cricket.connect(tremolo);

    this.filter = new Tone.Filter({ type: 'lowpass', frequency: 300, rolloff: -24 }).connect(this.reverb);
    this.windNoise = new Tone.Noise('pink').connect(this.filter);
    this.windNoise.volume.value = -Infinity;
    this.windNoise.start();

    this.windLfo = new Tone.LFO(0.2, 300, 1000).start();
    this.windLfo.connect(this.filter.frequency);

    this.grooveKick = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 3,
      envelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 1 },
      volume: -8,
    }).connect(this.reverb);

    this.grooveHat = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.005, decay: 0.05, sustain: 0 },
      volume: -16,
    }).connect(this.reverb);

    this.setupGrooveLoop();
    this.initChimesVisuals();
  }

  setupGrooveLoop() {
    let step = 0;
    this.grooveLoop = new Tone.Loop((time) => {
      if (!this.isGrooveActive) {
        return;
      }

      if (step % 4 === 0) {
        this.grooveKick.triggerAttackRelease('C1', '8n', time, jitter(0.6, 0.2));
        this.edgeFlashOpacity = 0.1;
      }

      if (step % 2 !== 0 && Math.random() > 0.4) {
        this.grooveHat.triggerAttackRelease('16n', time, jitter(0.3, 0.4));
      }

      step = (step + 1) % 16;
    }, '16n').start(0);

    Tone.Transport.bpm.value = this.bpm;
    Tone.Transport.start();
  }

  initChimesVisuals() {
    this.chimesObjects = [];
    const count = 12;
    const spacing = this.width / (count + 1);
    for (let index = 1; index <= count; index += 1) {
      const note = SCALE[Math.floor(Math.random() * SCALE.length)];
      this.chimesObjects.push(new ChimeLine(index * spacing, this.height, note));
    }
  }

  setMode(mode) {
    if (mode === this.appMode) {
      return;
    }

    this.appMode = mode;
    if (mode === 'zen') {
      this.stopTransport();
    }

    this.emitState(true);
  }

  setTool(tool) {
    this.currentTool = tool;
    this.emitState();
  }

  toggleTrackMute(trackId) {
    const track = this.tracksData[trackId];
    if (!track) {
      return;
    }

    track.muted = !track.muted;
    this.emitState(true);
  }

  clearTrack(trackId) {
    const track = this.tracksData[trackId];
    if (!track) {
      return;
    }

    track.events = [];
    this.emitState(true);
  }

  toggleGroove() {
    this.isGrooveActive = !this.isGrooveActive;
    this.emitState(true);
  }

  setBpm(value) {
    this.bpm = clamp(Number(value), BPM_RANGE.min, BPM_RANGE.max);
    Tone.Transport.bpm.rampTo(this.bpm, 0.5);
    this.emitState();
  }

  togglePlay() {
    if (
      this.transportState === TRANSPORT_STATE.PLAYING ||
      this.transportState === TRANSPORT_STATE.RECORDING ||
      this.transportState === TRANSPORT_STATE.REVERSING
    ) {
      this.transportState = TRANSPORT_STATE.PAUSED;
    } else {
      this.transportState = TRANSPORT_STATE.PLAYING;
      this.playSpeed = 1;
    }

    this.emitState(true);
  }

  stopTransport() {
    this.transportState = TRANSPORT_STATE.STOPPED;
    this.playTime = 0;
    this.playSpeed = 1;
    if (this.isWindActive && this.windNoise) {
      this.isWindActive = false;
      this.windNoise.volume.rampTo(-Infinity, 0.5);
    }

    this.emitState(true);
  }

  toggleRecord() {
    if (this.transportState === TRANSPORT_STATE.RECORDING) {
      this.transportState = TRANSPORT_STATE.PLAYING;
    } else {
      this.transportState = TRANSPORT_STATE.RECORDING;
      this.playSpeed = 1;
      if (this.playTime >= this.maxRecordTime - 0.1) {
        this.playTime = 0;
      }
    }

    this.emitState(true);
  }

  toggleReverse() {
    if (this.transportState === TRANSPORT_STATE.REVERSING) {
      this.transportState = TRANSPORT_STATE.PLAYING;
      this.playSpeed = 1;
    } else {
      this.transportState = TRANSPORT_STATE.REVERSING;
      this.playSpeed = -1;
    }

    this.emitState(true);
  }

  rewind() {
    this.playTime = Math.max(0, this.playTime - 2);
    this.emitState(true);
  }

  fastForward() {
    if (this.transportState !== TRANSPORT_STATE.STOPPED) {
      this.playSpeed = 2;
      this.emitState(true);
    }
  }

  handlePointerDown(event) {
    if (!this.isSystemReady || this.isUiTarget(event.target)) {
      return;
    }

    const { clientX: x, clientY: y } = event;
    this.isDragging = true;
    this.lastPointerX = x;
    this.lastPointerY = y;

    if (this.currentTool === 'eraser') {
      this.eraseEventsNear(x, y);
      return;
    }

    if (this.currentTool === 'wind') {
      this.isWindActive = true;
      this.windNoise?.volume.rampTo(-10, 0.5);
      this.recordEvent('wind', 'start', x, y);
      return;
    }

    if (['ripple', 'woodfish', 'frog', 'cricket'].includes(this.currentTool)) {
      const data = this.triggerInstrument(this.currentTool, x, y);
      if (data) {
        this.recordEvent(this.currentTool, 'hit', x, y, data);
      }
    }
  }

  handlePointerMove(event) {
    if (!this.isSystemReady || !this.isDragging) {
      return;
    }

    const { clientX: x, clientY: y } = event;
    const dx = x - this.lastPointerX;
    const dy = y - this.lastPointerY;
    const speed = Math.hypot(dx, dy);

    if (this.currentTool === 'eraser') {
      this.eraseEventsNear(x, y);
    } else if (this.currentTool === 'wind') {
      this.windIntensity = computeWindIntensity(speed);
      if (this.windLfo) {
        this.windLfo.frequency.value = 0.2 + this.windIntensity * 2;
      }
      this.windNoise?.volume.rampTo(-20 + this.windIntensity * 15, 0.1);
      this.recordEvent('wind', 'move', x, y, { intensity: this.windIntensity });
    } else if (this.currentTool === 'chimes') {
      this.chimesObjects.forEach((chime, index) => {
        const currentX = chime.baseX + Math.sin(chime.currentAngle) * chime.length;
        if (Math.abs(x - currentX) < 30 && y > chime.baseY && y < chime.baseY + chime.length + 50) {
          if (chime.hitTimer < 10) {
            const force = dx * 1.5;
            this.hitChime(index, force);
            this.recordEvent('chimes', 'hit', x, y, { index, force });
          }
        }
      });
    }

    this.lastPointerX = x;
    this.lastPointerY = y;
  }

  handlePointerUp() {
    this.isDragging = false;
    if (this.currentTool === 'wind' && this.isWindActive) {
      this.isWindActive = false;
      this.windNoise?.volume.rampTo(-Infinity, 1);
      this.recordEvent('wind', 'stop', this.lastPointerX, this.lastPointerY);
    }
  }

  hitChime(index, force, mutedOverride) {
    const chime = this.chimesObjects[index];
    if (!chime) {
      return;
    }

    chime.hit(force);

    const isMuted = mutedOverride ?? this.tracksData.chimes.muted;
    if (!isMuted) {
      const now = Tone.now() + Math.random() * 0.005;
      this.synths.chimes?.triggerAttackRelease(chime.note, '8n', now, jitter(0.8, 0.3));
    }
  }

  triggerInstrument(instrument, x, y, options = {}) {
    const { forceData = null } = options;
    const isMuted = this.tracksData[instrument]?.muted;
    const now = Tone.now() + Math.random() * 0.005;

    switch (instrument) {
      case 'ripple': {
        const note = forceData?.note || computeRippleNote(y, this.height);
        const color = computeRippleColor(x, this.width);
        if (!isMuted) {
          this.synths.ripple?.triggerAttackRelease(note, '8n', now, jitter(0.6));
        }
        this.entities.push(new Ripple(x, y, color));
        return { note };
      }

      case 'woodfish': {
        const pitch = forceData?.pitch || (Math.random() > 0.5 ? 'E4' : 'G4');
        if (!isMuted) {
          this.synths.woodfish?.triggerAttackRelease(pitch, '16n', now, jitter(0.8, 0.1));
        }
        this.entities.push(new WoodfishVisual(x, y));
        return { pitch };
      }

      case 'frog': {
        const pitch = forceData?.pitch || 'G2';
        if (!isMuted) {
          this.synths.frog?.triggerAttackRelease(pitch, '8n', now, jitter(0.7, 0.2));
        }
        this.entities.push(new FrogVisual(x, y));
        return { pitch };
      }

      case 'cricket': {
        const pitch = forceData?.pitch || 'C6';
        if (!isMuted) {
          this.synths.cricket?.triggerAttackRelease(pitch, '32n', now, jitter(0.5, 0.4));
        }
        this.entities.push(new CricketVisual(x, y));
        return { pitch };
      }

      case 'chimes': {
        if (forceData?.index !== undefined) {
          this.hitChime(forceData.index, forceData.force ?? 0, isMuted);
        }
        return null;
      }

      default:
        return null;
    }
  }

  recordEvent(instrument, action, x, y, data = {}) {
    if (this.appMode !== 'record' || this.transportState !== TRANSPORT_STATE.RECORDING) {
      return;
    }

    const track = this.tracksData[instrument];
    if (!track) {
      return;
    }

    track.events.push({
      time: this.playTime,
      action,
      x,
      y,
      data,
    });
    track.events.sort((left, right) => left.time - right.time);
    this.maxRecordTime = Math.max(this.maxRecordTime, this.playTime + 1);
    this.emitState();
  }

  playEventsInWindow(start, end, direction) {
    Object.entries(this.tracksData).forEach(([trackName, track]) => {
      track.events.forEach((event) => {
        if (!shouldPlayEvent(event.time, start, end, direction)) {
          return;
        }

        if (trackName === 'wind') {
          if (event.action === 'start') {
            this.isWindActive = true;
            this.windNoise?.volume.rampTo(-10, 0.5);
          }
          if (event.action === 'move') {
            this.windIntensity = event.data.intensity ?? 0;
          }
          if (event.action === 'stop') {
            this.isWindActive = false;
            this.windNoise?.volume.rampTo(-Infinity, 1);
          }
          return;
        }

        if (trackName === 'chimes') {
          this.triggerInstrument('chimes', event.x, event.y, { forceData: event.data });
          return;
        }

        if (event.action === 'hit') {
          this.triggerInstrument(trackName, event.x, event.y, { forceData: event.data });
        }
      });
    });
  }

  eraseEventsNear(x, y) {
    let erasedCount = 0;
    Object.values(this.tracksData).forEach((track) => {
      const initialLength = track.events.length;
      track.events = track.events.filter((event) => !isPointNearEvent(x, y, event, ERASE_RADIUS));
      erasedCount += initialLength - track.events.length;
    });

    if (erasedCount > 0) {
      const eraseRipple = new Ripple(x, y, '239, 68, 68');
      eraseRipple.maxRadius = ERASE_RADIUS;
      eraseRipple.speed = 4;
      this.entities.push(eraseRipple);
      this.emitState(true);
    }
  }

  updateWindVisuals() {
    if (this.isWindActive && Math.random() < this.windIntensity * 0.5) {
      this.windParticles.push({
        x: Math.random() < 0.5 ? -50 : this.width + 50,
        y: Math.random() * this.height,
        vx: (Math.random() * 10 + 5) * (Math.random() < 0.5 ? 1 : -1) * this.windIntensity,
        vy: (Math.random() - 0.5) * 2,
        life: 1,
      });
    }

    for (let index = this.windParticles.length - 1; index >= 0; index -= 1) {
      const particle = this.windParticles[index];
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.life -= 0.01;
      if (particle.life <= 0 || particle.x < -100 || particle.x > this.width + 100) {
        this.windParticles.splice(index, 1);
        continue;
      }

      this.ctx.beginPath();
      this.ctx.moveTo(particle.x, particle.y);
      this.ctx.lineTo(particle.x - particle.vx * 3, particle.y - particle.vy * 3);
      this.ctx.strokeStyle = `rgba(209, 213, 219, ${particle.life * 0.5})`;
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
    }
  }

  animate() {
    this.rafId = window.requestAnimationFrame(this.animate);
    if (!this.isSystemReady) {
      return;
    }

    const now = performance.now() / 1000;
    let dt = this.lastFrameTime ? now - this.lastFrameTime : 0;
    this.lastFrameTime = now;
    if (dt > 0.1) {
      dt = 0.016;
    }

    if (this.appMode === 'record') {
      if (
        this.transportState === TRANSPORT_STATE.PLAYING ||
        this.transportState === TRANSPORT_STATE.RECORDING ||
        this.transportState === TRANSPORT_STATE.REVERSING
      ) {
        let previousTime = this.playTime;

        if (this.transportState === TRANSPORT_STATE.RECORDING && this.playTime > this.maxRecordTime - 2) {
          this.maxRecordTime += 5;
        }

        this.playTime += dt * this.playSpeed;

        if (this.playTime < 0) {
          this.playTime = 0;
          if (this.transportState === TRANSPORT_STATE.REVERSING) {
            this.transportState = TRANSPORT_STATE.PAUSED;
          }
        }

        if (this.playTime > this.maxRecordTime && this.transportState !== TRANSPORT_STATE.RECORDING) {
          this.playTime = 0;
          previousTime = -0.01;
        }

        this.playEventsInWindow(previousTime, this.playTime, this.playSpeed);
      }
    } else if (Math.random() < 0.003) {
      const randomX = Math.random() * this.width;
      const randomY = Math.random() * this.height;
      if (this.currentTool === 'ripple') {
        this.triggerInstrument('ripple', randomX, randomY);
      } else if (this.currentTool === 'chimes' && this.chimesObjects.length > 0) {
        const index = Math.floor(Math.random() * this.chimesObjects.length);
        this.hitChime(index, (Math.random() - 0.5) * 40);
        this.entities.push(new Ripple(this.chimesObjects[index].baseX, this.height / 2, '203, 213, 225', true));
      }
    }

    this.ctx.fillStyle = 'rgba(247, 249, 252, 0.35)';
    this.ctx.fillRect(0, 0, this.width, this.height);

    if (this.edgeFlashOpacity > 0) {
      this.ctx.fillStyle = `rgba(148, 163, 184, ${this.edgeFlashOpacity})`;
      this.ctx.fillRect(0, 0, this.width, this.height);
      this.edgeFlashOpacity -= 0.005;
    }

    this.chimesObjects.forEach((chime) => {
      chime.update();
      chime.draw(this.ctx);
    });

    this.updateWindVisuals();

    for (let index = this.entities.length - 1; index >= 0; index -= 1) {
      const entity = this.entities[index];
      entity.update();
      entity.draw(this.ctx);
      if (entity.isDead) {
        this.entities.splice(index, 1);
      }
    }

    if (this.currentTool === 'eraser' && this.isDragging) {
      this.ctx.beginPath();
      this.ctx.arc(this.lastPointerX, this.lastPointerY, ERASE_RADIUS, 0, Math.PI * 2);
      this.ctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
      this.ctx.fill();
      this.ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
      this.ctx.stroke();
    }

    this.emitState();
  }

  isUiTarget(target) {
    return target instanceof Element && target.closest('.pointer-events-auto');
  }

  createSnapshot() {
    const tracks = Object.entries(TRACK_CONFIG)
      .filter(([, config]) => config.hasUI)
      .map(([id, config]) => ({
        id,
        name: config.name,
        color: config.color,
        muted: this.tracksData[id].muted,
        eventCount: this.tracksData[id].events.length,
      }));

    const timelinePercent = computeTimelinePercent(this.playTime, this.maxRecordTime);
    const timeLabel = formatTimeLabel(this.playTime);

    this.lastTimelinePercent = timelinePercent;
    this.lastTimelineLabel = timeLabel;

    return {
      ...createInitialUiState(),
      appMode: this.appMode,
      currentTool: this.currentTool,
      isSystemReady: this.isSystemReady,
      overlayVisible: this.overlayVisible,
      startButtonLabel: this.startButtonLabel,
      startError: this.startError,
      hintText: this.appMode === 'record' ? HINT_COPY.record : HINT_COPY.zen,
      isGrooveActive: this.isGrooveActive,
      bpm: this.bpm,
      transportState: this.transportState,
      timelinePercent,
      timeLabel,
      tracks,
    };
  }

  emitState(force = false) {
    const snapshot = this.createSnapshot();
    const snapshotKey = JSON.stringify(snapshot);
    if (!force && snapshotKey === this.lastSnapshotKey) {
      return;
    }

    this.lastSnapshotKey = snapshotKey;
    this.onStateChange(snapshot);
  }

  destroy() {
    window.cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);

    this.grooveLoop?.dispose();
    this.grooveKick?.dispose();
    this.grooveHat?.dispose();
    this.windNoise?.dispose();
    this.windLfo?.dispose();
    this.filter?.dispose();
    this.delay?.dispose();
    this.reverb?.dispose();
    Object.values(this.synths).forEach((synth) => synth.dispose());
  }
}