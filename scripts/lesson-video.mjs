/**
 * The "Watch first" player at the top of a lesson, shared by every course page builder.
 *
 * Lesson videos are made by scripts/build-lesson-videos.mjs; `--web` writes small web copies
 * into videos/lessons/web/ (<course>-<lesson>.<lang>.mp4, .jpg poster, .vtt captions) and lists
 * them in videos/lessons/web/<course>.json. A lesson with no entry gets no player.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'videos', 'lessons', 'web');
const LABEL = {
  en: { title: 'Watch first', note: '1 minute · no sound needed', aria: 'Lesson video' },
  ar: { title: 'شاهد أولًا', note: 'دقيقة واحدة · لا يحتاج إلى صوت', aria: 'فيديو الدرس' },
};
const manifests = new Map();
function manifest(course) {
  if (!manifests.has(course)) manifests.set(course, JSON.parse(fs.readFileSync(path.join(WEB, `${course}.json`), 'utf8')).lessons || {});
  return manifests.get(course);
}

/** Returns the player for lesson `num` of `course`, or '' when that lesson has no video in `lang`. */
export function lessonVideoHtml(course, num, lang, base = '../videos/lessons/web/') {
  const entry = manifest(course)[num];
  if (!entry || !entry.includes(lang)) return '';
  const f = `${base}${course}-${num}.${lang}`, l = LABEL[lang];
  return `<figure class="lesson-video">
  <figcaption><strong>▶ ${l.title}</strong> · ${l.note}</figcaption>
  <video controls preload="none" playsinline poster="${f}.jpg" aria-label="${l.aria}"><source src="${f}.mp4" type="video/mp4"><track kind="captions" srclang="${lang}" src="${f}.vtt"></video>
</figure>`;
}

export const LESSON_VIDEO_CSS = `
/* Lesson video (scripts/lesson-video.mjs) */
.lesson-video{margin:1.2rem 0 1.8rem;max-width:400px}
.lesson-video video{display:block;width:100%;height:auto;aspect-ratio:4/5;border-radius:14px;background:#131519;
  border:1px solid var(--line,#e4e0d8);box-shadow:0 10px 30px rgba(20,20,30,.12)}
.lesson-video figcaption{margin-bottom:.5rem;font-size:.9rem;color:var(--muted,#5c6470)}
@media print{.lesson-video{display:none}}
`;
