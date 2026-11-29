// Серия 8 «Старший» — тайминг по сценарию 01_SCRIPTS/ep08_starshij.md (30 FPS).
// Шесть сцен, одна версия для 16:9 и 9:16. Озвучки пока нет (05_VOICE/ep08/starshij): длина реплики оценивается по тексту.
// Когда файлы появятся — вписать их в VOICE_FILES (id → имя файла в public/audio/ep08) и длины в VOICE_SECONDS.
// Казино на экране не показывается: слово «казино» везде заменено на 🤬 и «мяу».

export const EP08 = { episode: 8, title: 'Старший', ladderStep: 0 } as const;
export const FPS = 30;
export const IDEA_CREDIT = 'идея: qqebo';

export const VOICE_RATE = 1.2;
export const NARRATOR_RATE = 1.5;
const CHARS_PER_SEC = 16.5; // речь героя при VOICE_RATE
const NARRATOR_CHARS_PER_SEC = 21; // диктор при NARRATOR_RATE

export type SceneId = 'cold' | 'morning' | 'cash' | 'pass' | 'guest' | 'last';
export type Speaker = 'kostya' | 'eduard' | 'beks' | 'gena' | 'owner' | 'narrator';

// id реплики → файл озвучки и длина в секундах (пока пусто: звука в рендере нет, длина — по тексту)
export const VOICE_FILES: Record<string, string> = {
  beks_cold: 's01_01_beks.mp3',
  narr_morning: 'narr_sc02_druzhba.mp3',
  kostya_morning: 's02_01_kostya.mp3',
  owner_cash: 's03_01_margarita.mp3',
  beks_cash: 's03_02_beks.mp3',
  eduard_pass: 's04_01_eduard.mp3',
  gena_pass: 's04_02_gena.mp3',
  narr_note: 'narr_sc05_zapiska.mp3',
  narr_inspector: 'narr_sc05_proverka.mp3',
  beks_pls: 's06_01_beks.mp3',
  narr_choice: 'narr_sc06_pravda.mp3',
  narr_A: 'narr_karta_A.mp3',
  narr_B: 'narr_karta_B.mp3',
  narr_svoy: 'narr_karta_svoy.mp3',
  narr_final: 'narr_karta_final.mp3',
};
// Длины измерены ffprobe по файлам из 05_VOICE/ep08/starshij (основные дубли)
export const VOICE_SECONDS: Record<string, number> = {
  beks_cold: 3.63,
  narr_morning: 8.12,
  kostya_morning: 2.85,
  owner_cash: 3.32,
  beks_cash: 3.32,
  eduard_pass: 4.21,
  gena_pass: 4.44,
  narr_note: 4.52,
  narr_inspector: 2.85,
  beks_pls: 2.51,
  narr_choice: 4.21,
  narr_A: 3.24,
  narr_B: 3.97,
  narr_svoy: 2.04,
  narr_final: 6.11,
};

// spoken — что произносится (для оценки длины), text — субтитр (карточки финала не субтитруются);
// mat — доля реплики, на которую приходится мат (голос глушится, 🤬 на рот)
type Item = { id: string; speaker: Speaker; spoken: string; text?: string; highlight?: string; gap?: number; mat?: readonly [number, number] };
type PlanScene = { id: SceneId; lead: number; tail: number; min: number; clips: ReadonlyArray<Item> };

const narr = (id: string, spoken: string, text?: string, gap?: number): Item => ({ id, speaker: 'narrator', spoken, text, gap });

const PLAN: ReadonlyArray<PlanScene> = [
  {
    id: 'cold',
    lead: 12,
    tail: 6,
    min: 0,
    clips: [
      {
        id: 'beks_cold',
        speaker: 'beks',
        spoken: 'Это не проигрыш. Это инвестиция в казино.',
        text: 'Это не проигрыш. Это инвестиция в [[казино]].',
        mat: [0.855, 0.955],
        gap: 0,
      },
    ],
  },
  {
    id: 'morning',
    lead: 4,
    tail: 4,
    min: 0,
    clips: [
      narr('narr_morning', 'Вы выбрали дружбу. Костя отдал конверт Бексу, Бекс стал старшим. Утром конверт был пуст.', 'Вы выбрали дружбу. Костя отдал конверт Бексу, Бекс стал старшим. Утром конверт был пуст.', 0),
      { id: 'kostya_morning', speaker: 'kostya', spoken: 'Я отдавал на жизнь. Не на это.', text: 'Я отдавал на жизнь. Не на это.', gap: 4 },
    ],
  },
  {
    id: 'cash',
    lead: 4,
    tail: 4,
    min: 0,
    clips: [
      { id: 'owner_cash', speaker: 'owner', spoken: 'Старший, сдай кассу. Четыре тысячи сто.', text: 'Старший, сдай кассу. Четыре тысячи сто.', gap: 0 },
      { id: 'beks_cash', speaker: 'beks', spoken: 'Завтра. Они сейчас в обороте.', text: 'Завтра. Они сейчас… в обороте.', highlight: 'в обороте.', gap: 6 },
    ],
  },
  {
    id: 'pass',
    lead: 4,
    tail: 4,
    min: 0,
    clips: [
      { id: 'eduard_pass', speaker: 'eduard', spoken: 'Я ничего не видел. Но конверт худеет быстрее меня.', text: 'Я ничего не видел. Но конверт худеет быстрее меня.', highlight: 'худеет быстрее меня.', gap: 0 },
      {
        id: 'gena_pass',
        speaker: 'gena',
        spoken: 'Старший! К раздаче! Ты где пропадал, дрянь?!',
        text: 'Старший! К раздаче! Ты где пропадал, [[дрянь]]?!',
        mat: [0.73, 0.93],
        gap: 4,
      },
    ],
  },
  {
    id: 'guest',
    lead: 4,
    tail: 4,
    min: 0,
    clips: [
      narr('narr_note', 'Гость достал записку: «Не ешьте рыбу». Его почерк.', 'Гость достал записку: «Не ешьте рыбу». Его почерк.', 6),
      { ...narr('narr_inspector', 'Я проверяющий. Кто здесь старший?', 'Я проверяющий. Кто здесь старший?', 6), highlight: 'Кто здесь старший?' },
    ],
  },
  {
    id: 'last',
    lead: 6,
    tail: 24,
    min: 0,
    clips: [
      { id: 'beks_pls', speaker: 'beks', spoken: 'Костя… ну пожалуйста.', text: 'Костя… ну пожалуйста.', gap: 0 },
      narr('narr_choice', 'Правда стоит дружбы. Молчание стоит кассы.', 'Правда стоит дружбы. Молчание стоит кассы.', 8),
      narr('narr_A', 'А — рассказать хозяйке правду про конверт', undefined, 30),
      narr('narr_B', 'Б — дать Бексу шанс: пусть отработает долг', undefined, 3),
      narr('narr_svoy', 'Свой вариант — в комментариях', undefined, 3),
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
  const clipMid = (scene: SceneId, id: string) => Math.round((clipAt(scene, id) + clipEnd(scene, id)) / 2);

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
  const hideAt = clipMid('cash', 'owner_cash'); // Бекс прячет конверт за спину
  const guestIn = 4; // проверяющий входит в кадр
  const guestNote = clipAt('guest', 'narr_note'); // на столе появляется записка
  const choiceEnd = clipEnd('last', 'narr_choice');
  const last = {
    stopAt: choiceEnd + 3,
    closeUpAt: choiceEnd + 16,
    forkAt: clipAt('last', 'narr_A') - 6,
    options: [
      { badge: 'А' as const, lines: ['Рассказать', 'хозяйке правду', 'про конверт'], at: clipAt('last', 'narr_A') },
      { badge: 'Б' as const, lines: ['Дать Бексу шанс:', 'пусть отработает', 'долг'], at: clipAt('last', 'narr_B') },
      { badge: 'custom' as const, lines: ['Свой вариант —', 'в комментариях'], at: clipAt('last', 'narr_svoy') },
    ],
    finalText: 'Что сделает Костя? Пиши А или Б и подпишись — узнаешь, что он решил',
    finalAt: clipAt('last', 'narr_final'),
  };

  const sfx: Record<SceneId, Sfx[]> = {
    // Короткий акцент: конверт падает на стойку
    cold: [{ file: 'card_pop_b.mp3', at: 2, volume: 0.5 }],
    morning: [{ file: 'card_pop_b.mp3', at: 24, volume: 0.5 }],
    cash: [
      { file: 'cash_register_a.mp3', at: 4, volume: 0.35, duration: 40, fade: 10 },
      { file: 'whoosh_a.mp3', at: hideAt, volume: 0.4 },
    ],
    pass: [{ file: 'plate_rattle_a.mp3', at: 6, volume: 0.4, duration: 40, fade: 10 }],
    guest: [
      { file: 'whoosh_a.mp3', at: guestIn, volume: 0.4 },
      { file: 'notify_ding_a.mp3', at: guestNote, volume: 0.5 },
    ],
    last: [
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
    events: { hideAt, guestIn, guestNote, last },
    clipAt,
    speechSpans,
  };
}

export type Timeline = ReturnType<typeof createTimeline>;
export const TIMELINE = createTimeline();

// Мат: «мяу» пониженного тона вместо слова (общее правило серий 2–7)
export const CENSOR_MEOW = 'meow_a.mp3';
export const CENSOR_VOLUME = 0.9;
export const CENSOR_TONE = 0.6;
export const MEOW_FRAMES = 15;
