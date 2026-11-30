import { Character, SceneCharacter, type CharacterId } from '../characters/Character';
import { GenaLadleInHand } from '../characters/parts';
import { AkhmaHeld } from '../characters/parts-ep03';
import type { EmotionName } from '../characters/expressions';
import { HandDrawn } from '../characters/HandDrawn';
import { CHAR } from '../characters/palette';
import { ACCENT } from '../layout/EpisodeFrame';
import { StarPatch } from '../scenes/ep08/props';
import { Foam, FoamCap, Plate, PlateStack } from '../scenes/ep09/props';

// Вертикальная обложка серии для TikTok, 1080×1920.
// В сетке профиля TikTok показывает центр 3:4 (y ≈ 240…1680) — всё важное внутри
export const COVER = { width: 1080, height: 1920 } as const;

const INK = CHAR.ink;
const TITLE_FONT = 'Segoe UI Black, Arial Black, sans-serif';
const TEXT_FONT = 'Segoe UI, Arial, sans-serif';
const HAND_FONT = 'Segoe Print, Comic Sans MS, sans-serif';

// Костя крупно: голова r≈230, центр (540, 1060)
const KOSTYA = { x: 540, height: 1530 };
const SCALE = KOSTYA.height / 400;
const HEAD = { x: 540, y: 1060, r: 60 * SCALE };
const FOOT_Y = HEAD.y - 80 * SCALE + KOSTYA.height;
// подобран так, чтобы «БЕЗ СМАЙЛИКА.» помещалось в 1080 с полями
const HEADLINE_FONT_SIZE = 96;

export type TikTokCoverProps = {
  episode: number;
  series: string;
  sender: string;
  message: string[];
  time: string;
  headline: string;
  caption: string;
  emotion: EmotionName;
  // герой обложки и аватар в пузыре (по умолчанию — Костя и Эдуард, как в серии 1)
  hero?: CharacterId;
  avatar?: CharacterId;
  avatarEmotion?: EmotionName;
  // несколько героев в ряд вместо одного (серия 3: команда друзей); тогда hero и emotion не используются
  crew?: ReadonlyArray<CrewMember>;
  // размер шрифта заголовка, если он длиннее обычного («ХОЛОДНАЯ ВОЙНА.»)
  headlineSize?: number;
  // нашивка «Старший официант» на груди героя (серия 8), в координатах обложки
  starPatch?: { x: number; y: number; scale: number };
  // мойка (серия 9): герой по пояс в пене, пена на голове, вокруг лавина тарелок и пузыри
  sink?: boolean;
};

// Тарелки в воздухе: x, y, полуширина, угол
const FLYING_PLATES: ReadonlyArray<readonly [number, number, number, number]> = [
  [120, 800, 110, -32],
  [970, 760, 100, 28],
  [70, 1130, 95, 58],
  [1000, 1180, 105, -52],
  [210, 1330, 90, 18],
  [880, 1330, 92, -20],
];
// Пузыри: x, y, радиус
const BUBBLES: ReadonlyArray<readonly [number, number, number]> = [
  [150, 940, 34],
  [96, 1030, 22],
  [930, 900, 40],
  [990, 1000, 24],
  [880, 1090, 28],
  [190, 1220, 30],
  [820, 1230, 22],
  [330, 780, 18],
  [760, 770, 20],
];

// Сцена мойки поверх героя: пена на голове, лавина тарелок, пузыри, шапка пены по пояс
function SinkBack() {
  return (
    <g>
      {FLYING_PLATES.map(([x, y, rx, a], i) => (
        <Plate key={i} x={x} y={y} rx={rx} angle={a} />
      ))}
      {BUBBLES.map(([x, y, r]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={r} fill="#cfe9f5" fillOpacity={0.55} stroke={INK} strokeWidth={4} />
          <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.25} fill="#ffffff" />
        </g>
      ))}
    </g>
  );
}

// Пузыри в нижней пене: x, y, радиус
const BOTTOM_BUBBLES: ReadonlyArray<readonly [number, number, number]> = [
  [90, 1740, 30],
  [420, 1770, 26],
  [760, 1745, 34],
  [330, 1880, 38],
  [520, 1790, 20],
  [840, 1870, 28],
  [1010, 1700, 24],
  [60, 1870, 22],
];

function SinkFront() {
  return (
    <g>
      <FoamCap x={HEAD.x} topY={HEAD.y - HEAD.r * 1.12} r={HEAD.r * 0.78} seed={3} />
      {/* низ шире кадра, чтобы «рисованный» край не оставлял просветов у границы */}
      <rect x={-60} y={1650} width={COVER.width + 120} height={COVER.height - 1650 + 80} fill="#f4fbff" />
      <Foam x={540} y={1656} w={1260} seed={6} bumps={11} lift={1.2} />
      {BOTTOM_BUBBLES.map(([x, y, r]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={r} fill="#cfe9f5" fillOpacity={0.7} stroke={INK} strokeWidth={4} />
          <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.25} fill="#ffffff" />
        </g>
      ))}
      <Plate x={190} y={1810} rx={120} angle={-14} />
      <Plate x={620} y={1850} rx={110} angle={9} />
      <g transform="translate(935 1840) scale(1.5)">
        <PlateStack x={0} y={0} count={9} tilt={12} rx={60} />
      </g>
    </g>
  );
}

export type CrewMember = { id: CharacterId; x: number; height: number; footY: number; emotion: EmotionName };

function PanicRays() {
  const rays = Array.from({ length: 20 }, (_, i) => (i / 20) * Math.PI * 2);
  return (
    <g>
      {rays.map((a) => {
        const p1 = `${HEAD.x + Math.cos(a) * 1600} ${HEAD.y + Math.sin(a) * 1600}`;
        const p2 = `${HEAD.x + Math.cos(a + 0.15) * 1600} ${HEAD.y + Math.sin(a + 0.15) * 1600}`;
        return <path key={a} d={`M ${HEAD.x} ${HEAD.y} L ${p1} L ${p2} Z`} fill="#45404d" />;
      })}
      <circle cx={HEAD.x} cy={HEAD.y} r={HEAD.r + 120} fill="#524b5c" />
    </g>
  );
}

function Halftone() {
  const dots: { x: number; y: number; r: number }[] = [];
  for (let y = 20; y < COVER.height; y += 40) {
    for (let x = 20; x < COVER.width; x += 40) {
      const r = Math.max(0, (Math.hypot(x - HEAD.x, y - HEAD.y) - 520) / 90);
      if (r > 0.6) dots.push({ x: x + ((y / 40) % 2) * 20, y, r: Math.min(r, 8) });
    }
  }
  return (
    <g fill="#2b2a2e" opacity={0.6}>
      {dots.map((d) => (
        <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r={d.r} />
      ))}
    </g>
  );
}

function SeriesPlate({ series, episode }: { series: string; episode: number }) {
  return (
    <g transform="rotate(-2 540 300)">
      <rect x={250} y={250} width={580} height={96} rx={48} fill={INK} stroke={CHAR.shirt} strokeWidth={5} />
      <text x={540} y={316} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={50} letterSpacing={4} fill={CHAR.shirt}>
        {series} · <tspan fill={ACCENT}>серия {episode}</tspan>
      </text>
    </g>
  );
}

// Сообщение начальника — пузырь чата с аватаром
function ChatBubble({ sender, message, time, avatar, avatarEmotion }: { sender: string; message: string[]; time: string; avatar: CharacterId; avatarEmotion: EmotionName }) {
  const x = 150;
  const y = 400;
  const w = 780;
  const h = 120 + message.length * 66;
  return (
    <g transform={`rotate(3 540 ${y + h / 2})`}>
      <rect x={x + 10} y={y + 14} width={w} height={h} rx={34} fill={INK} opacity={0.45} />
      <rect x={x} y={y} width={w} height={h} rx={34} fill="#ffffff" stroke={INK} strokeWidth={6} />
      <path d={`M ${x + 60} ${y + h - 4} L ${x + 30} ${y + h + 50} L ${x + 120} ${y + h - 4} Z`} fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={x + 56} y={y + h - 10} width={70} height={12} fill="#ffffff" />
      <g transform={`translate(${x + 28} ${y + 18})`}>
        <Character id={avatar} emotion={avatarEmotion} mode="head" height={86} boilSeed={2} />
      </g>
      <text x={x + 128} y={y + 72} fontFamily={TEXT_FONT} fontWeight={700} fontSize={38} fill={INK}>
        {sender}
      </text>
      {message.map((line, i) => (
        <text key={line} x={x + 40} y={y + 160 + i * 66} fontFamily={TEXT_FONT} fontSize={54} fill={INK}>
          {line}
        </text>
      ))}
      <text x={x + w - 34} y={y + h - 26} textAnchor="end" fontFamily={TEXT_FONT} fontSize={30} fill="#8a90a0">
        {time}
      </text>
    </g>
  );
}

// Капли пота и штрихи паники вокруг головы
function PanicMarks({ drops: showDrops = true }: { drops?: boolean }) {
  const marks = [-2.6, -2.3, -0.8, -0.5];
  const drops = [
    { a: -0.25, d: 70 },
    { a: -2.95, d: 60 },
  ];
  return (
    <g>
      <g stroke={CHAR.shirt} strokeWidth={12} strokeLinecap="round">
        {marks.map((a, i) => {
          const r0 = HEAD.r + 40;
          const len = i % 2 === 0 ? 70 : 50;
          return (
            <path key={a} d={`M ${HEAD.x + Math.cos(a) * r0} ${HEAD.y + Math.sin(a) * r0} L ${HEAD.x + Math.cos(a) * (r0 + len)} ${HEAD.y + Math.sin(a) * (r0 + len)}`} />
          );
        })}
      </g>
      {showDrops && drops.map((d) => {
        const cx = HEAD.x + Math.cos(d.a) * (HEAD.r + d.d);
        const cy = HEAD.y + Math.sin(d.a) * (HEAD.r + d.d);
        return (
          <path key={d.a} d={`M ${cx} ${cy - 40} Q ${cx - 26} ${cy} ${cx} ${cy + 14} Q ${cx + 26} ${cy} ${cx} ${cy - 40} Z`} fill={CHAR.sweat} stroke={INK} strokeWidth={5} />
        );
      })}
    </g>
  );
}

// Главная фраза серии крупно, с толстой тёмной обводкой
function Headline({ text, size = HEADLINE_FONT_SIZE, y = 1530 }: { text: string; size?: number; y?: number }) {
  return (
    <g transform={`rotate(-3 540 ${y - 30})`}>
      <text
        x={540}
        y={y}
        textAnchor="middle"
        fontFamily={TITLE_FONT}
        fontSize={size}
        letterSpacing={7}
        wordSpacing={28}
        fill={ACCENT}
        stroke={INK}
        strokeWidth={15}
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {text}
      </text>
    </g>
  );
}

export function TikTokCover({
  episode,
  series,
  sender,
  message,
  time,
  headline,
  caption,
  emotion,
  hero = 'kostya',
  avatar = 'eduard',
  avatarEmotion = 'tired',
  crew,
  headlineSize,
  starPatch,
  sink,
}: TikTokCoverProps) {
  // у Гены высокий колпак — опускаем героя, чтобы колпак не упирался в пузырь
  const heroShift = hero === 'gena' ? 110 : 0;
  return (
    <svg width={COVER.width} height={COVER.height} viewBox={`0 0 ${COVER.width} ${COVER.height}`}>
      <rect width={COVER.width} height={COVER.height} fill="#3a3640" />
      <PanicRays />
      <Halftone />
      {sink && <HandDrawn seed={4} strength={3}><SinkBack /></HandDrawn>}
      {crew &&
        crew.map((member) => (
          <SceneCharacter
            key={member.id}
            id={member.id}
            emotion={member.emotion}
            x={member.x}
            footY={member.footY}
            height={member.height}
            boilSeed={4}
            held={member.id === 'akhma' ? <AkhmaHeld /> : undefined}
          />
        ))}
      {!crew && (
      <g transform={`translate(0 ${heroShift})`}>
      <SceneCharacter
        id={hero}
        emotion={emotion}
        x={KOSTYA.x}
        footY={FOOT_Y}
        height={KOSTYA.height}
        boilSeed={4}
        held={hero === 'gena' ? <GenaLadleInHand angle={-30} /> : undefined}
      />
      </g>
      )}
      {sink && <HandDrawn seed={4} strength={3}><SinkFront /></HandDrawn>}
      {starPatch && <HandDrawn seed={4} strength={3}><StarPatch {...starPatch} /></HandDrawn>}
      <HandDrawn seed={4} strength={3}>
        {!crew && (
          <g transform={`translate(0 ${heroShift})`}>
            <PanicMarks drops={emotion === 'panic'} />
          </g>
        )}
        <SeriesPlate series={series} episode={episode} />
        <ChatBubble sender={sender} message={message} time={time} avatar={avatar} avatarEmotion={avatarEmotion} />
      </HandDrawn>
      <Headline text={headline} size={headlineSize} y={sink ? 1568 : undefined} />
      {sink && <rect x={50} y={1588} width={980} height={92} rx={46} fill={INK} transform="rotate(-3 540 1630)" />}
      <text
        x={540}
        y={1645}
        textAnchor="middle"
        fontFamily={HAND_FONT}
        fontSize={50}
        fill={CHAR.shirt}
        stroke={INK}
        strokeWidth={10}
        paintOrder="stroke"
        transform="rotate(-3 540 1630)"
      >
        {caption}
      </text>
    </svg>
  );
}
