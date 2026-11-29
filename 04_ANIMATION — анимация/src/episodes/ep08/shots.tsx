import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { boilSeedAt, inSpan, isBlinking, isMouthOpen } from '../../animation/motion';
import type { LiveState } from '../../characters/Character';
import { ForkScene } from '../../scenes/ForkScene';
import { Stage6, type Actor } from '../../scenes/ep06/Stage6';
import { EmptyEnvelope, Inspector, OldNote, StarPatch } from '../../scenes/ep08/props';
import { BADGE_COLOR, VerticalFork } from '../ep06c/shots';
import { useTimeline } from './context';
import type { SceneId, Speaker, Timeline } from './timeline';

// Кадры серии 8 «Старший». Каждая сцена рисуется в 16:9 и в вертикали 9:16 (prop `v`); время — от начала сцены.
// Казино не показывается: только пустой конверт.

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
type ShotProps = { v?: boolean };
type OnScreen = Exclude<Speaker, 'narrator'>;
const LIVE_OFFSET: Record<OnScreen, number> = { owner: 0, kostya: 1, eduard: 2, gena: 3, beks: 6 };
const VERTICAL_DROP = 90; // Stage6 опускает актёров в вертикали; предметы «front» опускаем так же вручную
const DEFAULT_FOOT = 700;

// Рот двигается только пока звучит речь этого персонажа
function liveOf(tl: Timeline, frame: number, scene: SceneId, who: OnScreen): LiveState {
  const offset = LIVE_OFFSET[who];
  const speaking = tl.speechSpans(scene, who).some((span) => inSpan(frame, span));
  return { blink: isBlinking(frame, offset), talking: speaking && isMouthOpen(frame, offset) };
}

function idle(frame: number, offset: number): LiveState {
  return { blink: isBlinking(frame, offset) };
}

type Body = { x: number; h: number; v?: boolean; footY?: number };

// Нашивка «Старший официант» на груди Бекса
function BeksPatch({ x, h, v, footY = DEFAULT_FOOT }: Body) {
  const drop = v ? VERTICAL_DROP : 0;
  return <StarPatch x={x - h * 0.04} y={footY + drop - h * 0.44} scale={h / 780} />;
}

// Пустой конверт в руке Бекса
function BeksEnvelope({ x, h, v, footY = DEFAULT_FOOT, side = 1 }: Body & { side?: 1 | -1 }) {
  const drop = v ? VERTICAL_DROP : 0;
  return <EmptyEnvelope x={x + side * h * 0.17} y={footY + drop - h * 0.24} scale={h / 1000} angle={-8 * side} />;
}

// 1. Холодный старт (H1): крупно Бекс с нашивкой и пустым конвертом в руке
export function ColdShot({ v }: ShotProps) {
  const frame = useCurrentFrame();
  const tl = useTimeline();
  const matNow = tl.matSpans.some((m) => m.scene === 'cold' && frame >= m.from && frame < m.to);
  const h = v ? 470 : 560;
  const x = v ? 540 : 540;
  const settle = interpolate(frame, [0, 6], [-24, 0], CLAMP);
  const actors: Actor[] = [{ id: 'beks', emotion: 'neutral', x, height: 560, vx: x, vh: h, live: liveOf(tl, frame, 'cold', 'beks') }];
  const body = { x, h, v };
  return (
    <Stage6
      bg="cashier"
      actors={actors}
      vertical={v}
      focus={540}
      mat={matNow ? { actor: 0, size: 96, dy: v ? VERTICAL_DROP : 0 } : null}
      boilSeed={boilSeedAt(frame)}
      front={
        <g>
          <BeksPatch {...body} />
          <g transform={`translate(0 ${settle})`}>
            <BeksEnvelope {...body} />
          </g>
        </g>
      }
    />
  );
}

// 2. Утро: зал, Костя смотрит на Бекса, у того нашивка и пустой конверт
export function MorningShot({ v }: ShotProps) {
  const frame = useCurrentFrame();
  const tl = useTimeline();
  const h = 400;
  const beksX = v ? 430 : 300;
  const kostyaX = v ? 650 : 620;
  const actors: Actor[] = [
    { id: 'beks', emotion: 'smirk', x: beksX, vx: beksX, vh: h, height: h, live: idle(frame, 6) },
    { id: 'kostya', emotion: 'sad', x: kostyaX, flip: true, vx: kostyaX, vh: h, height: h, live: liveOf(tl, frame, 'morning', 'kostya') },
  ];
  const body = { x: beksX, h, v };
  return (
    <Stage6
      bg="hall"
      actors={actors}
      vertical={v}
      focus={v ? 540 : 540}
      boilSeed={boilSeedAt(frame)}
      front={
        <g>
          <BeksPatch {...body} />
          <BeksEnvelope {...body} />
        </g>
      }
    />
  );
}

// 3. Хозяйка требует кассу: Бекс прячет конверт за спину
export function CashShot({ v }: ShotProps) {
  const frame = useCurrentFrame();
  const tl = useTimeline();
  const hidden = frame >= tl.events.hideAt;
  const h = 360;
  const beksX = v ? 450 : 320;
  const ownerX = v ? 640 : 760;
  const actors: Actor[] = [
    { id: 'beks', emotion: hidden ? 'panic' : 'smirk', x: beksX, vx: beksX, vh: h, height: h, live: liveOf(tl, frame, 'cash', 'beks') },
    { id: 'owner', emotion: 'angry', x: ownerX, flip: true, vx: ownerX, vh: h, height: h, tilt: hidden ? 0 : 5, live: liveOf(tl, frame, 'cash', 'owner') },
  ];
  const body = { x: beksX, h, v };
  return (
    <Stage6
      bg="cashier"
      actors={actors}
      vertical={v}
      focus={540}
      boilSeed={boilSeedAt(frame)}
      front={
        <g>
          <BeksPatch {...body} />
          {!hidden && <BeksEnvelope {...body} />}
        </g>
      }
    />
  );
}

// 4. Гена выглядывает из раздачи, Эдуард рядом
export function PassShot({ v }: ShotProps) {
  const frame = useCurrentFrame();
  const tl = useTimeline();
  const matNow = tl.matSpans.some((m) => m.scene === 'pass' && frame >= m.from && frame < m.to);
  return (
    <Stage6
      bg="pass"
      mat={matNow ? { actor: 1, size: 84, dy: v ? VERTICAL_DROP : 0 } : null}
      vertical={v}
      focus={v ? 560 : 540}
      boilSeed={boilSeedAt(frame)}
      actors={[
        { id: 'eduard', emotion: 'skeptical', x: 330, vx: 470, vh: 430, live: liveOf(tl, frame, 'pass', 'eduard') },
        { id: 'gena', emotion: 'yell', x: 760, flip: true, vx: 660, vh: 430, live: liveOf(tl, frame, 'pass', 'gena') },
      ]}
    />
  );
}

// 5. Входит проверяющий (силуэт), достаёт старую записку; Бекс бледнеет
export function GuestShot({ v }: ShotProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = useTimeline();
  const { guestIn, guestNote } = tl.events;
  const drop = v ? VERTICAL_DROP : 0;
  const h = 430;
  const beksX = v ? 430 : 300;
  const stopX = v ? 620 : 700;
  const inspX = interpolate(frame, [guestIn, guestIn + 24], [v ? 900 : 1250, stopX], CLAMP);
  const noteOn = frame >= guestNote;
  const pop = spring({ frame: frame - guestNote, fps, config: { damping: 12 } });
  const actors: Actor[] = [{ id: 'beks', emotion: noteOn ? 'panic' : 'sad', x: beksX, vx: beksX, vh: h, height: h, live: idle(frame, 6) }];
  const body = { x: beksX, h, v };
  return (
    <Stage6
      bg="hall"
      actors={actors}
      vertical={v}
      focus={540}
      boilSeed={boilSeedAt(frame)}
      front={
        <g>
          <BeksPatch {...body} />
          <Inspector x={inspX} footY={DEFAULT_FOOT + drop} height={h - 30} flip />
          {noteOn && <OldNote x={inspX} y={DEFAULT_FOOT + drop - h * 0.34} scale={0.8 * pop} angle={-6} />}
        </g>
      }
    />
  );
}

// 6. Все смотрят на Костю → стоп-кадр → лицо Кости с пустым конвертом → развилка
export function LastShot({ v }: ShotProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = useTimeline();
  const last = tl.events.last;
  if (frame >= last.forkAt) {
    if (v) return <VerticalFork frame={frame} options={last.options} finalText={last.finalText} finalAt={last.finalAt} />;
    const options = last.options.map((o) => ({
      badge: o.badge,
      lines: [...o.lines],
      color: BADGE_COLOR[o.badge],
      progress: spring({ frame: frame - o.at, fps, config: { damping: 11 } }),
    }));
    return (
      <ForkScene
        options={options}
        voteText={last.finalText}
        voteProgress={spring({ frame: frame - last.finalAt, fps, config: { damping: 14 } })}
        votePulse={frame > last.finalAt + 20 ? 1 + 0.045 * Math.sin((frame - last.finalAt) * 0.2) : 1}
        wobble={Math.sin(frame * 0.08) * 1.2}
        boilSeed={boilSeedAt(frame)}
      />
    );
  }
  if (frame >= last.closeUpAt) {
    const ex = v ? 600 : 700;
    return (
      <Stage6
        bg="back"
        vertical={v}
        focus={540}
        boilSeed={boilSeedAt(last.closeUpAt)}
        gray
        actors={[{ id: 'kostya', emotion: 'sad', x: v ? 540 : 420, footY: v ? 960 : 860, height: 640, vx: 540, vh: v ? 900 : 640, live: idle(frame, 1) }]}
        front={<EmptyEnvelope x={ex} y={v ? 705 : 700} scale={v ? 1 : 1.1} angle={-6} />}
      />
    );
  }
  const frozen = frame >= last.stopAt;
  const seed = frozen ? boilSeedAt(last.stopAt) : boilSeedAt(frame);
  const h = 430;
  const beksX = v ? 450 : 330;
  const kostyaX = v ? 640 : 760;
  const body = { x: beksX, h, v };
  return (
    <Stage6
      bg="cashier"
      vertical={v}
      focus={540}
      boilSeed={seed}
      gray={frozen}
      actors={[
        { id: 'beks', emotion: 'sad', x: beksX, vx: beksX, vh: h, height: h, live: frozen ? undefined : liveOf(tl, frame, 'last', 'beks') },
        { id: 'kostya', emotion: frozen ? 'panic' : 'neutral', x: kostyaX, flip: true, vx: kostyaX, vh: h, height: h, live: frozen ? undefined : idle(frame, 1) },
      ]}
      front={
        <g>
          <BeksPatch {...body} />
          <EmptyEnvelope x={545} y={v ? 600 : 590} scale={0.5} angle={-6} />
        </g>
      }
    />
  );
}
