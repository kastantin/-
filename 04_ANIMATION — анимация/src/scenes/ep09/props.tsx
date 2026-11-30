import { CHAR } from '../../characters/palette';

// Серия 9 «В пене»: реквизит мойки. Координаты сцены 1080×720, якорь — центр низа предмета.
// Нашивка «Старший официант» и проверяющий в плаще — те же, что в серии 8.
export { Inspector, StarPatch } from '../ep08/props';

const INK = CHAR.ink;
const HAND = 'Segoe Print, Comic Sans MS, sans-serif';
const FOAM_FILL = '#f4fbff';
const FOAM_SHADE = '#cfe9f5';

// Детерминированный «случайный» разброс: без Math.random, чтобы кадры не мерцали между рендерами
function rand(i: number, seed: number): number {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// Шапка пены: x — центр, y — низ, w — ширина
export function Foam({ x, y, w, seed = 1, bumps = 9, lift = 1 }: { x: number; y: number; w: number; seed?: number; bumps?: number; lift?: number }) {
  const unit = w / bumps;
  const blobs = Array.from({ length: bumps }, (_, i) => {
    const r = unit * (0.72 + 0.5 * rand(i, seed));
    return { cx: x - w / 2 + unit * (i + 0.5), cy: y - r * 0.55 * lift * (0.5 + rand(i + 20, seed)), r };
  });
  return (
    <g>
      <rect x={x - w / 2 + unit * 0.3} y={y - 16} width={w - unit * 0.6} height={44} fill={FOAM_FILL} />
      {blobs.map((b, i) => (
        <circle key={i} cx={b.cx} cy={b.cy} r={b.r} fill={FOAM_FILL} stroke={INK} strokeWidth={3} />
      ))}
      {blobs.map((b, i) => (
        <circle key={`h${i}`} cx={b.cx - b.r * 0.3} cy={b.cy - b.r * 0.3} r={b.r * 0.22} fill={FOAM_SHADE} />
      ))}
    </g>
  );
}

// Пена на голове и плечах героя: x — центр, topY — макушка, r — радиус головы
export function FoamCap({ x, topY, r, seed = 3 }: { x: number; topY: number; r: number; seed?: number }) {
  const blobs = [-0.7, -0.25, 0.2, 0.65].map((dx, i) => ({ cx: x + dx * r, cy: topY + r * (0.12 + 0.18 * rand(i, seed)), rr: r * (0.34 + 0.12 * rand(i + 9, seed)) }));
  return (
    <g>
      {blobs.map((b, i) => (
        <circle key={i} cx={b.cx} cy={b.cy} r={b.rr} fill={FOAM_FILL} stroke={INK} strokeWidth={3} />
      ))}
      <circle cx={x + r * 0.95} cy={topY + r * 1.5} r={r * 0.18} fill={FOAM_FILL} stroke={INK} strokeWidth={2} />
      <circle cx={x - r * 1.05} cy={topY + r * 1.2} r={r * 0.14} fill={FOAM_FILL} stroke={INK} strokeWidth={2} />
    </g>
  );
}

// Тарелка: эллипс с ободком; stain — пятно
export function Plate({ x, y, rx = 60, angle = 0, stain = false }: { x: number; y: number; rx?: number; angle?: number; stain?: boolean }) {
  const ry = rx * 0.26;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="#f6f3ec" stroke={INK} strokeWidth={3} />
      <ellipse cx={0} cy={ry * 0.1} rx={rx * 0.66} ry={ry * 0.62} fill="#e6e2d6" stroke={INK} strokeWidth={2} />
      {stain && <ellipse cx={rx * 0.15} cy={ry * 0.1} rx={rx * 0.2} ry={ry * 0.32} fill="#8a5a3a" />}
    </g>
  );
}

// Стопка тарелок; tilt — наклон стопки в градусах
export function PlateStack({ x, y, count = 8, tilt = 0, rx = 62 }: { x: number; y: number; count?: number; tilt?: number; rx?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      {Array.from({ length: count }, (_, i) => (
        <Plate key={i} x={Math.sin(i * 1.7) * 3} y={-i * 11} rx={rx} />
      ))}
    </g>
  );
}

// Лавина: тарелки летят с неба по сторонам от центра; в кадре 0 часть из них уже в воздухе
export function PlateAvalanche({ frame, cx, floorY, reach = 330 }: { frame: number; cx: number; floorY: number; reach?: number }) {
  const count = 16;
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const x = cx + side * (150 + rand(i, 5) * reach);
        const y = frame * 16 + 260 - i * 60;
        if (y < -70 || y > floorY) return null;
        return <Plate key={i} x={x} y={y} rx={46 + rand(i, 8) * 22} angle={frame * (5 + (i % 5) * 3) + i * 30} />;
      })}
    </g>
  );
}

// Столешница мойки: тянется на всю ширину, у sinkX — ванна с пеной и кран
export function SinkCounter({ sinkX, sinkW, seed = 1, top = 612 }: { sinkX: number; sinkW: number; seed?: number; top?: number }) {
  return (
    <g>
      <rect x={-200} y={top} width={1580} height={130} fill="#7a7d86" stroke={INK} strokeWidth={4} />
      <rect x={-200} y={top} width={1580} height={18} fill="#9fa3ab" stroke={INK} strokeWidth={4} />
      <rect x={sinkX - sinkW / 2} y={top - 30} width={sinkW} height={58} rx={10} fill="#5d7f94" stroke={INK} strokeWidth={4} />
      <Foam x={sinkX} y={top - 6} w={sinkW * 1.05} seed={seed} bumps={10} />
      <path d={`M ${sinkX + sinkW / 2 + 36} ${top} L ${sinkX + sinkW / 2 + 36} ${top - 70} Q ${sinkX + sinkW / 2 + 36} ${top - 92} ${sinkX + sinkW / 2 + 8} ${top - 92}`} fill="none" stroke="#b9bcc4" strokeWidth={12} strokeLinecap="round" />
      <path d={`M ${sinkX + sinkW / 2 + 36} ${top} L ${sinkX + sinkW / 2 + 36} ${top - 70} Q ${sinkX + sinkW / 2 + 36} ${top - 92} ${sinkX + sinkW / 2 + 8} ${top - 92}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

// Листок на стене «Долг: тарелками»
export function WallNote({ x, y, scale = 1, angle = -3 }: { x: number; y: number; scale?: number; angle?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <rect x={-90} y={-60} width={180} height={120} rx={3} fill="#fff6c9" stroke={INK} strokeWidth={4} />
      <rect x={-26} y={-72} width={52} height={22} fill="#e4d7a0" opacity={0.85} />
      <text x={0} y={-12} textAnchor="middle" fontFamily={HAND} fontSize={34} fill={INK}>
        Долг:
      </text>
      <text x={0} y={30} textAnchor="middle" fontFamily={HAND} fontSize={32} fill="#b3261e">
        тарелками
      </text>
    </g>
  );
}

// Швабра: x, footY — головка на полу; angle — наклон ручки; h — длина ручки
export function Mop({ x, footY, angle = 8, h = 330 }: { x: number; footY: number; angle?: number; h?: number }) {
  return (
    <g transform={`translate(${x} ${footY}) rotate(${angle})`}>
      <rect x={-5} y={-h} width={10} height={h} fill="#b08a54" stroke={INK} strokeWidth={3} />
      <rect x={-34} y={-20} width={68} height={12} fill="#7a7d86" stroke={INK} strokeWidth={3} />
      {[-30, -20, -10, 0, 10, 20, 30].map((dx) => (
        <path key={dx} d={`M ${dx} -8 Q ${dx * 1.2} 14 ${dx * 1.35} 28`} fill="none" stroke="#d8d4c4" strokeWidth={7} strokeLinecap="round" />
      ))}
    </g>
  );
}

// Дверь мойки: open 0..1 — створка распахивается влево; frameOnly — только косяки и вывеска (в проёме можно поставить героя)
export function WashDoor({ x, footY, w = 170, h = 380, open = 0, frameOnly = false }: { x: number; footY: number; w?: number; h?: number; open?: number; frameOnly?: boolean }) {
  const left = x - w / 2;
  const top = footY - h;
  const panelW = w * (1 - open * 0.86);
  return (
    <g>
      {!frameOnly && <rect x={left} y={top} width={w} height={h} fill="#2f2c35" />}
      {!frameOnly && open > 0.05 && <ellipse cx={x + w * 0.1} cy={footY - 30} rx={w * 0.36} ry={20} fill={FOAM_FILL} opacity={0.9} />}
      {!frameOnly && (
        <g>
          <rect x={left} y={top} width={panelW} height={h} fill="#8c8a96" stroke={INK} strokeWidth={4} />
          <circle cx={left + panelW * 0.5} cy={top + h * 0.3} r={Math.max(4, 28 * (panelW / w))} fill="#8fd0e8" stroke={INK} strokeWidth={4} />
          <circle cx={left + panelW * 0.82} cy={top + h * 0.56} r={6} fill={INK} />
        </g>
      )}
      <rect x={left - 12} y={top - 12} width={12} height={h + 12} fill="#5b3a2c" stroke={INK} strokeWidth={3} />
      <rect x={left + w} y={top - 12} width={12} height={h + 12} fill="#5b3a2c" stroke={INK} strokeWidth={3} />
      <rect x={left - 12} y={top - 28} width={w + 24} height={18} fill="#5b3a2c" stroke={INK} strokeWidth={3} />
      <rect x={x - 46} y={top - 62} width={92} height={30} rx={6} fill="#2b2a2e" stroke={INK} strokeWidth={3} />
      <text x={x} y={top - 40} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={20} fill="#f6f3ec">
        МОЙКА
      </text>
    </g>
  );
}

// Тарелка с пятном крупно: «авторская подпись»
export function StainedPlate({ x, y, scale = 1, angle = -12 }: { x: number; y: number; scale?: number; angle?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <Plate x={0} y={0} rx={90} stain />
      <path d="M 14 -4 q 14 -16 24 0 t 24 4" fill="none" stroke="#6b4328" strokeWidth={4} strokeLinecap="round" />
    </g>
  );
}

// Кастрюля с супом: foam 0..1 — сколько пены набралось сверху. y — низ кастрюли
export function Pot({ x, y, w = 160, foam = 0 }: { x: number; y: number; w?: number; foam?: number }) {
  const h = w * 0.62;
  return (
    <g>
      <path d={`M ${x - w / 2} ${y - h} L ${x - w / 2 + 8} ${y} L ${x + w / 2 - 8} ${y} L ${x + w / 2} ${y - h} Z`} fill="#9fa3ab" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <rect x={x - w / 2 - 6} y={y - h - 8} width={w + 12} height={14} rx={6} fill="#b9bcc4" stroke={INK} strokeWidth={4} />
      <path d={`M ${x - w / 2 - 6} ${y - h * 0.7} q -26 0 -26 14 M ${x + w / 2 + 6} ${y - h * 0.7} q 26 0 26 14`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={x} cy={y - h - 2} rx={w * 0.44} ry={9} fill="#d98a2b" stroke={INK} strokeWidth={3} />
      {foam > 0.05 && <Foam x={x} y={y - h + 4} w={w * 0.9 * Math.min(1, foam + 0.2)} seed={7} bumps={5} lift={foam * 1.1} />}
    </g>
  );
}

// Пена летит дугой от мойки к раздаче: from/to — точки в координатах сцены
export function FoamFlight({ frame, from, to, count = 8, arc = 150 }: { frame: number; from: readonly [number, number]; to: readonly [number, number]; count?: number; arc?: number }) {
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const p = (frame * 0.032 + i / count) % 1;
        const x = from[0] + (to[0] - from[0]) * p;
        const y = from[1] + (to[1] - from[1]) * p - arc * 4 * p * (1 - p);
        const r = 9 + rand(i, 3) * 8;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill={FOAM_FILL} stroke={INK} strokeWidth={3} />
            <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.25} fill={FOAM_SHADE} />
          </g>
        );
      })}
    </g>
  );
}

// Стол проверяющего: скатерть до пола, тарелка супа; top — уровень столешницы
export function SoupTable({ x, top, w = 260 }: { x: number; top: number; w?: number }) {
  return (
    <g>
      <path d={`M ${x - w / 2} ${top} L ${x + w / 2} ${top} L ${x + w / 2 + 10} ${top + 160} L ${x - w / 2 - 10} ${top + 160} Z`} fill="#f6f3ec" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={x} cy={top} rx={w * 0.2} ry={12} fill="#f6f3ec" stroke={INK} strokeWidth={3} />
      <ellipse cx={x} cy={top - 2} rx={w * 0.15} ry={8} fill="#d98a2b" stroke={INK} strokeWidth={2} />
      <Foam x={x} y={top - 2} w={w * 0.24} seed={9} bumps={3} lift={0.8} />
    </g>
  );
}

// Ложка с пеной: (x, y) — центр чаши ложки; пена на ней крупно
export function FoamSpoon({ x, y, scale = 1, angle = -30 }: { x: number; y: number; scale?: number; angle?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <rect x={-6} y={0} width={12} height={110} rx={6} fill="#b9bcc4" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={0} rx={26} ry={34} fill="#d6d9df" stroke={INK} strokeWidth={4} />
      {[
        [-10, -14, 16],
        [12, -10, 14],
        [0, -28, 15],
        [-4, 4, 12],
      ].map(([dx, dy, r], i) => (
        <circle key={i} cx={dx} cy={dy} r={r} fill={FOAM_FILL} stroke={INK} strokeWidth={3} />
      ))}
    </g>
  );
}
