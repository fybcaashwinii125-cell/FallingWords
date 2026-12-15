import { Home, Keyboard, RotateCcw, Trophy } from 'lucide-react';
import { GameSnapshot } from '../game/types';

interface GameOverModalProps {
  snapshot: GameSnapshot;
  onRestart: () => void;
  onMainMenu: () => void;
}

function formatDuration(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function GameOverModal({
  snapshot,
  onRestart,
  onMainMenu,
}: GameOverModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm px-4 py-6 overflow-y-auto">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900/95 border border-slate-700/80 p-7 shadow-2xl">
        <div className="text-center">
          {snapshot.isNewHighScore && (
            <div className="inline-flex items-center gap-1.5 text-xs font-display font-bold tracking-widest text-amber-300 uppercase mb-2">
              <Trophy className="w-4 h-4" />
              <span>New High Score</span>
            </div>
          )}
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-50 tracking-tight">
            Game Over
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Session summary across both gameplay modes
          </p>
        </div>

        {/* Core arcade metrics */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums text-center">
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-sans text-slate-400">Final Score</div>
            <div className="mt-1 text-xl font-bold text-slate-50">{snapshot.score}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-sans text-slate-400">Best Score</div>
            <div className="mt-1 text-xl font-bold text-amber-300">{snapshot.highScore}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-sans text-slate-400">Level</div>
            <div className="mt-1 text-xl font-bold text-cyan-300">{snapshot.level}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] font-sans text-slate-400">Best Combo</div>
            <div className="mt-1 text-xl font-bold text-fuchsia-300">{snapshot.highestCombo}×</div>
          </div>
        </div>

        {/* Live Typing Speed breakdown (exclusive to LIVE TYPING MODE) */}
        <div className="mt-5 p-4 rounded-xl bg-slate-950/60 border border-cyan-500/25">
          <div className="flex items-center gap-2 text-xs font-display font-semibold text-cyan-300 uppercase tracking-wider mb-3">
            <Keyboard className="w-4 h-4" />
            <span>Live Typing Mode Stats Only</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 text-sm font-mono tabular-nums">
            <div>
              <div className="text-[11px] font-sans text-slate-400">Average WPM</div>
              <div className="text-lg font-bold text-slate-100">{snapshot.wpm.averageWpm}</div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-slate-400">Highest WPM</div>
              <div className="text-lg font-bold text-cyan-300">{snapshot.wpm.highestWpm}</div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-slate-400">Accuracy</div>
              <div className="text-lg font-bold text-emerald-300">{snapshot.wpm.accuracy}%</div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-slate-400">Words Typed</div>
              <div className="text-lg font-bold text-slate-100">{snapshot.wpm.wordsTypedInLiveMode}</div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-slate-400">Live Typing Time</div>
              <div className="text-lg font-bold text-slate-100">{formatDuration(snapshot.wpm.elapsedLiveMs)}</div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-slate-400">Total Destroyed</div>
              <div className="text-lg font-bold text-slate-100">{snapshot.wordsDestroyed}</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-slate-950 font-display font-bold text-base hover:brightness-110 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-medium text-sm transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}
