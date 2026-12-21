// ── remark Plugin Adapter ─────────────────────────────────────────────
// Adapter for remark (unified 10+): Docusaurus, Astro, Gatsby, MDX, and any unified pipeline. The whole mdlayout
// syntax, as with markdown-it:
//   - ::::canvas{hints} ... ::::   → spatial canvas blocks
//   - ::::page{hints} ... ::::     → free pages (frames, shapes, layers)
//   - ![alt](url){hints}           → images with layout hints
//   - !video(url){hints}           → video embeds
//   - !audio(url){hints}           → audio embeds
//   - [text]{hints}                → inline styled spans
//   - a paragraph or heading ending with {align:center} (left, right, justify)
//   - GFM tables (with remark-gfm) with merged cells (`>`, `^`) and cell styles (`{bg:…}`)
//
// Usage:
//   import { unified } from 'unified';
//   import remarkParse from 'remark-parse';
//   import remarkGfm from 'remark-gfm';
//   import remarkRehype from 'remark-rehype';
//   import rehypeStringify from 'rehype-stringify';
//   import { remarkMdLayout } from '@asymptomatik/mdlayout/remark';
//   const html = String(await unified().use(remarkParse).use(remarkGfm).use(remarkMdLayout)
//     .use(remarkRehype).use(rehypeStringify).process(source));
// and add the stylesheets once to the page: generateBaseCSS() and generatePageCSS().
//
// How it works: the tree that remark builds is kept; only the nodes that carry mdlayout are replaced. Their source is
// read again from the file (node positions), given to mdlayout's own parsers and renderer, and the result comes back
// as mdast nodes that say which HTML element they become (`data.hName`, `data.hProperties`, as remark-rehype and MDX
// read them): no raw HTML node, so it works where raw HTML is refused (MDX). The Markdown inside a block, a frame, a
// styled span or a cell is parsed by the host processor itself (its plugins: GFM, math, MDX…).
//
// With remark-directive (same `:::` syntax): a `::::canvas` or `::::page` read as a container directive is taken
// whole from its source, like any other node; the other directives (`:::note`, Docusaurus admonitions) are left
// alone. Use remarkMdLayout after remark-directive in the plugin list.
//
// Zero external dependencies (remark is the host, never imported here). Hint values are made safe by the resolver
// (`safeCssValue`), as in every other renderer of mdlayout.

import { parseCanvas } from '../parser/canvas-parser.js';
import { parseMedia } from '../parser/media-parser.js';
import { parseInlineStyled } from '../parser/inline-parser.js';
import { renderToHTML } from '../renderer/html-renderer.js';
import { parsePages } from '../page/page.js';
import { renderPage } from '../page/render.js';
import { cellHint, inkOn, markOf, spansOf } from '../table/table.js';

const CANVAS_OPEN = /^::::canvas(\{[^}]*\})?/;
const PAGE_OPEN = /^::::page(?:\{[^\n]*\})?[ \t]*$/;
const BLOCK_CLOSE = /^::::\s*$/;
// Anywhere in a paragraph (the markdown-it rules read them at the cursor; here the paragraph's source is scanned).
const INLINE = /!\[[^\]]*\]\([^)]+\)\{[^}]*\}|!video\([^)]+\)(?:\{[^}]*\})?|!audio\([^)]+\)(?:\{[^}]*\})?|(?<!!)\[[^\]]+\]\{[^}]*\}/g;
const ALIGN = /[ \t]*\{align:(left|center|right|justify)\}[ \t]*$/;
// A token stands in the paragraph while remark parses it: private-use characters, which no Markdown construct reads.
const TOKEN = /\uE000(\d+)\uE001/g;
const BODY = /^<!--mdl:(\d+)-->$/;
const VOID = new Set(['img', 'source', 'br', 'hr', 'stop', 'path']);

/**
 * The remark plugin (`.use(remarkMdLayout, options)`).
 *
 * @param {{ includeLabels?: boolean, blockHeights?: Object.<string, number>, embeds?: boolean }} [options]
 *   `embeds: false` : a video page (YouTube, Vimeo, Dailymotion) becomes a link instead of a frame.
 */
export function remarkMdLayout(options = {}) {
  const includeLabels = options.includeLabels !== false;
  const embeds = options.embeds !== false;
  // eslint-disable-next-line @typescript-eslint/no-this-alias
  const processor = this;

  /** Parses Markdown with the host processor; the document's link definitions come along. */
  function parse(text, definitions) {
    return processor.parse(definitions ? `${text}\n\n${definitions}` : text);
  }

  /** Transforms `tree`, whose positions point into `source`. */
  function transform(tree, source, definitions) {
    const slice = (node) => (node.position && node.position.start.offset != null ? source.slice(node.position.start.offset, node.position.end.offset) : null);

    /** Rendered HTML (mdlayout's renderer) → mdast nodes; a `<!--mdl:N-->` comment is replaced by `bodies[N]`. */
    function nodesOf(html, bodies) {
      return fromHtml(html, (index) => bodies[index]);
    }

    /** A body of Markdown (block or inline) parsed by the host and transformed in its turn. */
    function blockBody(text) {
      const root = parse(text, definitions);
      transform(root, text, definitions);
      return root.children.filter((node) => node.type !== 'definition');
    }
    function inlineBody(text) {
      const nodes = blockBody(text);
      return nodes.length === 1 && nodes[0].type === 'paragraph' ? nodes[0].children : nodes;
    }

    function renderBlock(raw) {
      const bodies = [];
      const renderMarkdown = (text) => `<!--mdl:${bodies.push(blockBody(text)) - 1}-->`;
      try {
        if (CANVAS_OPEN.test(raw)) {
          const canvas = parseCanvas(raw)[0];
          if (!canvas) return null;
          return nodesOf(renderToHTML(canvas, { includeLabels, embeds, blockHeights: options.blockHeights, renderMarkdown }), bodies);
        }
        const page = parsePages(raw.endsWith('\n') ? raw : `${raw}\n`)[0];
        if (!page) return null;
        return nodesOf(renderPage(page, { renderMarkdown }), bodies);
      } catch (err) {
        // Said in the page, not only in the console: the layout is not drawn, the reader sees why and the text itself.
        const message = String((err && err.message) || err).replace(/^\[mdlayout:[^\]]*\]\s*/, '');
        console.error('[mdlayout:remark] block parse error:', message);
        return [
          element('div', { className: ['mdl-error'], role: 'note' }, [
            element('p', { className: ['mdl-error__why'] }, [{ type: 'text', value: message }]),
            element('pre', { className: ['mdl-error__source'] }, [{ type: 'text', value: raw }]),
          ]),
        ];
      }
    }

    /** The source lines from `start` to the `::::` that closes the block, or -1 when it never closes. */
    function closeOffset(start) {
      let at = start;
      let fence = false;
      at = source.indexOf('\n', at);
      while (at >= 0 && at < source.length) {
        const next = source.indexOf('\n', at + 1);
        const line = source.slice(at + 1, next < 0 ? source.length : next).replace(/\r$/, '');
        const text = line.replace(/^[ \t]{0,3}/, '');
        if (/^(```|~~~)/.test(text)) fence = !fence;
        if (!fence && BLOCK_CLOSE.test(text)) return next < 0 ? source.length : next;
        if (next < 0) return -1;
        at = next;
      }
      return -1;
    }

    /** `::::canvas` and `::::page` among the children of `parent`. */
    function blocks(parent) {
      const children = parent.children;
      for (let i = 0; i < children.length; i++) {
        const node = children[i];
        const start = node.position?.start.offset;
        if (start == null || (node.position.start.column ?? 1) > 4) continue;
        const lineEnd = source.indexOf('\n', start);
        const first = source.slice(start, lineEnd < 0 ? source.length : lineEnd).replace(/\r$/, '');
        if (!CANVAS_OPEN.test(first) && !PAGE_OPEN.test(first)) continue;
        const end = closeOffset(start);
        // Never closed: left as it is (it shows as text).
        if (end < 0) continue;
        let last = i;
        while (last + 1 < children.length && children[last + 1].position && children[last + 1].position.start.offset < end) last++;
        // A node that runs past the block's end (an unclosed fence inside it): not ours to cut; left as text.
        if (children[last].position.end.offset > end + 1) continue;
        const replaced = renderBlock(source.slice(start, end));
        if (!replaced) continue;
        children.splice(i, last - i + 1, ...replaced);
        i += replaced.length - 1;
      }
    }

    /** A paragraph or a heading whose source has mdlayout inline syntax or an alignment hint. */
    function phrasing(node) {
      const raw = slice(node);
      if (raw == null) return;
      let text = raw;
      if (node.type === 'heading') {
        if (/^ {0,3}#/.test(text)) text = text.replace(/^ {0,3}#{1,6}[ \t]*/, '').replace(/[ \t]+#+[ \t]*$/, '');
        else text = text.replace(/\n[^\n]*$/, ''); // Setext: its underline goes.
      }
      const align = text.match(ALIGN);
      if (align) text = text.slice(0, align.index);
      const code = codeSpans(text);
      const tokens = [];
      const replaced = text.replace(INLINE, (match, offset) => {
        if (code.some(([from, to]) => offset >= from && offset < to)) return match;
        return `\uE000${tokens.push(match) - 1}\uE001`;
      });
      if (!align && !tokens.length) return;
      const parsed = parse(replaced, definitions).children.filter((child) => child.type !== 'definition');
      if (parsed.length !== 1 || parsed[0].type !== 'paragraph') return; // Read differently once rewritten: kept.
      if (align) addStyle(node, `text-align:${align[1]}`);
      node.children = expand(parsed[0].children, tokens);
    }

    /** Text nodes that hold tokens are split; each token becomes its rendered mdlayout node. */
    function expand(nodes, tokens) {
      const out = [];
      for (const node of nodes) {
        if (node.type === 'text' && /\uE000\d+\uE001/.test(node.value)) {
          let at = 0;
          for (const match of node.value.matchAll(TOKEN)) {
            if (match.index > at) out.push({ type: 'text', value: node.value.slice(at, match.index) });
            out.push(...inline(tokens[Number(match[1])], nodes.length === 1 && node.value.trim() === match[0]));
            at = match.index + match[0].length;
          }
          if (at < node.value.length) out.push({ type: 'text', value: node.value.slice(at) });
        } else {
          if (node.children) node.children = expand(node.children, tokens);
          out.push(node);
        }
      }
      return out;
    }

    /** One inline mdlayout construct (media or styled span), rendered; a media among other text is a span, not a figure. */
    function inline(raw, alone) {
      if (raw.startsWith('!')) {
        const media = parseMedia(raw);
        return media ? nodesOf(renderToHTML(media, { includeLabels, embeds, inline: !alone }), []) : [{ type: 'text', value: raw }];
      }
      const { nodes } = parseInlineStyled(raw);
      if (!nodes.length) return [{ type: 'text', value: raw }];
      const bodies = [];
      const html = renderToHTML(nodes[0], { renderMarkdown: (text) => `<!--mdl:${bodies.push(inlineBody(text)) - 1}-->` });
      return nodesOf(html, bodies);
    }

    /** A GFM table with cell hints or merges becomes the table mdlayout draws. */
    function table(node) {
      const rows = node.children.map((row) =>
        row.children.map((cell) => {
          const raw = slice(cell);
          return { cell, content: raw == null ? null : raw.replace(/^\s*\|?/, '').replace(/\|?\s*$/, '').trim() };
        }),
      );
      if (rows.flat().some((entry) => entry.content == null)) return;
      let changed = false;
      for (const entry of rows.flat()) {
        const hint = cellHint(entry.content);
        if (!hint) continue;
        changed = true;
        entry.content = hint.before;
        entry.cell.children = inlineBody(hint.before.trim());
        const s = hint.style;
        // A background with no text color: the ink that reads on it (a pale cell under a dark theme), as processTables.
        if (s.bg && !s.color && inkOn(s.bg)) addStyle(entry.cell, `color:${inkOn(s.bg)}`);
        for (const [key, css] of [['bg', 'background'], ['color', 'color'], ['align', 'text-align'], ['valign', 'vertical-align'], ['width', 'width'], ['height', 'height']]) {
          if (s[key]) addStyle(entry.cell, `${css}:${s[key]}`);
        }
      }
      const spans = spansOf(rows.map((cells) => cells.map((entry) => markOf(entry.content))));
      const merged = spans && spans.length !== rows.flat().length;
      if (!changed && !merged) return;
      const starts = merged ? new Map(spans.map((span) => [`${span.row}:${span.column}`, span])) : null;
      const align = node.align || [];
      // Built as elements, not GFM rows: remark-rehype would put back a covered cell as an empty one.
      const tr = (cells, r) =>
        element(
          'tr',
          {},
          cells.flatMap((entry, c) => {
            const span = starts ? starts.get(`${r}:${c}`) : { colspan: 1, rowspan: 1 };
            if (!span) return [];
            const properties = { ...(entry.cell.data?.hProperties || {}) };
            if (align[c] && !/text-align/.test(properties.style || '')) properties.style = joinStyle(`text-align:${align[c]}`, properties.style);
            if (span.colspan > 1) properties.colSpan = span.colspan;
            if (span.rowspan > 1) properties.rowSpan = span.rowspan;
            return [element(r === 0 ? 'th' : 'td', properties, entry.cell.children)];
          }),
        );
      const head = element('thead', {}, [tr(rows[0], 0)]);
      const bodyRows = rows.slice(1).map((cells, r) => tr(cells, r + 1));
      const built = element('table', {}, bodyRows.length ? [head, element('tbody', {}, bodyRows)] : [head]);
      node.type = built.type;
      node.data = built.data;
      node.children = built.children;
      delete node.align;
    }

    walk(tree);
    function walk(parent) {
      if (!parent.children) return;
      blocks(parent);
      for (const child of parent.children) {
        if (child.type === 'paragraph' || child.type === 'heading') phrasing(child);
        else if (child.type === 'table') table(child);
        else if (child.type !== 'mdlayout') walk(child);
      }
    }
  }

  return (tree, file) => {
    const source = String(file.value ?? file);
    const definitions = [];
    (function collect(node) {
      if (node.type === 'definition' && node.position) definitions.push(source.slice(node.position.start.offset, node.position.end.offset));
      if (node.children) node.children.forEach(collect);
    })(tree);
    transform(tree, source, definitions.join('\n'));
  };
}

/** An mdast node that remark-rehype (and MDX) turn into the HTML element `name`. */
function element(name, properties, children = []) {
  return { type: 'mdlayout', data: { hName: name, hProperties: properties }, children };
}

function joinStyle(a, b) {
  return b ? `${b.replace(/;?\s*$/, '')};${a}` : a;
}

function addStyle(node, declaration) {
  node.data = node.data || {};
  node.data.hProperties = node.data.hProperties || {};
  node.data.hProperties.style = joinStyle(declaration, node.data.hProperties.style);
}

/** The `[from, to)` ranges of the code spans of a paragraph's source: mdlayout syntax inside them stays code. */
function codeSpans(text) {
  const ranges = [];
  const re = /(`+)[\s\S]*?[^`]\1(?!`)|(`+)\2/g;
  for (const match of text.matchAll(re)) ranges.push([match.index, match.index + match[0].length]);
  return ranges;
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" };
function decode(text) {
  return text.replace(/&(amp|lt|gt|quot|apos|#39|#x[0-9a-f]+|#\d+);/gi, (all, name) => {
    if (ENTITIES[name]) return ENTITIES[name];
    if (/^#x/i.test(name)) return String.fromCodePoint(parseInt(name.slice(2), 16));
    if (/^#/.test(name)) return String.fromCodePoint(Number(name.slice(1)));
    return all;
  });
}

/**
 * The HTML that mdlayout's renderer writes (well-formed, double-quoted attributes, escaped text) → mdast nodes with
 * `data.hName`. Only for that HTML: it is not a general HTML parser. `body(N)` gives the nodes of `<!--mdl:N-->`.
 */
function fromHtml(html, body) {
  const root = { children: [] };
  const stack = [root];
  const re = /<!--([\s\S]*?)-->|<\/([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:\s+[^\s=/>]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/g;
  for (const match of html.matchAll(re)) {
    const top = stack[stack.length - 1];
    if (match[1] !== undefined) {
      const index = `<!--${match[1]}-->`.match(BODY);
      if (index) top.children.push(...(body(Number(index[1])) || []));
    } else if (match[2]) {
      if (stack.length > 1) stack.pop();
    } else if (match[3]) {
      const properties = {};
      for (const attr of match[4].matchAll(/([^\s=/>]+)(?:="([^"]*)")?/g)) {
        const name = attr[1];
        const value = attr[2] === undefined ? true : decode(attr[2]);
        if (name === 'class') properties.className = String(value).split(/\s+/).filter(Boolean);
        else properties[name] = value;
      }
      const node = element(match[3], properties);
      top.children.push(node);
      if (!match[5] && !VOID.has(match[3].toLowerCase())) stack.push(node);
    } else if (match[6]) {
      // Whitespace between elements is layout of the HTML text, not content.
      if (match[6].trim()) top.children.push({ type: 'text', value: decode(match[6]) });
    }
  }
  return root.children;
}

export default remarkMdLayout;
