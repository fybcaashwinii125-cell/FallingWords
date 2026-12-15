import {
  Clock,
  Heart,
  Keyboard,
  Play,
  Shield,
  Volume2,
  VolumeX,
  Zap,
  Trophy,
} from 'lucide-react';

interface LandingScreenProps {
  highScore: number;
  soundEnabled: boolean;
  onStart: () => void;
  onToggleSound: () => void;
}

export function LandingScreen({
  highScore,
  soundEnabled,
  onStart,
  onToggleSound,
}: LandingScreenProps) {
  return (
    <div className="relative h-full w-full flex flex-col items-center justify-center px-6 py-8 overflow-y-auto arcade-grid">
      {/* Ambient radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,211,238,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(217,70,239,0.12),transparent_50%)]"
      />

      {/* Top right controls */}
      <div className="absolute top-5 right-6 flex items-center gap-4 z-10">
        <div className="flex items-center gap-2 text-sm text-amber-300/90 font-mono tabular-nums">
          <Trophy className="w-4 h-4" />
          <span>Best: {highScore}</span>
        </div>
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900/80 border border-slate-700/70 text-slate-200 hover:border-cyan-400/60 hover:text-cyan-300 transition-colors text-sm font-medium whitespace-nowrap cursor-pointer"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
        </button>
      </div>

      {/* Main focal anchor */}
      <div className="relative z-10 w-full max-w-3xl flex flex-col items-center text-center">
        <h1
          className="font-display font-extrabold tracking-tight text-5xl sm:text-6xl md:text-7xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-100 to-fuchsia-400 drop-shadow-[0_0_32px_rgba(34,211,238,0.28)]"
          style={{ textWrap: 'balance' }}
        >
          FALLING WORDS
        </h1>
        <p className="mt-3 text-sm sm:text-base font-medium tracking-[0.22em] text-cyan-200/80 uppercase">
          Can you keep up with the unexpected?
        </p>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={onStart}
          className="mt-8 inline-flex items-center gap-3 px-9 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-slate-950 font-display font-bold text-lg tracking-wide shadow-[0_0_35px_rgba(34,211,238,0.35)] hover:shadow-[0_0_48px_rgba(217,70,239,0.5)] hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>Start Game</span>
        </button>
        <p className="mt-2.5 text-xs text-slate-400">
          Press Enter to start · Esc to pause
        </p>

        {/* Dual-mode concise guide */}
        <div className="mt-9 w-full grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
          <div className="p-5 rounded-xl bg-slate-900/65 backdrop-blur-md border border-cyan-400/25">
            <div className="flex items-center gap-2.5 text-cyan-300 font-display font-semibold text-base">
              <Keyboard className="w-5 h-5" />
              <span>Live Typing Mode</span>
            </div>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              Type any falling word letter-by-letter to destroy it. Real-time WPM and accuracy track exclusively during this mode.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-slate-900/65 backdrop-blur-md border border-fuchsia-400/25">
            <div className="flex items-center gap-2.5 text-fuchsia-300 font-display font-semibold text-base">
              <Zap className="w-5 h-5" />
              <span>One-Key Mode</span>
            </div>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              Press <span className="font-mono text-fuchsia-200 px-1.5 py-0.5 rounded bg-fuchsia-500/15 border border-fuchsia-400/30">SPACE</span> to destroy the glowing target word. All other keys are ignored.
            </p>
          </div>
        </div>

        {/* Compact inline legend for unpredictability & power-ups */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-300/85">
          <span>Modes switch randomly every 5–18s</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="inline-flex items-center gap-1.5 text-emerald-300">
            <Shield className="w-3.5 h-3.5" />
            Shield
          </span>
          <span className="inline-flex items-center gap-1.5 text-indigo-300">
            <Clock className="w-3.5 h-3.5" />
            Slow-Mo
          </span>
          <span className="inline-flex items-center gap-1.5 text-rose-300">
            <Heart className="w-3.5 h-3.5" />
            Extra Life
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="text-indigo-200/80">Random Time-Slow &amp; Speed Fluctuations</span>
        </div>
      </div>
    </div>
  );
}
