// HUD telemetry, bulkhead semaphore lamps, physical room state sync, tooltips,
// Telegraph Log note card, and side-docked escape plaque.

import { deriveInstrumentCalibration } from './chamberBlueprint.js';
import { countUnlockedLocks, formatClock, getElapsedSeconds } from './roomState.js';
import { getStallStatus } from './stallHintGate.js';

export function syncRoomVisuals(state) {
  const unlocked = countUnlockedLocks(state);

  // Overhead 3-lamp railway semaphore header above the brass archway
  const lockStates = [
    state.locks.dispatchCaseOpen,
    state.locks.telegraphUnlocked,
    state.locks.equilibriumAligned,
  ];

  lockStates.forEach((isOpen, idx) => {
    const lamp = document.getElementById(`sem-lamp-${idx + 1}`);
    const pip = document.getElementById(`lock-pip-${idx + 1}`);
    if (lamp) {
      lamp.classList.toggle('is-unlocked', isOpen);
      lamp.classList.toggle('is-active', !isOpen && idx === unlocked);
    }
    if (pip) {
      pip.classList.toggle('is-unlocked', isOpen);
      pip.classList.toggle('is-current', !isOpen && idx === unlocked);
    }
  });

  // Top plaque lock counter
  const locksLabel = document.getElementById('hud-locks-label');
  if (locksLabel) {
    locksLabel.textContent = unlocked === 3 ? 'LOCKS 3/3 OPEN' : `LOCKS ${unlocked}/3`;
    locksLabel.classList.toggle('is-all-open', unlocked === 3);
  }

  // Twin cabin sconces transition from crimson unease -> emerald clearance once unlocked
  const leftGlow = document.getElementById('sconce-glow-left');
  const rightGlow = document.getElementById('sconce-glow-right');
  const sconceFill = unlocked >= 3 ? 'url(#sconce-emerald-glow)' : 'url(#sconce-crimson-glow)';
  if (leftGlow) leftGlow.setAttribute('fill', sconceFill);
  if (rightGlow) rightGlow.setAttribute('fill', sconceFill);

  // Deadbolt bars retract sequentially as Locks I -> II -> III clear
  document.getElementById('deadbolt-bar-1')?.classList.toggle('is-retracted-left', state.locks.dispatchCaseOpen);
  document.getElementById('deadbolt-bar-2')?.classList.toggle('is-retracted-right', state.locks.telegraphUnlocked);
  document.getElementById('deadbolt-bar-3')?.classList.toggle('is-retracted-down', state.locks.equilibriumAligned);

  // Overhead dispatch case open overlay + berth key glint
  const caseOpenLayer = document.getElementById('dispatch-case-open-layer');
  if (caseOpenLayer) {
    caseOpenLayer.classList.toggle('room-state-visible', state.locks.dispatchCaseOpen);
    caseOpenLayer.classList.toggle('room-state-hidden', !state.locks.dispatchCaseOpen);
  }
  const keyGlint = document.getElementById('berth-key-glint');
  if (keyGlint) {
    keyGlint.style.opacity = state.berthSearched ? '0.18' : '1';
  }

  // Steel bulkhead door slides open inside the EXACT same compartment on escape
  const doorPanel = document.getElementById('door-panel');
  const dawnSpill = document.getElementById('dawn-spill-layer');
  if (doorPanel) doorPanel.classList.toggle('is-open', state.phase === 'escaped');
  if (dawnSpill) dawnSpill.classList.toggle('is-visible', state.phase === 'escaped');

  // Top stats
  const actionsEl = document.getElementById('hud-actions');
  if (actionsEl) actionsEl.textContent = String(state.actions);
  const audioLabel = document.getElementById('audio-btn-label');
  if (audioLabel) audioLabel.textContent = state.audioEnabled ? 'SFX ON' : 'SFX OFF';

  // Status banner
  const logEl = document.getElementById('hud-log');
  const logText = document.getElementById('hud-log-text');
  if (logEl) {
    logEl.classList.toggle('is-ok', state.statusTone === 'ok');
    logEl.classList.toggle('is-err', state.statusTone === 'err');
  }
  if (logText) logText.textContent = state.statusText;

  // Refresh dynamic timer & stall-gated hint button
  updateClockAndHintGate(state);
}

export function updateClockAndHintGate(state, now = Date.now()) {
  const timerEl = document.getElementById('hud-timer');
  if (timerEl) {
    timerEl.textContent = formatClock(getElapsedSeconds(state, now));
  }

  const hintBtn = document.getElementById('btn-hint');
  const hintLabel = document.getElementById('hint-btn-label');
  const shackle = document.getElementById('hint-shackle');
  if (!hintBtn || !hintLabel) return;

  const stall = getStallStatus(state, now);
  if (stall.isStalled) {
    hintBtn.classList.remove('is-locked');
    hintBtn.classList.add('is-ready');
    hintLabel.textContent = state.hintsUsed > 0 ? `HINT (${state.hintsUsed})` : 'HINT · READY';
    if (shackle) shackle.setAttribute('d', 'M8 11V7a4 4 0 0 1 7.6-1.7');
  } else {
    hintBtn.classList.add('is-locked');
    hintBtn.classList.remove('is-ready');
    hintLabel.textContent = 'HINT · STALL-LOCKED';
    if (shackle) shackle.setAttribute('d', 'M8 11V8a4 4 0 0 1 8 0v3');
  }
}

export function renderTelegraphLogDrawer(noteEl, state, onClose) {
  if (!state.logNoteOpen || state.phase === 'escaped') {
    noteEl.hidden = true;
    return;
  }
  noteEl.hidden = false;
  const calibration = deriveInstrumentCalibration();
  const rows = calibration.clueBreakdown
    .map(
      (item) =>
        `<p><strong>${item.station}.</strong> ${item.source}: ${item.detail}</p>`,
    )
    .join('');

  noteEl.innerHTML = `
    <h3>
      <span>DISPATCH LOG · 1924</span>
      <button type="button" class="dock-close" id="note-close-btn" style="width:22px;height:22px;font-size:12px;">×</button>
    </h3>
    ${rows}
    <p style="margin-top:8px;border-top:1px dashed rgba(58,38,18,0.35);padding-top:6px;">
      <em>“Sweep the blank route map under the crimson signal lens to read all four cipher digits.”</em>
    </p>
  `;
  noteEl.querySelector('#note-close-btn')?.addEventListener('click', onClose);
}

export function renderEscapePlaque(plaqueEl, state, onReplay) {
  if (state.phase !== 'escaped') {
    plaqueEl.hidden = true;
    return;
  }
  plaqueEl.hidden = false;
  const elapsed = formatClock(getElapsedSeconds(state));

  plaqueEl.innerHTML = `
    <span class="escape-badge">LOCKS 3/3 OPEN</span>
    <h2 class="escape-heading">Escaped Car 09</h2>
    <p class="escape-sub">Steam pressure balanced. The riveted bulkhead slides wide onto the alpine dawn platform.</p>
    <div class="escape-metrics">
      <div class="escape-metric">
        <span class="escape-metric-k">TIME</span>
        <span class="escape-metric-v">${elapsed}</span>
      </div>
      <div class="escape-metric">
        <span class="escape-metric-k">ACTIONS</span>
        <span class="escape-metric-v">${state.actions}</span>
      </div>
      <div class="escape-metric">
        <span class="escape-metric-k">HINTS</span>
        <span class="escape-metric-v">${state.hintsUsed}</span>
      </div>
    </div>
    <button type="button" id="btn-play-again" class="escape-replay-btn">PLAY AGAIN [R]</button>
  `;

  plaqueEl.querySelector('#btn-play-again')?.addEventListener('click', onReplay);
}

export function showTooltip(tooltipEl, text, clientX, clientY, shellRect) {
  if (!tooltipEl) return;
  tooltipEl.textContent = text;
  tooltipEl.hidden = false;
  const relX = Math.min(shellRect.width - 240, Math.max(12, clientX - shellRect.left + 14));
  const relY = Math.min(shellRect.height - 96, Math.max(54, clientY - shellRect.top - 28));
  tooltipEl.style.left = `${relX}px`;
  tooltipEl.style.top = `${relY}px`;
}

export function hideTooltip(tooltipEl) {
  if (!tooltipEl) return;
  tooltipEl.hidden = true;
}
