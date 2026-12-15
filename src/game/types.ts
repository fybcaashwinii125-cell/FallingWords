export type GamePhase = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type GameMode = 'LIVE_TYPING' | 'ONE_KEY';

export type PowerUpType = 'SHIELD' | 'SLOW_MOTION' | 'EXTRA_LIFE';

export type DynamicSpeedState = 'SLOW' | 'NORMAL' | 'FAST' | 'BURST';

export type WordAccent = 'cyan' | 'sky' | 'violet' | 'fuchsia' | 'emerald' | 'amber';

export interface FallingWord {
  id: number;
  text: string;
  xPercent: number; // horizontal center percentage (10..90)
  yPx: number; // vertical position in pixels inside arena
  baseSpeed: number; // px per second at 1x speed (scaled by level + length)
  accent: WordAccent;
  powerUp: PowerUpType | null;
  spawnedAt: number;
}

export interface FloatingText {
  id: number;
  text: string;
  xPercent: number;
  yPx: number;
  color: 'cyan' | 'purple' | 'emerald' | 'amber' | 'rose' | 'indigo';
  createdAt: number;
}

export interface ParticleBurst {
  id: number;
  xPercent: number;
  yPx: number;
  color: string;
  createdAt: number;
}

export interface GameNotification {
  id: number;
  text: string;
  tone: 'cyan' | 'purple' | 'emerald' | 'amber' | 'rose' | 'indigo';
}

export interface ArenaFlash {
  id: number;
  tone: 'cyan' | 'purple' | 'error' | 'shield';
}

export interface WpmStats {
  currentWpm: number;
  averageWpm: number;
  highestWpm: number;
  accuracy: number; // 0..100
  correctChars: number;
  incorrectChars: number;
  wordsTypedInLiveMode: number;
  elapsedLiveMs: number;
  isTracking: boolean;
}

export interface PowerUpState {
  shieldActive: boolean;
  slowMotionRemainingMs: number;
  slowMotionDurationMs: number;
  nextSpawnInMs: number;
}

export interface AutoSlowdownState {
  active: boolean;
  remainingMs: number;
  durationMs: number;
}

export interface DynamicSpeedInfo {
  state: DynamicSpeedState;
  multiplier: number; // configured state multiplier (0.75, 1, 1.25, 1.5)
  overriddenBySlowdown: boolean;
}

export interface GameSnapshot {
  phase: GamePhase;
  mode: GameMode;
  score: number;
  highScore: number;
  isNewHighScore: boolean;
  lives: number;
  maxLives: number;
  level: number;
  combo: number;
  highestCombo: number;
  wordsDestroyed: number;
  // Mode switch timing (never reveals next mode)
  modeRemainingMs: number;
  modeDurationMs: number;
  modeHistory: GameMode[];
  // Entities
  words: FallingWord[];
  activeWordId: number | null; // LIVE_TYPING locked word
  typedBuffer: string;
  oneKeyTargetId: number | null; // ONE_KEY highlighted target
  // Feedback
  floatingTexts: FloatingText[];
  particles: ParticleBurst[];
  notification: GameNotification | null;
  flash: ArenaFlash | null;
  // Trackers & effects
  wpm: WpmStats;
  powerUp: PowerUpState;
  autoSlowdown: AutoSlowdownState;
  dynamicSpeed: DynamicSpeedInfo;
  effectiveSpeedMultiplier: number;
  soundEnabled: boolean;
  arenaHeight: number;
  dangerLineY: number;
}

export const GAME_CONSTANTS = {
  INITIAL_LIVES: 3,
  MAX_LIVES: 5,
  BASE_WORD_POINTS: 10,
  MODE_MIN_MS: 5000,
  MODE_MAX_MS: 18000,
  POWERUP_SPAWN_MIN_MS: 15000,
  POWERUP_SPAWN_MAX_MS: 30000,
  SLOW_MOTION_POWERUP_MS: 5000,
  AUTO_SLOW_MIN_INTERVAL_MS: 20000,
  AUTO_SLOW_MAX_INTERVAL_MS: 45000,
  AUTO_SLOW_MIN_DURATION_MS: 4000,
  AUTO_SLOW_MAX_DURATION_MS: 7000,
  SLOW_MULTIPLIER: 0.5,
  DYNAMIC_SPEED_MULTIPLIERS: {
    SLOW: 0.75,
    NORMAL: 1.0,
    FAST: 1.25,
    BURST: 1.5,
  } as Record<DynamicSpeedState, number>,
  DYNAMIC_SPEED_MIN_INTERVAL_MS: 8000,
  DYNAMIC_SPEED_MAX_INTERVAL_MS: 18000,
  DYNAMIC_SPEED_MIN_DURATION_MS: 4000,
  DYNAMIC_SPEED_MAX_DURATION_MS: 10000,
  DYNAMIC_BURST_MIN_DURATION_MS: 3500,
  DYNAMIC_BURST_MAX_DURATION_MS: 5500,
  MIN_WORD_SPEED_PX_SEC: 18,
  MAX_WORD_SPEED_PX_SEC: 155,
  WORDS_PER_LEVEL: 8,
  HIGH_SCORE_KEY: 'falling_words_high_score_v1',
  SOUND_ENABLED_KEY: 'falling_words_sound_enabled_v1',
  BEST_WPM_KEY: 'falling_words_best_wpm_v1',
} as const;
