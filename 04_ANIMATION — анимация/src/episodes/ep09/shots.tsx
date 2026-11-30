import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { boilSeedAt, inSpan, isBlinking, isMouthOpen } from '../../animation/motion';
import type { LiveState } from '../../characters/Character';
import { ForkScene } from '../../scenes/ForkScene';
import { Stage6, type Actor } from '../../scenes/ep06/Stage6';
import { Foam, FoamCap, FoamFlight, FoamSpoon, Inspector, Mop, Plate, PlateAvalanche, PlateStack, Pot, SinkCounter, SoupTable, StainedPlate, StarPatch, WallNote, WashDoor } from '../../scenes/ep09/props';
import { BADGE_COLOR, VerticalFork } from '../ep06c/shots';
import { useTimeline } from './context';
import type { SceneId, Speaker, Timeline } from './timeline';

// Кадры серии 9 «В пене». Каждая сцена рисуется в 16:9 и в вертикали 9:16 (prop `v`); время — от начала сцены.
// Предметы «front» Stage6 в вертикали не опускает — это делает Front.

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
type ShotProps = { v?: boolean };
type OnScreen = Exclude<Speaker, 'narrator'>;
const LIVE_OFFSET: Record<OnScreen, number> = { owner: 0, kostya: 1, eduard: 2, gena: 3, beks: 6 };
const VERTICAL_DROP = 90;
const FOOT = 700;
// В вертикали низ кадра обрезан, поэтому столешница выше, чем в 16:9
const counterTop = (v?: boolean) => (v ? 560 : 612);

// Рот двигается только пока звучит речь этого персонажа
function liveOf(tl: Timeline, frame: number, scene: SceneId, who: OnScreen): LiveState {
  const offset = LIVE_OFFSET[who];
  const speaking = tl.speechSpans(scene, who).some((span) => inSpan(frame, span));
  return { blink: isBlinking(frame, offset), talking: speaking && isMouthOpen(frame, offset) };
}

function idle(frame: number, offset: number): LiveState {
  return { blink: isBlinking(frame, offset) };
}

// Слой предметов поверх героев: в вертикали сдвинут вниз вместе с ними
function Front({ v, children }: { v?: boolean; children: React.ReactNode }) {
  return <g transform={`translate(0 ${v ? VERTICAL_DROP : 0})`}>{children}</g>;
}

// Нашивка и пена на голове Бекса. footY — низ героя (до сдвига вертикали), h — рост
function BeksGear({ x, h, footY = FOOT }: { x: number; h: number; footY?: number }) {
  return (
    <>
      <StarPatch x={x - h * 0.04} y={footY - h * 0.44} scale={h / 780} />
      <FoamCap x={x} topY={footY - h * 0.95} r={h * 0.15} />
    </>
  );
}

// 1. Холодный старт (H1): лавина тарелок, из пены встаёт Бекс в нашивке. Движение с кадра 0
export function ColdShot({ v }: ShotProps) {
  const frame = useCurrentFrame();
  const tl = useTimeline();
  const matNow = tl.matSpans.some((m) => m.scene === 'cold' && frame >= m.from && frame < m.to);
  const h = v ? 400 : 560;
  const top = counterTop(v);
  const rise = interpolate(frame, [0, 18], [350, 0], { ...CLAMP, easing: (t) => 1 - (1 - t) * (1 - t) });
  const footY = FOOT + rise;
  const stackX = v ? 690 : 900;
  const actors: Actor[] = [{ id: 'beks', emotion: 'smirk', x: 540, footY, height: 560, vx: 540, vh: h, live: liveOf(tl, frame, 'cold', 'beks') }];
  return (
    <Stage6
      bg="kitchen"
      actors={actors}
      vertical={v}
      focus={540}
      mat={matNow ? { actor: 0, size: 96, dy: v ? VERTICAL_DROP : 0 } : null}
      boilSeed={boilSeedAt(frame)}
      front={
        <Front v={v}>
          <BeksGear x={540} h={h} footY={footY} />
          <SinkCounter sinkX={540} sinkW={v ? 360 : 560} seed={2} top={top} />
          <PlateStack x={stackX} y={top} count={Math.max(0, 8 - Math.floor(frame / 5))} tilt={interpolate(frame, [0, 30], [12, 38], CLAMP)} />
          <PlateAvalanche frame={frame} cx={540} floorY={top - 20} reach={v ? 120 : 330} />
        </Front>
      }
    />
  );
}

// 2. Мойка: Костя вытирает тарелки, на стене «Долг: тарелками», Маргарита Львовна в дверях
export function SinkShot({ v }: ShotProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = useTimeline();
  // Листок — экспозиция сцены: появляется первым, крупно, выше зоны субтитров (в Front не кладём: в вертикали он бы сполз вниз)
  const notePop = spring({ frame: frame - 3, fps, config: { damping: 11 } });
  const h = 400;
  const vh = v ? 340 : h;
  const top = counterTop(v);
  const bx = v ? 400 : 280;
  const kx = v ? 530 : 560;
  const ox = v ? 665 : 840;
  const actors: Actor[] = [
    { id: 'beks', emotion: 'smirk', x: bx, vx: bx, vh, height: h, live: idle(frame, 6) },
    { id: 'kostya', emotion: 'tired', x: kx, flip: true, vx: kx, vh, height: h, live: liveOf(tl, frame, 'sink', 'kostya') },
    { id: 'owner', emotion: 'angry', x: ox, flip: true, vx: ox, vh, height: 340, live: liveOf(tl, frame, 'sink', 'owner') },
  ];
  return (
    <Stage6
      bg="kitchen"
      actors={actors}
      vertical={v}
      focus={540}
      boilSeed={boilSeedAt(frame)}
      front={
        <>
          <WallNote x={v ? 540 : 560} y={v ? 125 : 200} scale={(v ? 1.5 : 2.1) * notePop} />
          <Front v={v}>
            <BeksGear x={bx} h={vh} />
            <SinkCounter sinkX={bx} sinkW={v ? 200 : 300} seed={4} top={top} />
            <Plate x={kx} y={top - 12} rx={v ? 56 : 70} angle={Math.sin(frame * 0.5) * 6} />
            <WashDoor x={ox} footY={FOOT} w={v ? 130 : 200} h={380} frameOnly />
          </Front>
        </>
      }
    />
  );
}

// 3. Гена гоняет Бекса и тычет в тарелку с пятном
export function GenaShot({ v }: ShotProps) {
  const frame = useCurrentFrame();
  const tl = useTimeline();
  const matNow = tl.matSpans.some((m) => m.scene === 'gena' && frame >= m.from && frame < m.to);
  const h = 400;
  const bx = v ? 440 : 280;
  const gx = v ? 640 : 780;
  const actors: Actor[] = [
    { id: 'beks', emotion: 'smirk', x: bx, vx: bx, vh: h, height: h, live: liveOf(tl, frame, 'gena', 'beks') },
    { id: 'gena', emotion: 'yell', x: gx, flip: true, vx: gx, vh: h, height: h, live: liveOf(tl, frame, 'gena', 'gena') },
  ];
  return (
    <Stage6
      bg="kitchen"
      actors={actors}
      vertical={v}
      focus={540}
      mat={matNow ? { actor: 1, size: 84, dy: v ? VERTICAL_DROP : 0 } : null}
      boilSeed={boilSeedAt(frame)}
      front={
        <Front v={v}>
          <BeksGear x={bx} h={h} />
          <SinkCounter sinkX={bx} sinkW={v ? 220 : 320} seed={6} top={counterTop(v)} />
          <StainedPlate x={v ? 540 : 530} y={v ? 470 : 480} scale={v ? 0.8 : 1} angle={-12 + Math.sin(frame * 0.6) * 5} />
        </Front>
      }
    />
  );
}

// 4. Эдуард заглядывает в мойку; звонок — в зал входит проверяющий (силуэт)
export function EduardShot({ v }: ShotProps) {
  const frame = useCurrentFrame();
  const tl = useTimeline();
  const { guestIn } = tl.events;
  const h = 400;
  const vh = v ? 340 : h;
  const top = counterTop(v);
  const bx = v ? 395 : 200;
  const ex = v ? 530 : 500;
  const potX = v ? 650 : 740;
  const inspX = interpolate(frame, [guestIn, guestIn + 24], [v ? 900 : 1250, v ? 720 : 1000], CLAMP);
  // Пена летит от мойки к раздаче и оседает в супе: кастрюля заполняется шапкой пены
  const foam = interpolate(frame, [10, 90], [0.1, 1], CLAMP);
  const actors: Actor[] = [
    { id: 'beks', emotion: 'tired', x: bx, vx: bx, vh, height: h, live: idle(frame, 6) },
    { id: 'eduard', emotion: 'skeptical', x: ex, vx: ex, vh, height: h, live: liveOf(tl, frame, 'eduard', 'eduard') },
  ];
  return (
    <Stage6
      bg="pass"
      actors={actors}
      vertical={v}
      focus={540}
      boilSeed={boilSeedAt(frame)}
      front={
        <Front v={v}>
          <BeksGear x={bx} h={vh} />
          <Inspector x={inspX} footY={FOOT} height={v ? 300 : 360} flip />
          <SinkCounter sinkX={bx} sinkW={v ? 200 : 300} seed={8} top={top} />
          <Pot x={potX} y={top + 2} w={v ? 120 : 170} foam={foam} />
          <FoamFlight frame={frame} from={[bx + (v ? 40 : 60), top - 50]} to={[potX, top - 60]} count={8} arc={v ? 110 : 150} />
        </Front>
      }
    />
  );
}

// 5. Проверяющий в зале: Костя заслоняет дверь мойки, за дверью Бекс прячет швабру
export function GuestShot({ v }: ShotProps) {
  const frame = useCurrentFrame();
  const tl = useTimeline();
  const doorX = v ? 400 : 250;
  const doorW = v ? 120 : 190;
  const kx = v ? 540 : 530;
  const shake = tl.speechSpans('guest', 'beks').some((span) => inSpan(frame, span)) ? Math.sin(frame * 1.6) * 2 : 0;
  const actors: Actor[] = [{ id: 'kostya', emotion: 'panic', x: kx, vx: kx, vh: 360, height: 400, live: liveOf(tl, frame, 'guest', 'kostya') }];
  return (
    <Stage6
      bg="hall"
      actors={actors}
      vertical={v}
      focus={540}
      boilSeed={boilSeedAt(frame)}
      front={
        <Front v={v}>
          <g transform={`translate(${shake} 0)`}>
            <WashDoor x={doorX} footY={FOOT} w={doorW} h={380} />
          </g>
          <Mop x={doorX + doorW / 2 + 26} footY={FOOT - 4} angle={-9} h={300} />
          <Inspector x={v ? 705 : 860} footY={FOOT} height={v ? 330 : 400} flip />
          <SoupTable x={v ? 695 : 800} top={v ? 540 : 560} w={v ? 180 : 260} />
          <FoamSpoon x={v ? 655 : 770} y={v ? 450 : 460} scale={v ? 0.9 : 1.2} angle={-35 + Math.sin(frame * 0.3) * 4} />
        </Front>
      }
    />
  );
}

// Шестая сцена в «живом» виде: дверь распахивается, выходит Бекс в пене. frame передаётся явно — стоп-кадр под карточками рисуется тем же кодом
function LastLive({ v, frame, frozen }: { v?: boolean; frame: number; frozen: boolean }) {
  const tl = useTimeline();
  const { doorAt } = tl.events;
  const open = interpolate(frame, [doorAt, doorAt + 12], [0, 1], CLAMP);
  const doorX = v ? 400 : 250;
  const doorW = v ? 120 : 190;
  const h = 400;
  const finalX = v ? 535 : 430;
  const bx = interpolate(frame, [doorAt + 8, doorAt + 24], [doorX + doorW * 0.9, finalX], CLAMP);
  const kx = v ? 650 : 600;
  const actors: Actor[] = [{ id: 'kostya', emotion: frozen ? 'panic' : 'neutral', x: kx, flip: true, vx: kx, vh: 360, height: h, live: frozen ? undefined : idle(frame, 1) }];
  if (frame >= doorAt + 8) {
    actors.push({ id: 'beks', emotion: 'smirk', x: bx, vx: bx, vh: 380, height: h, live: frozen ? undefined : liveOf(tl, frame, 'last', 'beks') });
  }
  return (
    <Stage6
      bg="hall"
      vertical={v}
      focus={540}
      boilSeed={boilSeedAt(frame)}
      gray={frozen}
      actors={actors}
      front={
        <Front v={v}>
          <WashDoor x={doorX} footY={FOOT} w={doorW} h={380} open={open} />
          {frame >= doorAt + 8 && <BeksGear x={bx} h={v ? 380 : h} />}
          {frame >= doorAt + 8 && <Foam x={bx} y={v ? 600 : FOOT + 14} w={v ? 190 : 230} seed={5} bumps={7} lift={0.8} />}
          <Inspector x={v ? 700 : 880} footY={FOOT} height={v ? 300 : 380} flip />
        </Front>
      }
    />
  );
}

// Падающие пузыри пены поверх затемнённого фона (вертикаль 1080×1920)
function FallingBubbles({ frame }: { frame: number }) {
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: 16 }, (_, i) => {
        const r = 16 + ((i * 37) % 30);
        const x = (i * 211 + 90) % 1000 + 40 + Math.sin(frame * 0.04 + i) * 18;
        const speed = 2.2 + (i % 5) * 0.7;
        const y = ((frame * speed + i * 173) % 2040) - 60;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill="#cfe9f5" fillOpacity={0.3} stroke="#f6f3ec" strokeOpacity={0.55} strokeWidth={3} />
            <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.22} fill="#ffffff" fillOpacity={0.7} />
          </g>
        );
      })}
    </svg>
  );
}

// 6. Дверь распахивается, выходит Бекс в пене и нашивке → стоп-кадр → карточки А/Б/💬 поверх затемнённого стоп-кадра (в вертикали)
export function LastShot({ v }: ShotProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = useTimeline();
  const last = tl.events.last;
  if (frame < last.forkAt) return <LastLive v={v} frame={frame} frozen={frame >= last.stopAt} />;
  if (v) {
    // Фон под карточками: тот же кадр сцены 6, затемнён на 55%, медленный зум и пузыри — статичной пустоты нет
    const zoom = interpolate(frame, [last.forkAt, last.forkAt + 330], [1, 1.12], CLAMP);
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '50% 45%' }}>
          <LastLive v frame={last.stopAt} frozen />
        </AbsoluteFill>
        <AbsoluteFill style={{ backgroundColor: 'rgba(21, 21, 21, 0.55)' }} />
        <FallingBubbles frame={frame} />
        <VerticalFork frame={frame} options={last.options} finalText={last.finalText} finalAt={last.finalAt} transparent />
      </AbsoluteFill>
    );
  }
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
