import { GAME_CONSTANTS } from './types';

class ArcadeAudio {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;

  constructor() {
    try {
      const stored = localStorage.getItem(GAME_CONSTANTS.SOUND_ENABLED_KEY);
      if (stored !== null) {
        this.enabled = stored === 'true';
      }
    } catch {
      this.enabled = true;
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(value: boolean) {
    this.enabled = value;
    try {
      localStorage.setItem(GAME_CONSTANTS.SOUND_ENABLED_KEY, String(value));
    } catch {
      // ignore storage errors
    }
  }

  toggle(): boolean {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    volume: number = 0.14,
    delaySec: number = 0
  ) {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delaySec;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.015, durationSec * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  playKeyClick() {
    this.playTone(620, 480, 0.035, 'triangle', 0.045);
  }

  playSuccess() {
    this.playTone(523.25, 659.25, 0.09, 'triangle', 0.14, 0);
    this.playTone(783.99, 1046.5, 0.14, 'sine', 0.13, 0.055);
  }

  playOneKeyDestroy() {
    this.playTone(440, 880, 0.12, 'sawtooth', 0.09, 0);
    this.playTone(659.25, 1318.5, 0.16, 'triangle', 0.11, 0.045);
  }

  playError() {
    this.playTone(190, 145, 0.11, 'sawtooth', 0.09);
  }

  playMiss() {
    this.playTone(260, 110, 0.26, 'sawtooth', 0.13, 0);
    this.playTone(185, 78, 0.3, 'triangle', 0.11, 0.06);
  }

  playShieldBlock() {
    this.playTone(320, 720, 0.16, 'sine', 0.14, 0);
    this.playTone(640, 960, 0.2, 'triangle', 0.11, 0.06);
  }

  playModeSwitch(toOneKey: boolean) {
    if (toOneKey) {
      this.playTone(300, 620, 0.12, 'sawtooth', 0.08, 0);
      this.playTone(620, 920, 0.18, 'triangle', 0.11, 0.08);
    } else {
      this.playTone(660, 440, 0.11, 'triangle', 0.09, 0);
      this.playTone(520, 780, 0.16, 'sine', 0.11, 0.08);
    }
  }

  playCombo() {
    this.playTone(587.33, 587.33, 0.08, 'triangle', 0.11, 0);
    this.playTone(739.99, 739.99, 0.08, 'triangle', 0.11, 0.06);
    this.playTone(880, 1174.66, 0.16, 'sine', 0.12, 0.12);
  }

  playLevelUp() {
    this.playTone(523.25, 523.25, 0.09, 'triangle', 0.11, 0);
    this.playTone(659.25, 659.25, 0.09, 'triangle', 0.11, 0.08);
    this.playTone(783.99, 783.99, 0.09, 'triangle', 0.11, 0.16);
    this.playTone(1046.5, 1046.5, 0.22, 'sine', 0.14, 0.24);
  }

  playPowerUpShield() {
    this.playTone(440, 660, 0.12, 'sine', 0.12, 0);
    this.playTone(660, 880, 0.18, 'triangle', 0.13, 0.09);
  }

  playPowerUpSlowMotion() {
    this.playTone(700, 260, 0.32, 'sine', 0.13, 0);
    this.playTone(480, 190, 0.35, 'triangle', 0.08, 0.05);
  }

  playPowerUpExtraLife() {
    this.playTone(523.25, 659.25, 0.1, 'sine', 0.12, 0);
    this.playTone(659.25, 783.99, 0.1, 'sine', 0.12, 0.08);
    this.playTone(1046.5, 1318.5, 0.2, 'triangle', 0.13, 0.16);
  }

  playAutoSlowStart() {
    this.playTone(520, 180, 0.38, 'sawtooth', 0.075, 0);
    this.playTone(360, 140, 0.42, 'sine', 0.11, 0.04);
  }

  playNormalSpeed() {
    this.playTone(260, 560, 0.18, 'triangle', 0.08);
  }

  playSpeedChange(state: 'SLOW' | 'NORMAL' | 'FAST' | 'BURST') {
    if (state === 'SLOW') {
      this.playTone(420, 260, 0.18, 'sine', 0.075);
    } else if (state === 'NORMAL') {
      this.playTone(340, 440, 0.12, 'triangle', 0.065);
    } else if (state === 'FAST') {
      this.playTone(420, 680, 0.15, 'triangle', 0.085);
    } else {
      // BURST
      this.playTone(440, 820, 0.12, 'sawtooth', 0.075, 0);
      this.playTone(620, 980, 0.14, 'triangle', 0.085, 0.06);
    }
  }

  playGameOver() {
    this.playTone(392, 349.23, 0.18, 'triangle', 0.12, 0);
    this.playTone(329.63, 261.63, 0.22, 'triangle', 0.12, 0.16);
    this.playTone(220, 130, 0.42, 'sawtooth', 0.09, 0.34);
  }

  playNewHighScore() {
    this.playTone(523.25, 523.25, 0.09, 'triangle', 0.12, 0);
    this.playTone(659.25, 659.25, 0.09, 'triangle', 0.12, 0.09);
    this.playTone(783.99, 783.99, 0.09, 'triangle', 0.12, 0.18);
    this.playTone(1046.5, 1046.5, 0.14, 'triangle', 0.14, 0.27);
    this.playTone(1318.5, 1318.5, 0.28, 'sine', 0.14, 0.38);
  }
}

export const arcadeAudio = new ArcadeAudio();
