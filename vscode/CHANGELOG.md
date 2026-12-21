# Changes

## 0.2.0

- Needs VS Code 1.121 or later, the first with Mermaid built in (the preview of a Mermaid file relies on it).
- Obsidian's callouts: its kinds and their other names (`[!faq]`, `[!tldr]`, `[!bug]`…), a title on the same line, and
  `-` or `+` to fold a callout closed or open. A title written after `> [!TIP]` on its line makes a titled callout; it
  was shown as a quote.
- `==highlight==`, heading anchors `## Title {#name}`, definition lists (`Term`, then `: definition`), and Obsidian's
  wiki links `[[A page|text]]` and `![[image.png|300]]`.
- `format: a4` and `format: letter` give the text the width of the sheet; `format: slides 16:9` frames each slide at
  its shape, with its background.
- A footnote may have several paragraphs; a note referred to twice gets a back link to its first reference, and each
  reference its own anchor.
- An image, a video or a sound in the middle of a sentence stays in the sentence; it broke the paragraph in two.
- A heading with styled words (`[red]{color:red}`) keeps them in its anchor and in the table of contents.
- A font named in a hint (`font:"Times New Roman"`) falls back to a near family when the reader does not have it.
- The theme's accent colors the task boxes and footnote references.
- A `$&` or `$$` in a document no longer turns into other text when rendered by `mdlayout()`.
- Documents with many merged tables render quickly (2,000 tables: from about 5 s to a few tens of milliseconds).
- `stripLayout` keeps inline code as written, keeps Docusaurus admonitions (`:::tip`) outside a canvas, and turns a
  slide mark into `***` (a `---` under a paragraph made it a heading).
- The marked plugin finds the end of a canvas that holds a fenced block with `::::` inside; and it has its types
  (`marked-plugin.d.ts`).

## 0.1.5

- The description says that callouts are titled in VS Code's display language.

## 0.1.4

- The extension is named "mdlayout - Markdown layout".
- The library has a remark plugin (`@asymptomatik/mdlayout/remark`) and a build for a plain `<script>` tag, without npm
  (`dist/mdlayout.iife.js`, from unpkg or jsDelivr).
- `[[toc]]{depth:5}`: a table of contents can ask for its depth (headings 1 to 6); `[[toc]]` alone still shows
  headings 1 to 3.
- `beside` and `right-of` put the block to the right of its reference; next to a `full` block, it goes to the next row.
- A percentage width of a block in a canvas (`{width:40%}`) is its share of the columns: it came out at about 40 % of
  40 %.
- `overlay` puts the block on the same cells as its reference (it sat beside it).
- On a narrow screen, blocks placed in the same row go one under the other instead of covering each other.
- A block name may have a hyphen or accents (`:::left-column`, `:::élan`); such a name made the whole canvas plain text.
- Text written in a canvas outside any block stays visible, as its own block; it was dropped.
- A layout block that cannot be read shows why, then its text, in the page (markdown-it and marked).
- `rgb()` and `rgba()` colors of a table cell (`{bg:rgb(220,252,231)}`) are read; the comma cut them.
- A block or a table cell given a light background and no text color gets dark text: under a dark theme its text was
  light on light.
- Callouts are titled in VS Code's display language, as Markdownazol titles them (`> [!WARNING]` reads "Attention"
  in French); English for a language Markdownazol does not have.
- The preview of a Mermaid file is titled with the file's name (`[Preview] flow.mmd`, not `flow.mmd.md`).

## 0.1.3

- An icon.
- Markdownazol's settings in the front matter (`format`, `background`, `theme`) no longer show in the table VS Code
  draws from it (`markdown.preview.frontMatter`); the author's own keys still do.
- The examples on the extension's page keep their image paths as written.

## 0.1.2

- A reader of mdlayout and Markdownazol documents: free pages, merged and styled table cells, paragraph alignment,
  callouts, footnotes, task lists, `[[toc]]`, numbered figures and equations, document themes, slide marks.
- Preview of standalone Mermaid files (`.mmd`, `.mermaid`) with VS Code's built-in Mermaid, and their coloring.
- An online video shows as a link to its page (VS Code's preview allows no frame).
- Nothing doubled next to Markdown All in One.

## 0.1.1

- Same version as the library (whose publishing workflow changed); nothing changes in the extension.

## 0.1.0

- First version: the mdlayout syntax in the Markdown preview, and its markers colored in the editor.
