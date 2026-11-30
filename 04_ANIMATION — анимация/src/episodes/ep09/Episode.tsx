import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from 'remotion';
import { COLORS } from '../../config';
import { EpisodeFrame } from '../../layout/EpisodeFrame';
import { TimelineContext } from './context';
import { SceneText } from './overlays';
import { SceneAudio } from './SceneAudio';
import { ColdShot, EduardShot, GenaShot, GuestShot, LastShot, SinkShot } from './shots';
import { EP09, type SceneId, TIMELINE, type Timeline } from './timeline';

// Серия 9 «В пене»: шесть сцен для 16:9 и вертикали 9:16. Хук в кадре 0: без заставки, титров и плашки.

const SHOTS: Record<SceneId, (props: { v?: boolean }) => React.ReactNode> = {
  cold: ColdShot,
  sink: SinkShot,
  gena: GenaShot,
  eduard: EduardShot,
  guest: GuestShot,
  last: LastShot,
};

function SceneLayers({ id, v }: { id: SceneId; v?: boolean }) {
  const Shot = SHOTS[id];
  return (
    <>
      <Shot v={v} />
      <SceneText scene={id} v={v} />
      <SceneAudio scene={id} />
    </>
  );
}

// Очень тихий фон-джаз на всю серию: плавный вход 0,5 с, обрыв вместе со скрипом пластинки на стоп-кадре сцены 6
const BG_FILE = 'audio/ep09/restaurant_jazz_a.mp3';
const BG_VOLUME = 0.07;
const BG_FADE_IN = 15;

function Background({ tl }: { tl: Timeline }) {
  const lastScene = tl.scenes[tl.scenes.length - 1];
  const stop = lastScene.from + tl.events.last.stopAt;
  return (
    <Sequence from={0} durationInFrames={stop} layout="none" name="фон: джаз">
      <Audio
        src={staticFile(BG_FILE)}
        loop
        volume={(f) => BG_VOLUME * interpolate(f, [0, BG_FADE_IN], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
      />
    </Sequence>
  );
}

function Scenes({ v }: { v?: boolean }) {
  return (
    <TimelineContext.Provider value={TIMELINE}>
      <Background tl={TIMELINE} />
      {TIMELINE.scenes.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.to - s.from} name={`сцена: ${s.id}`}>
          <SceneLayers id={s.id} v={v} />
        </Sequence>
      ))}
    </TimelineContext.Provider>
  );
}

export function EpisodeVPene() {
  return (
    <EpisodeFrame episode={EP09.episode} title={EP09.title} ladderStep={EP09.ladderStep}>
      <Scenes />
    </EpisodeFrame>
  );
}

// Вертикаль: без плашки серии и лестницы, первый кадр сразу действие
export function EpisodeVPeneVertical() {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      <Scenes v />
    </AbsoluteFill>
  );
}
