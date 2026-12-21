// Entrypoint boot module for Car 09: The Sleeper Telegraph Compartment.
// Wires SVG room geometry, hotspots, keyboard/mouse input, animations, and UI docks.

import { ROOM_HOTSPOTS } from './chamberBlueprint.js';
import { renderConcentricDialDock, stepDialRing } from './concentricDial.js';
import { playTelegraphClick } from './foleyAudio.js';
import {
  hideTooltip,
  renderEscapePlaque,
  renderTelegraphLogDrawer,
  showTooltip,
  syncRoomVisuals,
  updateClockAndHintGate,
} from './hudController.js';
import { activateInventorySlot, renderInventoryTray } from './inventoryTray.js';
import { handleKeypadInput, renderKeypadDock } from './keypadMechanism.js';
import { MechanicalFeelEngine, triggerPanelShake } from './mechanicalFeel.js';
import { renderManometerReadouts, renderPlainSightClues } from './plainSightClue.js';
import { handleHotspotInteraction } from './puzzleChain.js';
import { createInitialRoomState, resetRoomState, setRoomStatus } from './roomState.js';
import { requestStalledHint } from './stallHintGate.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

const state = createInitialRoomState();

const shellEl = document.getElementById('game-shell');
const hotspotLayerEl = document.getElementById('hotspot-layer');
const plainSightLayerEl = document.getElementById('plain-sight-clue-layer');
const beamLayerEl = document.getElementById('ruby-filter-beam-layer');
const manometerReadoutsEl = document.getElementById('manometer-readouts');
const tooltipEl = document.getElementById('hotspot-tooltip');
const keypadDockEl = document.getElementById('keypad-dock');
const dialDockEl = document.getElementById('dial-dock');
const noteDockEl = document.getElementById('clue-note-dock');
const escapePlaqueEl = document.getElementById('escape-plaque');
const inventoryTrayEl = document.getElementById('inventory-tray');
const canvasEl = document.getElementById('atmosphere-canvas');

const feelEngine = new MechanicalFeelEngine(canvasEl, () => state);
feelEngine.syncDialTargetsNow(state.dialAngles);

const callbacks = {
  onRender: renderAll,
  onShake: (panelKey) => triggerPanelShake(panelKey),
  onRecoil: () => feelEngine.triggerRecoil(1.0),
};

function populateDoorRivets() {
  const rivetGroup = document.getElementById('door-rivets');
  if (!rivetGroup || rivetGroup.childNodes.length > 0) return;

  const coords = [];
  for (let y = 228; y <= 616; y += 32) {
    coords.push([581, y]);
    coords.push([762, y]);
  }
  for (let x = 602; x <= 742; x += 28) {
    coords.push([x, 226]);
    coords.push([x, 616]);
  }
  coords.forEach(([cx, cy]) => {
    const c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('cx', String(cx));
    c.setAttribute('cy', String(cy));
    c.setAttribute('r', '2.1');
    rivetGroup.appendChild(c);
  });
}

function buildHotspotLayer() {
  hotspotLayerEl.textContent = '';
  ROOM_HOTSPOTS.forEach((spot) => {
    const node = document.createElementNS(SVG_NS, spot.kind === 'rect' ? 'rect' : 'polygon');
    if (spot.kind === 'rect') {
      node.setAttribute('x', String(spot.x));
      node.setAttribute('y', String(spot.y));
      node.setAttribute('width', String(spot.width));
      node.setAttribute('height', String(spot.height));
      node.setAttribute('rx', '6');
    } else {
      node.setAttribute('points', spot.points);
    }
    node.setAttribute('class', 'hotspot-hit');
    node.setAttribute('data-hotspot', spot.id);
    node.setAttribute('tabindex', '0');
    node.setAttribute('role', 'button');
    node.setAttribute('aria-label', spot.label);

    node.addEventListener('pointerenter', (evt) => {
      showTooltip(tooltipEl, spot.label, evt.clientX, evt.clientY, shellEl.getBoundingClientRect());
    });
    node.addEventListener('pointermove', (evt) => {
      showTooltip(tooltipEl, spot.label, evt.clientX, evt.clientY, shellEl.getBoundingClientRect());
    });
    node.addEventListener('pointerleave', () => hideTooltip(tooltipEl));

    node.addEventListener('click', () => {
      hideTooltip(tooltipEl);
      handleHotspotInteraction(spot.id, state, {
        onRecoil: () => feelEngine.triggerRecoil(0.9),
      });
      renderAll();
    });

    node.addEventListener('keydown', (evt) => {
      if (evt.key === 'Enter' || evt.key === ' ') {
        evt.preventDefault();
        handleHotspotInteraction(spot.id, state, {
          onRecoil: () => feelEngine.triggerRecoil(0.9),
        });
        renderAll();
      }
    });

    hotspotLayerEl.appendChild(node);
  });
}

function renderAll() {
  syncRoomVisuals(state);
  renderPlainSightClues(plainSightLayerEl, beamLayerEl, state);
  renderManometerReadouts(manometerReadoutsEl, state);
  renderKeypadDock(keypadDockEl, state, callbacks);
  renderConcentricDialDock(dialDockEl, state, callbacks);
  renderTelegraphLogDrawer(noteDockEl, state, () => {
    state.logNoteOpen = false;
    renderAll();
  });
  renderEscapePlaque(escapePlaqueEl, state, resetGame);
  renderInventoryTray(inventoryTrayEl, state, callbacks);

  // Reflect solved visual cue on hotspot outlines
  hotspotLayerEl.querySelectorAll('[data-hotspot]').forEach((el) => {
    const id = el.getAttribute('data-hotspot');
    const solved =
      (id === 'dispatch-case' && state.locks.dispatchCaseOpen) ||
      (id === 'telegraph-keypad' && state.locks.telegraphUnlocked) ||
      (id === 'bulkhead-door' && state.locks.equilibriumAligned);
    el.classList.toggle('is-solved', solved);
  });
}

function resetGame() {
  resetRoomState(state);
  feelEngine.syncDialTargetsNow(state.dialAngles);
  playTelegraphClick(state.audioEnabled, 580);
  renderAll();
}

function bindGlobalControls() {
  document.getElementById('btn-hint')?.addEventListener('click', () => {
    const result = requestStalledHint(state);
    if (!result.granted) {
      playTelegraphClick(state.audioEnabled, 340);
      setRoomStatus(state, 'neutral', result.reason);
    } else {
      playTelegraphClick(state.audioEnabled, 780);
    }
    renderAll();
  });

  document.getElementById('btn-audio')?.addEventListener('click', () => {
    state.audioEnabled = !state.audioEnabled;
    if (state.audioEnabled) playTelegraphClick(true, 760);
    renderAll();
  });

  document.getElementById('btn-reset')?.addEventListener('click', resetGame);

  window.addEventListener('keydown', (evt) => {
    const key = evt.key;
    if (key === 'r' || key === 'R') {
      resetGame();
      return;
    }
    if (key === 'm' || key === 'M') {
      state.audioEnabled = !state.audioEnabled;
      renderAll();
      return;
    }
    if (key === 'Escape') {
      state.activePanel = 'none';
      state.logNoteOpen = false;
      renderAll();
      return;
    }
    if (/^[1-5]$/.test(key) && state.activePanel !== 'keypad') {
      activateInventorySlot(Number(key) - 1, state, callbacks);
      return;
    }
    if (state.activePanel === 'keypad') {
      if (/^[0-9]$/.test(key)) {
        handleKeypadInput(key, state, callbacks);
      } else if (key === 'Backspace') {
        evt.preventDefault();
        handleKeypadInput('BACK', state, callbacks);
      } else if (key === 'Enter') {
        evt.preventDefault();
        handleKeypadInput('ENTER', state, callbacks);
      }
      return;
    }
    if (state.activePanel === 'dial') {
      if (key === 'q' || key === 'Q') stepDialRing('outer', -1, state, callbacks);
      if (key === 'e' || key === 'E') stepDialRing('outer', 1, state, callbacks);
      if (key === 'a' || key === 'A') stepDialRing('middle', -1, state, callbacks);
      if (key === 'd' || key === 'D') stepDialRing('middle', 1, state, callbacks);
      if (key === 'z' || key === 'Z') stepDialRing('inner', -1, state, callbacks);
      if (key === 'c' || key === 'C') stepDialRing('inner', 1, state, callbacks);
    }
  });
}

populateDoorRivets();
buildHotspotLayer();
bindGlobalControls();
renderAll();
feelEngine.start();

// Refresh clock & stall-hint gate label every 500ms without re-rendering panels
window.setInterval(() => {
  updateClockAndHintGate(state);
}, 500);
