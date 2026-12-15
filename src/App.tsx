import { useCallback, useEffect, useRef, useState } from 'react';
import { GameArena } from './components/GameArena';
import { GameOverModal } from './components/GameOverModal';
import { HudBar } from './components/HudBar';
import { LandingScreen } from './components/LandingScreen';
import { PauseModal } from './components/PauseModal';
import { FallingWordsEngine } from './game/engine';
import { GameSnapshot } from './game/types';

export default function App() {
  const engineRef = useRef<FallingWordsEngine | null>(null);
  const [snapshot, setSnapshot] = useState<GameSnapshot>(() => {
    const temp = new FallingWordsEngine(() => {});
    return temp.getSnapshot();
  });

  useEffect(() => {
    const engine = new FallingWordsEngine((nextSnapshot) => {
      setSnapshot(nextSnapshot);
    });
    engineRef.current = engine;
    setSnapshot(engine.getSnapshot());

    const onKeyDown = (e: KeyboardEvent) => {
      engine.handleKeyDown(e);
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleStart = useCallback(() => {
    engineRef.current?.startGame();
  }, []);

  const handleTogglePause = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (snapshot.phase === 'PLAYING') {
      engine.pauseGame();
    } else if (snapshot.phase === 'PAUSED') {
      engine.resumeGame();
    }
  }, [snapshot.phase]);

  const handleResume = useCallback(() => {
    engineRef.current?.resumeGame();
  }, []);

  const handleMainMenu = useCallback(() => {
    engineRef.current?.returnToMenu();
  }, []);

  const handleToggleSound = useCallback(() => {
    engineRef.current?.toggleSound();
  }, []);

  const handleResizeHeight = useCallback((height: number) => {
    engineRef.current?.setArenaHeight(height);
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#050a18] text-slate-100">
      {snapshot.phase === 'MENU' ? (
        <LandingScreen
          highScore={snapshot.highScore}
          soundEnabled={snapshot.soundEnabled}
          onStart={handleStart}
          onToggleSound={handleToggleSound}
        />
      ) : (
        <>
          <HudBar
            snapshot={snapshot}
            onTogglePause={handleTogglePause}
            onToggleSound={handleToggleSound}
          />
          <GameArena
            snapshot={snapshot}
            onResizeHeight={handleResizeHeight}
          />
          {snapshot.phase === 'PAUSED' && (
            <PauseModal
              onResume={handleResume}
              onRestart={handleStart}
              onMainMenu={handleMainMenu}
            />
          )}
          {snapshot.phase === 'GAME_OVER' && (
            <GameOverModal
              snapshot={snapshot}
              onRestart={handleStart}
              onMainMenu={handleMainMenu}
            />
          )}
        </>
      )}
    </div>
  );
}
