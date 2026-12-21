# mdlayout - Markdown layout

Read documents written with mdlayout and Markdownazol in VS Code's Markdown preview: page layouts, slides, A4 and
Letter pages, GitHub and Obsidian callouts, footnotes, highlights, wiki links, definition lists, task lists, a table of
contents, numbered figures and equations, document themes - and preview standalone Mermaid files. Needs VS Code 1.121
or later.
The files stay Markdown; other tools show them as text.

- The syntax is an open-source library, for any site or tool: [`@asymptomatik/mdlayout` on
  npm](https://www.npmjs.com/package/@asymptomatik/mdlayout) (markdown-it, marked, remark, or a plain `<script>`).
- Its documentation and examples: https://asymptomatik.com/mdlayout
- To write these documents without typing the syntax: [Markdownazol](https://asymptomatik.com/markdownazol), the
  Markdown editor they come from.

```markdown
::::canvas{responsive}
:::intro{two-thirds}
# Our offer {align:center}
Three plans, one price per month.[^vat]
:::
:::picture{third}
![The team](team.jpg){#fig-team, radius:md}
:::
::::

> [!TIP]
> See @fig-team for who answers the phone.

[^vat]: Prices before VAT.
```

## What it adds to the preview

- **Layout** (the mdlayout syntax): `::::canvas` blocks in columns (`half`, `third`, `two-thirds`, `quarter`,
  `width:40%`, `beside`, backgrounds, padding); free pages `::::page` with positioned frames, shapes and layers; images
  with layout hints; `!video(…)` and `!audio(…)` players; styled spans `[text]{color:…, bg:…, size:…, font:…}`; a
  paragraph or heading aligned with `{align:center}`; tables with merged cells (`>` and `^`) and cell styles
  (`{bg:…, color:…, align:…, width:…}`).
- **Callouts** `> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]` (GitHub's alerts) and Obsidian's
  (`[!abstract]`, `[!info]`, `[!todo]`, `[!success]`, `[!question]`, `[!failure]`, `[!danger]`, `[!bug]`,
  `[!example]`, `[!quote]` and their other names, such as `[!faq]` or `[!tldr]`); a title on the same line
  (`> [!tip] Before you start`); `-` or `+` after the kind folds it, closed or open (`> [!faq]- Why?`). Without a title,
  a callout is titled in VS Code's display language as Markdownazol titles it (`> [!WARNING]` reads "Attention" in
  French; English for a language Markdownazol does not have).
- **Footnotes** `[^label]`, gathered at the end, numbered in the order they are referred to; a note may have several
  paragraphs (indented under its first line).
- **Highlight** `==text==`.
- **Heading anchors** `## Installation {#install}`: the heading's anchor is `install`, and the table of contents and
  links `#install` lead there.
- **Definition lists**: a term on its line, then its definitions on lines that start with `: `.
- **Wiki links** (Obsidian's): `[[A page]]` and `[[A page|its text]]` link to `A page.md` next to the document,
  `[[A page#A heading]]` to a heading of it; `![[photo.png|300]]` shows the image 300 pixels wide.
- **Page format**: `format: a4` or `format: letter` (`landscape` too) in the front matter gives the text the width of
  the sheet; `format: slides 16:9` (or `4:3`, `21:9`, `1:1`) shows each slide in a frame of that shape, with its
  background (`---slide bg=solid:#1e293b---`, `bg=gradient:#4f46e5,#ec4899,135`, `bg=image:media/back.jpg,cover`). Without
  `---slide---` marks, a slide starts at each heading of level 1 or 2. A slide with more than its frame holds grows to
  show everything.
- **Task lists** `- [ ]` and `- [x]`.
- **Table of contents**: `[[toc]]` alone on a line, built from the headings 1 to 3 and linked to them; `[[toc]]{depth:5}` asks for another depth (1 to 6).
- **Numbered figures**: `![Caption](image.png){#fig-name}` gets “Figure 1 - Caption”, and `@fig-name` in the text
  becomes a link “Figure 1” (the convention of Quarto and pandoc-crossref).
- **Numbered equations**: `\label{name}` in a display formula numbers it, `\eqref{name}` and `\ref{name}` refer to it
  (with VS Code's built-in math).
- **Document themes**: the `theme:` and `background:` lines of the front matter (written by Markdownazol) give the
  document its own colors, fonts and paper.
- **Slide marks** `---slide …---` in a document that is not slides show as a break.

Mermaid diagrams and math formulas are drawn by VS Code itself (Mermaid is built in from VS Code 1.121).

## Mermaid files

**mdlayout: Preview Mermaid Diagram** (the preview button of the editor, or the context menu of a `.mmd` or `.mermaid`
file) opens the diagram in VS Code's preview, drawn by its built-in Mermaid, and follows the file as you type. Mermaid
files are colored in the editor.

## With other extensions

It is a reader: it adds no editing command or shortcut, and works next to editing extensions such as Markdown All in
One. When another extension already shows task boxes or callouts, it leaves them to it: nothing appears twice.

## Network and security

The extension itself connects to nothing and collects nothing, and runs no script in the preview. What a document
points to obeys the security settings of VS Code's Markdown preview (**Markdown: Change preview security settings**).
With the default level, *Strict*:

- images and audio or video files over `https:` are loaded by the preview, as for any Markdown image;
- frames are not allowed, so a YouTube, Vimeo or Dailymotion video shows as a link to its page (`▶ youtube.com`)
  instead of a player - the link opens in your browser;
- no script runs.

Hint values are filtered: a hint can set a color or a size, never a script or an outside address.

The syntax is the one of the open-source library
[`@asymptomatik/mdlayout`](https://www.npmjs.com/package/@asymptomatik/mdlayout), also used by Markdownazol.

## License

MIT - ASymptOmatik.
