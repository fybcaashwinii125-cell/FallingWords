const WORDS_BY_LENGTH: Record<number, string[]> = {
  2: [
    'go', 'up', 'in', 'on', 'at', 'to', 'by', 'no', 'so', 'do', 'we', 'he', 'me', 'my',
    'it', 'is', 'as', 'if', 'or', 'an', 'am', 'be', 'us', 'ok', 'hi', 'ox', 'ax', 'id',
  ],
  3: [
    'sky', 'sun', 'run', 'fly', 'gem', 'arc', 'zen', 'ray', 'orb', 'ice', 'jam', 'key',
    'map', 'net', 'pod', 'red', 'tap', 'van', 'wax', 'zap', 'aim', 'box', 'cap', 'dew',
    'echo', 'fin', 'glow', 'hex', 'ink', 'jet', 'kit', 'lux', 'mix', 'nod', 'owl', 'pen',
    'row', 'sea', 'tag', 'urn', 'vex', 'web', 'yak', 'zip', 'ace', 'bit', 'cub', 'dot',
  ].filter((w) => w.length === 3),
  4: [
    'code', 'fast', 'neon', 'glow', 'wave', 'star', 'jump', 'time', 'zero', 'bolt',
    'nova', 'dash', 'grid', 'flux', 'ping', 'echo', 'beam', 'clip', 'dart', 'edge',
    'fire', 'gold', 'halo', 'icon', 'jazz', 'kind', 'link', 'mint', 'node', 'open',
    'peak', 'quiz', 'rain', 'sync', 'tide', 'unit', 'vast', 'wind', 'zone', 'apex',
    'byte', 'core', 'drop', 'flow', 'gate', 'haze', 'iron', 'join', 'keen', 'lift',
    'mark', 'next', 'path', 'rush', 'snap', 'true', 'void', 'warp', 'yard', 'zeal',
  ],
  5: [
    'spark', 'blade', 'flash', 'pulse', 'drift', 'storm', 'orbit', 'shift', 'pixel',
    'laser', 'glide', 'prism', 'flame', 'cloud', 'quest', 'rapid', 'sharp', 'solid',
    'sonic', 'steam', 'steel', 'stone', 'surge', 'swift', 'tempo', 'theme', 'tower',
    'trace', 'track', 'trail', 'trend', 'trick', 'ultra', 'urban', 'value', 'vapor',
    'vault', 'vigor', 'vivid', 'voice', 'watch', 'water', 'wheel', 'wings', 'world',
    'arena', 'blink', 'boost', 'brave', 'brick', 'burst', 'cable', 'chase', 'chord',
    'clear', 'crisp', 'crown', 'cycle', 'delta', 'depth', 'dream', 'drive', 'ember',
    'focus', 'force', 'frame', 'frost', 'gamer', 'gauge', 'ghost', 'grace', 'graph',
  ],
  6: [
    'arcade', 'beacon', 'bright', 'carbon', 'charge', 'chrome', 'cipher', 'cobalt',
    'comet', 'copper', 'cosmic', 'crypto', 'cursor', 'danger', 'domain', 'dynamic',
    'empire', 'energy', 'engine', 'escape', 'factor', 'flight', 'freeze', 'fusion',
    'future', 'galaxy', 'glitch', 'hazard', 'impact', 'ignite', 'island', 'launch',
    'legend', 'linear', 'magnet', 'matrix', 'meteor', 'mirror', 'mobile', 'motion',
    'nebula', 'neural', 'object', 'online', 'origin', 'oxygen', 'packet', 'planet',
    'plasma', 'player', 'portal', 'powder', 'power', 'quartz', 'radius', 'random',
    'reflex', 'remote', 'rhythm', 'rocket', 'runner', 'screen', 'scroll', 'sector',
    'shadow', 'shield', 'signal', 'silver', 'smooth', 'socket', 'sphere', 'spiral',
    'sprint', 'static', 'stream', 'strike', 'switch', 'symbol', 'system', 'target',
    'tunnel', 'turbo', 'unique', 'vector', 'velvet', 'vertex', 'vision', 'vortex',
  ].filter((w) => w.length === 6),
  7: [
    'academy', 'advance', 'ambient', 'android', 'archive', 'balance', 'battery',
    'breaker', 'captain', 'capture', 'cascade', 'century', 'channel', 'charger',
    'circuit', 'clarity', 'cluster', 'collect', 'command', 'compass', 'complex',
    'concept', 'connect', 'control', 'counter', 'crystal', 'current', 'default',
    'defense', 'density', 'desktop', 'digital', 'display', 'dynamic', 'eclipse',
    'element', 'emerald', 'endless', 'entropy', 'evening', 'execute', 'express',
    'fantasy', 'feature', 'flicker', 'forever', 'forward', 'freedom', 'gravity',
    'harmony', 'horizon', 'impulse', 'instant', 'journey', 'jupiter', 'lantern',
    'layered', 'liberty', 'machine', 'mercury', 'message', 'mission', 'monitor',
    'mystery', 'network', 'neutral', 'nucleus', 'orbital', 'outcome', 'outside',
    'pattern', 'phantom', 'phoenix', 'pioneer', 'precise', 'predict', 'primary',
    'process', 'program', 'project', 'promise', 'protect', 'pulse', 'quantum',
    'reactor', 'reflect', 'release', 'request', 'resolve', 'respond', 'reverse',
    'scanner', 'science', 'segment', 'session', 'shatter', 'silence', 'skyline',
    'sparkle', 'special', 'storage', 'stretch', 'success', 'surface', 'tension',
    'texture', 'thunder', 'trigger', 'twilight', 'upgrade', 'venture', 'victory',
    'voltage', 'warrior', 'weather', 'whisper',
  ].filter((w) => w.length === 7),
  8: [
    'absolute', 'abstract', 'accuracy', 'activate', 'adaptive', 'altitude',
    'amplifier', 'analysis', 'anywhere', 'approach', 'asteroid', 'atmosphere',
    'backbone', 'balancer', 'boundary', 'brighten', 'calendar', 'catalyst',
    'champion', 'chemical', 'circular', 'collapse', 'combined', 'complete',
    'compound', 'computer', 'concrete', 'constant', 'continue', 'contrast',
    'creative', 'critical', 'crossing', 'database', 'deadline', 'decision',
    'defender', 'delivery', 'diagonal', 'diameter', 'discover', 'distance',
    'dominant', 'download', 'duration', 'electric', 'elevator', 'emission',
    'endpoint', 'enormous', 'envelope', 'equation', 'estimate', 'evaluate',
    'exchange', 'exciting', 'feedback', 'festival', 'firewall', 'floating',
    'forecast', 'fraction', 'fragment', 'frequent', 'function', 'generate',
    'geometry', 'gradient', 'graphics', 'hardware', 'heritage', 'highlight',
    'hydrogen', 'identity', 'infinite', 'infrared', 'initiate', 'instance',
    'integral', 'interact', 'interval', 'keyboard', 'kinetic', 'language',
    'leverage', 'lifetime', 'lightning', 'location', 'magnetic', 'marathon',
    'maximize', 'mechanic', 'midnight', 'momentum', 'movement', 'multiple',
    'navigate', 'negative', 'notebook', 'obstacle', 'operator', 'optimize',
    'outgoing', 'overflow', 'override', 'parallel', 'particle', 'password',
    'pathway', 'platform', 'positive', 'possible', 'practice', 'preserve',
    'pressure', 'previous', 'priority', 'progress', 'protocol', 'reaction',
    'realtime', 'recovery', 'redirect', 'register', 'relative', 'reliable',
    'remember', 'research', 'resonate', 'resource', 'response', 'rotation',
    'scenario', 'schedule', 'sequence', 'shortcut', 'simulate', 'snapshot',
    'software', 'spectrum', 'standard', 'strategy', 'strength', 'structure',
    'suddenly', 'superior', 'surprise', 'symmetry', 'tactical', 'terminal',
    'timeline', 'tracking', 'transfer', 'transmit', 'treasure', 'triangle',
    'ultimate', 'universe', 'upgraded', 'validate', 'variable', 'velocity',
    'vertical', 'vigilant', 'volatile', 'workshop',
  ].filter((w) => w.length === 8),
  9: [
    'accelerate', 'achievement', 'adventure', 'algorithm', 'amplitude', 'animation',
    'architect', 'astronaut', 'attention', 'automatic', 'available', 'blueprint',
    'broadcast', 'butterfly', 'calibrate', 'challenge', 'character', 'clockwise',
    'collision', 'component', 'condition', 'confident', 'connected', 'container',
    'countdown', 'crossroad', 'dashboard', 'dedicated', 'direction', 'discovery',
    'elevation', 'emergency', 'encounter', 'energizer', 'evolution', 'exception',
    'execution', 'existence', 'expansion', 'explosion', 'extension', 'flashlight',
    'frequency', 'framework', 'generator', 'gyroscope', 'highlight', 'hurricane',
    'hyperwave', 'immediate', 'important', 'inception', 'indicator', 'intensity',
    'interface', 'interrupt', 'invention', 'invisible', 'labyrinth', 'landscape',
    'lightning', 'longitude', 'magnitude', 'mechanism', 'microwave', 'milestone',
    'miniature', 'namespace', 'navigator', 'objective', 'operation', 'optimizer',
    'orchestra', 'oscillate', 'overnight', 'parameter', 'pendulum', 'permanent',
    'precision', 'predictor', 'principle', 'processor', 'prototype', 'radiation',
    'rebound', 'recursion', 'reference', 'rendering', 'satellite', 'secondary',
    'selection', 'sensitive', 'signature', 'simulator', 'slowdown', 'spacecraft',
    'spotlight', 'stability', 'stopwatch', 'structure', 'supernova', 'switchbox',
    'synthesis', 'telescope', 'temporary', 'threshold', 'timetable', 'transform',
    'turquoise', 'undefined', 'universal', 'vibration', 'wonderful', 'workbench',
  ].filter((w) => w.length >= 9),
};

const ALL_LENGTHS = [2, 3, 4, 5, 6, 7, 8, 9] as const;

export class WordGenerator {
  private recentWords: string[] = [];
  private maxRecent = 35;

  reset() {
    this.recentWords = [];
  }

  /**
   * Weighted random word length based on current level so short, medium,
   * and longer words are mixed early and longer words appear more often later.
   */
  private pickLength(level: number): number {
    const roll = Math.random();
    if (level <= 1) {
      if (roll < 0.08) return 2;
      if (roll < 0.24) return 3;
      if (roll < 0.44) return 4;
      if (roll < 0.64) return 5;
      if (roll < 0.80) return 6;
      if (roll < 0.91) return 7;
      if (roll < 0.97) return 8;
      return 9;
    }
    if (level <= 3) {
      if (roll < 0.05) return 2;
      if (roll < 0.16) return 3;
      if (roll < 0.31) return 4;
      if (roll < 0.49) return 5;
      if (roll < 0.66) return 6;
      if (roll < 0.81) return 7;
      if (roll < 0.92) return 8;
      return 9;
    }
    if (level <= 6) {
      if (roll < 0.03) return 2;
      if (roll < 0.10) return 3;
      if (roll < 0.22) return 4;
      if (roll < 0.37) return 5;
      if (roll < 0.54) return 6;
      if (roll < 0.72) return 7;
      if (roll < 0.87) return 8;
      return 9;
    }
    // Level 7+
    if (roll < 0.02) return 2;
    if (roll < 0.07) return 3;
    if (roll < 0.16) return 4;
    if (roll < 0.29) return 5;
    if (roll < 0.45) return 6;
    if (roll < 0.64) return 7;
    if (roll < 0.82) return 8;
    return 9;
  }

  nextWord(level: number, activeWords: string[]): string {
    const activeSet = new Set(activeWords.map((w) => w.toLowerCase()));
    const activeFirstLetters = new Set(
      activeWords.map((w) => w[0]?.toLowerCase()).filter(Boolean)
    );
    const recentSet = new Set(this.recentWords);

    let chosen: string | null = null;

    // Try several times to pick a word with unique first letter and not recently used
    for (let attempt = 0; attempt < 24; attempt++) {
      const targetLen = this.pickLength(level);
      const bucket = WORDS_BY_LENGTH[targetLen] ?? WORDS_BY_LENGTH[5];
      const candidate = bucket[Math.floor(Math.random() * bucket.length)];
      if (
        !activeSet.has(candidate) &&
        !recentSet.has(candidate) &&
        (attempt > 10 || !activeFirstLetters.has(candidate[0]))
      ) {
        chosen = candidate;
        break;
      }
    }

    // Fallback across all lengths
    if (!chosen) {
      const len = ALL_LENGTHS[Math.floor(Math.random() * ALL_LENGTHS.length)];
      const bucket = WORDS_BY_LENGTH[len];
      chosen = bucket.find((w) => !activeSet.has(w)) ?? bucket[0];
    }

    this.recentWords.push(chosen);
    if (this.recentWords.length > this.maxRecent) {
      this.recentWords.shift();
    }

    return chosen;
  }
}
