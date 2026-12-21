// Compact 4-digit mechanical Brass Railway Telegraph Keypad.
// Docked cleanly on the LEFT margin (<= 27% viewport width) so the central steel
// bulkhead door, right route map, and active Ruby Filter beam remain fully visible.

import { playTelegraphClick } from './foleyAudio.js';
import { submitKeypadCode } from './puzzleChain.js';

export function renderKeypadDock(dockEl, state, callbacks) {
  if (state.activePanel !== 'keypad' || state.phase === 'escaped') {
    dockEl.hidden = true;
    return;
  }
  dockEl.hidden = false;

  const digits = state.keypadDigits;
  const cellsHtml = [0, 1, 2, 3]
    .map((idx) => {
      const ch = digits[idx] ?? '·';
      const emptyCls = digits[idx] === undefined ? 'is-empty' : '';
      const flashCls =
        state.keypadFlash === 'error'
          ? 'is-error'
          : state.keypadFlash === 'ok'
            ? 'is-ok'
            : '';
      return `<div class="kp-digit-cell ${emptyCls} ${flashCls}" data-slot="${idx}">${ch}</div>`;
    })
    .join('');

  const keyLabels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'SET'];
  const keysHtml = keyLabels
    .map((label) => {
      const extraCls =
        label === 'CLR'
          ? 'kp-key-fn'
          : label === 'SET'
            ? 'kp-key-fn kp-key-enter'
            : '';
      return `<button type="button" class="kp-key ${extraCls}" data-kp-key="${label}">${label}</button>`;
    })
    .join('');

  dockEl.innerHTML = `
    <div class="dock-header">
      <div class="dock-title-wrap">
        <span class="dock-kicker">LOCK II · MORSE CONSOLE</span>
        <span class="dock-title">Telegraph Keypad</span>
      </div>
      <button type="button" class="dock-close" id="kp-close-btn" title="Close keypad [Esc]">×</button>
    </div>
    <div class="kp-display" aria-label="Entered cipher digits">${cellsHtml}</div>
    <div class="kp-subtitle">SIG · TKT · RUG · CAR (${digits.length}/4)</div>
    <div class="kp-grid">${keysHtml}</div>
  `;

  dockEl.querySelector('#kp-close-btn')?.addEventListener('click', () => {
    state.activePanel = 'none';
    playTelegraphClick(state.audioEnabled, 520);
    callbacks.onRender();
  });

  dockEl.querySelectorAll('[data-kp-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-kp-key');
      handleKeypadInput(key, state, callbacks);
    });
  });
}

export function handleKeypadInput(key, state, callbacks) {
  state.keypadFlash = 'idle';
  if (key === 'CLR' || key === 'BACK') {
    if (key === 'BACK') {
      state.keypadDigits = state.keypadDigits.slice(0, -1);
    } else {
      state.keypadDigits = '';
    }
    playTelegraphClick(state.audioEnabled, 460);
    callbacks.onRender();
    return;
  }
  if (key === 'SET' || key === 'ENTER') {
    submitKeypadCode(state, {
      onShake: (panel) => callbacks.onShake?.(panel),
      onRecoil: () => callbacks.onRecoil?.(),
    });
    callbacks.onRender();
    return;
  }
  if (/^[0-9]$/.test(key) && state.keypadDigits.length < 4) {
    state.keypadDigits += key;
    playTelegraphClick(state.audioEnabled, 820 + Number(key) * 28);
    callbacks.onRender();
  }
}
