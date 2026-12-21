// Central room state store for Car 09: The Sleeper Telegraph Compartment.
// Lock targets are NEVER stored here; they are derived dynamically inside
// chamberBlueprint.js via deriveInstrumentCalibration().

import { deriveInstrumentCalibration } from './chamberBlueprint.js';

export const INVENTORY_CAPACITY = 5;

export function createInitialRoomState(startTimestamp = Date.now()) {
  const calibration = deriveInstrumentCalibration();
  return {
    phase: 'playing', // 'playing' | 'escaped'
    startedAtMs: startTimestamp,
    lastProgressMs: startTimestamp,
    escapedAtMs: null,
    elapsedSeconds: 0,
    actions: 0,
    failedAttempts: 0,
    hintsUsed: 0,
    hintTierUnlocked: 0,
    activeHintText: '',

    // Chained physical locks (I -> II -> III)
    locks: {
      dispatchCaseOpen: false, // Lock I: Overhead Dispatch Case
      telegraphUnlocked: false, // Lock II: 4-Digit Telegraph Keypad
      equilibriumAligned: false, // Lock III: 3-Ring Steam Equilibrium Dial
    },

    // Room inspection flags
    berthSearched: false,
    manometersPressurized: false,
    rubyLensActive: false,
    logNoteOpen: false,

    // Active panel overlay ('none' | 'keypad' | 'dial')
    activePanel: 'none',

    // 5-slot inventory (Slot 1 starts populated with investigator's Ruby Signal Filter)
    inventory: [
      {
        id: 'ruby-filter',
        name: 'Ruby Filter',
        shortTag: 'OPTIC',
        description: 'Crimson signal-lantern lens. Reveals red-ink railway cipher markings.',
        usable: true,
      },
    ],
    equippedSlotIndex: null,

    // Live keypad buffer (never pre-filled on boot)
    keypadDigits: '',
    keypadFlash: 'idle', // 'idle' | 'error' | 'ok'

    // Live 3-ring regulator dial angles (start deliberately offset from equilibrium)
    dialAngles: {
      outer: calibration.dialInitialAngles.outer,
      middle: calibration.dialInitialAngles.middle,
      inner: calibration.dialInitialAngles.inner,
    },

    // Audio & status banner
    audioEnabled: true,
    statusTone: 'neutral', // 'neutral' | 'ok' | 'err'
    statusText: 'Snow beats against Car 09. Three brass deadbolts seal the vestibule door ahead.',
  };
}

export function resetRoomState(state, now = Date.now()) {
  const fresh = createInitialRoomState(now);
  fresh.audioEnabled = state.audioEnabled;
  Object.assign(state, fresh);
  return state;
}

export function recordPlayerAction(state, now = Date.now()) {
  state.actions += 1;
  state.lastProgressMs = now;
}

export function recordFailedAttempt(state, message, now = Date.now()) {
  state.actions += 1;
  state.failedAttempts += 1;
  state.statusTone = 'err';
  state.statusText = message;
  state.lastProgressMs = Math.min(state.lastProgressMs, now);
}

export function addInventoryItem(state, item) {
  if (state.inventory.length >= INVENTORY_CAPACITY) return false;
  if (state.inventory.some((entry) => entry.id === item.id)) return false;
  state.inventory.push({ ...item });
  return true;
}

export function hasInventoryItem(state, itemId) {
  return state.inventory.some((entry) => entry.id === itemId);
}

export function getEquippedItem(state) {
  if (state.equippedSlotIndex === null) return null;
  return state.inventory[state.equippedSlotIndex] ?? null;
}

export function equipInventorySlot(state, index) {
  if (index < 0 || index >= state.inventory.length) return null;
  const item = state.inventory[index];
  if (state.equippedSlotIndex === index) {
    state.equippedSlotIndex = null;
    if (item.id === 'ruby-filter') state.rubyLensActive = false;
    return null;
  }
  state.equippedSlotIndex = index;
  state.rubyLensActive = item.id === 'ruby-filter';
  return item;
}

export function countUnlockedLocks(state) {
  let count = 0;
  if (state.locks.dispatchCaseOpen) count += 1;
  if (state.locks.telegraphUnlocked) count += 1;
  if (state.locks.equilibriumAligned) count += 1;
  return count;
}

export function setRoomStatus(state, tone, text) {
  state.statusTone = tone;
  state.statusText = text;
}

export function getElapsedSeconds(state, now = Date.now()) {
  if (state.phase === 'escaped' && state.escapedAtMs !== null) {
    return Math.max(0, Math.floor((state.escapedAtMs - state.startedAtMs) / 1000));
  }
  return Math.max(0, Math.floor((now - state.startedAtMs) / 1000));
}

export function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
