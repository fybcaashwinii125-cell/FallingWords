# MASTER PROMPT: FALLING WORDS – UNPREDICTABLE DUAL-MODE REACTION ARCADE GAME

Act as a senior game developer, JavaScript engineer, and professional UI/UX designer.

Build a complete, fully functional, browser-based arcade game called **FALLING WORDS** using HTML5, CSS3, and vanilla JavaScript.

The game must challenge the player's typing speed, attention, reaction time, and presence of mind through continuously falling words and completely unpredictable gameplay mode changes.

The game must feel exciting, surprising, fast-paced, and different every time the player starts a new session.

# 1. CORE GAME CONCEPT

Words continuously appear at the top of the screen and fall towards the bottom.

The player must destroy each word before it reaches the danger line.

There are TWO gameplay modes:

1. LIVE TYPING MODE
2. ONE-KEY MODE

**IMPORTANT: The game must randomly switch between these two modes. Never follow a fixed sequence or predictable rotation.**

# 2. LIVE TYPING MODE

When LIVE TYPING MODE is active:

- Display a small LIVE TYPING MODE indicator.
- Generate multiple random falling words.
- The player can type any visible falling word.
- Highlight matching letters in real time.
- Correctly completing a word immediately destroys it.
- Award 10 points for each correctly destroyed word.
- Play a positive sound for a successful word.
- Display a floating +10 animation.
- Allow the player to target any visible word.

# 3. ONE-KEY MODE

When ONE-KEY MODE is active:

- Display a small ONE-KEY MODE indicator.
- Select one random falling word as the target.
- Highlight the selected word with a glowing border.
- Display a small instruction: "PRESS SPACEBAR TO DESTROY TARGET".
- The player must press SPACEBAR to destroy the highlighted word.
- Award 10 points for successful destruction.
- Play a positive sound.
- Show a destruction animation.
- Ignore all other gameplay keyboard inputs.
- Only the highlighted target word can be destroyed.

# 4. MOST IMPORTANT FEATURE: COMPLETELY RANDOM MODE SWITCHING

This is the main feature of the entire game.

**DO NOT use a fixed sequence, alternating sequence, fixed timer, or predictable 15-second mode schedule.**

The game must choose the next gameplay mode randomly.

Examples of valid random sequences:

- LIVE → ONE-KEY → LIVE → LIVE → ONE-KEY
- ONE-KEY → ONE-KEY → LIVE → ONE-KEY → LIVE
- LIVE → LIVE → LIVE → ONE-KEY → ONE-KEY
- ONE-KEY → LIVE → ONE-KEY → ONE-KEY → LIVE
- LIVE → ONE-KEY → ONE-KEY → LIVE → ONE-KEY

These are only examples. The actual sequence must be generated dynamically every time.

## Random switching rules

- Start every new game in LIVE TYPING MODE.
- After the initial mode, randomly choose LIVE TYPING or ONE-KEY.
- The next mode must be selected independently rather than automatically alternating.
- The same mode can appear multiple times consecutively.
- LIVE TYPING can switch to LIVE TYPING.
- ONE-KEY can switch to ONE-KEY.
- LIVE TYPING can switch to ONE-KEY.
- ONE-KEY can switch to LIVE TYPING.
- Use random switching intervals, approximately 5–18 seconds.
- Do not reveal the next mode before it becomes active.
- Randomise the duration of each mode.
- Avoid repetitive patterns.
- Ensure the random selection works throughout the entire game.
- Do not allow mode changes during pause or game over.

Use proper JavaScript random selection. Do not hardcode a sequence.

The purpose is to test the player's presence of mind. The player must continuously observe the active mode and respond accordingly.

# 5. MODE ANNOUNCEMENTS

Keep mode notifications small, clear, and user-friendly.

When a mode changes:

- Show a short animated notification.
- For LIVE TYPING: "⌨ LIVE TYPING!"
- For ONE-KEY: "⚡ ONE-KEY CHALLENGE!"
- Change the mode indicator colour.
- Update the instructions immediately.
- Use a subtle neon flash or glitch transition.
- Do not block the entire gameplay screen.
- Do not hide falling words behind large announcements.

The current mode must always be clearly visible.

# 6. WORD GENERATION – VARIABLE WORD LENGTH

Do not restrict the game to only short words.

Generate random words of varying lengths:

- 2-letter words.
- 3-letter words.
- 4-letter words.
- 5-letter words.
- 6-letter words.
- 7-letter words.
- 8-letter words.
- Longer words when appropriate.

Use a diverse dictionary containing common English words.

Important rules:

- Do not use only 2–4 letter words.
- Randomise word length.
- Mix short, medium, and longer words.
- Avoid repeating the same words too frequently.
- Increase the appearance of longer words as difficulty increases.
- Keep words readable and correctly spelled.
- Use a fair falling speed based on word length and difficulty.
- Do not artificially limit the word generator to a small fixed list.

# 7. SOUND EFFECTS – EVERY SUCCESSFUL AND FAILED HIT

Sound feedback is essential.

Implement separate audio feedback for different gameplay outcomes.

## Successful hit

When the player correctly destroys a word:

- Play a satisfying positive arcade sound.
- Use a short digital pop, beep, or success chime.
- Display a green or cyan visual confirmation.
- Show floating +10 points.
- Trigger a small particle or glow animation.

## Incorrect hit

When the player makes an incorrect gameplay action:

- Play a short negative sound, such as a soft error buzz.
- Briefly show a red visual indicator.
- Do not award points.
- Keep the feedback clear without interrupting gameplay.

In LIVE TYPING MODE:

- Incorrect characters should not destroy words.
- Show subtle feedback when the entered character does not match the selected word.
- Do not treat every normal unselected key press as a major failure.

In ONE-KEY MODE:

- Pressing SPACEBAR successfully destroys the highlighted target.
- Other gameplay keys are ignored.
- Do not penalise ignored keys.

## Missed word

When a word reaches the bottom without being destroyed:

- Play a distinct failure sound.
- Reduce one life.
- Animate the lost-life indicator.
- Briefly show a MISS notification.

## Additional sounds

Include sounds for:

- Mode switching.
- Combo achievements.
- Level progression.
- Game over.
- New high score.

Add a visible sound ON/OFF button.

Make sure sound effects are not triggered multiple times for the same event.

Use lightweight audio files or Web Audio API-generated effects. Audio must work after the player interacts with the START button.

# 8. SCORING AND GAME DIFFICULTY

- Start score at zero.
- Give 10 points for every successful word.
- Maintain one shared score across both modes.
- Add combo bonuses for consecutive successful hits.
- Increase word falling speed gradually.
- Increase the number of falling words as levels progress.
- Introduce longer words as the player progresses.
- Keep the game challenging but fair.
- Save the highest score using LocalStorage.

# 9. LIVES AND GAME OVER

- Start with three lives.
- Lose one life whenever a word reaches the bottom.
- Display lives using clear heart icons.
- When all lives are lost, stop gameplay.
- Display a GAME OVER screen.
- Show final score, highest score, level, and highest combo.
- Provide RESTART and MAIN MENU buttons.

# 10. USER-FRIENDLY FUTURISTIC UI/UX

Create a premium neon arcade interface without making it visually complicated.

## Visual theme

- Dark navy and midnight blue background.
- Cyan, purple, and pink neon accents.
- Subtle animated background grid.
- Glassmorphism dashboard cards.
- Glowing buttons and borders.
- Modern gaming typography.
- Smooth transitions and lightweight particle effects.

## Landing screen

Display:

- FALLING WORDS title.
- Subtitle: "CAN YOU KEEP UP WITH THE UNEXPECTED?"
- START GAME button.
- Short instructions for both modes.
- High score.
- Sound toggle.

## Gameplay dashboard

Display:

- Score.
- High score.
- Lives.
- Level.
- Combo.
- Current mode.
- Mode countdown or next-switch timing indicator, without revealing the next mode.

## Gameplay arena

- Large central game area.
- Clearly readable falling words.
- Multiple words visible at once.
- Different subtle neon colours.
- Highlighted ONE-KEY target.
- Glowing danger line at the bottom.
- Responsive layout.

## Mode-specific interface

LIVE TYPING:

- Cyan mode indicator.
- Typing instructions.
- Real-time letter highlighting.

ONE-KEY:

- Purple/pink mode indicator.
- Clear target highlight.
- Spacebar visual instruction.

## Pause screen

Include:

- Resume.
- Restart.
- Main Menu.

When paused, stop word movement and all gameplay timers.

## Game-over screen

Display a polished results panel with:

- Final score.
- Best score.
- Level reached.
- Highest combo.
- Restart button.

# 11. TECHNICAL REQUIREMENTS

- HTML5, CSS3, vanilla JavaScript only.
- Use requestAnimationFrame for smooth animation.
- Use proper keyboard event handling.
- Use a central game-state manager.
- Use separate functions for word generation, word movement, scoring, audio, and mode switching.
- Prevent duplicate event listeners.
- Prevent duplicate scoring.
- Prevent old timers from continuing after a mode change.
- Prevent SPACEBAR from scrolling the page.
- Accept typing only in LIVE TYPING MODE.
- Accept SPACEBAR gameplay action only in ONE-KEY MODE.
- Ignore other gameplay inputs in ONE-KEY MODE.
- Pause and resume must work correctly.
- Restart must reset the entire game state.
- Game-over must clear all active gameplay timers.
- Store high score using LocalStorage.
- Make the interface responsive.

# 12. FAIRNESS AND BUG PREVENTION

- Never allow a word to be destroyed twice.
- Never allow a missed word to reduce multiple lives.
- Keep target selection accurate after word destruction.
- If the highlighted ONE-KEY target disappears, immediately select another eligible visible word.
- Clear incomplete typing progress when switching modes.
- Do not allow a delayed keyboard event from the previous mode to affect the new mode.
- Keep mode switching disabled while paused or game over.
- Ensure the random selection is genuinely dynamic.
- Avoid unfairly switching modes so frequently that players cannot react.
- Ensure the player always knows which mode is currently active.

# 13. DEVELOPMENT ORDER

Build and test the game in this order:

1. Basic game structure.
2. Falling word generation.
3. Variable word lengths.
4. LIVE TYPING MODE.
5. ONE-KEY MODE.
6. Random mode selection and switching.
7. Keyboard event management.
8. Score, lives, combos, and levels.
9. Sound effects.
10. Pause, resume, and restart.
11. UI/UX enhancements and animations.
12. Final testing and bug fixing.

# 14. TESTING REQUIREMENTS

Test the following:

- Game always starts in LIVE TYPING MODE.
- Random mode selection can choose either mode.
- Same mode can occur consecutively.
- Switching is not restricted to alternating modes.
- Word lengths vary from 2 letters to 8+ letters.
- Correct words produce a positive sound.
- Incorrect input produces appropriate feedback.
- Missed words produce a failure sound and reduce one life.
- Only SPACEBAR destroys the target in ONE-KEY MODE.
- Other keys cannot accidentally destroy words.
- Score is shared across both modes.
- Pause and resume work.
- Restart resets everything.
- High score persists after refreshing the browser.

# 15. PROJECT STRUCTURE

Create an organised folder structure:

falling-words/\
│\
├── index.html\
├── css/\
│ └── style.css\
├── js/\
│ ├── game.js\
│ ├── words.js\
│ ├── modes.js\
│ ├── audio.js\
│ └── ui.js\
├── assets/\
│ └── sounds/\
└── README.md

# 16. FINAL DELIVERABLES

Provide:

1. Complete working source code for every file.
2. Project folder structure.
3. VS Code setup instructions.
4. Instructions to run using Live Server.
5. Testing instructions.
6. GitHub repository upload commands.
7. Netlify deployment instructions.

# FINAL INSTRUCTION

The most important feature is RANDOM, UNPREDICTABLE MODE SWITCHING.

Do not create a game that simply alternates LIVE TYPING and ONE-KEY every few seconds.

The game must independently and randomly decide whether the next mode is LIVE TYPING or ONE-KEY, including the possibility of the same mode appearing consecutively.

The player should never know what comes next.

Make it a genuinely engaging presence-of-mind challenge with variable word lengths, satisfying success and failure sounds, fair gameplay, and a clean, premium, user-friendly neon arcade interface.

Deliver a complete, tested, playable game. Do not provide a static mockup or incomplete implementation.

# ADDITIONAL FEATURE: LIVE TYPING SPEED TRACKER (WPM)

Implement a real-time typing speed tracker that works ONLY during LIVE TYPING MODE.

## 1. Live WPM Display

Add a visible WPM (Words Per Minute) counter to the gameplay dashboard.

Display:

- Current WPM.
- Average WPM.
- Highest WPM.
- Typing accuracy percentage.

## 2. WPM Calculation

- Calculate typing speed using correctly entered characters.
- Use the standard formula: WPM = (correct characters / 5) / elapsed minutes.
- Calculate speed only from LIVE TYPING MODE activity.
- Do not include time spent in ONE-KEY MODE.
- Do not include mode transition time.
- Do not count SPACEBAR presses or unrelated keyboard inputs.
- Avoid counting incorrect characters as correct typing.

## 3. Mode Switching Behaviour

When switching from LIVE TYPING to ONE-KEY:

- Stop the WPM timer.
- Freeze the current WPM statistics.
- Do not count ONE-KEY gameplay time.

When switching back to LIVE TYPING:

- Resume the accumulated LIVE TYPING time.
- Continue tracking typing speed.
- Maintain the same game-session statistics.

## 4. Accuracy Tracking

Calculate typing accuracy based on correct and incorrect character attempts during LIVE TYPING MODE.

Display accuracy as a percentage.

## 5. Results Screen

At game over, show:

- Average LIVE TYPING WPM.
- Highest LIVE TYPING WPM.
- Typing accuracy.
- Total words successfully typed.
- Total time spent in LIVE TYPING MODE.

Do not include ONE-KEY MODE activity in any typing-speed calculation.

## 6. Technical Requirements

- Use accurate elapsed-time calculations.
- Pause WPM tracking during pause screens and mode transitions.
- Reset statistics when starting a new game.
- Prevent duplicate character counting.
- Update the WPM display smoothly without affecting gameplay performance.

The WPM feature must be completely independent of ONE-KEY MODE.

# 17. ADDITIONAL FEATURE: RANDOM POWER-UP SYSTEM

Add a collectible power-up system that creates surprise opportunities during gameplay. Power-ups must work in both LIVE TYPING MODE and ONE-KEY MODE without changing either mode's core controls.

## 1. Power-Up Types

Implement these three collectible power-ups:

### A. SHIELD POWER-UP

- Display a distinct glowing shield icon attached to a randomly selected falling word.
- The player collects it by successfully destroying that word using the active mode's normal controls.
- Once collected, the shield protects the player from the next single missed word.
- When a word reaches the danger line while the shield is active, consume the shield instead of reducing a life.
- Show a clear shield-active indicator on the dashboard.
- Play a unique collection sound and show a brief shield activation animation.
- The shield must be consumed only once and must never block more than one missed word.

### B. SLOW MOTION POWER-UP

- Display a distinct clock or slow-motion icon attached to a randomly selected falling word.
- The player collects it by successfully destroying that word using the active mode's normal controls.
- On collection, reduce the movement speed of all falling words by 50% for 5 seconds.
- Show a clear SLOW MOTION indicator and remaining duration.
- Play a unique collection sound and show a brief visual effect.
- When the duration ends, restore the correct normal falling speed for the current level and difficulty.
- Do not permanently overwrite or lose the game's normal difficulty-based speed.

### C. EXTRA LIFE POWER-UP

- Display a distinct heart icon attached to a randomly selected falling word.
- The player collects it by successfully destroying that word using the active mode's normal controls.
- Add one life immediately.
- Set the maximum number of lives to 5.
- If the player is already at 5 lives, do not award an additional life. Give a subtle "MAX LIVES" notification instead.
- Play a unique collection sound and show a brief life-increase animation.

## 2. Power-Up Collection Rules

- Power-ups must appear as special collectible words, not as separate objects requiring mouse clicks.
- Attach the power-up icon or visual marker clearly to its associated word.
- In LIVE TYPING MODE, the player must type the complete associated word to collect the power-up.
- In ONE-KEY MODE, the player must destroy the highlighted target using SPACEBAR to collect its power-up, if that target carries one.
- Collecting a power-up must use the existing mode controls. Do not introduce additional keyboard controls.
- A power-up is collected only when its associated word is successfully destroyed.
- If its word reaches the danger line without being destroyed, the power-up is lost.
- Never award a power-up twice for the same word.
- Make power-up words visually distinct but keep their text readable.
- Power-up icons must not cover or obstruct the word.
- Do not reveal which power-up will appear next.

## 3. Random Spawn Behaviour

- Spawn power-ups at unpredictable intervals, approximately every 15–30 seconds.
- Randomly choose between Shield, Slow Motion, and Extra Life.
- Do not follow a fixed power-up sequence.
- Do not guarantee that every power-up appears in a particular order.
- Allow the same power-up type to appear more than once across a game.
- Keep a maximum of one uncollected power-up word active at a time.
- Avoid spawning a power-up when the screen is already unfairly crowded.
- Do not spawn power-ups during pause or after game over.
- Stop all power-up spawn timers when the game is paused or over.
- Reset power-up state and timers when a new game starts.

## 4. Active Power-Up Rules

- Allow only one active collected power-up effect at a time.
- If the player collects another power-up while an effect is active, do not silently overwrite or stack effects.
- Do not remove an already active shield when the player collects a different power-up.
- Prevent duplicate activation from the same collection event.
- Show active effects clearly on the gameplay dashboard.
- Pause all power-up duration timers when the game is paused.
- Resume remaining duration correctly when gameplay resumes.
- Clear all active effects when the game ends or a new game starts.

## 5. Power-Up Feedback and UI

- Add a small POWER-UPS area to the gameplay dashboard.
- Show the icon and name of each currently active effect.
- Show a remaining-time indicator for timed effects.
- Show a clear shield-ready indicator while the shield is active.
- Show a short notification when a power-up appears, is collected, expires, or is lost.
- Use distinct visual identities for Shield, Slow Motion, and Extra Life.
- Add separate sound effects for each power-up collection.
- Keep notifications compact so they never block falling words or mode instructions.
- Make all power-up visuals responsive and readable on smaller screens.

## 6. Power-Up Testing Requirements

Test that:
- Power-ups can appear during both gameplay modes.
- A power-up is collected only by destroying its associated word.
- LIVE TYPING collection requires the complete word.
- ONE-KEY collection requires SPACEBAR on the highlighted target.
- A missed power-up word does not grant its effect.
- Shield blocks exactly one missed word.
- Slow Motion reduces falling-word movement speed by 50% for 5 seconds.
- Normal level-based speed is restored after Slow Motion ends.
- Extra Life adds one life but never exceeds 5 lives.
- A player already at maximum lives receives no extra life.
- At most one uncollected power-up word appears at a time.
- Power-up timers pause and resume correctly.
- No power-up can activate twice from one word.
- All power-up state resets correctly on restart and game over.

# 18. ADDITIONAL FEATURE: RANDOM AUTOMATIC SLOWDOWN EVENTS

In addition to the collectible Slow Motion Power-Up, implement a separate automatic Random Slowdown Event. This event happens without the player collecting anything and adds another layer of unpredictability.

## 1. Random Event Behaviour

- Trigger automatic slowdown events at random intervals, approximately every 20–45 seconds.
- Randomise each interval independently. Do not use a fixed repeating schedule.
- Each event lasts for a random duration between 4 and 7 seconds.
- During the event, reduce the movement speed of all falling words by approximately 50%.
- The event can occur in LIVE TYPING MODE or ONE-KEY MODE.
- It may occur multiple times during a game, but avoid making it so frequent that the game becomes too easy.
- Do not announce or reveal the next slowdown event in advance.
- Do not trigger an event while the game is paused or after game over.

## 2. Slowdown Notification and Audio

- Display a small animated notification such as "⏳ TIME SLOW!" when the event begins.
- Display a subtle visual effect that communicates the slowdown without hiding words.
- Play a distinct automatic-slowdown sound.
- When normal speed returns, show a brief "NORMAL SPEED" notification.
- Do not block keyboard input or interrupt the player's current action.

## 3. Interaction With Game Speed and Difficulty

- Slow down falling-word movement only.
- Do not slow down, pause, or alter random mode switching.
- Do not change score values, combo rules, lives, word generation rules, or difficulty progression.
- Do not permanently modify the normal speed setting.
- Calculate the effective movement speed from the current level-based speed and the active slowdown multiplier.
- When the event ends, restore the current level's correct normal speed, even if the player has progressed to another level during the event.
- Ensure automatic slowdown and collectible Slow Motion Power-Up do not produce conflicting timers or incorrect speed restoration.
- If both effects are active at the same time, apply the slowdown only once; do not compound the effects or make words move excessively slowly.
- If one slowdown effect ends while the other remains active, keep the slowdown active until both effects have ended.
- Pause all slowdown event timers while the game is paused and resume with the correct remaining duration.
- Clear slowdown event timers and effects on game over and restart.

## 4. Random Slowdown Testing Requirements

Test that:
- Automatic slowdown can happen in either gameplay mode.
- Trigger intervals vary randomly between approximately 20 and 45 seconds.
- Event duration varies between 4 and 7 seconds.
- Falling words move approximately 50% slower during the event.
- Mode switching continues normally during slowdown.
- WPM tracking continues to measure only LIVE TYPING MODE activity and does not count ONE-KEY MODE or transition time.
- Automatic slowdown and collected Slow Motion Power-Up work together without stacking their speed reductions.
- Normal difficulty-based speed is restored correctly.
- Pause, resume, restart, and game over handle the event correctly.

# 19. FINAL INTEGRATION REQUIREMENTS FOR POWER-UPS AND RANDOM SLOWDOWN

- Add these features without removing, rewriting, weakening, or changing any existing feature or requirement in Sections 1–16.
- Preserve the original two gameplay modes and their keyboard controls.
- Preserve genuinely random mode switching, including consecutive occurrences of the same mode.
- Preserve the LIVE TYPING WPM tracker and ensure it remains exclusive to LIVE TYPING MODE.
- Keep power-up collection independent of WPM calculations. Power-up icons, notifications, and collection events must not count as typed characters.
- Keep automatic slowdown independent of power-up collection.
- Ensure all timers use reliable elapsed-time calculations and are correctly paused, resumed, cleared, and reset.
- Use a central game-state manager so mode switching, word movement, power-ups, automatic slowdown, scoring, lives, audio, and WPM tracking remain synchronised.
- Add appropriate files or modules to the project structure if needed, while preserving all existing project files and functionality.
- Update the README with instructions explaining the three collectible power-ups and the separate automatic slowdown event.
- Test interactions between all features, not only each feature in isolation.
- Deliver complete, working source code. Do not provide a static mockup or incomplete implementation.
