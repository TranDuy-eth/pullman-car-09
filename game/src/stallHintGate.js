// Genuine stall-detection hint gate.
// Hints remain locked until the player has been idle for 30s OR made >= 3 failed attempts.

export const STALL_IDLE_THRESHOLD_MS = 30000;
export const STALL_FAILED_ATTEMPTS_MIN = 3;

export function getStallStatus(state, now = Date.now()) {
  const idleMs = Math.max(0, now - state.lastProgressMs);
  const idleRemainingSec = Math.max(0, Math.ceil((STALL_IDLE_THRESHOLD_MS - idleMs) / 1000));
  const stalledByIdle = idleMs >= STALL_IDLE_THRESHOLD_MS;
  const stalledByFails = state.failedAttempts >= STALL_FAILED_ATTEMPTS_MIN;
  return {
    isStalled: state.phase === 'playing' && (stalledByIdle || stalledByFails),
    stalledByIdle,
    stalledByFails,
    idleRemainingSec,
    attemptsRemaining: Math.max(0, STALL_FAILED_ATTEMPTS_MIN - state.failedAttempts),
  };
}

export function isRoomStalled(state, now = Date.now()) {
  return getStallStatus(state, now).isStalled;
}

export function buildContextualHint(state) {
  if (!state.locks.dispatchCaseOpen) {
    if (!state.berthSearched) {
      return 'Check the tufted velvet berth seam — a brass passkey lies beside the punched ticket.';
    }
    return 'Equip or use the Brass Passkey on the strapped Overhead Dispatch Case above the window.';
  }
  if (!state.locks.telegraphUnlocked) {
    if (!state.rubyLensActive) {
      return 'Equip the Ruby Filter (Slot 1) to reveal hidden red-ink cipher marks on the right route map.';
    }
    return 'Read the four crimson station digits exposed on the route map and enter them on the brass keypad.';
  }
  if (!state.locks.equilibriumAligned) {
    if (!state.manometersPressurized) {
      return 'Inspect the twin steam manometers above the map using your Valve Wrench and Gauge Key.';
    }
    return 'Match Outer ring to Line A pressure, Middle ring to Line B, and Inner ring to their midpoint ΔP.';
  }
  return 'The steel vestibule bulkhead is open. Step out onto the alpine dawn platform.';
}

export function requestStalledHint(state, now = Date.now()) {
  const status = getStallStatus(state, now);
  if (!status.isStalled) {
    return {
      granted: false,
      reason: `Hint locked — stall detected after ${status.idleRemainingSec}s idle or ${status.attemptsRemaining} more mis-attempts.`,
      status,
    };
  }
  const text = buildContextualHint(state);
  state.hintsUsed += 1;
  state.activeHintText = text;
  state.statusTone = 'neutral';
  state.statusText = `FIELD HINT: ${text}`;
  return {
    granted: true,
    hint: text,
    status,
  };
}
