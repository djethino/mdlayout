// The format of a Markdownazol document (`format:` of its front matter, `src/lib/doc/settings.ts`), in VS Code's preview:
//   - `a4`, `letter` (`landscape` swaps them): the page's width, as Markdownazol draws the sheet (794 and 816 px);
//   - `slides 16:9` (4:3, 21:9, 1:1): each slide framed at its ratio, with its background, as the Present mode shows it
//     (`Presenter.svelte`). A document is cut at each `---slide …---` marker, or, without any, at each heading of level
//     1 or 2 (`slidesOf` of `slides.ts`). A marker's background: `bg=solid:#1e293b`, `bg=gradient:#4f46e5,#ec4899,135`,
//     `bg=image:media/back.jpg,cover`; a doubtful value (not a color, a path that leaves the folder) is ignored.
// ⚠ Changed on purpose: Present cuts what does not fit in its slide (and says so); the preview is a text that scrolls,
// so a slide with more than its frame grows, and nothing is hidden.

/** Widths of the sheets, in CSS pixels at 96 dpi (`PAPERS` of `settings.ts`). */
const PAPERS = { a4: { width: 794, height: 1123 }, letter: { width: 816, height: 1056 } };
const RATIOS = ['16:9', '4:3', '21:9', '1:1'];
/** A slide marker's line, its attributes captured. */
export const SLIDE_LINE = /^---slide(?:[ \t]+([^\n]*?))?---[ \t]*$/;
const COLOR = /^(#[0-9a-f]{3,8}|[a-z]{3,20})$/i;

/** The format a front matter gives: `{ kind: 'paper', width }`, `{ kind: 'slides', ratio }`, or null (free, absent). */
export function formatOf(frontMatter) {
  for (const line of String(frontMatter ?? '').split(/\r?\n/)) {
    const found = line.match(/^format[ \t]*:[ \t]*(.*?)[ \t]*$/);
    if (!found) continue;
    const [word, extra = ''] = found[1].replace(/^(["'])(.*)\1$/, '$2').toLowerCase().split(/\s+/);
    if (PAPERS[word]) return { kind: 'paper', width: extra === 'landscape' ? PAPERS[word].height : PAPERS[word].width };
    if (word === 'slides') return { kind: 'slides', ratio: RATIOS.includes(extra) ? extra : '16:9' };
    return null;
  }
  return null;
}

/** A marker's background as CSS, or '' (`backgroundOf` of `slides.ts`; an image path also stays plain text in CSS). */
export function backgroundCss(attributes) {
  const bg = attributes?.match(/(?:^|\s)bg=([^\s]+)/)?.[1];
  if (!bg) return '';
  const [kind, value = ''] = bg.split(/:(.*)/s);
  if (kind === 'solid' && COLOR.test(value)) return `background:${value}`;
  if (kind === 'gradient') {
    const [from, to, angle = '135'] = value.split(',');
    if (COLOR.test(from ?? '') && COLOR.test(to ?? '') && /^\d{1,3}$/.test(angle)) return `background:linear-gradient(${angle}deg, ${from}, ${to})`;
  }
  if (kind === 'image') {
    const [src, fit = 'cover'] = value.split(',');
    const inside = src && !/^[a-z]+:/i.test(src) && !src.startsWith('/') && !src.split(/[\\/]/).includes('..');
    // Only what a path needs: nothing that could close the `url("…")` or the declaration.
    if (inside && /^[\p{L}\p{N} ._/%-]+$/u.test(src)) return `background:center / ${fit === 'contain' ? 'contain' : 'cover'} no-repeat url("${encodeURI(src)}")`;
  }
  return '';
}

/**
 * Groups a document's top-level tokens into slides (`mdr_slide_frame_open` … `_close`). `markers`: the document has
 * `---slide…---` lines (the `mdr_slide` tokens, which carry their attributes). Layout blocks and fences are single
 * tokens: a heading inside them never starts a slide.
 */
export function frameSlides(state, ratio) {
  const tokens = state.tokens;
  const marked = tokens.some((token) => token.type === 'mdr_slide' && token.level === 0);
  const out = [];
  const [w, h] = ratio.split(':').map(Number);
  let current = [];
  let style = '';
  const flush = () => {
    const seen = current.some((token) => token.type !== 'front_matter');
    if (!seen && !style) return void out.push(...current), (current = []);
    const lead = current.filter((token) => token.type === 'front_matter');
    const rest = current.filter((token) => token.type !== 'front_matter');
    const open = Object.assign(new state.Token('mdr_slide_frame_open', 'section', 1), { block: true, meta: { ratio: `${w} / ${h}`, style } });
    out.push(...lead, open, ...rest, Object.assign(new state.Token('mdr_slide_frame_close', 'section', -1), { block: true }));
    current = [];
  };
  for (const token of tokens) {
    if (token.level === 0 && token.type === 'mdr_slide') {
      flush();
      style = backgroundCss(token.meta?.attributes);
      continue;
    }
    const heading = !marked && token.level === 0 && token.type === 'heading_open' && (token.tag === 'h1' || token.tag === 'h2');
    if (heading && current.some((one) => one.type !== 'front_matter')) {
      flush();
      style = '';
    }
    current.push(token);
  }
  flush();
  state.tokens = out;
}
