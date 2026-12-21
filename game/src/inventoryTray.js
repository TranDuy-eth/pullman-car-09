// Bottom 5-slot inventory tray with bespoke SVG artifact icons & [1-5] keyboard equip.

import { INVENTORY_CAPACITY, equipInventorySlot, setRoomStatus } from './roomState.js';
import { playOpticToggle, playTelegraphClick } from './foleyAudio.js';

function getItemSvg(itemId) {
  switch (itemId) {
    case 'ruby-filter':
      return `<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
        <circle cx="15" cy="14" r="9.5" fill="#4f0d19" stroke="#d9b060" stroke-width="2.2"/>
        <circle cx="15" cy="14" r="6.5" fill="#ff3b55" opacity="0.88"/>
        <path d="M11 11 A5 5 0 0 1 17 9" fill="none" stroke="#ffd8de" stroke-width="1.6" stroke-linecap="round"/>
        <rect x="20.5" y="20.5" width="4" height="9" rx="1.5" transform="rotate(-45 22.5 24)" fill="#c99c4a" stroke="#2c1d0c" stroke-width="0.9"/>
      </svg>`;
    case 'brass-passkey':
      return `<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
        <circle cx="10" cy="16" r="5.5" fill="none" stroke="#f0c975" stroke-width="2.6"/>
        <circle cx="10" cy="16" r="2" fill="#e0a944"/>
        <path d="M15.5 16 H28 M23 16 V21 M27 16 V20" fill="none" stroke="#f0c975" stroke-width="2.6" stroke-linecap="round"/>
      </svg>`;
    case 'telegraph-log':
      return `<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
        <rect x="6" y="4" width="20" height="24" rx="2.5" fill="#ebd6aa" stroke="#9e7438" stroke-width="1.8"/>
        <line x1="10" y1="10" x2="22" y2="10" stroke="#7d222c" stroke-width="2"/>
        <line x1="10" y1="15" x2="21" y2="15" stroke="#5c4223" stroke-width="1.4"/>
        <line x1="10" y1="19" x2="19" y2="19" stroke="#5c4223" stroke-width="1.4"/>
        <line x1="10" y1="23" x2="17" y2="23" stroke="#9e2432" stroke-width="1.4"/>
      </svg>`;
    case 'valve-wrench':
      return `<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
        <path d="M8 24 L20 12" stroke="#d9b46c" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="22.5" cy="9.5" r="5.5" fill="none" stroke="#f0cf86" stroke-width="2.6"/>
        <line x1="23" y1="9" x2="27" y2="5" stroke="#0c1522" stroke-width="3.4"/>
        <circle cx="7.5" cy="24.5" r="2.2" fill="#8b6930"/>
      </svg>`;
    case 'manometer-key':
      return `<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
        <circle cx="16" cy="14" r="9" fill="#1e2d3f" stroke="#f0c76e" stroke-width="2.1"/>
        <line x1="16" y1="14" x2="21" y2="9" stroke="#ff5f57" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="16" cy="14" r="2" fill="#f0c76e"/>
        <rect x="13" y="23" width="6" height="5" rx="1" fill="#c99c4a"/>
      </svg>`;
    default:
      return '';
  }
}

export function renderInventoryTray(trayEl, state, callbacks) {
  const filledCount = state.inventory.length;
  const slotsHtml = [];

  for (let i = 0; i < INVENTORY_CAPACITY; i += 1) {
    const item = state.inventory[i];
    if (!item) {
      slotsHtml.push(`
        <div class="inv-slot is-empty" aria-label="Empty slot ${i + 1}">
          <span class="inv-hotkey">${i + 1}</span>
          <div class="inv-label-wrap">
            <span class="inv-label" style="color:#6c7d91;">EMPTY</span>
          </div>
        </div>
      `);
      continue;
    }

    const isEquipped = state.equippedSlotIndex === i;
    const eqCls = isEquipped
      ? item.id === 'ruby-filter'
        ? 'is-equipped'
        : 'is-equipped-brass'
      : '';
    const activeTag =
      isEquipped && item.id === 'ruby-filter'
        ? 'BEAM ON'
        : isEquipped
          ? 'EQUIPPED'
          : item.shortTag;

    slotsHtml.push(`
      <button
        type="button"
        class="inv-slot is-filled ${eqCls}"
        data-inv-slot="${i}"
        title="${item.name}: ${item.description} [${i + 1}]"
      >
        <span class="inv-hotkey">${i + 1}</span>
        <span class="inv-icon-box">${getItemSvg(item.id)}</span>
        <span class="inv-label-wrap">
          <span class="inv-label">${item.name}</span>
          <span class="inv-tag">${activeTag}</span>
        </span>
      </button>
    `);
  }

  trayEl.innerHTML = `
    <div class="inv-meta">
      <span class="inv-meta-title">SATCHEL</span>
      <span class="inv-meta-count">${filledCount}/${INVENTORY_CAPACITY}</span>
    </div>
    ${slotsHtml.join('')}
  `;

  trayEl.querySelectorAll('[data-inv-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-inv-slot'));
      activateInventorySlot(idx, state, callbacks);
    });
  });
}

export function activateInventorySlot(slotIndex, state, callbacks) {
  if (slotIndex < 0 || slotIndex >= state.inventory.length) return;
  const target = state.inventory[slotIndex];
  if (target.id === 'telegraph-log') {
    state.logNoteOpen = !state.logNoteOpen;
    playTelegraphClick(state.audioEnabled, 740);
    setRoomStatus(
      state,
      'neutral',
      state.logNoteOpen
        ? 'Telegraph Log opened: cross-check semaphore, ticket, runner, and car number.'
        : 'Closed Telegraph Log.',
    );
    callbacks.onRender();
    return;
  }

  const equipped = equipInventorySlot(state, slotIndex);
  if (target.id === 'ruby-filter') {
    playOpticToggle(state.audioEnabled, Boolean(equipped));
    setRoomStatus(
      state,
      equipped ? 'ok' : 'neutral',
      equipped
        ? 'Ruby Signal Filter ACTIVE — crimson beam sweeps the blank route map.'
        : 'Ruby Signal Filter stowed.',
    );
  } else {
    playTelegraphClick(state.audioEnabled, 640);
    setRoomStatus(
      state,
      'neutral',
      equipped ? `Equipped ${equipped.name}. Click its matching fixture in Car 09.` : `Stowed ${target.name}.`,
    );
  }
  callbacks.onRender();
}
