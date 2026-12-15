import {
  Clock,
  Gauge,
  Heart,
  Keyboard,
  Pause,
  Play,
  Shield,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { GameSnapshot } from '../game/types';

interface HudBarProps {
  snapshot: GameSnapshot;
  onTogglePause: () => void;
  onToggleSound: () => void;
}

export function HudBar({ snapshot, onTogglePause, onToggleSound }: HudBarProps) {
  const isLive = snapshot.mode === 'LIVE_TYPING';
  const modeProgressPct =
    snapshot.modeDurationMs > 0
      ? Math.max(0, Math.min(100, (snapshot.modeRemainingMs / snapshot.modeDurationMs) * 100))
      : 0;
  const modeSecondsLeft = Math.ceil(snapshot.modeRemainingMs / 1000);

  const slowPowerActive = snapshot.powerUp.slowMotionRemainingMs > 0;
  const autoSlowActive = snapshot.autoSlowdown.active;

  return (
    <header className="relative z-20 w-full px-4 sm:px-6 pt-3 pb-2.5 bg-slate-950/75 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto flex flex-col gap-2">
        {/* Top primary row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Score / High / Level / Combo */}
          <div className="flex items-center gap-4 sm:gap-6 font-mono tabular-nums">
            <div>
              <div className="text-[10px] tracking-wider text-slate-400 uppercase font-sans">Score</div>
              <div className="text-lg sm:text-xl font-bold text-slate-50 leading-tight">{snapshot.score}</div>
            </div>
            <div className="h-7 w-px bg-slate-800" />
            <div>
              <div className="text-[10px] tracking-wider text-slate-400 uppercase font-sans">Best</div>
              <div className="text-lg sm:text-xl font-bold text-amber-300 leading-tight">{snapshot.highScore}</div>
            </div>
            <div className="h-7 w-px bg-slate-800 hidden sm:block" />
            <div className="hidden sm:block">
              <div className="text-[10px] tracking-wider text-slate-400 uppercase font-sans">Level</div>
              <div className="text-lg font-bold text-cyan-300 leading-tight">{snapshot.level}</div>
            </div>
            <div className="h-7 w-px bg-slate-800" />
            <div>
              <div className="text-[10px] tracking-wider text-slate-400 uppercase font-sans">Combo</div>
              <div className={`text-lg font-bold leading-tight ${snapshot.combo >= 5 ? 'text-amber-300' : 'text-slate-200'}`}>
                {snapshot.combo}×
              </div>
            </div>
          </div>

          {/* Center active mode indicator + hidden next-mode countdown */}
          <div className="flex flex-col items-center min-w-[200px] sm:min-w-[240px]">
            <div
              className={`flex items-center gap-2 text-xs sm:text-sm font-display font-bold tracking-wide ${
                isLive ? 'text-cyan-300' : 'text-fuchsia-300'
              }`}
            >
              {isLive ? <Keyboard className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
              <span className="whitespace-nowrap">
                {isLive ? 'LIVE TYPING MODE' : 'ONE-KEY MODE'}
              </span>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                · {modeSecondsLeft}s
              </span>
            </div>
            <div className="mt-1 w-full h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
              <div
                className={`h-full rounded-full transition-[width] duration-75 ${
                  isLive
                    ? 'bg-gradient-to-r from-cyan-500 to-sky-300'
                    : 'bg-gradient-to-r from-purple-500 to-fuchsia-400'
                }`}
                style={{ width: `${modeProgressPct}%` }}
              />
            </div>
          </div>

          {/* Lives + Utility buttons */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div
              className="flex items-center gap-1"
              aria-label={`Lives: ${snapshot.lives} of ${snapshot.maxLives}`}
            >
              {Array.from({ length: snapshot.maxLives }).map((_, idx) => {
                const filled = idx < snapshot.lives;
                const isExtraSlot = idx >= 3;
                if (isExtraSlot && !filled) return null;
                return (
                  <Heart
                    key={idx}
                    className={`w-5 h-5 transition-transform duration-200 ${
                      filled
                        ? 'text-rose-500 fill-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.55)]'
                        : 'text-slate-700'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={snapshot.soundEnabled ? 'Mute sound' : 'Unmute sound'}
              className="p-2 rounded-lg bg-slate-900 border border-slate-700/80 text-slate-300 hover:text-cyan-300 hover:border-cyan-400/50 transition-colors cursor-pointer"
            >
              {snapshot.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={snapshot.phase === 'PAUSED' ? 'Resume game' : 'Pause game'}
              className="p-2 rounded-lg bg-slate-900 border border-slate-700/80 text-slate-300 hover:text-cyan-300 hover:border-cyan-400/50 transition-colors cursor-pointer"
            >
              {snapshot.phase === 'PAUSED' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Secondary slim telemetry row: WPM (Live Typing only) + Active Power-Ups */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1 border-t border-slate-800/60">
          <div className="flex items-center gap-3 font-mono tabular-nums">
            <span className={`font-sans font-medium ${isLive ? 'text-cyan-300/90' : 'text-slate-500'}`}>
              {isLive ? 'Typing WPM:' : 'Typing WPM (paused):'}
            </span>
            <span className="text-slate-100">
              <strong className={isLive ? 'text-cyan-300' : 'text-slate-400'}>{snapshot.wpm.currentWpm}</strong>
              <span className="text-slate-500 ml-1">live</span>
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-slate-200">
              <strong>{snapshot.wpm.averageWpm}</strong>
              <span className="text-slate-500 ml-1">avg</span>
            </span>
            <span className="text-slate-600 hidden sm:inline" aria-hidden="true">·</span>
            <span className="text-slate-200 hidden sm:inline">
              <strong>{snapshot.wpm.highestWpm}</strong>
              <span className="text-slate-500 ml-1">peak</span>
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-slate-200">
              <strong>{snapshot.wpm.accuracy}%</strong>
              <span className="text-slate-500 ml-1">acc</span>
            </span>
          </div>

          {/* Dynamic Speed + Active Power-Ups & Random Time Slow indicators */}
          <div className="flex items-center gap-3 text-xs font-medium">
            {!snapshot.dynamicSpeed.overriddenBySlowdown && (
              <span
                className={`inline-flex items-center gap-1.5 font-mono tabular-nums ${
                  snapshot.dynamicSpeed.state === 'BURST'
                    ? 'text-rose-300'
                    : snapshot.dynamicSpeed.state === 'FAST'
                      ? 'text-amber-300'
                      : snapshot.dynamicSpeed.state === 'SLOW'
                        ? 'text-emerald-300'
                        : 'text-slate-400'
                }`}
              >
                <Gauge className="w-3.5 h-3.5" />
                <span>
                  {snapshot.dynamicSpeed.state} {snapshot.dynamicSpeed.multiplier.toFixed(2).replace(/\.00$/, '')}×
                </span>
              </span>
            )}
            {(snapshot.powerUp.shieldActive || slowPowerActive || autoSlowActive) &&
              !snapshot.dynamicSpeed.overriddenBySlowdown && (
                <span className="text-slate-700" aria-hidden="true">·</span>
              )}
            {snapshot.powerUp.shieldActive && (
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <Shield className="w-3.5 h-3.5" />
                <span>Shield Ready</span>
              </span>
            )}
            {slowPowerActive && (
              <span className="inline-flex items-center gap-1.5 text-indigo-300 font-mono tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                <span>Slow-Mo {(snapshot.powerUp.slowMotionRemainingMs / 1000).toFixed(1)}s</span>
              </span>
            )}
            {autoSlowActive && (
              <span className="inline-flex items-center gap-1.5 text-sky-300 font-mono tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                <span>Time Slow {(snapshot.autoSlowdown.remainingMs / 1000).toFixed(1)}s</span>
              </span>
            )}
            {!snapshot.powerUp.shieldActive && !slowPowerActive && !autoSlowActive && (
              <span className="text-slate-500">Power-Ups: None</span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
