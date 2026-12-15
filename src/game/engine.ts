import { arcadeAudio } from './audio';
import {
  ArenaFlash,
  DynamicSpeedState,
  FallingWord,
  FloatingText,
  GAME_CONSTANTS,
  GameMode,
  GameNotification,
  GamePhase,
  GameSnapshot,
  ParticleBurst,
  PowerUpType,
  WordAccent,
} from './types';
import { WordGenerator } from './words';

const ACCENT_COLORS: WordAccent[] = ['cyan', 'sky', 'violet', 'fuchsia', 'emerald', 'amber'];

const PARTICLE_HEX: Record<string, string> = {
  cyan: '#22d3ee',
  purple: '#d946ef',
  emerald: '#10b981',
  amber: '#f59e0b',
  rose: '#f43f5e',
  indigo: '#818cf8',
};

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function readStoredNumber(key: string, fallback: number = 0): number {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeStoredNumber(key: string, value: number) {
  try {
    localStorage.setItem(key, String(Math.round(value)));
  } catch {
    // ignore storage errors
  }
}

export class FallingWordsEngine {
  private onChange: (snapshot: GameSnapshot) => void;
  private wordGen = new WordGenerator();
  private rafId: number | null = null;
  private lastFrameTs: number = 0;
  private nextId: number = 1;

  // Arena metrics (updated via ResizeObserver / ref)
  private arenaHeight: number = 560;
  private dangerOffsetPx: number = 54;

  // Core game state
  private phase: GamePhase = 'MENU';
  private mode: GameMode = 'LIVE_TYPING';
  private score: number = 0;
  private highScore: number = 0;
  private isNewHighScore: boolean = false;
  private lives: number = GAME_CONSTANTS.INITIAL_LIVES;
  private level: number = 1;
  private combo: number = 0;
  private highestCombo: number = 0;
  private wordsDestroyed: number = 0;

  // Mode switching (completely random, never reveals next mode)
  private modeRemainingMs: number = 10000;
  private modeDurationMs: number = 10000;
  private modeHistory: GameMode[] = [];
  private modeSwitchGuardMs: number = 0;

  // Spawning
  private spawnCooldownMs: number = 0;
  private words: FallingWord[] = [];
  private activeWordId: number | null = null;
  private typedBuffer: string = '';
  private oneKeyTargetId: number | null = null;

  // Visual feedback
  private floatingTexts: FloatingText[] = [];
  private particles: ParticleBurst[] = [];
  private notification: GameNotification | null = null;
  private notificationRemainingMs: number = 0;
  private flash: ArenaFlash | null = null;
  private flashRemainingMs: number = 0;

  // LIVE TYPING WPM Tracker (strictly isolated from ONE_KEY)
  private elapsedLiveMs: number = 0;
  private correctChars: number = 0;
  private incorrectChars: number = 0;
  private wordsTypedInLiveMode: number = 0;
  private highestWpm: number = 0;
  private recentCharTimes: number[] = []; // cumulative elapsedLiveMs timestamps

  // Power-Up system
  private shieldActive: boolean = false;
  private slowMotionRemainingMs: number = 0;
  private powerUpSpawnCooldownMs: number = 0;
  private pendingPowerUp: PowerUpType | null = null;

  // Automatic Random Slowdown event (independent of power-up)
  private autoSlowActive: boolean = false;
  private autoSlowRemainingMs: number = 0;
  private autoSlowDurationMs: number = 0;
  private autoSlowCooldownMs: number = 0;
  private wasSlowedLastFrame: boolean = false;

  // Dynamic Speed Fluctuation system (independent of mode switching & slowdowns)
  private dynamicSpeedState: DynamicSpeedState = 'NORMAL';
  private dynamicSpeedStateRemainingMs: number = 0; // remaining time for non-NORMAL state
  private dynamicSpeedCooldownMs: number = 0; // time until next unpredictable speed change
  private smoothedSpeedMultiplier: number = 1.0; // smoothly lerped multiplier to prevent jumps

  // Throttle React snapshot emits for smooth 60fps without excess overhead
  private lastEmitTs: number = 0;

  constructor(onChange: (snapshot: GameSnapshot) => void) {
    this.onChange = onChange;
    this.highScore = readStoredNumber(GAME_CONSTANTS.HIGH_SCORE_KEY, 0);
  }

  setArenaHeight(height: number) {
    if (height >= 260) {
      this.arenaHeight = height;
    }
  }

  getSnapshot(): GameSnapshot {
    const dangerLineY = Math.max(200, this.arenaHeight - this.dangerOffsetPx);
    const totalAttempts = this.correctChars + this.incorrectChars;
    const accuracy =
      totalAttempts > 0 ? Math.round((this.correctChars / totalAttempts) * 100) : 100;

    const elapsedMinutes = this.elapsedLiveMs / 60000;
    const averageWpm =
      elapsedMinutes >= 0.015 ? Math.round(this.correctChars / 5 / elapsedMinutes) : 0;

    // Rolling 8-second live WPM for responsive real-time readout
    const windowMs = Math.min(8000, Math.max(2000, this.elapsedLiveMs));
    const cutoff = this.elapsedLiveMs - windowMs;
    const recentCount = this.recentCharTimes.filter((t) => t >= cutoff).length;
    const windowMin = windowMs / 60000;
    const currentWpm =
      windowMin >= 0.02 && this.correctChars > 0
        ? Math.round(recentCount / 5 / windowMin)
        : 0;

    const effectiveSpeedMultiplier = this.computeTargetSpeedMultiplier();

    return {
      phase: this.phase,
      mode: this.mode,
      score: this.score,
      highScore: this.highScore,
      isNewHighScore: this.isNewHighScore,
      lives: this.lives,
      maxLives: GAME_CONSTANTS.MAX_LIVES,
      level: this.level,
      combo: this.combo,
      highestCombo: this.highestCombo,
      wordsDestroyed: this.wordsDestroyed,
      modeRemainingMs: Math.max(0, this.modeRemainingMs),
      modeDurationMs: this.modeDurationMs,
      modeHistory: [...this.modeHistory],
      words: this.words.map((w) => ({ ...w })),
      activeWordId: this.activeWordId,
      typedBuffer: this.typedBuffer,
      oneKeyTargetId: this.oneKeyTargetId,
      floatingTexts: [...this.floatingTexts],
      particles: [...this.particles],
      notification: this.notification,
      flash: this.flash,
      wpm: {
        currentWpm,
        averageWpm,
        highestWpm: this.highestWpm,
        accuracy,
        correctChars: this.correctChars,
        incorrectChars: this.incorrectChars,
        wordsTypedInLiveMode: this.wordsTypedInLiveMode,
        elapsedLiveMs: this.elapsedLiveMs,
        isTracking: this.phase === 'PLAYING' && this.mode === 'LIVE_TYPING',
      },
      powerUp: {
        shieldActive: this.shieldActive,
        slowMotionRemainingMs: Math.max(0, this.slowMotionRemainingMs),
        slowMotionDurationMs: GAME_CONSTANTS.SLOW_MOTION_POWERUP_MS,
        nextSpawnInMs: Math.max(0, this.powerUpSpawnCooldownMs),
      },
      autoSlowdown: {
        active: this.autoSlowActive,
        remainingMs: Math.max(0, this.autoSlowRemainingMs),
        durationMs: this.autoSlowDurationMs,
      },
      dynamicSpeed: {
        state: this.dynamicSpeedState,
        multiplier: GAME_CONSTANTS.DYNAMIC_SPEED_MULTIPLIERS[this.dynamicSpeedState],
        overriddenBySlowdown: this.isAnySlowdownActive(),
      },
      effectiveSpeedMultiplier,
      soundEnabled: arcadeAudio.isEnabled(),
      arenaHeight: this.arenaHeight,
      dangerLineY,
    };
  }

  private emit(force: boolean = false) {
    const now = performance.now();
    if (!force && now - this.lastEmitTs < 16) return;
    this.lastEmitTs = now;
    this.onChange(this.getSnapshot());
  }

  private isAnySlowdownActive(): boolean {
    return this.slowMotionRemainingMs > 0 || this.autoSlowActive;
  }

  /**
   * Central speed multiplier combining dynamic speed fluctuation and active slowdowns.
   * Slowdown effects (power-up OR automatic event) ALWAYS take priority over FAST/BURST
   * and NEVER compound together (always 0.5x max reduction).
   */
  private computeTargetSpeedMultiplier(): number {
    if (this.isAnySlowdownActive()) {
      return GAME_CONSTANTS.SLOW_MULTIPLIER;
    }
    return GAME_CONSTANTS.DYNAMIC_SPEED_MULTIPLIERS[this.dynamicSpeedState];
  }

  /**
   * Central word speed calculator: baseline level speed * word length fairness *
   * smoothly interpolated effective multiplier, clamped to fair hard min/max bounds.
   */
  private computeWordSpeed(wordLength: number): number {
    const lengthFactor =
      wordLength >= 8 ? 0.76 : wordLength >= 6 ? 0.86 : wordLength <= 3 ? 1.08 : 1.0;
    const raw = this.getLevelBaseSpeed() * lengthFactor * this.smoothedSpeedMultiplier;
    return Math.min(
      GAME_CONSTANTS.MAX_WORD_SPEED_PX_SEC,
      Math.max(GAME_CONSTANTS.MIN_WORD_SPEED_PX_SEC, raw)
    );
  }

  private getLevelBaseSpeed(): number {
    // Fair base falling speed (px/sec) scaling gently with level
    return Math.min(125, 38 + (this.level - 1) * 7.5);
  }

  private getMaxConcurrentWords(): number {
    return Math.min(8, 3 + Math.floor((this.level + 1) / 2));
  }

  private getSpawnIntervalMs(): number {
    return Math.max(1050, 2650 - (this.level - 1) * 180);
  }

  private resetState() {
    this.wordGen.reset();
    this.mode = 'LIVE_TYPING'; // Always starts in LIVE TYPING MODE
    this.score = 0;
    this.isNewHighScore = false;
    this.lives = GAME_CONSTANTS.INITIAL_LIVES;
    this.level = 1;
    this.combo = 0;
    this.highestCombo = 0;
    this.wordsDestroyed = 0;

    this.modeDurationMs = randomBetween(
      GAME_CONSTANTS.MODE_MIN_MS,
      GAME_CONSTANTS.MODE_MAX_MS
    );
    this.modeRemainingMs = this.modeDurationMs;
    this.modeHistory = ['LIVE_TYPING'];
    this.modeSwitchGuardMs = 0;

    this.words = [];
    this.activeWordId = null;
    this.typedBuffer = '';
    this.oneKeyTargetId = null;
    this.spawnCooldownMs = 300;

    this.floatingTexts = [];
    this.particles = [];
    this.notification = null;
    this.notificationRemainingMs = 0;
    this.flash = null;
    this.flashRemainingMs = 0;

    this.elapsedLiveMs = 0;
    this.correctChars = 0;
    this.incorrectChars = 0;
    this.wordsTypedInLiveMode = 0;
    this.highestWpm = 0;
    this.recentCharTimes = [];

    this.shieldActive = false;
    this.slowMotionRemainingMs = 0;
    this.pendingPowerUp = null;
    this.powerUpSpawnCooldownMs = randomBetween(
      GAME_CONSTANTS.POWERUP_SPAWN_MIN_MS,
      GAME_CONSTANTS.POWERUP_SPAWN_MAX_MS
    );

    this.autoSlowActive = false;
    this.autoSlowRemainingMs = 0;
    this.autoSlowDurationMs = 0;
    this.autoSlowCooldownMs = randomBetween(
      GAME_CONSTANTS.AUTO_SLOW_MIN_INTERVAL_MS,
      GAME_CONSTANTS.AUTO_SLOW_MAX_INTERVAL_MS
    );
    this.wasSlowedLastFrame = false;

    this.dynamicSpeedState = 'NORMAL';
    this.dynamicSpeedStateRemainingMs = 0;
    this.dynamicSpeedCooldownMs = randomBetween(
      GAME_CONSTANTS.DYNAMIC_SPEED_MIN_INTERVAL_MS,
      GAME_CONSTANTS.DYNAMIC_SPEED_MAX_INTERVAL_MS
    );
    this.smoothedSpeedMultiplier = 1.0;
  }

  startGame() {
    arcadeAudio.unlock();
    this.stopLoop();
    this.resetState();
    this.phase = 'PLAYING';

    // Spawn two immediate starter words so the arena feels alive right away
    this.spawnWord(12);
    this.spawnWord(88);
    this.showNotification('⌨ LIVE TYPING!', 'cyan');
    this.triggerFlash('cyan');

    this.lastFrameTs = performance.now();
    this.emit(true);
    this.startLoop();
  }

  pauseGame() {
    if (this.phase !== 'PLAYING') return;
    this.phase = 'PAUSED';
    this.stopLoop();
    this.emit(true);
  }

  resumeGame() {
    if (this.phase !== 'PAUSED') return;
    arcadeAudio.unlock();
    this.phase = 'PLAYING';
    this.lastFrameTs = performance.now();
    this.emit(true);
    this.startLoop();
  }

  returnToMenu() {
    this.stopLoop();
    this.phase = 'MENU';
    this.words = [];
    this.activeWordId = null;
    this.typedBuffer = '';
    this.oneKeyTargetId = null;
    this.notification = null;
    this.flash = null;
    this.emit(true);
  }

  toggleSound(): boolean {
    const enabled = arcadeAudio.toggle();
    this.emit(true);
    return enabled;
  }

  destroy() {
    this.stopLoop();
  }

  private startLoop() {
    if (this.rafId !== null) return;
    const tick = (now: number) => {
      if (this.phase !== 'PLAYING') {
        this.rafId = null;
        return;
      }
      const rawDt = now - this.lastFrameTs;
      this.lastFrameTs = now;
      // Clamp dt to prevent huge jumps when switching tabs
      const dtMs = Math.min(50, Math.max(0, rawDt));

      this.update(dtMs, now);
      this.emit(false);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private update(dtMs: number, now: number) {
    // 1. Update mode switch guard
    if (this.modeSwitchGuardMs > 0) {
      this.modeSwitchGuardMs = Math.max(0, this.modeSwitchGuardMs - dtMs);
    }

    // 2. LIVE TYPING WPM timer (strictly ONLY in LIVE_TYPING mode)
    if (this.mode === 'LIVE_TYPING') {
      this.elapsedLiveMs += dtMs;
      // Keep rolling timestamps tidy (keep last 10 seconds)
      const trimCutoff = this.elapsedLiveMs - 10000;
      if (this.recentCharTimes.length > 0 && this.recentCharTimes[0] < trimCutoff) {
        this.recentCharTimes = this.recentCharTimes.filter((t) => t >= trimCutoff);
      }
      // Update peak WPM after meaningful typing sample
      if (this.elapsedLiveMs >= 3000 && this.correctChars >= 5) {
        const avg = Math.round(this.correctChars / 5 / (this.elapsedLiveMs / 60000));
        if (avg > this.highestWpm) {
          this.highestWpm = avg;
        }
      }
    }

    // 3. Random Mode Switching Timer (continues regardless of slowdown)
    this.modeRemainingMs -= dtMs;
    if (this.modeRemainingMs <= 0) {
      this.switchModeRandomly();
    }

    // 4. Power-Up Spawn Timer (max 1 uncollected power-up word on screen)
    const hasUncollectedPowerUp =
      this.pendingPowerUp !== null || this.words.some((w) => w.powerUp !== null);
    if (!hasUncollectedPowerUp) {
      this.powerUpSpawnCooldownMs -= dtMs;
      if (this.powerUpSpawnCooldownMs <= 0) {
        if (this.words.length <= this.getMaxConcurrentWords()) {
          const types: PowerUpType[] = ['SHIELD', 'SLOW_MOTION', 'EXTRA_LIFE'];
          this.pendingPowerUp = types[Math.floor(Math.random() * types.length)];
        }
        this.powerUpSpawnCooldownMs = randomBetween(
          GAME_CONSTANTS.POWERUP_SPAWN_MIN_MS,
          GAME_CONSTANTS.POWERUP_SPAWN_MAX_MS
        );
      }
    }

    // 5. Power-Up Slow Motion duration timer
    if (this.slowMotionRemainingMs > 0) {
      this.slowMotionRemainingMs = Math.max(0, this.slowMotionRemainingMs - dtMs);
    }

    // 6. Automatic Random Slowdown Event timer (independent of power-ups)
    if (this.autoSlowActive) {
      this.autoSlowRemainingMs -= dtMs;
      if (this.autoSlowRemainingMs <= 0) {
        this.autoSlowActive = false;
        this.autoSlowRemainingMs = 0;
        this.autoSlowDurationMs = 0;
        this.autoSlowCooldownMs = randomBetween(
          GAME_CONSTANTS.AUTO_SLOW_MIN_INTERVAL_MS,
          GAME_CONSTANTS.AUTO_SLOW_MAX_INTERVAL_MS
        );
      }
    } else {
      this.autoSlowCooldownMs -= dtMs;
      if (this.autoSlowCooldownMs <= 0) {
        this.autoSlowActive = true;
        this.autoSlowDurationMs = randomBetween(
          GAME_CONSTANTS.AUTO_SLOW_MIN_DURATION_MS,
          GAME_CONSTANTS.AUTO_SLOW_MAX_DURATION_MS
        );
        this.autoSlowRemainingMs = this.autoSlowDurationMs;
        arcadeAudio.playAutoSlowStart();
        this.showNotification('⏳ TIME SLOW!', 'indigo');
      }
    }

    // 6.5 Dynamic Speed Fluctuation (independent of mode switching & slowdowns)
    if (this.dynamicSpeedStateRemainingMs > 0) {
      this.dynamicSpeedStateRemainingMs -= dtMs;
      if (this.dynamicSpeedStateRemainingMs <= 0) {
        this.dynamicSpeedStateRemainingMs = 0;
        if (this.dynamicSpeedState !== 'NORMAL') {
          this.dynamicSpeedState = 'NORMAL';
          if (!this.isAnySlowdownActive()) {
            arcadeAudio.playSpeedChange('NORMAL');
            this.showNotification('NORMAL SPEED', 'cyan');
          }
        }
        this.dynamicSpeedCooldownMs = randomBetween(
          GAME_CONSTANTS.DYNAMIC_SPEED_MIN_INTERVAL_MS,
          GAME_CONSTANTS.DYNAMIC_SPEED_MAX_INTERVAL_MS
        );
      }
    } else {
      this.dynamicSpeedCooldownMs -= dtMs;
      if (this.dynamicSpeedCooldownMs <= 0) {
        this.triggerRandomDynamicSpeed();
      }
    }

    // Detect slowdown ending across BOTH systems (no compounding, restore active dynamic state or baseline)
    const isSlowedNow = this.isAnySlowdownActive();
    if (this.wasSlowedLastFrame && !isSlowedNow) {
      arcadeAudio.playNormalSpeed();
      const returnLabel =
        this.dynamicSpeedState === 'FAST'
          ? 'SPEED UP'
          : this.dynamicSpeedState === 'BURST'
            ? 'BURST!'
            : this.dynamicSpeedState === 'SLOW'
              ? 'SPEED DOWN'
              : 'NORMAL SPEED';
      const returnTone =
        this.dynamicSpeedState === 'FAST' || this.dynamicSpeedState === 'BURST'
          ? 'amber'
          : this.dynamicSpeedState === 'SLOW'
            ? 'emerald'
            : 'cyan';
      this.showNotification(returnLabel, returnTone);
    }
    this.wasSlowedLastFrame = isSlowedNow;

    // Smoothly interpolate effective multiplier so speed changes never jump or teleport words
    const targetMult = this.computeTargetSpeedMultiplier();
    const lerpRate = Math.min(1, (dtMs / 1000) * 5.0);
    this.smoothedSpeedMultiplier += (targetMult - this.smoothedSpeedMultiplier) * lerpRate;
    if (Math.abs(targetMult - this.smoothedSpeedMultiplier) < 0.005) {
      this.smoothedSpeedMultiplier = targetMult;
    }

    // 7. Spawn words
    this.spawnCooldownMs -= dtMs;
    if (
      this.spawnCooldownMs <= 0 &&
      this.words.length < this.getMaxConcurrentWords()
    ) {
      this.spawnWord();
      this.spawnCooldownMs = this.getSpawnIntervalMs();
    } else if (this.words.length === 0) {
      // Never leave the arena empty
      this.spawnWord();
      this.spawnCooldownMs = this.getSpawnIntervalMs() * 0.7;
    }

    // Guarantee ONE-KEY always has a valid visible target
    if (this.mode === 'ONE_KEY') {
      this.ensureOneKeyTarget();
    }

    // 8. Move falling words using central speed calculator
    const dangerLineY = Math.max(200, this.arenaHeight - this.dangerOffsetPx);
    const dtSec = dtMs / 1000;
    const missedWords: FallingWord[] = [];

    for (const word of this.words) {
      const effectiveSpeed = this.computeWordSpeed(word.text.length);
      word.baseSpeed = effectiveSpeed;
      word.yPx += effectiveSpeed * dtSec;

      if (word.yPx >= dangerLineY) {
        missedWords.push(word);
      }
    }

    for (const missed of missedWords) {
      this.handleMissedWord(missed);
      if (this.phase !== 'PLAYING') return;
    }

    // 9. Expire transient UI effects
    if (this.notificationRemainingMs > 0) {
      this.notificationRemainingMs -= dtMs;
      if (this.notificationRemainingMs <= 0) {
        this.notification = null;
      }
    }
    if (this.flashRemainingMs > 0) {
      this.flashRemainingMs -= dtMs;
      if (this.flashRemainingMs <= 0) {
        this.flash = null;
      }
    }
    this.floatingTexts = this.floatingTexts.filter((f) => now - f.createdAt < 900);
    this.particles = this.particles.filter((p) => now - p.createdAt < 600);
  }

  private triggerRandomDynamicSpeed() {
    // Completely independent random selection: SAME speed state can repeat consecutively
    const states: DynamicSpeedState[] = ['SLOW', 'NORMAL', 'FAST', 'BURST'];
    const nextState = states[Math.floor(Math.random() * states.length)];
    this.dynamicSpeedState = nextState;

    if (nextState === 'BURST') {
      this.dynamicSpeedStateRemainingMs = randomBetween(
        GAME_CONSTANTS.DYNAMIC_BURST_MIN_DURATION_MS,
        GAME_CONSTANTS.DYNAMIC_BURST_MAX_DURATION_MS
      );
    } else {
      this.dynamicSpeedStateRemainingMs = randomBetween(
        GAME_CONSTANTS.DYNAMIC_SPEED_MIN_DURATION_MS,
        GAME_CONSTANTS.DYNAMIC_SPEED_MAX_DURATION_MS
      );
    }

    // Only announce & play cue if not currently overridden by a slowdown effect
    if (!this.isAnySlowdownActive()) {
      arcadeAudio.playSpeedChange(nextState);
      if (nextState === 'SLOW') {
        this.showNotification('SPEED DOWN', 'emerald');
      } else if (nextState === 'NORMAL') {
        this.showNotification('NORMAL SPEED', 'cyan');
      } else if (nextState === 'FAST') {
        this.showNotification('SPEED UP', 'amber');
      } else {
        this.showNotification('BURST!', 'rose');
      }
    }
  }

  private switchModeRandomly() {
    // Completely independent random selection: SAME mode can appear consecutively!
    const nextMode: GameMode = Math.random() < 0.5 ? 'LIVE_TYPING' : 'ONE_KEY';
    this.mode = nextMode;
    this.modeDurationMs = randomBetween(
      GAME_CONSTANTS.MODE_MIN_MS,
      GAME_CONSTANTS.MODE_MAX_MS
    );
    this.modeRemainingMs = this.modeDurationMs;
    this.modeHistory = [...this.modeHistory.slice(-11), nextMode];

    // Guard against stray delayed keystroke from the previous mode
    this.modeSwitchGuardMs = 120;

    // Always clear incomplete typing progress on mode switch
    this.activeWordId = null;
    this.typedBuffer = '';

    if (nextMode === 'ONE_KEY') {
      this.ensureOneKeyTarget(true);
      this.showNotification('⚡ ONE-KEY CHALLENGE!', 'purple');
      this.triggerFlash('purple');
      arcadeAudio.playModeSwitch(true);
    } else {
      this.oneKeyTargetId = null;
      this.showNotification('⌨ LIVE TYPING!', 'cyan');
      this.triggerFlash('cyan');
      arcadeAudio.playModeSwitch(false);
    }
  }

  private ensureOneKeyTarget(forceRepick: boolean = false) {
    if (
      !forceRepick &&
      this.oneKeyTargetId !== null &&
      this.words.some((w) => w.id === this.oneKeyTargetId)
    ) {
      return;
    }
    if (this.words.length === 0) {
      this.oneKeyTargetId = null;
      return;
    }
    const candidate = this.words[Math.floor(Math.random() * this.words.length)];
    this.oneKeyTargetId = candidate.id;
  }

  private spawnWord(initialYPx: number = -18) {
    const activeTexts = this.words.map((w) => w.text);
    const text = this.wordGen.nextWord(this.level, activeTexts);

    // Choose non-overlapping horizontal slot
    let xPercent = randomBetween(14, 86);
    for (let attempt = 0; attempt < 12; attempt++) {
      const candidateX = randomBetween(14, 86);
      const tooClose = this.words.some(
        (w) => Math.abs(w.xPercent - candidateX) < 16 && w.yPx < 90
      );
      if (!tooClose) {
        xPercent = candidateX;
        break;
      }
    }

    let powerUp: PowerUpType | null = null;
    if (this.pendingPowerUp !== null) {
      powerUp = this.pendingPowerUp;
      this.pendingPowerUp = null;
      const label =
        powerUp === 'SHIELD'
          ? '🛡 SHIELD WORD!'
          : powerUp === 'SLOW_MOTION'
            ? '⏱ SLOW-MO WORD!'
            : '❤ EXTRA LIFE WORD!';
      this.showNotification(label, powerUp === 'SHIELD' ? 'emerald' : powerUp === 'SLOW_MOTION' ? 'indigo' : 'rose');
    }

    const accent = ACCENT_COLORS[Math.floor(Math.random() * ACCENT_COLORS.length)];
    const word: FallingWord = {
      id: this.nextId++,
      text,
      xPercent,
      yPx: initialYPx,
      baseSpeed: this.getLevelBaseSpeed(),
      accent,
      powerUp,
      spawnedAt: performance.now(),
    };
    this.words.push(word);

    if (this.mode === 'ONE_KEY' && this.oneKeyTargetId === null) {
      this.oneKeyTargetId = word.id;
    }
  }

  handleKeyDown(e: KeyboardEvent) {
    if (this.phase === 'MENU') {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.startGame();
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      if (this.phase === 'PLAYING') {
        this.pauseGame();
      } else if (this.phase === 'PAUSED') {
        this.resumeGame();
      }
      return;
    }

    // Always prevent SPACEBAR from scrolling the page
    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
    }

    if (this.phase !== 'PLAYING') return;
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (this.modeSwitchGuardMs > 0) return;

    if (this.mode === 'ONE_KEY') {
      // ONLY Spacebar destroys the highlighted target; ignore all other keys with NO penalty
      if (e.code === 'Space' || e.key === ' ') {
        this.handleOneKeySpacebar();
      }
      return;
    }

    // LIVE TYPING MODE
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (this.typedBuffer.length > 0) {
        this.typedBuffer = this.typedBuffer.slice(0, -1);
        if (this.typedBuffer.length === 0) {
          this.activeWordId = null;
        }
        this.emit(true);
      }
      return;
    }

    // Ignore non-letter keys (including Spacebar) so WPM and accuracy stay pure
    if (e.key.length !== 1 || !/^[a-zA-Z]$/.test(e.key)) {
      return;
    }

    this.handleLiveTypingChar(e.key.toLowerCase());
  }

  private handleOneKeySpacebar() {
    if (this.oneKeyTargetId === null) {
      this.ensureOneKeyTarget();
    }
    const target = this.words.find((w) => w.id === this.oneKeyTargetId);
    if (!target) return;

    this.destroyWord(target, 'ONE_KEY');
    // Immediately select a new target for rapid reaction flow
    this.ensureOneKeyTarget(true);
    this.emit(true);
  }

  private handleLiveTypingChar(char: string) {
    // If locked onto an active word
    if (this.activeWordId !== null) {
      const target = this.words.find((w) => w.id === this.activeWordId);
      if (!target) {
        this.activeWordId = null;
        this.typedBuffer = '';
      } else {
        const expected = target.text[this.typedBuffer.length]?.toLowerCase();
        if (char === expected) {
          this.correctChars += 1;
          this.recentCharTimes.push(this.elapsedLiveMs);
          this.typedBuffer += char;
          if (this.typedBuffer.length === target.text.length) {
            this.destroyWord(target, 'LIVE_TYPING');
          } else {
            arcadeAudio.playKeyClick();
          }
          this.emit(true);
          return;
        } else {
          this.incorrectChars += 1;
          arcadeAudio.playError();
          this.triggerFlash('error');
          this.emit(true);
          return;
        }
      }
    }

    // Not locked onto a word yet: match the lowest (most urgent) word starting with `char`
    const matches = this.words
      .filter((w) => w.text[0]?.toLowerCase() === char)
      .sort((a, b) => b.yPx - a.yPx);

    if (matches.length > 0) {
      const target = matches[0];
      this.correctChars += 1;
      this.recentCharTimes.push(this.elapsedLiveMs);
      this.activeWordId = target.id;
      this.typedBuffer = char;
      if (target.text.length === 1) {
        this.destroyWord(target, 'LIVE_TYPING');
      } else {
        arcadeAudio.playKeyClick();
      }
      this.emit(true);
    } else {
      // Subtle feedback for non-matching key
      this.incorrectChars += 1;
      arcadeAudio.playError();
      this.triggerFlash('error');
      this.emit(true);
    }
  }

  private destroyWord(word: FallingWord, sourceMode: GameMode) {
    // Ensure a word can never be destroyed twice
    const index = this.words.findIndex((w) => w.id === word.id);
    if (index === -1) return;
    this.words.splice(index, 1);

    if (this.activeWordId === word.id) {
      this.activeWordId = null;
      this.typedBuffer = '';
    }
    if (this.oneKeyTargetId === word.id) {
      this.oneKeyTargetId = null;
    }

    // Score & Combo
    this.combo += 1;
    if (this.combo > this.highestCombo) {
      this.highestCombo = this.combo;
    }
    this.wordsDestroyed += 1;
    if (sourceMode === 'LIVE_TYPING') {
      this.wordsTypedInLiveMode += 1;
    }

    const comboBonus = this.combo >= 5 ? Math.min(20, Math.floor(this.combo / 5) * 5) : 0;
    const pointsGained = GAME_CONSTANTS.BASE_WORD_POINTS + comboBonus;
    this.score += pointsGained;

    if (this.score > this.highScore) {
      const wasAlreadyNew = this.isNewHighScore;
      this.highScore = this.score;
      this.isNewHighScore = true;
      writeStoredNumber(GAME_CONSTANTS.HIGH_SCORE_KEY, this.highScore);
      if (!wasAlreadyNew && this.score >= 20) {
        arcadeAudio.playNewHighScore();
        this.showNotification('NEW HIGH SCORE!', 'amber');
      }
    }

    // Visual hit confirmation
    const color = sourceMode === 'ONE_KEY' ? 'purple' : 'cyan';
    this.spawnFloatingText(
      comboBonus > 0 ? `+${pointsGained}` : '+10',
      word.xPercent,
      word.yPx,
      color
    );
    this.spawnParticles(word.xPercent, word.yPx, PARTICLE_HEX[color]);

    if (sourceMode === 'ONE_KEY') {
      arcadeAudio.playOneKeyDestroy();
    } else {
      arcadeAudio.playSuccess();
    }

    // Combo milestone sound
    if (this.combo > 0 && this.combo % 5 === 0) {
      arcadeAudio.playCombo();
      this.spawnFloatingText(`${this.combo}× COMBO`, word.xPercent, word.yPx - 24, 'amber');
    }

    // Collect attached power-up (if any)
    if (word.powerUp) {
      this.collectPowerUp(word.powerUp, word.xPercent, word.yPx);
    }

    // Level progression
    const newLevel = 1 + Math.floor(this.wordsDestroyed / GAME_CONSTANTS.WORDS_PER_LEVEL);
    if (newLevel > this.level) {
      this.level = newLevel;
      arcadeAudio.playLevelUp();
      this.showNotification(`LEVEL ${this.level}!`, 'amber');
    }
  }

  private collectPowerUp(type: PowerUpType, xPercent: number, yPx: number) {
    if (type === 'SHIELD') {
      if (!this.shieldActive) {
        this.shieldActive = true;
        arcadeAudio.playPowerUpShield();
        this.showNotification('🛡 SHIELD READY!', 'emerald');
        this.spawnFloatingText('SHIELD +1', xPercent, yPx - 28, 'emerald');
      } else {
        this.showNotification('SHIELD ACTIVE', 'emerald');
      }
      return;
    }

    if (type === 'SLOW_MOTION') {
      if (this.slowMotionRemainingMs > 0) {
        this.showNotification('SLOW-MO ACTIVE', 'indigo');
      } else {
        this.slowMotionRemainingMs = GAME_CONSTANTS.SLOW_MOTION_POWERUP_MS;
        arcadeAudio.playPowerUpSlowMotion();
        this.showNotification('⏱ SLOW MOTION 5s!', 'indigo');
        this.spawnFloatingText('SLOW-MO 5s', xPercent, yPx - 28, 'indigo');
      }
      return;
    }

    if (type === 'EXTRA_LIFE') {
      if (this.lives < GAME_CONSTANTS.MAX_LIVES) {
        this.lives += 1;
        arcadeAudio.playPowerUpExtraLife();
        this.showNotification('❤ +1 LIFE!', 'rose');
        this.spawnFloatingText('+1 LIFE', xPercent, yPx - 28, 'rose');
      } else {
        this.showNotification('MAX LIVES', 'amber');
        this.spawnFloatingText('MAX LIVES', xPercent, yPx - 28, 'amber');
      }
    }
  }

  private handleMissedWord(word: FallingWord) {
    const index = this.words.findIndex((w) => w.id === word.id);
    if (index === -1) return;
    this.words.splice(index, 1);

    if (this.activeWordId === word.id) {
      this.activeWordId = null;
      this.typedBuffer = '';
    }
    if (this.oneKeyTargetId === word.id) {
      this.oneKeyTargetId = null;
      if (this.mode === 'ONE_KEY') {
        this.ensureOneKeyTarget();
      }
    }

    if (word.powerUp) {
      this.showNotification('POWER-UP LOST', 'rose');
    }

    // Shield blocks exactly ONE missed word
    if (this.shieldActive) {
      this.shieldActive = false;
      arcadeAudio.playShieldBlock();
      this.triggerFlash('shield');
      this.spawnFloatingText('SHIELD BLOCKED', word.xPercent, word.yPx - 14, 'emerald');
      this.spawnParticles(word.xPercent, word.yPx, PARTICLE_HEX.emerald);
      this.showNotification('🛡 SHIELD USED!', 'emerald');
      return;
    }

    this.lives = Math.max(0, this.lives - 1);
    this.combo = 0;
    arcadeAudio.playMiss();
    this.triggerFlash('error');
    this.spawnFloatingText('MISS', word.xPercent, word.yPx - 14, 'rose');
    this.spawnParticles(word.xPercent, word.yPx, PARTICLE_HEX.rose);

    if (this.lives <= 0) {
      this.triggerGameOver();
    }
  }

  private triggerGameOver() {
    this.phase = 'GAME_OVER';
    this.stopLoop();
    this.autoSlowActive = false;
    this.autoSlowRemainingMs = 0;
    this.slowMotionRemainingMs = 0;
    this.shieldActive = false;
    this.dynamicSpeedState = 'NORMAL';
    this.dynamicSpeedStateRemainingMs = 0;
    this.smoothedSpeedMultiplier = 1.0;
    this.activeWordId = null;
    this.typedBuffer = '';
    this.oneKeyTargetId = null;

    if (this.highestWpm > readStoredNumber(GAME_CONSTANTS.BEST_WPM_KEY, 0)) {
      writeStoredNumber(GAME_CONSTANTS.BEST_WPM_KEY, this.highestWpm);
    }

    arcadeAudio.playGameOver();
    this.emit(true);
  }

  private spawnFloatingText(
    text: string,
    xPercent: number,
    yPx: number,
    color: FloatingText['color']
  ) {
    this.floatingTexts.push({
      id: this.nextId++,
      text,
      xPercent,
      yPx,
      color,
      createdAt: performance.now(),
    });
  }

  private spawnParticles(xPercent: number, yPx: number, color: string) {
    this.particles.push({
      id: this.nextId++,
      xPercent,
      yPx,
      color,
      createdAt: performance.now(),
    });
  }

  private showNotification(text: string, tone: GameNotification['tone']) {
    this.notification = { id: this.nextId++, text, tone };
    this.notificationRemainingMs = 1900;
  }

  private triggerFlash(tone: ArenaFlash['tone']) {
    this.flash = { id: this.nextId++, tone };
    this.flashRemainingMs = tone === 'error' ? 350 : 550;
  }
}
