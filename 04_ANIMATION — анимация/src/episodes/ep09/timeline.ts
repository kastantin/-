// Серия 9 «В пене» — тайминг по сценарию 01_SCRIPTS/ep09_v_pene.md (30 FPS).
// Шесть сцен, одна версия для 16:9 и 9:16. Озвучка пишется в 05_VOICE/ep09/v_pene: пока файлов нет, длина реплики оценивается по тексту.
// Когда файлы появятся — вписать их в VOICE_FILES (id → имя файла в public/audio/ep09) и длины в VOICE_SECONDS.
// Мат только один: «хрень» у Гены → пик (мяу + 🤬). Тема казино не поднимается.

export const EP09 = { episode: 9, title: 'В пене', ladderStep: 0 } as const;
export const FPS = 30;

// Реплик в этой серии мало, поэтому речь ускорена слабее, чем в серии 8, — иначе серия выходит короче 45 с
export const VOICE_RATE = 1.1;
export const NARRATOR_RATE = 1.25;
const CHARS_PER_SEC = 16.5; // речь героя при VOICE_RATE
const NARRATOR_CHARS_PER_SEC = 21; // диктор при NARRATOR_RATE

export type SceneId = 'cold' | 'sink' | 'gena' | 'eduard' | 'guest' | 'last';
export type Speaker = 'kostya' | 'eduard' | 'beks' | 'gena' | 'owner' | 'narrator';

// id реплики → файл озвучки и длина в секундах (пока пусто: звука в рендере нет, длина — по тексту)
export const VOICE_FILES: Record<string, string> = {
  beks_cold: 's01_01_beks.mp3',
  owner_sink: 's02_01_margarita.mp3',
  gena_stain: 's03_01_gena.mp3',
  beks_stain: 's03_02_beks.mp3',
  eduard_look: 's04_01_eduard.mp3',
  narr_guest: 'narr_sc04_zal.mp3',
  narr_inspector: 'narr_sc05_gost.mp3',
  beks_door: 's05_01_beks.mp3',
  narr_choice: 'narr_sc06_pravda.mp3',
  narr_A: 'narr_karta_A.mp3',
  narr_B: 'narr_karta_B.mp3',
  narr_final: 'narr_karta_final.mp3',
};
// Длины измерены ffprobe по файлам из 05_VOICE/ep09/v_pene (основные дубли)
export const VOICE_SECONDS: Record<string, number> = {
  beks_cold: 2.93,
  owner_sink: 3.55,
  gena_stain: 2.35,
  beks_stain: 2.27,
  eduard_look: 3.16,
  narr_guest: 3.24,
  narr_inspector: 3.0,
  beks_door: 1.65,
  narr_choice: 3.63,
  narr_A: 3.32,
  narr_B: 4.13,
  narr_final: 5.96,
};

// spoken — что произносится (для оценки длины), text — субтитр (карточки финала не субтитруются);
// mat — доля реплики, на которую приходится мат (голос глушится, 🤬 на рот)
type Item = { id: string; speaker: Speaker; spoken: string; text?: string; highlight?: string; gap?: number; mat?: readonly [number, number] };
type PlanScene = { id: SceneId; lead: number; tail: number; min: number; clips: ReadonlyArray<Item> };

const narr = (id: string, spoken: string, text?: string, gap?: number): Item => ({ id, speaker: 'narrator', spoken, text, gap });

const PLAN: ReadonlyArray<PlanScene> = [
  {
    id: 'cold',
    lead: 10,
    tail: 18,
    min: 0,
    clips: [
      {
        id: 'beks_cold',
        speaker: 'beks',
        spoken: 'Я старший. Старший по тарелкам.',
        text: 'Я старший. Старший по тарелкам.',
        highlight: 'Старший по тарелкам.',
        gap: 0,
      },
    ],
  },
  {
    id: 'sink',
    // Диктора нет: экспозицию даёт картинка (листок «Долг: тарелками» крупно). Пауза в начале и конце — чтобы листок успели прочитать
    lead: 24,
    tail: 30,
    min: 0,
    clips: [{ id: 'owner_sink', speaker: 'owner', spoken: 'Считаю по тарелкам. Смена — триста штук.', text: 'Считаю по тарелкам. Смена — триста штук.', highlight: 'триста штук.', gap: 0 }],
  },
  {
    id: 'gena',
    lead: 4,
    tail: 12,
    min: 0,
    clips: [
      {
        id: 'gena_stain',
        speaker: 'gena',
        spoken: 'Это тарелка или хрень?!',
        text: 'Это тарелка или [[хрень]]?!',
        mat: [0.68, 0.9],
        gap: 0,
      },
      { id: 'beks_stain', speaker: 'beks', spoken: 'Это называется «винтаж».', text: 'Это называется «винтаж».', highlight: '«винтаж».', gap: 12 },
    ],
  },
  {
    id: 'eduard',
    lead: 4,
    tail: 16,
    min: 0,
    clips: [
      { id: 'eduard_look', speaker: 'eduard', spoken: 'Я ничего не видел. Но в супе пена.', text: 'Я ничего не видел. Но в супе пена.', highlight: 'в супе пена.', gap: 0 },
      narr('narr_guest', 'В зал вошёл гость в плаще. Тот самый.', 'В зал вошёл гость в плаще. Тот самый.', 12),
    ],
  },
  {
    id: 'guest',
    lead: 4,
    tail: 18,
    min: 0,
    clips: [
      { ...narr('narr_inspector', 'В супе пена. Кто отвечает за посуду?', 'В супе пена. Кто отвечает за посуду?', 10), highlight: 'Кто отвечает за посуду?' },
      { id: 'beks_door', speaker: 'beks', spoken: 'Я просто мыл…', text: 'Я просто мыл…', gap: 16 },
    ],
  },
  {
    id: 'last',
    lead: 6,
    tail: 24,
    min: 0,
    clips: [
      narr('narr_choice', 'Правда стоит Бекса. Мойка стоит Кости.', 'Правда стоит Бекса. Мойка стоит Кости.', 0),
      narr('narr_A', 'А — сказать правду: старший на мойке', undefined, 10),
      narr('narr_B', 'Б — встать к мойке самому, а Бекса вывести в зал', undefined, 3),
      narr('narr_final', 'Что сделает Костя? Пиши А или Б и подпишись — узнаешь, что он решил', undefined, 5),
    ],
  },
];

export type PlacedClip = Item & { at: number; end: number; rate: number; onScreen: boolean; file?: string; matFrames?: readonly [number, number] };
export type Cue = { from: number; to: number; text: string; speaker: Speaker; highlight?: string };
export type Sfx = { file: string; at: number; volume: number; duration?: number; fade?: number };

function clipFrames(item: Item, rate: number): number {
  const seconds = VOICE_SECONDS[item.id];
  if (seconds) return Math.round((seconds * FPS) / rate);
  const cps = item.speaker === 'narrator' ? NARRATOR_CHARS_PER_SEC : CHARS_PER_SEC;
  return Math.max(24, Math.round((item.spoken.length / cps) * FPS));
}

const SUBTITLE_PAD = 6;

export function createTimeline() {
  const scenes: { id: SceneId; from: number; to: number }[] = [];
  const voice = {} as Record<SceneId, PlacedClip[]>;
  let start = 0;
  for (const scene of PLAN) {
    let cursor = scene.lead;
    const placed: PlacedClip[] = [];
    scene.clips.forEach((item, i) => {
      const rate = item.speaker === 'narrator' ? NARRATOR_RATE : VOICE_RATE;
      const at = i === 0 ? scene.lead + (item.gap ?? 0) : cursor + (item.gap ?? 8);
      const len = clipFrames(item, rate);
      const matFrames = item.mat ? ([at + Math.round(len * item.mat[0]) - 2, at + Math.round(len * item.mat[1]) + 4] as const) : undefined;
      placed.push({ ...item, at, end: at + len, rate, onScreen: item.speaker !== 'narrator', file: VOICE_FILES[item.id], matFrames });
      cursor = at + len;
    });
    voice[scene.id] = placed;
    const length = Math.max(scene.min, cursor + scene.tail);
    scenes.push({ id: scene.id, from: start, to: start + length });
    start += length;
  }

  const find = (scene: SceneId, id: string): PlacedClip => {
    const clip = voice[scene].find((c) => c.id === id);
    if (!clip) throw new Error(`Нет реплики ${id} в сцене ${scene}`);
    return clip;
  };
  const clipAt = (scene: SceneId, id: string) => find(scene, id).at;
  const clipEnd = (scene: SceneId, id: string) => find(scene, id).end;

  const subtitles = Object.fromEntries(
    scenes.map((s) => [
      s.id,
      voice[s.id]
        .filter((c) => c.text)
        .map((c): Cue => ({ from: c.at, to: Math.min(c.end + SUBTITLE_PAD, s.to - s.from), text: c.text ?? '', speaker: c.speaker, highlight: c.highlight })),
    ]),
  ) as Record<SceneId, Cue[]>;

  // Окна мата (кадры сцены) — для плашки 🤬
  const matSpans = (Object.keys(voice) as SceneId[]).flatMap((scene) =>
    voice[scene].filter((c) => c.matFrames).map((c) => ({ scene, from: c.matFrames?.[0] ?? 0, to: c.matFrames?.[1] ?? 0 })),
  );

  // События сцен
  const guestIn = clipAt('eduard', 'narr_guest'); // проверяющий входит в кадр
  const doorAt = 4; // в сцене 6 дверь мойки распахивается
  const choiceEnd = clipEnd('last', 'narr_choice');
  const last = {
    stopAt: choiceEnd + 2,
    forkAt: clipAt('last', 'narr_A') - 6,
    options: [
      { badge: 'А' as const, lines: ['Сказать правду:', 'старший', 'на мойке'], at: clipAt('last', 'narr_A') },
      { badge: 'Б' as const, lines: ['Встать к мойке', 'самому, а Бекса', 'вывести в зал'], at: clipAt('last', 'narr_B') },
      { badge: 'custom' as const, lines: ['Свой вариант —', 'в комментариях'], at: clipAt('last', 'narr_B') + 8 },
    ],
    finalText: 'Что сделает Костя? Пиши А или Б и подпишись — узнаешь, что он решил',
    finalAt: clipAt('last', 'narr_final'),
  };

  const sfx: Record<SceneId, Sfx[]> = {
    // Лавина тарелок с кадра 0
    cold: [{ file: 'plate_rattle_a.mp3', at: 0, volume: 0.6, duration: 60, fade: 20 }],
    sink: [{ file: 'card_pop_b.mp3', at: 20, volume: 0.4 }],
    gena: [{ file: 'plate_rattle_a.mp3', at: 2, volume: 0.3, duration: 30, fade: 10 }],
    // Звонок на входе — вместе с появлением гостя
    eduard: [
      { file: 'notify_ding_a.mp3', at: guestIn, volume: 0.5 },
      { file: 'whoosh_a.mp3', at: guestIn, volume: 0.3 },
    ],
    guest: [],
    last: [
      { file: 'whoosh_a.mp3', at: doorAt, volume: 0.4 },
      { file: 'chaevye_scratch_a.mp3', at: last.stopAt, volume: 0.9 },
      ...last.options.map((o) => ({ file: 'card_pop_b.mp3', at: o.at, volume: 0.7 })),
      { file: 'notify_ding_a.mp3', at: last.finalAt, volume: 0.7 },
    ],
  };

  // Отрезки речи персонажа (кадры сцены) — по ним двигается рот
  const speechSpans = (scene: SceneId, who: Speaker) => voice[scene].filter((c) => c.speaker === who && c.onScreen).map((c) => ({ from: c.at, to: c.end }));

  return {
    scenes,
    voice,
    subtitles,
    matSpans,
    sfx,
    total: scenes[scenes.length - 1].to,
    events: { guestIn, doorAt, last },
    clipAt,
    speechSpans,
  };
}

export type Timeline = ReturnType<typeof createTimeline>;
export const TIMELINE = createTimeline();

// Мат: «мяу» пониженного тона вместо слова (общее правило серий 2–8)
export const CENSOR_MEOW = 'meow_a.mp3';
export const CENSOR_VOLUME = 0.9;
export const CENSOR_TONE = 0.6;
export const MEOW_FRAMES = 15;
