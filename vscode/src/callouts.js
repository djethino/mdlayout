// The callouts of a Markdownazol document: GitHub's five (`> [!NOTE]`…) and Obsidian's thirteen kinds, with their other
// names, a title and a fold (`> [!faq]- Why?` closed, `> [!tip]+ Title` open). Twin of the application's
// `src/lib/doc/callouts.ts` (kinds, names, the color each one takes) and of its reading (`render.ts`): a title is shown
// as plain text, without the inline Markdown it may carry; no title, the name of the kind. A folded callout is a
// `<details>`.
//
// 🔴 Living with other extensions: a blockquote another plugin has already turned into an alert is no longer a
// blockquote; once ours, the marker leaves the text and a plugin running after this one sees a plain quote.

export const GITHUB_KINDS = ['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION'];
export const OBSIDIAN_KINDS = ['ABSTRACT', 'INFO', 'TODO', 'SUCCESS', 'QUESTION', 'FAILURE', 'DANGER', 'BUG', 'EXAMPLE', 'QUOTE'];

/** Obsidian's other names (`HINT` and `ATTENTION` are those of `TIP` and `WARNING`). */
const ALIASES = {
  SUMMARY: 'ABSTRACT',
  TLDR: 'ABSTRACT',
  HINT: 'TIP',
  CHECK: 'SUCCESS',
  DONE: 'SUCCESS',
  HELP: 'QUESTION',
  FAQ: 'QUESTION',
  ATTENTION: 'WARNING',
  FAIL: 'FAILURE',
  MISSING: 'FAILURE',
  ERROR: 'DANGER',
  CITE: 'QUOTE',
};

/** The color of a kind that is not GitHub's: the nearest of GitHub's five. */
const LOOK = {
  ABSTRACT: 'NOTE',
  INFO: 'NOTE',
  TODO: 'NOTE',
  QUOTE: 'NOTE',
  SUCCESS: 'TIP',
  QUESTION: 'IMPORTANT',
  EXAMPLE: 'IMPORTANT',
  FAILURE: 'CAUTION',
  DANGER: 'CAUTION',
  BUG: 'CAUTION',
};

/** The head of a callout: `[!kind]`, its fold, its title, on the first line of a quote. */
const HEAD = /^\[!([A-Za-z]+(?:-[A-Za-z]+)*)\]([+-]?)[ \t]*([^\r\n]*?)[ \t]*(?:\r?\n|$)/;

/** The kind a name stands for (Obsidian's or GitHub's), or `null` for a name neither knows. */
export function canonical(kind) {
  const upper = String(kind).toUpperCase();
  if (GITHUB_KINDS.includes(upper) || OBSIDIAN_KINDS.includes(upper)) return upper;
  return ALIASES[upper] ?? null;
}

/** The class that colors a callout (`note`, `tip`…). */
export const lookOf = (kind) => {
  const known = canonical(kind) ?? 'NOTE';
  return (GITHUB_KINDS.includes(known) ? known : LOOK[known] ?? 'NOTE').toLowerCase();
};

/** A title shown as text: without the inline Markdown signs it may carry (as `plainTitle` of the application). */
export const plainTitle = (title) => String(title).replace(/\*\*|__|==|~~|`/g, '').trim();

/**
 * The markdown-it plugin of the callouts.
 * @param {any} md
 * @param {{ titles: Record<string, string> }} options - the name of each kind, in the language of the interface.
 */
export function markdownItCallouts(md, { titles }) {
  const escape = md.utils.escapeHtml;

  function calloutRule(state) {
    // `renderInline` (a footnote's text) runs the core rules again: not for it.
    if (state.inlineMode) return;
    const tokens = state.tokens;
    for (let i = 0; i < tokens.length - 2; i++) {
      if (tokens[i].type !== 'blockquote_open' || tokens[i + 1].type !== 'paragraph_open' || tokens[i + 2].type !== 'inline') continue;
      const inline = tokens[i + 2];
      const found = inline.content.match(HEAD);
      const kind = found && canonical(found[1]);
      if (!kind) continue;
      let depth = 0;
      let close = i;
      for (; close < tokens.length; close++) {
        if (tokens[close].type === 'blockquote_open') depth++;
        else if (tokens[close].type === 'blockquote_close' && --depth === 0) break;
      }
      const meta = { kind: found[1].toUpperCase(), look: lookOf(kind), title: plainTitle(found[3]) || titles[kind] || kind, fold: found[2] };
      tokens[i] = Object.assign(new state.Token('mdr_callout_open', meta.fold ? 'details' : 'aside', 1), { block: true, map: tokens[i].map, meta });
      if (tokens[close]) tokens[close] = Object.assign(new state.Token('mdr_callout_close', meta.fold ? 'details' : 'aside', -1), { block: true, meta });
      inline.content = inline.content.slice(found[0].length);
      // A first paragraph that held only the head goes.
      if (!inline.content.trim()) tokens.splice(i + 1, 3);
    }
  }

  md.core.ruler.before('inline', 'mdr_callouts', calloutRule);
  md.renderer.rules.mdr_callout_open = (tokens, idx) => {
    const { kind, look, title, fold } = tokens[idx].meta;
    const attrs = `class="callout ${look}" data-kind="${escape(kind)}"`;
    if (!fold) return `<aside ${attrs}>\n<p class="callout-title">${escape(title)}</p>\n`;
    return `<details ${attrs}${fold === '+' ? ' open' : ''}>\n<summary class="callout-title">${escape(title)}</summary>\n<div class="callout-body">\n`;
  };
  md.renderer.rules.mdr_callout_close = (tokens, idx) => (tokens[idx].meta.fold ? '</div>\n</details>\n' : '</aside>\n');
}
