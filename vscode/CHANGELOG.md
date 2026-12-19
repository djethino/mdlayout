# Changes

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
- `rgb()` and `rgba()` colours of a table cell (`{bg:rgb(220,252,231)}`) are read; the comma cut them.
- A block or a table cell given a light background and no text colour gets dark text: under a dark theme its text was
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
- Preview of standalone Mermaid files (`.mmd`, `.mermaid`) with VS Code's built-in Mermaid, and their colouring.
- An online video shows as a link to its page (VS Code's preview allows no frame).
- Nothing doubled next to Markdown All in One.

## 0.1.1

- Same version as the library (whose publishing workflow changed); nothing changes in the extension.

## 0.1.0

- First version: the mdlayout syntax in the Markdown preview, and its markers coloured in the editor.
