# Car 09: The Sleeper Telegraph Compartment

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/TranDuy-eth/pullman-car-09/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/TranDuy-eth/pullman-car-09/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

An original single-compartment 1924 snowbound night-train escape room game built as zero-dependency offline ES modules with bespoke European bande dessinée artwork, an articulated riveted steel bulkhead door opening in-place onto an alpine dawn platform, optical Ruby Filter cipher discovery, spring-damped concentric dial physics, and procedural Web Audio foley.

## Compartment Architecture (`game/src/`, 12 single-job ES modules)

- **`chamberBlueprint.js`** — Compartment geometry, instrument calibration, and `deriveInstrumentCalibration()` dynamically computing lock codes from signal-lamp Morse pulses, berth ticket punches, carpet diamond rhythm, and twin steam manometer readings.
- **`plainSightClue.js`** — Subtle diegetic frost/map/ticket markings and the active Ruby Filter optical beam illuminating the hidden red-ink cipher (`7 3 4 9`).
- **`puzzleChain.js`** — Chained Lock I → II → III prerequisites (`verifyChainedLockPrerequisites`, `evaluateEquilibriumLock`), overhead dispatch case state, and emerald bulkhead sconce transitions.
- **`keypadMechanism.js` / `concentricDial.js`** — Compact single-side brass telegraph keypad (`24.7%` width) and 3-ring steam-equilibrium regulator dial (`26.9%` width) keeping the vestibule door unobstructed.
- **`mechanicalFeel.js`** — Spring-damped angular inertia (`dialVisualAngles`, `dialVelocities`, `detentImpulses`), deadbolt recoil, and falling window snow.
- **`stallHintGate.js`** — Genuine stall-detection hint lock (`STALL_IDLE_THRESHOLD_MS = 30000`, `STALL_FAILED_ATTEMPTS_MIN = 3`).
- **`inventoryTray.js` / `foleyAudio.js` / `hudController.js` / `roomState.js` / `main.js`** — Dedicated bottom satchel & chronicle dock, procedural Web Audio SFX, keyboard `[1-5]`, `[Esc]`, `[M]`, `[R]`, and state management.

## Verification

- Single-frame desktop viewport (`1280×800`), `0` console/page errors, `0` external network requests.
- `main.ts` verified deterministic byte-identical across 2 runs (`dossier.json`: `1,302,144 B`, `0` truncated source files; `121,277 B` non-vendor source under `game/`).
