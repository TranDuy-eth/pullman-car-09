// Diegetic plain-sight clues & Ruby Signal Filter optical reveal layer.
// The blank route-map plate carries faint etched surveyor contours in normal light;
// equipping the Ruby Signal Filter projects a crimson-amber beam that exposes the
// hidden red-ink railway cipher marks derived from compartment invariants.

import { COMPARTMENT_BLUEPRINT, deriveInstrumentCalibration } from './chamberBlueprint.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    node.setAttribute(key, String(value));
  }
  return node;
}

export function renderPlainSightClues(container, beamLayer, state) {
  const calibration = deriveInstrumentCalibration();
  const [d1, d2, d3, d4] = calibration.keypadDigits;
  container.textContent = '';
  beamLayer.textContent = '';

  // Subtle etched route-map lines (always present in plain sight)
  const mapEtchGroup = el('g', {
    id: 'routemap-plain-etch',
    'clip-path': 'url(#routemap-clip)',
  });

  // Subtle rail line intersections & station dots visible before Ruby filter
  const baseLineAttrs = {
    stroke: state.rubyLensActive ? '#ff8f9c' : '#70583c',
    'stroke-width': state.rubyLensActive ? '2.1' : '1.1',
    opacity: state.rubyLensActive ? '0.9' : '0.32',
    fill: 'none',
  };
  mapEtchGroup.appendChild(el('path', { d: 'M 1102,402 Q 1146,368 1204,316', ...baseLineAttrs }));
  mapEtchGroup.appendChild(el('path', { d: 'M 1106,336 Q 1152,374 1206,418', ...baseLineAttrs }));
  mapEtchGroup.appendChild(el('circle', { cx: 1126, cy: 344, r: 4, fill: state.rubyLensActive ? '#ff425b' : '#806444', opacity: state.rubyLensActive ? '0.95' : '0.45' }));
  mapEtchGroup.appendChild(el('circle', { cx: 1184, cy: 332, r: 4, fill: state.rubyLensActive ? '#ff425b' : '#806444', opacity: state.rubyLensActive ? '0.95' : '0.45' }));
  mapEtchGroup.appendChild(el('circle', { cx: 1126, cy: 398, r: 4, fill: state.rubyLensActive ? '#ff425b' : '#806444', opacity: state.rubyLensActive ? '0.95' : '0.45' }));
  mapEtchGroup.appendChild(el('circle', { cx: 1184, cy: 392, r: 4, fill: state.rubyLensActive ? '#ff425b' : '#806444', opacity: state.rubyLensActive ? '0.95' : '0.45' }));
  container.appendChild(mapEtchGroup);

  // Subtle equilibrium formula plaque etched below the twin manometers (always visible diegetically)
  const plaque = el('g', { id: 'equilibrium-wall-plaque', opacity: state.manometersPressurized ? '0.98' : '0.68' });
  plaque.appendChild(el('rect', {
    x: 1086,
    y: 274,
    width: 132,
    height: 20,
    rx: 3,
    fill: '#19212c',
    stroke: '#c9a155',
    'stroke-width': '1.2',
  }));
  const plaqueTxt = el('text', {
    x: 1152,
    y: 288,
    'text-anchor': 'middle',
    fill: '#f0d48f',
    'font-family': 'Consolas, monospace',
    'font-size': '10',
    'font-weight': '700',
    'letter-spacing': '0.8',
  });
  plaqueTxt.textContent = 'ΔP = (A + B) ÷ 2';
  plaque.appendChild(plaqueTxt);
  container.appendChild(plaque);

  // Subtle carpet diamond count glyph & semaphore index tag (visible in plain sight)
  const semTag = el('g', {
    id: 'semaphore-frost-etch',
    opacity: state.rubyLensActive ? '0.95' : '0.26',
  });
  semTag.appendChild(el('rect', {
    x: 134,
    y: 300,
    width: 96,
    height: 30,
    rx: 5,
    fill: state.rubyLensActive ? 'rgba(62, 10, 22, 0.86)' : 'rgba(20, 34, 48, 0.45)',
    stroke: state.rubyLensActive ? '#ff5870' : '#9ab4cc',
    'stroke-width': '1.4',
  }));
  const semText = el('text', {
    x: 182,
    y: 320,
    'text-anchor': 'middle',
    fill: state.rubyLensActive ? '#ffb3be' : '#b8cee0',
    'font-family': 'Consolas, monospace',
    'font-size': '13',
    'font-weight': '700',
    'letter-spacing': '1.5',
  });
  semText.textContent = `••• — ${d1}`;
  semTag.appendChild(semText);
  container.appendChild(semTag);

  // Active Ruby Signal Filter Beam revealing BIG crisp cipher digits over the route-map plate
  if (state.rubyLensActive) {
    beamLayer.classList.add('is-active');

    // Translucent crimson lantern beam cone originating directly from Slot 1 (Ruby Filter) in bottom dock
    beamLayer.appendChild(el('polygon', {
      points: '146,736 1068,268 1238,262 1236,464 1068,452',
      fill: 'url(#ruby-cone-grad)',
    }));
    // Lens flare origin glint right above Slot 1 in the dedicated bottom dock
    beamLayer.appendChild(el('circle', {
      cx: 146,
      cy: 730,
      r: 13,
      fill: '#ff425c',
      opacity: '0.62',
      filter: 'url(#soft-glow)',
    }));
    // Focused circular crimson aperture resting over the route-map plate
    beamLayer.appendChild(el('ellipse', {
      cx: COMPARTMENT_BLUEPRINT.routeMapQuad.center[0],
      cy: COMPARTMENT_BLUEPRINT.routeMapQuad.center[1],
      rx: 92,
      ry: 98,
      fill: 'url(#ruby-beam-grad)',
      stroke: 'rgba(255, 76, 102, 0.72)',
      'stroke-width': '2.4',
    }));

    // Crisp enlarged red-ink station cipher plaque floating cleanly inside the beam
    // (large >= 26px world-space digits so readable even at 768x480 downscale!)
    const revealCard = el('g', { id: 'ruby-cipher-reveal', filter: 'url(#red-ink-glow)' });
    revealCard.appendChild(el('rect', {
      x: 1062,
      y: 304,
      width: 186,
      height: 118,
      rx: 8,
      fill: 'rgba(42, 6, 14, 0.84)',
      stroke: '#ff526c',
      'stroke-width': '2.2',
    }));

    const header = el('text', {
      x: 1155,
      y: 326,
      'text-anchor': 'middle',
      fill: '#ff9fae',
      'font-family': 'Consolas, monospace',
      'font-size': '11',
      'font-weight': '700',
      'letter-spacing': '2',
    });
    header.textContent = 'RUBY INK · CAR 09';
    revealCard.appendChild(header);

    const cells = [
      { label: 'I', val: String(d1), x: 1090 },
      { label: 'II', val: String(d2), x: 1134 },
      { label: 'III', val: String(d3), x: 1178 },
      { label: 'IV', val: String(d4), x: 1222 },
    ];
    cells.forEach((cell) => {
      const lbl = el('text', {
        x: cell.x,
        y: 348,
        'text-anchor': 'middle',
        fill: '#ffd3d9',
        'font-family': 'Consolas, monospace',
        'font-size': '10',
        'font-weight': '700',
      });
      lbl.textContent = cell.label;
      revealCard.appendChild(lbl);

      const dig = el('text', {
        x: cell.x,
        y: 382,
        'text-anchor': 'middle',
        fill: '#ffe8ec',
        'font-family': 'Consolas, monospace',
        'font-size': '31',
        'font-weight': '700',
      });
      dig.textContent = cell.val;
      revealCard.appendChild(dig);
    });

    const foot = el('text', {
      x: 1155,
      y: 407,
      'text-anchor': 'middle',
      fill: '#ff8da0',
      'font-family': 'Consolas, monospace',
      'font-size': '9.5',
      'font-weight': '700',
      'letter-spacing': '1.2',
    });
    foot.textContent = 'SIG · TKT · RUG · CAR';
    revealCard.appendChild(foot);
    beamLayer.appendChild(revealCard);
  } else {
    beamLayer.classList.remove('is-active');
    // Quiet non-spoiler etched numerals hidden under faint parchment wash
    const faint = el('g', { opacity: '0.16' });
    const faintTxt = el('text', {
      x: 1155,
      y: 374,
      'text-anchor': 'middle',
      fill: '#6f4232',
      'font-family': 'Georgia, serif',
      'font-size': '14',
      'letter-spacing': '5',
    });
    faintTxt.textContent = 'I · II · III · IV';
    faint.appendChild(faintTxt);
    beamLayer.appendChild(faint);
  }
}

export function renderManometerReadouts(readoutsEl, state) {
  const calibration = deriveInstrumentCalibration();
  readoutsEl.textContent = '';

  const gaugeA = document.getElementById('manometer-a');
  const gaugeB = document.getElementById('manometer-b');
  if (gaugeA) {
    const face = gaugeA.querySelector('.gauge-face');
    const ring = gaugeA.querySelector('.gauge-ring');
    if (face) {
      face.setAttribute('fill', state.manometersPressurized ? 'url(#gauge-lit-grad)' : '#d8c399');
      face.setAttribute('opacity', state.manometersPressurized ? '0.94' : '0.14');
    }
    if (ring) {
      ring.setAttribute('stroke', state.manometersPressurized ? '#ffd984' : '#c8a258');
      ring.setAttribute('opacity', state.manometersPressurized ? '0.95' : '0.45');
    }
  }
  if (gaugeB) {
    const face = gaugeB.querySelector('.gauge-face');
    const ring = gaugeB.querySelector('.gauge-ring');
    if (face) {
      face.setAttribute('fill', state.manometersPressurized ? 'url(#gauge-lit-grad)' : '#d8c399');
      face.setAttribute('opacity', state.manometersPressurized ? '0.94' : '0.14');
    }
    if (ring) {
      ring.setAttribute('stroke', state.manometersPressurized ? '#ffd984' : '#c8a258');
      ring.setAttribute('opacity', state.manometersPressurized ? '0.95' : '0.45');
    }
  }

  // Only show crisp illuminated pressure badges once manometers are pressurized
  if (!state.manometersPressurized) return;

  const badgeSpecs = [
    {
      x: 1054,
      y: 184,
      title: 'LINE A',
      value: `${calibration.lineABar} BAR · ${calibration.dialTargets.outer}°`,
    },
    {
      x: 1144,
      y: 158,
      title: 'LINE B',
      value: `${calibration.lineBBar} BAR · ${calibration.dialTargets.middle}°`,
    },
  ];

  badgeSpecs.forEach((spec) => {
    const g = el('g', {});
    g.appendChild(el('rect', {
      x: spec.x,
      y: spec.y,
      width: 84,
      height: 28,
      rx: 4,
      fill: 'rgba(11, 20, 32, 0.94)',
      stroke: '#f0c76e',
      'stroke-width': '1.5',
    }));
    const t1 = el('text', {
      x: spec.x + 42,
      y: spec.y + 11,
      'text-anchor': 'middle',
      fill: '#f7c96d',
      'font-family': 'Consolas, monospace',
      'font-size': '8.5',
      'font-weight': '700',
      'letter-spacing': '0.9',
    });
    t1.textContent = spec.title;
    g.appendChild(t1);

    const t2 = el('text', {
      x: spec.x + 42,
      y: spec.y + 23,
      'text-anchor': 'middle',
      fill: '#fff5dd',
      'font-family': 'Consolas, monospace',
      'font-size': '10',
      'font-weight': '700',
    });
    t2.textContent = spec.value;
    g.appendChild(t2);
    readoutsEl.appendChild(g);
  });
}
