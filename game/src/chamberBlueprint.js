// Physical coordinate blueprint & derived instrument calibration for Car 09.
// All puzzle targets are computed dynamically from observable compartment invariants.

export const ROOM_VIEWBOX = Object.freeze({ width: 1344, height: 756 });

export const DOORWAY_GEOMETRY = Object.freeze({
  left: 571,
  top: 218,
  width: 201,
  height: 407,
  cornerRadius: 26,
  clipPath: 'M 571,625 L 571,244 Q 571,218 597,218 L 746,218 Q 772,218 772,244 L 772,625 Z',
});

export const COMPARTMENT_BLUEPRINT = Object.freeze({
  carDesignation: 'CAR 09',
  carNumber: 9,
  semaphoreSignal: Object.freeze({
    x: 249,
    y: 359,
    longRedPulses: 4,
    shortRedPulses: 3,
  }),
  berthTicket: Object.freeze({
    x: 305,
    y: 552,
    punchMarks: 3,
  }),
  carpetRunner: Object.freeze({
    crimsonRows: 4,
    columns: 3,
  }),
  manometerLineA: Object.freeze({
    cx: 1115,
    cy: 240,
    rx: 22,
    ry: 30,
    pressureBar: 4, // 4 bar * 30° = 120°
    label: 'LINE A',
  }),
  manometerLineB: Object.freeze({
    cx: 1178,
    cy: 224,
    rx: 26,
    ry: 35,
    pressureBar: 8, // 8 bar * 30° = 240°
    label: 'LINE B',
  }),
  routeMapQuad: Object.freeze({
    tl: [1093, 310],
    tr: [1217, 286],
    br: [1215, 442],
    bl: [1092, 424],
    center: [1154, 366],
  }),
  sconces: Object.freeze({
    left: [466, 303],
    right: [877, 303],
  }),
});

export const DIAL_STEP_DEG = 30;
export const DIAL_MAX_DEG = 360;

/**
 * Dynamically derives every lock target from observable compartment features:
 * - Telegraph keypad digits: Morse semaphore pulses, berth ticket punches,
 *   crimson runner diamond rows, and Car 09 designation.
 * - Steam regulator ring targets: Twin manometer pressures (bar -> 30° ticks)
 *   and their arithmetic equilibrium midpoint (ΔP = (A + B) / 2).
 */
export function deriveInstrumentCalibration(blueprint = COMPARTMENT_BLUEPRINT) {
  const pulseDigit =
    blueprint.semaphoreSignal.longRedPulses + blueprint.semaphoreSignal.shortRedPulses;
  const ticketDigit = blueprint.berthTicket.punchMarks;
  const runnerDigit = blueprint.carpetRunner.crimsonRows;
  const carDigit = blueprint.carNumber;

  const telegraphCode = `${pulseDigit}${ticketDigit}${runnerDigit}${carDigit}`;
  const keypadDigits = [pulseDigit, ticketDigit, runnerDigit, carDigit];

  const outerTargetDeg = normalizeAngle(blueprint.manometerLineA.pressureBar * DIAL_STEP_DEG);
  const middleTargetDeg = normalizeAngle(blueprint.manometerLineB.pressureBar * DIAL_STEP_DEG);
  const equilibriumTargetDeg = normalizeAngle(
    Math.round((outerTargetDeg + middleTargetDeg) / 2),
  );

  return {
    telegraphCode,
    keypadDigits,
    clueBreakdown: [
      { station: 'I', source: 'Red Semaphore', detail: '4 long + 3 short', digit: pulseDigit },
      { station: 'II', source: 'Berth Ticket', detail: 'punched holes', digit: ticketDigit },
      { station: 'III', source: 'Runner Carpet', detail: 'crimson rows', digit: runnerDigit },
      { station: 'IV', source: 'Bulkhead Plate', detail: 'compartment no.', digit: carDigit },
    ],
    lineABar: blueprint.manometerLineA.pressureBar,
    lineBBar: blueprint.manometerLineB.pressureBar,
    dialTargets: {
      outer: outerTargetDeg,
      middle: middleTargetDeg,
      inner: equilibriumTargetDeg,
    },
    dialInitialAngles: {
      outer: normalizeAngle(outerTargetDeg - 90),
      middle: normalizeAngle(middleTargetDeg - 60),
      inner: normalizeAngle(equilibriumTargetDeg + 90),
    },
  };
}

export function normalizeAngle(deg) {
  const mod = deg % DIAL_MAX_DEG;
  return mod < 0 ? mod + DIAL_MAX_DEG : mod;
}

export function barToNeedleAngleRad(bar) {
  // Maps 0..12 bar around a 270° vintage railway pressure gauge sweep
  const startRad = (135 * Math.PI) / 180;
  const sweepRad = (270 * Math.PI) / 180;
  return startRad + (Math.max(0, Math.min(12, bar)) / 12) * sweepRad;
}

export const ROOM_HOTSPOTS = Object.freeze([
  {
    id: 'berth-seam',
    label: 'Velvet Berth · Ticket Seam',
    lockedHint: 'Inspect berth seam',
    kind: 'poly',
    points: '108,522 418,468 424,578 138,668',
  },
  {
    id: 'dispatch-case',
    label: 'Lock I · Overhead Dispatch Case',
    lockedHint: 'Strapped leather valise',
    kind: 'poly',
    points: '162,56 368,82 368,186 162,158',
  },
  {
    id: 'frost-window',
    label: 'Frosted Window · Red Semaphore',
    lockedHint: 'Observe semaphore pulses',
    kind: 'poly',
    points: '116,162 304,242 304,450 116,508',
  },
  {
    id: 'manometers',
    label: 'Twin Steam Manometers',
    lockedHint: 'Line A & B pressure gauges',
    kind: 'rect',
    x: 1082,
    y: 178,
    width: 136,
    height: 118,
  },
  {
    id: 'route-map',
    label: 'Blank Route-Map Plate',
    lockedHint: 'Etched contours · try Ruby Filter',
    kind: 'poly',
    points: '1090,308 1222,282 1220,446 1088,426',
  },
  {
    id: 'telegraph-keypad',
    label: 'Lock II · Telegraph Key & Keypad',
    lockedHint: 'Brass cipher keypad',
    kind: 'poly',
    points: '892,482 1106,482 1106,590 892,590',
  },
  {
    id: 'bulkhead-door',
    label: 'Lock III · Vestibule Bulkhead Door',
    lockedHint: 'Sealed steel compartment door',
    kind: 'rect',
    x: 566,
    y: 212,
    width: 212,
    height: 418,
  },
]);

export const INVENTORY_ITEMS = Object.freeze({
  RUBY_FILTER: {
    id: 'ruby-filter',
    name: 'Ruby Filter',
    shortTag: 'OPTIC',
    description: 'Crimson signal-lantern lens. Reveals red-ink railway cipher markings.',
    usable: true,
  },
  PASSKEY: {
    id: 'brass-passkey',
    name: 'Brass Passkey',
    shortTag: 'KEY I',
    description: 'Stamped luggage key recovered from the tufted velvet berth seam.',
    usable: true,
  },
  TELEGRAPH_LOG: {
    id: 'telegraph-log',
    name: 'Telegraph Log',
    shortTag: 'LOG',
    description: 'Dispatch cipher ledger. Click to inspect Morse & ticket punch notes.',
    usable: true,
  },
  VALVE_WRENCH: {
    id: 'valve-wrench',
    name: 'Valve Wrench',
    shortTag: 'TOOL',
    description: 'Heavy spanner from the telegraph drawer. Opens steam regulator housing.',
    usable: true,
  },
  MANOMETER_KEY: {
    id: 'manometer-key',
    name: 'Gauge Key',
    shortTag: 'KEY III',
    description: 'Brass pressure petcock key. Illuminates Line A & Line B wall gauges.',
    usable: true,
  },
});
