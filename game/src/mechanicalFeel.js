// Atmospheric motion & weighted brass mechanical feel for Car 09.
// Surfaces explicit spring-damper regulator dial state so every click turns with inertia.

import { COMPARTMENT_BLUEPRINT, barToNeedleAngleRad } from './chamberBlueprint.js';

export const dialVisualAngles = { outer: 30, middle: 180, inner: 270 };
export const dialVelocities = { outer: 0, middle: 0, inner: 0 };
export const detentImpulses = { outer: 0, middle: 0, inner: 0 };

const DIAL_STIFFNESS = 170;
const DIAL_DAMPING = 18;
const DETENT_KICK = 140;

export function registerDetentImpulse(ringKey, direction = 1) {
  if (!(ringKey in detentImpulses)) return;
  const sign = direction >= 0 ? 1 : -1;
  detentImpulses[ringKey] += sign * DETENT_KICK;
  dialVelocities[ringKey] += sign * 62;
}

export function stepDialInertia(targetAngles, dt) {
  for (const ringKey of ['outer', 'middle', 'inner']) {
    const target = targetAngles[ringKey];
    let delta = target - dialVisualAngles[ringKey];
    while (delta > 180) delta -= 360;
    while (delta < -180) delta += 360;

    const springForce = delta * DIAL_STIFFNESS;
    const impulseForce = detentImpulses[ringKey];
    const dampingForce = -dialVelocities[ringKey] * DIAL_DAMPING;

    dialVelocities[ringKey] += (springForce + impulseForce + dampingForce) * dt;
    dialVisualAngles[ringKey] += dialVelocities[ringKey] * dt;
    detentImpulses[ringKey] *= Math.pow(0.01, dt);

    const ringEl = document.getElementById(`dial-ring-${ringKey}`);
    if (ringEl) {
      ringEl.style.transform = `rotate(${dialVisualAngles[ringKey].toFixed(2)}deg)`;
    }
  }
}

export class MechanicalFeelEngine {
  constructor(canvas, stateRef) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stateRef = stateRef;
    this.width = canvas.width;
    this.height = canvas.height;
    this.recoilImpulse = 0;
    this.needleAPos = 0.4;
    this.needleBPos = 0.8;
    this.snowFlakes = createSnowFlakes(36);
    this.dustMotes = createDustMotes(22);
    this.lastTimeMs = 0;
    this.rafId = null;
  }

  triggerRecoil(strength = 1) {
    this.recoilImpulse = Math.max(this.recoilImpulse, strength);
  }

  syncDialTargetsNow(angles) {
    for (const ringKey of ['outer', 'middle', 'inner']) {
      dialVisualAngles[ringKey] = angles[ringKey];
      dialVelocities[ringKey] = 0;
      detentImpulses[ringKey] = 0;
    }
  }

  start() {
    if (this.rafId !== null) return;
    this.lastTimeMs = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimeMs) / 1000));
      this.lastTimeMs = now;
      this.update(dt, now);
      this.render(now);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  update(dt, now) {
    const state = this.stateRef();
    stepDialInertia(state.dialAngles, dt);

    for (const flake of this.snowFlakes) {
      flake.x += flake.vx * dt;
      flake.y += flake.vy * dt;
      if (flake.y > 495 || flake.x < 96) {
        flake.x = 120 + Math.random() * 185;
        flake.y = 138 + Math.random() * 54;
      }
    }

    for (const mote of this.dustMotes) {
      mote.y += mote.vy * dt;
      mote.x += Math.sin(now * 0.0012 + mote.phase) * 7 * dt;
      if (mote.y < 110) mote.y = 560;
    }

    const targetA = state.manometersPressurized
      ? COMPARTMENT_BLUEPRINT.manometerLineA.pressureBar
      : 0.7;
    const targetB = state.manometersPressurized
      ? COMPARTMENT_BLUEPRINT.manometerLineB.pressureBar
      : 1.1;
    const jitter = state.manometersPressurized ? Math.sin(now * 0.007) * 0.14 : 0;
    this.needleAPos += (targetA + jitter - this.needleAPos) * Math.min(1, dt * 4.5);
    this.needleBPos += (targetB - jitter - this.needleBPos) * Math.min(1, dt * 4.5);

    const needleAEl = document.getElementById('needle-a');
    const needleBEl = document.getElementById('needle-b');
    if (needleAEl) {
      const angA = barToNeedleAngleRad(this.needleAPos);
      needleAEl.setAttribute('x2', (Math.cos(angA) * 16).toFixed(1));
      needleAEl.setAttribute('y2', (Math.sin(angA) * 22).toFixed(1));
    }
    if (needleBEl) {
      const angB = barToNeedleAngleRad(this.needleBPos);
      needleBEl.setAttribute('x2', (Math.cos(angB) * 19).toFixed(1));
      needleBEl.setAttribute('y2', (Math.sin(angB) * 25).toFixed(1));
    }

    const semEl = document.getElementById('window-semaphore-glow');
    if (semEl) {
      const pulse = 0.24 + 0.44 * Math.abs(Math.sin(now * 0.0024));
      semEl.setAttribute('opacity', pulse.toFixed(2));
    }

    if (this.recoilImpulse > 0.01) {
      this.recoilImpulse *= Math.pow(0.08, dt);
      const oy = Math.sin(now * 0.06) * this.recoilImpulse * 3;
      const svg = document.getElementById('room-svg');
      if (svg) svg.style.transform = `translate3d(0, ${oy.toFixed(1)}px, 0)`;
    } else if (this.recoilImpulse !== 0) {
      this.recoilImpulse = 0;
      const svg = document.getElementById('room-svg');
      if (svg) svg.style.transform = '';
    }
  }

  render(now) {
    const ctx = this.ctx;
    if (!ctx) return;
    const state = this.stateRef();
    ctx.clearRect(0, 0, this.width, this.height);

    // Map SVG window polygon (116,162..304,450) into 1280x682 xMidYMid slice
    const sx = 1280 / 1344;
    const yOff = (682 - 756 * sx) / 2;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(116 * sx, 162 * sx + yOff);
    ctx.lineTo(304 * sx, 242 * sx + yOff);
    ctx.lineTo(304 * sx, 450 * sx + yOff);
    ctx.lineTo(116 * sx, 508 * sx + yOff);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = 'rgba(225, 240, 255, 0.72)';
    for (const flake of this.snowFlakes) {
      ctx.beginPath();
      ctx.arc(flake.x * sx, flake.y * sx + yOff, flake.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const flicker = 0.75 + 0.25 * Math.sin(now * 0.0031);
    for (const mote of this.dustMotes) {
      ctx.fillStyle =
        state.phase === 'escaped'
          ? `rgba(255, 224, 150, ${(mote.alpha * 1.4 * flicker).toFixed(3)})`
          : `rgba(245, 204, 128, ${(mote.alpha * flicker).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function triggerPanelShake(panelKey) {
  const targetId = panelKey === 'keypad' ? 'keypad-dock' : 'dial-dock';
  const node = document.getElementById(targetId);
  if (!node) return;
  node.classList.remove('is-shaking');
  void node.offsetWidth;
  node.classList.add('is-shaking');
}

function createSnowFlakes(count) {
  const list = [];
  for (let i = 0; i < count; i += 1) {
    list.push({
      x: 112 + Math.random() * 195,
      y: 162 + Math.random() * 340,
      vx: -34 - Math.random() * 26,
      vy: 42 + Math.random() * 44,
      r: 1.1 + Math.random() * 1.9,
    });
  }
  return list;
}

function createDustMotes(count) {
  const list = [];
  for (let i = 0; i < count; i += 1) {
    list.push({
      x: 240 + Math.random() * 820,
      y: 120 + Math.random() * 440,
      vy: -6 - Math.random() * 9,
      r: 0.9 + Math.random() * 1.4,
      alpha: 0.14 + Math.random() * 0.24,
      phase: Math.random() * Math.PI * 2,
    });
  }
  return list;
}
