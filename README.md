# @asymptomatik/mdlayout

On npm: https://www.npmjs.com/package/@asymptomatik/mdlayout - documentation and examples:
https://asymptomatik.com/mdlayout

Spatial layout extension for Markdown. Position blocks, images, and styled content using a simple hint syntax.

**Zero dependencies** -- pure JavaScript, no DOM, no Node APIs.

Published as ES modules, plus a ready-made `<script>` build (`dist/mdlayout.iife.js`, global `mdlayout`) for a
page without a build step: [In a web page, without npm](#in-a-web-page-without-npm).

To read these documents in VS Code's Markdown preview: the extension
[mdlayout - Markdown layout](https://marketplace.visualstudio.com/items?itemName=asymptomatik.mdlayout). To write them
without typing the syntax: [Markdownazol](https://asymptomatik.com/markdownazol), a Markdown editor whose layouts,
tables and styles are this syntax.

## Installation

```bash
npm install @asymptomatik/mdlayout
```

## Usage

### Standalone

```javascript
import { mdlayout } from '@asymptomatik/mdlayout';

const html = mdlayout(`
::::canvas{responsive}
:::hero{full, bg:#1a1a2e, color:white, pad:loose}
# Welcome to the Future
:::
:::sidebar{beside hero, third}
Navigation content here
:::
::::
`);
```

### With marked

```javascript
import { marked } from 'marked';
import { markedMdLayout } from '@asymptomatik/mdlayout/marked';

marked.use(markedMdLayout());

const html = marked.parse(`
# My Document

::::canvas{responsive}
:::intro{two-thirds}
Main content area with **markdown** support.
:::
:::side{beside intro, third}
Sidebar content
:::
::::
`);
```

### Plain Markdown again

For a tool that does not know the layout syntax, `stripLayout(text)` (or the command line) gives plain
Markdown back: layout fences go and their content stays, hints go, styled spans keep their text, videos become links.
Code blocks and the front matter are left untouched.

```bash
npx @asymptomatik/mdlayout strip document.md -o document.plain.md
```

### With markdown-it

The parser of VS Code's Markdown preview, VitePress, Docusaurus and many others.

```javascript
import MarkdownIt from 'markdown-it';
import { markdownItMdLayout } from '@asymptomatik/mdlayout/markdown-it';

const md = new MarkdownIt().use(markdownItMdLayout);
const html = md.render(`::::canvas{responsive}
:::hero{full}
# Hello
:::
::::
`);
```

It reads the whole syntax: canvas blocks, free pages (`::::page`), media, styled spans, paragraph alignment
(`{align:center}`) and tables with merged cells and cell styles. (The marked extension reads canvas blocks, media and
styled spans only; `mdlayout(text)` alone renders the layout parts and leaves the rest of the Markdown as it is.)
A layout block that cannot be read is not dropped: the page shows why, then its text (`.mdl-error`). `{ embeds: false }` turns an online video into a link
where frames are not allowed. Add the stylesheets once to the page (`generateBaseCSS()` and `generatePageCSS()` from
the main entry). In VS Code, the **mdlayout - Markdown layout** extension does all of it.

### With remark (Docusaurus, Astro, Gatsby, unified)

```javascript
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import { remarkMdLayout } from '@asymptomatik/mdlayout/remark';

const html = String(await unified()
  .use(remarkParse).use(remarkGfm).use(remarkMdLayout)
  .use(remarkRehype).use(rehypeStringify)
  .process(source));
```

It reads the whole syntax, like the markdown-it plugin (tables need remark-gfm). It adds no raw HTML to the tree: each
layout element is an mdast node that tells remark-rehype which HTML element it becomes (`data.hName`), and the Markdown
inside a block, a frame, a cell or a styled span is parsed by your own processor, with its plugins. With
remark-directive (same `:::` syntax), `::::canvas` and `::::page` are still read as layout; other directives, such as
admonitions, are left to their plugins. Options: `includeLabels`, `blockHeights`, `embeds`, as for markdown-it.

- **Astro**: `markdown: { remarkPlugins: [remarkMdLayout] }` in `astro.config.mjs`.
- **Docusaurus**: `beforeDefaultRemarkPlugins: [remarkMdLayout]` in the options of `docs` (and `blog`, `pages`), so that
  it reads `::::canvas` before Docusaurus handles directives. Write the layout in `.md` files, with
  `markdown: { format: 'detect' }`: in MDX, braces are JavaScript expressions, so `{two-thirds}` is not a hint there.
- **Gatsby**: in the `plugins` option of `gatsby-plugin-mdx` or `gatsby-transformer-remark`, same rule for MDX.

### In a web page, without npm

The files of the package are plain ES modules without dependencies: a page imports them straight from a CDN. Pin the
version. A whole page, with markdown-it, which reads the whole syntax:

```html
<!doctype html>
<meta charset="utf-8">
<main id="page"></main>
<script type="text/markdown" id="source">
::::canvas{responsive}
:::text{two-thirds}
## Programme
[Eight places only.]{color:#b91c1c, weight:bold}
:::
:::info{third, bg:#f1f5f9, pad:normal, radius:md}
**Where**: 12 Potters’ Lane
:::
::::
</script>
<script src="https://cdn.jsdelivr.net/npm/markdown-it@14.3.3/dist/markdown-it.min.js"></script>
<script type="module">
  import { markdownItMdLayout } from 'https://cdn.jsdelivr.net/npm/@asymptomatik/mdlayout@0.2.0/src/adapters/markdown-it-plugin.js';
  import { generateBaseCSS, generatePageCSS } from 'https://cdn.jsdelivr.net/npm/@asymptomatik/mdlayout@0.2.0/src/index.js';

  const style = document.createElement('style');
  style.textContent = generateBaseCSS() + generatePageCSS();
  document.head.append(style);

  const md = window.markdownit().use(markdownItMdLayout);
  document.getElementById('page').innerHTML = md.render(document.getElementById('source').textContent);
</script>
```

The same with classic scripts: `dist/mdlayout.iife.js` puts everything under the global `mdlayout` (the functions of
the main entry, and `markdownItMdLayout`, `markedMdLayout`, `remarkMdLayout`):

```html
<!doctype html>
<meta charset="utf-8">
<main id="page"></main>
<script type="text/markdown" id="source">
::::canvas{responsive}
:::text{two-thirds}
## Programme
:::
:::info{third, bg:#f1f5f9, pad:normal}
**Where**: 12 Potters’ Lane
:::
::::
</script>
<script src="https://cdn.jsdelivr.net/npm/markdown-it@14.3.3/dist/markdown-it.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@asymptomatik/mdlayout@0.2.0/dist/mdlayout.iife.js"></script>
<script>
  const style = document.createElement('style');
  style.textContent = mdlayout.generateBaseCSS() + mdlayout.generatePageCSS();
  document.head.append(style);

  const md = markdownit().use(mdlayout.markdownItMdLayout);
  document.getElementById('page').innerHTML = md.render(document.getElementById('source').textContent);
</script>
```

The Markdown of a page written by its visitors goes through a sanitiser (DOMPurify, for example) before `innerHTML`: see
[Security](#security).

## Syntax

### Canvas blocks

Wrap content in a canvas container. Two modes: `responsive` (CSS Grid) and `fixed` (absolute positioning).

```markdown
::::canvas{responsive}
:::blockName{hints}
Markdown content here
:::
::::
```

### Block hints

Hints control layout, style, and positioning:

```
{width:half, color:red, bg:#f0f0f0, pad:loose}
```

#### Width keywords

| Keyword | Grid span | Percentage |
|---------|-----------|------------|
| `full` | 12 | 100% |
| `two-thirds` | 8 | ~66.67% |
| `half` | 6 | 50% |
| `third` | 4 | ~33.33% |
| `quarter` | 3 | 25% |
| `wide` | 9 | 75% |
| `narrow` | 3 | 25% |
| `small` | 4 | ~33.33% |
| `large` | 9 | 75% |
| `40%` (any percentage) | the nearest span (here 5) | - |

Shortcuts: bare keywords expand automatically. `{half}` = `{width:half}`.

Blocks written one after the other with their widths sit side by side while they fit in the twelve columns
(`half` + `half`, `two-thirds` + `third`), then wrap. On a screen narrower than 768 px, they go one under the other.

A block name is made of letters (accents allowed), digits, `_` and `-`. Text written inside a canvas outside any block
is shown as its own full-width block (and said in the console): it is most likely a forgotten `:::`.

In a grid, `row`, `col` and `span` place a block on exact cells (`{row:2, col:7, span:6}`); `gap` (tight, normal, loose
or a CSS length) sets the space between blocks on the canvas; `ratio:16:9` gives the canvas or a block its shape.

#### Relations

| Hint | Effect | Modes |
|------|--------|-------|
| `beside blockName` | To the right of the referenced block, in its row (the next row if it does not fit) | responsive, fixed |
| `right-of blockName` | Same as `beside` | responsive, fixed |
| `below blockName` | In the row under the referenced block | responsive, fixed |
| `overlay blockName` | On the same cells as the referenced block, drawn over it | responsive, fixed |
| `left-of blockName` | To the left of the referenced block | fixed only |
| `above blockName` | Above the referenced block | fixed only |

A `fixed` canvas places its blocks at exact positions and needs a `ratio` (`::::canvas{fixed, ratio:16:9}`): without
it, it has no height. For a slide or a printed page, a free page (below) does more.

For multi-word block references, use quoted values: `below:"blockA blockB"`.

#### Style properties

| Hint | CSS | Example |
|------|-----|---------|
| `color:red` | `color: red` | Text color |
| `bg:#1a1a2e` | `background-color: #1a1a2e` | Background |
| `font:serif` | `font-family: serif` | Font family; a named font gets a fallback family (`font:"Times New Roman"` → `'Times New Roman', serif`, `sans-serif` for an unknown one) |
| `size:xl` | `font-size: 1.5rem` | xs/sm/md/lg/xl or direct |
| `weight:bold` | `font-weight: bold` | Font weight |
| `radius:md` | `border-radius: 10px` | sm/md/lg or direct |
| `shadow:lg` | `box-shadow: ...` | sm/md/lg/none |
| `opacity:0.5` | `opacity: 0.5` | Transparency |
| `pad:loose` | `padding: 2rem` | tight/normal/loose or direct |
| `align:center` | `text-align: center` | Text alignment |
| `underline` | `text-decoration: underline` | Flag (no value) |
| `valign:middle` | content at the top, middle or bottom of the block | top/middle/bottom |
| `border:"2px solid #0f172a"` | `border: 2px solid #0f172a` | A value with spaces or commas goes in quotes |
| `rotation:5deg` | `transform: rotate(5deg)` | Any CSS angle |
| `z-index:front` | `z-index: 999` | front/back or a number |

### Pages (free layout: frames, shapes, layers)

A page is laid out like a slide or a printed page: every frame is placed at exact coordinates, can be rotated,
stacked and drawn as a shape. The content of a frame stays plain Markdown.

```markdown
::::page{size:a4, margin:15mm, bg:#fffaf0}
:::title{x:15mm, y:15mm, w:180mm, h:25mm, size:32px, weight:700, color:#0f172a}
# Annual report
:::
:::badge{shape:ellipse, x:140mm, y:45mm, w:40mm, h:40mm, fill:gradient(#f59e0b #ef4444 135), stroke:#92400e, rotate:15, z:3}
**-30 %**
:::
:::photo{x:15mm, y:100mm, w:100mm, h:70mm, fit:cover, radius:4mm, shadow:md}
![Lighthouse](media/lighthouse.jpg)
:::
::::
```

Page hints: `size` (`a3`, `a4`, `a5`, `a6`, `letter`, `legal`, `tabloid`, `16:9`, `4:3`, `21:9`, `1:1`, `9:16`, `banner`,
or `WxH` with a unit such as `210x297mm`, `1280x720`), `landscape`, `margin`, `bg` (a color or `gradient(a b angle)`).

Frame hints: `x`, `y`, `w`, `h` (units `px`, `mm`, `cm`, `in`, `pt`, or `%` of the page; a bare number is pixels),
`rotate` (degrees), `z` (stacking order), `layer`, `group`, `hidden`, `locked`; `shape` (`rect`, `rounded`, `ellipse`,
`triangle`, `diamond`, `pentagon`, `hexagon`, `star`, `arrow-right`, `chevron`, `bubble`, `line`, `arrow`, `polygon` with
`points:x y x y …` in % of the frame; a `star` takes `sides`, its points, 3 to 24, 5 by default, and `inner`, the
inner radius over the outer one, 0.1 to 0.95, 0.45 by default; an `arrow-right` takes `head`, the share of its length
taken by the head, 0.1 to 0.9; an `arrow` with `both` has a head at each end; a `line` or an `arrow` may carry `from`
and `to`, the frames it joins, kept for an editor that moves it with them - the drawing follows its own box),
`fill` (color, `gradient(a b angle)`, `none`), `stroke`, `stroke-width`,
`dash` (`dashed`, `dotted`), `radius`, `opacity`, `shadow` (`sm`, `md`, `lg`); text: `size`, `weight`, `color`, `font`,
`align`, `valign` (`top`, `middle`, `bottom`), `pad`, `leading`; image: `fit` (`cover`, `contain`).

The page keeps its proportions at any width (`container-type: inline-size`; text sizes in `cqw`). Every value is
checked before reaching a style: colors, lengths, numbers and font names; nothing passes through as is.

API: `parsePages(text)`, `writePage(page)`, `resolvePage(page)`, `renderPage(page, { renderMarkdown })`,
`generatePageCSS()`, `readHints`, `writeHints`, `setHint`, `shapePath`, `toPx`, `fromPx`, `pageSize`.

### Media with hints

```markdown
![alt text](https://example.com/photo.jpg){width:half, radius:md, shadow:lg}

!video(https://example.com/video.mp4){width:full, ratio:16:9}

!audio(https://example.com/song.mp3){width:half}
```

A media alone in its paragraph is a `<figure>`; among other text (in a sentence, two images on a line) it is a
`<span>` with the same classes plus `mdl-media--inline`, since a figure cannot sit inside a paragraph.

### Inline styled text

```markdown
This text has [highlighted words]{color:red, size:xl, weight:bold} in it.

Use [underlined text]{underline} for emphasis.
```

### Tables: merged cells and cell styles

A GFM table stays a GFM table. Two additions, which any other Markdown reader shows as readable text:

```markdown
| Quarter | Sales                  | >          |
| ------- | ---------------------- | ---------- |
| Q1      | 120 {bg:#dcfce7}       | Rising     |
| ^       | 95                     | >          |
```

- a cell holding only `>` extends the cell on its left (colspan); only `^`, the cell above (rowspan). Write `\>` for a
  cell that must show a lone chevron. A merge that does not form a rectangle is ignored (the marks stay text).
- `{bg:…, color:…, align:left|center|right, valign:top|middle|bottom, width:30%}` at the end of a cell styles it;
  `height:48px` on a row's first cell sets the row's height, `width:180px` on a header cell the column's width.
  Colors must be `#hex`, a name or `rgb()`/`rgba()` of numbers; anything else leaves the hint as text.

`processTables(container)` applies both to tables already rendered by marked, markdown-it or remark (in a browser);
`cellHint`, `markOf`, `spansOf`, `marksOf` and `hintOf` are the pure functions behind it, for an editor that reads and
writes tables itself.

## API Reference

### Parsers

```javascript
import { parseHints, parseCanvas, parseBlock, parseMedia, parseInlineStyled } from '@asymptomatik/mdlayout';
```

- **`parseHints(str)`** -- Parse `{key:value, flag}` string to `HintMap`
- **`parseCanvas(text)`** -- Parse `::::canvas...::::` blocks to `CanvasNode[]`
- **`parseBlock(lines, startIndex)`** -- Parse a single `:::block:::` from lines
- **`parseMedia(line)`** -- Parse media element with hints to `MediaNode | null`
- **`parseInlineStyled(text)`** -- Parse `[text]{hints}` to `{ nodes, processed }`

### Resolvers

```javascript
import { resolveHints, resolveWidth, resolveStyles } from '@asymptomatik/mdlayout';
```

- **`resolveHints(hints)`** -- Transform HintMap to `{ classes, style, dataAttrs }`
- **`resolveWidth(value)`** -- Resolve width keyword to `{ percent, cssClass, cssValue }`
- **`resolveStyles(hints)`** -- Resolve visual hints to `{ style, classes }`

### Solvers

```javascript
import { solveConstraints, solveGrid } from '@asymptomatik/mdlayout';
```

- **`solveConstraints(canvas, options?)`** -- Fixed mode layout solver
- **`solveGrid(canvas)`** -- Responsive grid layout solver

### Renderers

```javascript
import { renderToHTML, generateCSS, generateBaseCSS } from '@asymptomatik/mdlayout';
```

- **`renderToHTML(ast, options?)`** -- Render AST to HTML string
- **`generateCSS(canvas, scopeId?)`** -- Generate scoped CSS for a canvas
- **`generateBaseCSS()`** -- Generate shared base CSS (include once)

### Convenience

```javascript
import { mdlayout } from '@asymptomatik/mdlayout';
```

- **`mdlayout(markdown, options?)`** -- One-shot: parse + render all mdlayout elements

## Examples

### Two-column layout

```markdown
::::canvas{responsive}
:::main{two-thirds}
# Article Title
Main content with full markdown support.
:::
:::sidebar{beside main, third, bg:#f5f5f5, pad:normal, radius:md}
## Related
- Link 1
- Link 2
:::
::::
```

### Hero section with sidebar

```markdown
::::canvas{responsive}
:::hero{full, bg:#1a1a2e, color:white, pad:loose, align:center}
# Welcome
Your tagline here
:::
:::features{half}
## Feature 1
Description
:::
:::features2{beside features, half}
## Feature 2
Description
:::
::::
```

### Image gallery

```markdown
![Photo 1](photo1.jpg){width:third, radius:md, shadow:sm}
![Photo 2](photo2.jpg){width:third, radius:md, shadow:sm}
![Photo 3](photo3.jpg){width:third, radius:md, shadow:sm}
```

### Styled text

```markdown
This is a paragraph with [important text]{color:red, weight:bold, size:lg}
and some [subtle note]{color:gray, size:sm, font:monospace}.
```

## CSS Classes

All generated elements use the `mdl-` prefix:

- `.mdl-canvas` / `.mdl-canvas--responsive` / `.mdl-canvas--fixed`
- `.mdl-block` / `.mdl-block__label` / `.mdl-block__content`
- `.mdl-media` / `.mdl-media--image` / `.mdl-media--video` / `.mdl-media--audio`
- `.mdl-styled`
- `.mdl--full`, `.mdl--half`, `.mdl--third`, etc. (width)
- `.mdl--pad-tight`, `.mdl--pad-normal`, `.mdl--pad-loose` (padding)
- `.mdl--valign-top`, `.mdl--valign-middle`, `.mdl--valign-bottom`
- `.mdl--gap-tight`, `.mdl--gap-normal`, `.mdl--gap-loose`
- `.mdl--z-front`, `.mdl--z-back` (z-index shortcuts)

Include the base CSS with `generateBaseCSS()` or use your own styles.

## Security

When using `renderMarkdown` (either via `mdlayout()` or `markedMdLayout()`), **the caller is responsible for sanitizing the HTML output**. By default (when no `renderMarkdown` is provided), the standalone `mdlayout()` function escapes all HTML entities. However, if you pass a custom `renderMarkdown` that produces raw HTML (e.g. `marked.parse()`), you must sanitize the output yourself (e.g. with [DOMPurify](https://github.com/cure53/DOMPurify)) before inserting it into the DOM. Failing to do so exposes your application to XSS attacks.

## License

MIT
