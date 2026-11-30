import { Sequence } from 'remotion';
import { Subtitle } from '../../layout/EpisodeFrame';
import { censorText, PopIn } from '../ep02/overlays';
import { VerticalSubtitle } from '../ep06c/overlays';
import { useTimeline } from './context';
import type { SceneId } from './timeline';

// Поверх сцен серии 9: только субтитры (в вертикали — в центральной трети; нижние ~20% и правый край свободны).
// Плашки «Вы выбрали…» нет: серия начинается сразу с последствий.
const VERTICAL_SUBTITLE_TOP = 640;

export function SceneText({ scene, v }: { scene: SceneId; v?: boolean }) {
  const tl = useTimeline();
  return (
    <>
      {tl.subtitles[scene].map((cue) => {
        const text = censorText(cue.text, true);
        return (
          <Sequence key={cue.text} from={cue.from} durationInFrames={Math.max(1, cue.to - cue.from)} name={`реплика: ${text}`}>
            <PopIn>{v ? <VerticalSubtitle text={text} highlight={cue.highlight} top={VERTICAL_SUBTITLE_TOP} /> : <Subtitle text={text} highlight={cue.highlight} />}</PopIn>
          </Sequence>
        );
      })}
    </>
  );
}
