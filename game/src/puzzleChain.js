// Chained Lock I -> II -> III puzzle logic and room hotspot interaction handlers.
// Enforces sequential prerequisite verification so the final lock rewards comprehension.

import { INVENTORY_ITEMS, deriveInstrumentCalibration } from './chamberBlueprint.js';
import {
  addInventoryItem,
  hasInventoryItem,
  recordFailedAttempt,
  recordPlayerAction,
  setRoomStatus,
} from './roomState.js';
import {
  playBrassDetent,
  playBucklePop,
  playLockError,
  playOpticToggle,
  playSteamHiss,
  playTelegraphClick,
  playVestibuleOpen,
} from './foleyAudio.js';

export function verifyChainedLockPrerequisites(state, targetLock) {
  if (targetLock === 1) {
    if (!hasInventoryItem(state, INVENTORY_ITEMS.PASSKEY.id)) {
      return {
        ok: false,
        reason: 'The leather dispatch case is strapped shut with a brass lock. Search the velvet berth seam first.',
      };
    }
    return { ok: true };
  }
  if (targetLock === 2) {
    if (!state.locks.dispatchCaseOpen) {
      return {
        ok: false,
        reason: 'The telegraph keypad cover is locked. Unstrap the Overhead Dispatch Case (Lock I) first.',
      };
    }
    return { ok: true };
  }
  if (targetLock === 3) {
    if (!state.locks.telegraphUnlocked) {
      return {
        ok: false,
        reason: 'Steam regulator housing is sealed by the telegraph deadbolt. Clear Lock II first.',
      };
    }
    if (!state.manometersPressurized) {
      return {
        ok: false,
        reason: 'Both steam lines read cold. Pressurize the Twin Manometers with your Gauge Key first.',
      };
    }
    return { ok: true };
  }
  return { ok: false, reason: 'Unknown compartment lock.' };
}

export function evaluateEquilibriumLock(angles) {
  const calibration = deriveInstrumentCalibration();
  const outerAligned = angles.outer === calibration.dialTargets.outer;
  const middleAligned = angles.middle === calibration.dialTargets.middle;
  const innerAligned = angles.inner === calibration.dialTargets.inner;
  return {
    outerAligned,
    middleAligned,
    innerAligned,
    allAligned: outerAligned && middleAligned && innerAligned,
  };
}

export function handleHotspotInteraction(hotspotId, state, hooks = {}) {
  const now = Date.now();
  if (state.phase === 'escaped') {
    setRoomStatus(state, 'ok', 'Car 09 stands open to the alpine dawn platform. Press [R] to replay.');
    return { changed: true };
  }

  switch (hotspotId) {
    case 'berth-seam': {
      recordPlayerAction(state, now);
      if (!state.berthSearched) {
        state.berthSearched = true;
        addInventoryItem(state, INVENTORY_ITEMS.PASSKEY);
        playTelegraphClick(state.audioEnabled, 660);
        setRoomStatus(
          state,
          'ok',
          'Recovered Brass Passkey beside a 3-punch berth ticket! Try it on the Overhead Dispatch Case.',
        );
      } else {
        playTelegraphClick(state.audioEnabled, 520);
        setRoomStatus(state, 'neutral', 'A punched sleeper ticket bears 3 circular notches along its stub.');
      }
      return { changed: true };
    }

    case 'dispatch-case': {
      const check = verifyChainedLockPrerequisites(state, 1);
      if (!check.ok) {
        recordFailedAttempt(state, check.reason, now);
        playLockError(state.audioEnabled);
        return { changed: true };
      }
      recordPlayerAction(state, now);
      if (!state.locks.dispatchCaseOpen) {
        state.locks.dispatchCaseOpen = true;
        addInventoryItem(state, INVENTORY_ITEMS.TELEGRAPH_LOG);
        playBucklePop(state.audioEnabled);
        setRoomStatus(
          state,
          'ok',
          'Lock I cleared! Dispatch Case unstrapped — Telegraph Log added. Equip Ruby Filter [1] on the route map.',
        );
        hooks.onRecoil?.();
      } else {
        state.logNoteOpen = !state.logNoteOpen;
        playTelegraphClick(state.audioEnabled, 740);
        setRoomStatus(state, 'neutral', 'Dispatch case lies open. Its Telegraph Log notes semaphore & ticket counts.');
      }
      return { changed: true };
    }

    case 'frost-window': {
      recordPlayerAction(state, now);
      playTelegraphClick(state.audioEnabled, 480);
      if (state.rubyLensActive) {
        setRoomStatus(
          state,
          'neutral',
          'Through the Ruby Filter, the distant semaphore flashes 4 long + 3 short red pulses (7).',
        );
      } else {
        setRoomStatus(
          state,
          'neutral',
          'Snow drives past a red semaphore flashing 4 long and 3 short pulses outside the frosted glass.',
        );
      }
      return { changed: true };
    }

    case 'route-map': {
      recordPlayerAction(state, now);
      if (state.rubyLensActive) {
        playOpticToggle(state.audioEnabled, true);
        setRoomStatus(
          state,
          'ok',
          'Crimson lantern reveals 4 red-ink station cipher marks on the route map! Use them on the keypad.',
        );
      } else {
        // Gentle nudge toward equipping Ruby Filter without auto-cheating
        playTelegraphClick(state.audioEnabled, 560);
        setRoomStatus(
          state,
          'neutral',
          'Faint surveyor contours cover the blank route map. Equip the Ruby Filter [1] to reveal red ink.',
        );
      }
      return { changed: true };
    }

    case 'telegraph-keypad': {
      const check = verifyChainedLockPrerequisites(state, 2);
      if (!check.ok) {
        recordFailedAttempt(state, check.reason, now);
        playLockError(state.audioEnabled);
        return { changed: true };
      }
      recordPlayerAction(state, now);
      if (state.locks.telegraphUnlocked) {
        playTelegraphClick(state.audioEnabled, 760);
        setRoomStatus(state, 'ok', 'Telegraph desk unlocked. Drawer tools are already in your tray.');
        return { changed: true };
      }
      state.activePanel = state.activePanel === 'keypad' ? 'none' : 'keypad';
      state.keypadFlash = 'idle';
      playTelegraphClick(state.audioEnabled, 880);
      setRoomStatus(
        state,
        'neutral',
        state.activePanel === 'keypad'
          ? 'Brass Telegraph Keypad active. Enter the 4-digit station code.'
          : 'Stepped back from the telegraph keypad.',
      );
      return { changed: true };
    }

    case 'manometers': {
      if (!state.locks.telegraphUnlocked) {
        recordFailedAttempt(
          state,
          'Steam petcocks are frozen behind Lock II. Solve the Telegraph Keypad to retrieve the Valve Wrench.',
          now,
        );
        playLockError(state.audioEnabled);
        return { changed: true };
      }
      recordPlayerAction(state, now);
      if (!state.manometersPressurized) {
        state.manometersPressurized = true;
        playSteamHiss(state.audioEnabled, 0.65);
        state.activePanel = 'dial';
        setRoomStatus(
          state,
          'ok',
          'Twin gauges pressurized! Match Line A, Line B, and ΔP = (A + B) ÷ 2 on the dial.',
        );
      } else {
        state.activePanel = state.activePanel === 'dial' ? 'none' : 'dial';
        playBrassDetent(state.audioEnabled, true);
        setRoomStatus(state, 'neutral', 'Line A & B hold steady pressure. Align the 3 brass regulator rings.');
      }
      return { changed: true };
    }

    case 'bulkhead-door': {
      if (state.locks.equilibriumAligned) {
        setRoomStatus(state, 'ok', 'Bulkhead vestibule unsealed. The alpine dawn platform awaits.');
        return { changed: true };
      }
      if (state.locks.telegraphUnlocked && state.manometersPressurized) {
        state.activePanel = 'dial';
        playBrassDetent(state.audioEnabled, false);
        setRoomStatus(state, 'neutral', 'One deadbolt remains. Balance the 3-ring Steam Equilibrium Dial.');
        return { changed: true };
      }
      recordFailedAttempt(
        state,
        'The riveted steel door is sealed by 3 brass deadbolts. Clear Locks I, II, and III in order.',
        now,
      );
      playLockError(state.audioEnabled);
      return { changed: true };
    }

    default:
      return { changed: false };
  }
}

export function submitKeypadCode(state, hooks = {}) {
  const now = Date.now();
  const calibration = deriveInstrumentCalibration();
  if (state.keypadDigits.length < 4) {
    playLockError(state.audioEnabled);
    setRoomStatus(state, 'err', 'Enter all 4 station digits before pulling the brass lever.');
    hooks.onShake?.('keypad');
    return false;
  }

  if (state.keypadDigits === calibration.telegraphCode) {
    recordPlayerAction(state, now);
    state.locks.telegraphUnlocked = true;
    state.keypadFlash = 'ok';
    state.activePanel = 'none';
    addInventoryItem(state, INVENTORY_ITEMS.VALVE_WRENCH);
    addInventoryItem(state, INVENTORY_ITEMS.MANOMETER_KEY);
    playBucklePop(state.audioEnabled);
    playSteamHiss(state.audioEnabled, 0.45);
    setRoomStatus(
      state,
      'ok',
      'Lock II cleared! Desk drawer yields Valve Wrench & Gauge Key. Open the Twin Manometers on the right wall.',
    );
    hooks.onRecoil?.();
    return true;
  }

  state.keypadFlash = 'error';
  recordFailedAttempt(
    state,
    `Code ${state.keypadDigits} rejected. Check the crimson markings revealed by the Ruby Filter.`,
    now,
  );
  playLockError(state.audioEnabled);
  hooks.onShake?.('keypad');
  state.keypadDigits = '';
  return false;
}

export function engageEquilibriumDial(state, hooks = {}) {
  const now = Date.now();
  const status = evaluateEquilibriumLock(state.dialAngles);
  if (status.allAligned) {
    recordPlayerAction(state, now);
    state.locks.equilibriumAligned = true;
    state.phase = 'escaped';
    state.escapedAtMs = now;
    state.activePanel = 'none';
    state.logNoteOpen = false;
    playVestibuleOpen(state.audioEnabled);
    setRoomStatus(
      state,
      'ok',
      'LOCK III OPEN — Steam balanced! Car 09 opens onto the alpine dawn platform.',
    );
    hooks.onRecoil?.();
    return true;
  }

  const matched = [status.outerAligned, status.middleAligned, status.innerAligned].filter(Boolean).length;
  recordFailedAttempt(
    state,
    `Valve resisted (${matched}/3 rings seated). Match Line A, Line B, and their ΔP midpoint.`,
    now,
  );
  playLockError(state.audioEnabled);
  hooks.onShake?.('dial');
  return false;
}
