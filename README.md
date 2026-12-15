<<<<<<< HEAD
# Falling Words — Unpredictable Dual-Mode Reaction Arcade Game

A fast-paced neon arcade game that challenges typing speed, reaction time, and presence of mind through continuously falling words, **completely unpredictable mode switching**, **live WPM tracking**, **collectible power-ups**, **automatic slowdown events**, and **dynamic speed fluctuations**.

## Gameplay Modes

Every new game starts in **Live Typing Mode**. After a random interval (5–18 seconds), the game independently and randomly selects the next mode—either **Live Typing** or **One-Key**—meaning the same mode can repeat multiple times in a row.

- **Live Typing Mode (Cyan):** Type any visible falling word letter-by-letter to destroy it. Matching letters highlight in real time. Completing a word awards `+10` base points plus combo bonuses.
- **One-Key Mode (Purple/Pink):** One falling word is randomly highlighted with a glowing border. Press **SPACEBAR** to destroy that target word. All other gameplay keys are safely ignored with no penalty.

## Live Typing Speed Tracker (WPM)

- Tracks **Current WPM**, **Average WPM**, **Highest WPM**, and **Accuracy %** exclusively during **Live Typing Mode**.
- Uses the standard formula: `WPM = (correct characters / 5) / elapsed minutes`.
- Automatically pauses and freezes whenever the game switches to **One-Key Mode**, enters **Pause**, or ends.
- Spacebar presses, speed notifications, and power-up events are never counted as typed characters.

## Random Power-Up System

Collectible power-ups spawn attached to random falling words every 15–30 seconds (max 1 uncollected power-up word on screen at a time). Destroy the attached word using the active mode's normal controls to collect it:

- **Shield:** Protects against the next single missed word (blocks loss of a life).
- **Slow Motion:** Slows all falling words to `0.5x` speed for 5 seconds.
- **Extra Life:** Immediately adds `+1` life (up to a maximum of 5 lives; displays `MAX LIVES` if already at 5).

## Automatic Random Slowdown Events

Independent of collectible power-ups, automatic **Time Slow** events trigger randomly every 20–45 seconds and last 4–7 seconds, reducing falling-word speed to `0.5x`.

## Unpredictable Dynamic Game Speed Fluctuation

Throughout gameplay, falling-word speed fluctuates unpredictably across four states (changed independently every 8–18 seconds, including consecutive repeats):

| State | Multiplier | Notification |
| --- | --- | --- |
| **SLOW** | `0.75×` baseline | `SPEED DOWN` |
| **NORMAL** | `1.0×` baseline | `NORMAL SPEED` |
| **FAST** | `1.25×` baseline | `SPEED UP` |
| **BURST** | `1.5×` baseline (short duration) | `BURST!` |

### How All Speed Systems Interact

A single central speed calculator (`computeWordSpeed`) combines:
1. The current level-based baseline speed (with word-length fairness scaling).
2. The active **Dynamic Speed** multiplier (smoothly interpolated to prevent sudden jumps).
3. Active **Slowdown** effects (**Slow Motion Power-Up** and/or **Automatic Time Slow**).

**Rules:**
- Slowdown effects **always take priority** over `FAST` and `BURST` so the game never becomes unfairly fast during a slowdown.
- Slowdown reductions **never compound**—if both Slow Motion Power-Up and Automatic Time Slow are active simultaneously, the multiplier remains `0.5×` until both expire.
- When a slowdown ends while a dynamic speed state is still active, speed smoothly transitions back to that state's multiplier.
- Hard minimum (`18 px/s`) and maximum (`155 px/s`) bounds guarantee playable speeds at every level.
- Dynamic speed changes do not alter mode switching, WPM calculations, Shield charges, or Extra Life rules.

## Controls

- **Enter:** Start game from the landing screen
- **A–Z / Backspace:** Type words in Live Typing Mode
- **Spacebar:** Destroy the highlighted target in One-Key Mode
- **Esc:** Pause / Resume game
- **Sound Toggle:** Mute or unmute synthesized Web Audio arcade effects

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
=======

>>>>>>> 618afa71255a46aa8f6325f5c7b947ccb956d5d5
