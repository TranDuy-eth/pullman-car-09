// Compact 3-Ring Concentric Brass Steam-Brake / Equilibrium Regulator Dial.
// Docked cleanly on the RIGHT margin (<= 29% viewport width) below the illuminated
// twin manometers, leaving the central vestibule door & left compartment unobstructed.
// Contains ZERO synthesized cheat-sheet notes and ZERO target-angle answer spoilers.

import { DIAL_STEP_DEG, deriveInstrumentCalibration, normalizeAngle } from './chamberBlueprint.js';
import { playBrassDetent, playTelegraphClick } from './foleyAudio.js';
import { dialVisualAngles, registerDetentImpulse } from './mechanicalFeel.js';
import { engageEquilibriumDial, evaluateEquilibriumLock } from './puzzleChain.js';

function buildRingTicks(radius, innerLen, count = 12) {
  const parts = [];
  for (let i = 0; i < count; i += 1) {
    const angleRad = ((i * 30 - 90) * Math.PI) / 180;
    const x1 = 104 + Math.cos(angleRad) * radius;
    const y1 = 104 + Math.sin(angleRad) * radius;
    const x2 = 104 + Math.cos(angleRad) * (radius - innerLen);
    const y2 = 104 + Math.sin(angleRad) * (radius - innerLen);
    const stroke = i === 0 ? '#f7d685' : 'rgba(240, 207, 134, 0.55)';
    const sw = i === 0 ? 2.6 : 1.3;
    parts.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" />`);
  }
  return parts.join('');
}

export function renderConcentricDialDock(dockEl, state, callbacks) {
  if (state.activePanel !== 'dial' || state.phase === 'escaped') {
    dockEl.hidden = true;
    return;
  }
  dockEl.hidden = false;

  const { outer, middle, inner } = state.dialAngles;
  const status = evaluateEquilibriumLock(state.dialAngles);

  const ringColor = (aligned, base) => (aligned ? '#46f0a4' : base);

  dockEl.innerHTML = `
    <div class="dock-header">
      <div class="dock-title-wrap">
        <span class="dock-kicker">LOCK III · STEAM REGULATOR</span>
        <span class="dock-title">Equilibrium Dial</span>
      </div>
      <button type="button" class="dock-close" id="dial-close-btn" title="Close regulator [Esc]">×</button>
    </div>

    <div class="dial-svg-wrap">
      <svg id="regulator-dial-svg" viewBox="0 0 208 208" width="180" height="180" aria-label="Three-ring concentric brass regulator">
        <!-- Fixed outer brass housing & top equilibrium index notch -->
        <circle cx="104" cy="104" r="100" fill="#0d1522" stroke="#c59b4e" stroke-width="2.5" />
        <polygon points="104,4 97,15 111,15" fill="#f7c96d" stroke="#24190c" stroke-width="1" />

        <!-- Outer Ring: Line A Pressure -->
        <g id="dial-ring-outer" class="dial-ring-group" data-ring="outer" style="transform: rotate(${dialVisualAngles.outer.toFixed(1)}deg);">
          <circle cx="104" cy="104" r="88" fill="#1b2c40" stroke="${ringColor(status.outerAligned, '#c59b4e')}" stroke-width="2.2" />
          ${buildRingTicks(88, 9)}
          <circle cx="104" cy="24" r="5" fill="${ringColor(status.outerAligned, '#f0a642')}" />
        </g>

        <!-- Middle Ring: Line B Pressure -->
        <g id="dial-ring-middle" class="dial-ring-group" data-ring="middle" style="transform: rotate(${dialVisualAngles.middle.toFixed(1)}deg);">
          <circle cx="104" cy="104" r="63" fill="#23344a" stroke="${ringColor(status.middleAligned, '#d1a758')}" stroke-width="2.2" />
          ${buildRingTicks(63, 8)}
          <circle cx="104" cy="49" r="4.5" fill="${ringColor(status.middleAligned, '#f5c768')}" />
        </g>

        <!-- Inner Ring: ΔP Equilibrium Balance -->
        <g id="dial-ring-inner" class="dial-ring-group" data-ring="inner" style="transform: rotate(${dialVisualAngles.inner.toFixed(1)}deg);">
          <circle cx="104" cy="104" r="38" fill="#2e3f54" stroke="${ringColor(status.innerAligned, '#e2be6e')}" stroke-width="2.2" />
          ${buildRingTicks(38, 7)}
          <line x1="104" y1="104" x2="104" y2="70" stroke="${ringColor(status.innerAligned, '#ffe299')}" stroke-width="3" stroke-linecap="round" />
        </g>

        <!-- Center Brass Hub -->
        <circle cx="104" cy="104" r="14" fill="#1c150c" stroke="#d8b05c" stroke-width="2" />
        <circle cx="104" cy="104" r="5" fill="${status.allAligned ? '#46f0a4' : '#e13b4b'}" />
      </svg>
    </div>

    <div class="dial-readout-row">
      <div class="dial-readout-card ${status.outerAligned ? 'is-aligned' : ''}">
        <span class="dial-readout-label">OUTER · A</span>
        <span class="dial-readout-deg">${outer}°</span>
      </div>
      <div class="dial-readout-card ${status.middleAligned ? 'is-aligned' : ''}">
        <span class="dial-readout-label">MID · B</span>
        <span class="dial-readout-deg">${middle}°</span>
      </div>
      <div class="dial-readout-card ${status.innerAligned ? 'is-aligned' : ''}">
        <span class="dial-readout-label">INNER · ΔP</span>
        <span class="dial-readout-deg">${inner}°</span>
      </div>
    </div>

    <div class="dial-btn-row">
      <div class="dial-ctrl-pair">
        <button type="button" class="dial-step-btn" data-ring="outer" data-dir="-1" title="Rotate Outer CCW">−</button>
        <button type="button" class="dial-step-btn" data-ring="outer" data-dir="1" title="Rotate Outer CW">+</button>
      </div>
      <div class="dial-ctrl-pair">
        <button type="button" class="dial-step-btn" data-ring="middle" data-dir="-1" title="Rotate Middle CCW">−</button>
        <button type="button" class="dial-step-btn" data-ring="middle" data-dir="1" title="Rotate Middle CW">+</button>
      </div>
      <div class="dial-ctrl-pair">
        <button type="button" class="dial-step-btn" data-ring="inner" data-dir="-1" title="Rotate Inner CCW">−</button>
        <button type="button" class="dial-step-btn" data-ring="inner" data-dir="1" title="Rotate Inner CW">+</button>
      </div>
    </div>

    <button type="button" id="dial-engage-btn" class="dial-engage-btn">ENGAGE VESTIBULE VALVE</button>
  `;

  dockEl.querySelector('#dial-close-btn')?.addEventListener('click', () => {
    state.activePanel = 'none';
    playTelegraphClick(state.audioEnabled, 500);
    callbacks.onRender();
  });

  dockEl.querySelectorAll('.dial-ring-group').forEach((ringEl) => {
    ringEl.addEventListener('click', (evt) => {
      evt.stopPropagation();
      const ringKey = ringEl.getAttribute('data-ring');
      stepDialRing(ringKey, 1, state, callbacks);
    });
  });

  dockEl.querySelectorAll('.dial-step-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ringKey = btn.getAttribute('data-ring');
      const dir = Number(btn.getAttribute('data-dir'));
      stepDialRing(ringKey, dir, state, callbacks);
    });
  });

  dockEl.querySelector('#dial-engage-btn')?.addEventListener('click', () => {
    engageEquilibriumDial(state, {
      onShake: (panel) => callbacks.onShake?.(panel),
      onRecoil: () => callbacks.onRecoil?.(),
    });
    callbacks.onRender();
  });
}

export function stepDialRing(ringKey, dir, state, callbacks) {
  if (!ringKey || !(ringKey in state.dialAngles)) return;
  const calibration = deriveInstrumentCalibration();
  const next = normalizeAngle(state.dialAngles[ringKey] + dir * DIAL_STEP_DEG);
  state.dialAngles[ringKey] = next;
  registerDetentImpulse(ringKey, dir);
  const isNowAligned = next === calibration.dialTargets[ringKey];
  playBrassDetent(state.audioEnabled, isNowAligned);
  callbacks.onRender();
}
