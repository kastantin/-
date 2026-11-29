import { CHAR } from '../../characters/palette';

// Серия 8 «Старший»: реквизит. Координаты сцены 1080×720, якорь — центр низа предмета.
// Казино не показывается никак: только пустой конверт.
const INK = CHAR.ink;
const HAND = 'Segoe Print, Comic Sans MS, sans-serif';

// Нашивка «Старший официант» на груди Бекса
export function StarPatch({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-62} y={-24} width={124} height={48} rx={8} fill="#f2c14e" stroke={INK} strokeWidth={4} />
      <rect x={-54} y={-17} width={108} height={34} rx={4} fill="none" stroke={INK} strokeWidth={2} strokeDasharray="5 4" />
      <text x={0} y={-3} textAnchor="middle" fontFamily="Segoe UI Black, Arial Black, sans-serif" fontSize={15} fill={INK}>
        СТАРШИЙ
      </text>
      <text x={0} y={13} textAnchor="middle" fontFamily="Segoe UI Black, Arial Black, sans-serif" fontSize={12} fill={INK}>
        ОФИЦИАНТ
      </text>
    </g>
  );
}

// Пустой конверт: клапан открыт, внутри тёмно и ничего нет
export function EmptyEnvelope({ x, y, scale = 1, angle = -8 }: { x: number; y: number; scale?: number; angle?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <rect x={-100} y={-100} width={200} height={100} rx={5} fill="#f6efc8" stroke={INK} strokeWidth={4} />
      <path d="M -100 -100 L 0 -150 L 100 -100 Z" fill="#3a3640" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -100 -100 L 0 -40 L 100 -100" fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <text x={0} y={-12} textAnchor="middle" fontFamily={HAND} fontSize={22} fill={INK}>
        Для Кости
      </text>
    </g>
  );
}

// Старая записка гостя: пожелтевшая, со сгибом и пятном
export function OldNote({ x, y, scale = 1, angle = 5 }: { x: number; y: number; scale?: number; angle?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <rect x={-85} y={-104} width={170} height={104} rx={3} fill="#e6d49a" stroke={INK} strokeWidth={4} />
      <path d="M -85 -52 L 85 -52" stroke="#b8a164" strokeWidth={3} />
      <circle cx={52} cy={-24} r={11} fill="#c9b27a" opacity={0.7} />
      <text x={0} y={-68} textAnchor="middle" fontFamily={HAND} fontSize={24} fill={INK}>
        Не ешьте
      </text>
      <text x={0} y={-30} textAnchor="middle" fontFamily={HAND} fontSize={24} fill={INK}>
        рыбу
      </text>
    </g>
  );
}

// Проверяющий: тёмный силуэт в плаще и шляпе с блокнотом, лица нет. x — центр, footY — низ, height — рост
export function Inspector({ x, footY, height, flip = false }: { x: number; footY: number; height: number; flip?: boolean }) {
  const k = height / 400;
  const COAT = '#2a2830';
  return (
    <g transform={`translate(${x} ${footY}) scale(${flip ? -k : k} ${k})`}>
      <path d="M -70 -250 Q -92 -120 -84 0 L 84 0 Q 92 -120 70 -250 Q 40 -280 0 -280 Q -40 -280 -70 -250 Z" fill={COAT} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -44 -276 L 0 -190 L 44 -276" fill="#3d3a46" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-72} y={-130} width={144} height={14} fill="#1a1920" stroke={INK} strokeWidth={3} />
      <ellipse cx={0} cy={-322} rx={44} ry={50} fill={COAT} stroke={INK} strokeWidth={5} />
      <ellipse cx={0} cy={-366} rx={84} ry={14} fill={COAT} stroke={INK} strokeWidth={5} />
      <path d="M -46 -368 Q -44 -420 0 -420 Q 44 -420 46 -368 Z" fill={COAT} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <g transform="translate(-62 -176) rotate(-12)">
        <rect x={-30} y={-40} width={60} height={80} rx={4} fill="#f6f3ec" stroke={INK} strokeWidth={4} />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={-18} y1={-22 + i * 18} x2={18} y2={-22 + i * 18} stroke={INK} strokeWidth={3} strokeLinecap="round" />
        ))}
      </g>
    </g>
  );
}
