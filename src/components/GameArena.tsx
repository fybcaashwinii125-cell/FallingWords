import { Clock, Heart, Shield, Zap } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { FallingWord, GameSnapshot, WordAccent } from '../game/types';

interface GameArenaProps {
  snapshot: GameSnapshot;
  onResizeHeight: (height: number) => void;
}

const WORD_ACCENT_STYLES: Record<WordAccent, string> = {
  cyan: 'border-cyan-400/35 text-cyan-100',
  sky: 'border-sky-400/35 text-sky-100',
  violet: 'border-violet-400/35 text-violet-100',
  fuchsia: 'border-fuchsia-400/35 text-fuchsia-100',
  emerald: 'border-emerald-400/35 text-emerald-100',
  amber: 'border-amber-400/35 text-amber-100',
};

const FLOAT_COLOR_CLASS: Record<string, string> = {
  cyan: 'text-cyan-300',
  purple: 'text-fuchsia-300',
  emerald: 'text-emerald-300',
  amber: 'text-amber-300',
  rose: 'text-rose-400',
  indigo: 'text-indigo-300',
};

const TOAST_STYLE: Record<string, string> = {
  cyan: 'bg-cyan-950/90 border-cyan-400/60 text-cyan-200',
  purple: 'bg-fuchsia-950/90 border-fuchsia-400/60 text-fuchsia-200',
  emerald: 'bg-emerald-950/90 border-emerald-400/60 text-emerald-200',
  amber: 'bg-amber-950/90 border-amber-400/60 text-amber-200',
  rose: 'bg-rose-950/90 border-rose-400/60 text-rose-200',
  indigo: 'bg-indigo-950/90 border-indigo-400/60 text-indigo-200',
};

const PARTICLE_OFFSETS = [
  { dx: '-46px', dy: '-26px' },
  { dx: '-24px', dy: '-48px' },
  { dx: '8px', dy: '-52px' },
  { dx: '38px', dy: '-34px' },
  { dx: '50px', dy: '4px' },
  { dx: '32px', dy: '38px' },
  { dx: '-8px', dy: '46px' },
  { dx: '-42px', dy: '26px' },
];

function PowerUpMarker({ type }: { type: NonNullable<FallingWord['powerUp']> }) {
  if (type === 'SHIELD') {
    return (
      <span
        className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/70 text-emerald-300 shrink-0"
        title="Shield Power-Up"
      >
        <Shield className="w-3 h-3" />
      </span>
    );
  }
  if (type === 'SLOW_MOTION') {
    return (
      <span
        className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-indigo-500/20 border border-indigo-400/70 text-indigo-300 shrink-0"
        title="Slow Motion Power-Up"
      >
        <Clock className="w-3 h-3" />
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-rose-500/20 border border-rose-400/70 text-rose-300 shrink-0"
      title="Extra Life Power-Up"
    >
      <Heart className="w-3 h-3 fill-rose-400" />
    </span>
  );
}

export function GameArena({ snapshot, onResizeHeight }: GameArenaProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateHeight = () => {
      onResizeHeight(el.clientHeight);
    };
    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(el);
    return () => observer.disconnect();
  }, [onResizeHeight]);

  const isOneKey = snapshot.mode === 'ONE_KEY';
  const isSlowed = snapshot.effectiveSpeedMultiplier < 1;

  const flashClass =
    snapshot.flash?.tone === 'cyan'
      ? 'flash-cyan'
      : snapshot.flash?.tone === 'purple'
        ? 'flash-purple'
        : snapshot.flash?.tone === 'error'
          ? 'flash-error'
          : snapshot.flash?.tone === 'shield'
            ? 'flash-shield'
            : '';

  return (
    <main
      ref={containerRef}
      className={`relative flex-1 w-full overflow-hidden select-none transition-colors duration-300 ${
        isOneKey ? 'arcade-grid-onekey' : 'arcade-grid'
      }`}
    >
      {/* Subtle slowdown / dynamic speed atmospheric vignette */}
      {isSlowed ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-indigo-950/20 shadow-[inset_0_0_120px_rgba(99,102,241,0.28)] transition-opacity duration-300"
        />
      ) : snapshot.dynamicSpeed.state === 'BURST' ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_110px_rgba(244,63,94,0.2)] transition-opacity duration-300"
        />
      ) : snapshot.dynamicSpeed.state === 'FAST' ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_90px_rgba(245,158,11,0.14)] transition-opacity duration-300"
        />
      ) : snapshot.dynamicSpeed.state === 'SLOW' ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_90px_rgba(16,185,129,0.12)] transition-opacity duration-300"
        />
      ) : null}

      {/* Mode / feedback screen edge flash */}
      {snapshot.flash && (
        <div
          key={snapshot.flash.id}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-30 ${flashClass}`}
        />
      )}

      {/* Compact non-blocking notification toast */}
      {snapshot.notification && (
        <div
          key={snapshot.notification.id}
          className={`pointer-events-none absolute top-4 left-1/2 z-30 px-4 py-1.5 rounded-lg border backdrop-blur-md text-xs sm:text-sm font-display font-bold tracking-wide shadow-lg animate-toast whitespace-nowrap ${
            TOAST_STYLE[snapshot.notification.tone]
          }`}
        >
          {snapshot.notification.text}
        </div>
      )}

      {/* Active mode instruction line near bottom above danger line */}
      <div className="pointer-events-none absolute bottom-3 left-0 right-0 z-20 flex items-center justify-center px-4">
        {isOneKey ? (
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-display font-semibold tracking-wider text-fuchsia-200 drop-shadow">
            <Zap className="w-4 h-4 text-fuchsia-400" />
            <span>PRESS SPACEBAR TO DESTROY TARGET</span>
          </div>
        ) : (
          <div className="text-xs sm:text-sm text-cyan-200/80 font-medium tracking-wide">
            {snapshot.typedBuffer ? (
              <span className="font-mono text-cyan-300">
                Typing: <strong className="text-white">{snapshot.typedBuffer}</strong>
              </span>
            ) : (
              <span>Type any falling word to destroy it</span>
            )}
          </div>
        )}
      </div>

      {/* Glowing danger line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 z-10 danger-line-pulse"
        style={{ top: `${snapshot.dangerLineY}px` }}
      >
        <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-rose-500 to-transparent shadow-[0_0_16px_rgba(244,63,94,0.9)]" />
        <div className="w-full h-10 bg-gradient-to-b from-rose-500/12 to-transparent" />
      </div>

      {/* Falling words */}
      {snapshot.words.map((word) => {
        const isLiveMatch =
          !isOneKey &&
          snapshot.activeWordId === word.id &&
          snapshot.typedBuffer.length > 0;
        const isOneKeyTarget = isOneKey && snapshot.oneKeyTargetId === word.id;

        const powerUpRing =
          word.powerUp === 'SHIELD'
            ? 'border-emerald-400/75 bg-emerald-950/60'
            : word.powerUp === 'SLOW_MOTION'
              ? 'border-indigo-400/75 bg-indigo-950/60'
              : word.powerUp === 'EXTRA_LIFE'
                ? 'border-rose-400/75 bg-rose-950/60'
                : 'bg-slate-900/80';

        const isNearDanger = word.yPx >= snapshot.dangerLineY - 95;

        return (
          <div
            key={word.id}
            className="absolute will-change-transform z-10"
            style={{
              left: `${word.xPercent}%`,
              transform: `translate(-50%, ${word.yPx}px)`,
            }}
          >
            <div
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg backdrop-blur-sm border font-mono text-base sm:text-lg font-semibold tracking-wide whitespace-nowrap transition-shadow ${
                isOneKeyTarget
                  ? 'border-fuchsia-400 bg-fuchsia-950/85 text-white onekey-target-glow'
                  : isLiveMatch
                    ? 'border-cyan-400 bg-slate-900/95 shadow-[0_0_20px_rgba(34,211,238,0.45)]'
                    : isNearDanger
                      ? 'border-rose-400/80 bg-rose-950/65 text-rose-100'
                      : `${powerUpRing} ${WORD_ACCENT_STYLES[word.accent]}`
              }`}
            >
              {word.powerUp && <PowerUpMarker type={word.powerUp} />}
              <span>
                {isLiveMatch ? (
                  <>
                    <span className="text-cyan-300 font-bold">
                      {word.text.slice(0, snapshot.typedBuffer.length)}
                    </span>
                    <span className="text-slate-100">
                      {word.text.slice(snapshot.typedBuffer.length)}
                    </span>
                  </>
                ) : (
                  word.text
                )}
              </span>
              {isOneKeyTarget && (
                <span className="text-[10px] font-sans font-bold px-1.5 py-0.5 rounded bg-fuchsia-500/30 text-fuchsia-100 border border-fuchsia-300/40 tracking-wider">
                  SPACE
                </span>
              )}
            </div>
          </div>
        );
      })}

      {/* Particle bursts */}
      {snapshot.particles.map((burst) => (
        <div
          key={burst.id}
          aria-hidden="true"
          className="pointer-events-none absolute z-20"
          style={{
            left: `${burst.xPercent}%`,
            top: `${burst.yPx + 14}px`,
          }}
        >
          {PARTICLE_OFFSETS.map((offset, idx) => (
            <span
              key={idx}
              className="absolute w-1.5 h-1.5 rounded-full animate-particle"
              style={
                {
                  backgroundColor: burst.color,
                  boxShadow: `0 0 8px ${burst.color}`,
                  '--dx': offset.dx,
                  '--dy': offset.dy,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      ))}

      {/* Floating +10 / combo / miss / power-up text */}
      {snapshot.floatingTexts.map((ft) => (
        <div
          key={ft.id}
          aria-hidden="true"
          className={`pointer-events-none absolute z-30 font-display font-bold text-sm sm:text-base tracking-wide whitespace-nowrap drop-shadow animate-float-up ${
            FLOAT_COLOR_CLASS[ft.color] ?? 'text-cyan-300'
          }`}
          style={{
            left: `${ft.xPercent}%`,
            top: `${ft.yPx}px`,
          }}
        >
          {ft.text}
        </div>
      ))}
    </main>
  );
}
