// What Markdownazol writes in a document and reads back, drawn in VS Code's preview the way Markdownazol draws it:
//   - highlight `==text==` → `<mark>` (Obsidian, MkDocs `pymdownx.mark`, Hugo `extras.mark`); `\==` stays text;
//   - a written heading anchor `## Title {#name}`: the heading's id, and the text without it (kramdown, Hugo, MkDocs
//     `attr_list`, Pandoc, mdBook);
//   - tight definition lists: a term line, then `: definition` lines, in one paragraph (Pandoc, kramdown, MkDocs
//     `def_list`, GitLab); paragraphs of that shape that follow each other make one list;
//   - Obsidian's wiki links: `[[A page|its text]]` → a link to `A page.md`, `![[photo.png|300]]` → an image 300 px wide,
//     `![[A note]]` → a link to it (the note is not copied in). `[[toc]]` and `[[_TOC_]]` are not links.
// The rules are the application's (`src/lib/doc/deflist.ts`, `wiki.ts`, `anchors.ts`, `markdown.ts`): a change there
// is reported here, and the tests compare both renderings.

/** `{#name}` at the end of a heading, with possible classes or attributes after the name (`anchors.ts`). */
export const WRITTEN_ANCHOR = /\s*\{#([^\s}]+)[^}]*\}\s*$/u;
/** A definition line: `:` at the start of the line, then at least one space (`deflist.ts`). */
const DEF_LINE = /^:[ \t]+(.*)$/;
/** A wiki link: `!` of an embed, the target, then `|` and the alias (`wiki.ts`). */
const WIKI = /^(!?)\[\[([^[\]|\n]+?)(?:\|([^[\]\n]*))?\]\]/;
const NOT_LINKS = /^(toc|_toc_)$/i;
const IMAGE = /\.(png|jpe?g|gif|webp|svg|avif|bmp)$/i;

/** A heading's anchor as GitHub and Markdownazol compute the part after `#` of a wiki link (`wiki.ts`). */
const headingAnchor = (heading) =>
  heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s/g, '-');

/** The standard address of a wiki target: `A page` → `A%20page.md`, `A page#A title` → `A%20page.md#a-title`. */
export function wikiHref(target) {
  const hash = target.indexOf('#');
  const page = (hash < 0 ? target : target.slice(0, hash)).trim();
  const heading = hash < 0 ? '' : target.slice(hash + 1).replace(/^\^/, '');
  const file = page ? (/\.[a-z0-9]{1,5}$/i.test(page) ? page : `${page}.md`) : '';
  return `${file.split('/').map(encodeURIComponent).join('/')}${heading ? `#${headingAnchor(heading)}` : ''}`;
}

/** The width of an embedded image (`|300`, `|300x200`); null: what follows `|` is not one. */
const embedWidth = (size) => {
  const found = size?.trim().match(/^(\d+)(?:x\d+)?$/);
  return found ? Number(found[1]) : null;
};

/** A paragraph's source as a term and its definitions, or null (`deflistOf` of `deflist.ts`). */
export function deflistOf(source) {
  const lines = source.replace(/\r\n?/g, '\n').replace(/\n+$/, '').split('\n');
  if (lines.length < 2) return null;
  const term = lines[0];
  if (!term.trim() || DEF_LINE.test(term) || /^[ \t]/.test(term)) return null;
  const descs = [];
  for (const line of lines.slice(1)) {
    const found = line.match(DEF_LINE);
    if (!found) return null;
    descs.push(found[1].trimEnd());
  }
  return { term, descs };
}

export function markdownItExtras(md) {
  const escape = md.utils.escapeHtml;

  // ── Highlight: `==text==`, its text read as Markdown ─────────
  function highlightRule(state, silent) {
    const start = state.pos;
    const src = state.src;
    if (src.charCodeAt(start) !== 0x3d /* = */ || src.charCodeAt(start + 1) !== 0x3d || src.charCodeAt(start + 2) === 0x3d) return false;
    const end = src.indexOf('==', start + 2);
    if (end < 0 || end > state.posMax - 2) return false;
    const inside = src.slice(start + 2, end);
    if (!inside || /^\s|\s$/.test(inside) || inside.includes('\n\n')) return false;
    if (!silent) {
      state.push('mdr_mark_open', 'mark', 1);
      const max = state.posMax;
      state.pos = start + 2;
      state.posMax = end;
      state.md.inline.tokenize(state);
      state.posMax = max;
      state.push('mdr_mark_close', 'mark', -1);
    }
    state.pos = end + 2;
    return true;
  }

  // ── Wiki links ────────────────────────────────────────────────
  function wikiRule(state, silent) {
    const at = state.pos;
    const first = state.src.charCodeAt(at);
    if (first !== 0x5b /* [ */ && first !== 0x21 /* ! */) return false;
    const found = state.src.slice(at, state.posMax).match(WIKI);
    if (!found) return false;
    const target = found[2].trim();
    if (!target || NOT_LINKS.test(target)) return false;
    if (!silent) {
      const alias = found[3] === undefined ? null : found[3];
      const embed = found[1] === '!';
      state.push('mdr_wiki', embed && IMAGE.test(target) ? 'img' : 'a', 0).meta = { target, alias, embed };
    }
    state.pos = at + found[0].length;
    return true;
  }

  // ── Definition lists: paragraphs of the tight shape, before the inline phase ──
  function deflistRule(state) {
    if (state.inlineMode) return;
    const tokens = state.tokens;
    const out = [];
    for (let i = 0; i < tokens.length; i++) {
      const groups = [];
      let j = i;
      while (tokens[j]?.type === 'paragraph_open' && tokens[j + 1]?.type === 'inline' && tokens[j + 2]?.type === 'paragraph_close' && tokens[j].level === tokens[i].level) {
        const group = deflistOf(tokens[j + 1].content);
        if (!group) break;
        groups.push({ group, open: tokens[j] });
        j += 3;
      }
      if (!groups.length) {
        out.push(tokens[i]);
        continue;
      }
      const level = tokens[i].level;
      const make = (type, tag, nesting, extra = {}) => Object.assign(new state.Token(type, tag, nesting), { block: true, level, ...extra });
      const list = make('mdr_dl_open', 'dl', 1, { map: [groups[0].open.map?.[0], groups.at(-1).open.map?.[1]] });
      list.attrSet('class', 'deflist');
      out.push(list);
      for (const { group } of groups) {
        for (const [tag, text] of [['dt', group.term], ...group.descs.map((desc) => ['dd', desc])]) {
          out.push(make(`mdr_${tag}_open`, tag, 1, { level: level + 1 }));
          out.push(Object.assign(new state.Token('inline', '', 0), { content: text, children: [], level: level + 2 }));
          out.push(make(`mdr_${tag}_close`, tag, -1, { level: level + 1 }));
        }
      }
      out.push(make('mdr_dl_close', 'dl', -1));
      i = j - 1;
    }
    state.tokens = out;
  }

  // ── Written heading anchors: off the text, onto the heading ──
  function headingIdRule(state) {
    const tokens = state.tokens;
    for (let i = 0; i < tokens.length - 1; i++) {
      if (tokens[i].type !== 'heading_open' || tokens[i + 1].type !== 'inline') continue;
      const inline = tokens[i + 1];
      const last = inline.children?.at(-1);
      const found = last?.type === 'text' && last.content.match(WRITTEN_ANCHOR);
      if (!found) continue;
      last.content = last.content.slice(0, found.index);
      inline.content = inline.content.replace(WRITTEN_ANCHOR, '');
      if (!last.content && inline.children.length > 1) inline.children.pop();
      tokens[i].attrSet('id', found[1]);
      tokens[i].meta = { ...(tokens[i].meta ?? {}), writtenId: found[1] };
    }
  }

  md.inline.ruler.before('emphasis', 'mdr_highlight', highlightRule);
  // Before `link`, and before mdlayout's styled spans (`[text]{hints}`): `[[A page]]` is not a bracket of text.
  md.inline.ruler.before('link', 'mdr_wiki', wikiRule);
  md.core.ruler.before('inline', 'mdr_deflists', deflistRule);
  md.core.ruler.after('inline', 'mdr_heading_ids', headingIdRule);

  const rules = md.renderer.rules;
  rules.mdr_wiki = (tokens, idx) => {
    const { target, alias, embed } = tokens[idx].meta;
    const href = wikiHref(target);
    const safe = md.validateLink(href) ? escape(href) : '#';
    if (tokens[idx].tag === 'img') {
      const width = embedWidth(alias);
      return `<img src="${safe}" alt="" data-wiki="${escape(alias ?? '')}"${width === null ? '' : ` width="${width}"`}>`;
    }
    const kind = embed ? 'embed' : 'link';
    return `<a href="${safe}" class="wiki ${kind}" data-wiki="${kind}" data-target="${escape(target)}">${escape(alias || target)}</a>`;
  };
  // 🔴 VS Code gives every heading the id of its own slug, then calls the rule that was there before its own: the
  // written anchor is put back there, so a link to `#name` leads to its heading.
  const headingOpen = rules.heading_open;
  rules.heading_open = (tokens, idx, options, env, self) => {
    const written = tokens[idx].meta?.writtenId;
    if (written) tokens[idx].attrSet('id', written);
    return headingOpen ? headingOpen(tokens, idx, options, env, self) : self.renderToken(tokens, idx, options);
  };
}

export default markdownItExtras;
