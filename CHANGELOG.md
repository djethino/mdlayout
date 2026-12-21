# Changes

## 0.2.0

- A media in the middle of a sentence (or two on a line) renders as a `<span class="mdl-media … mdl-media--inline">`
  instead of a `<figure>`, which broke the paragraph in two; alone in its paragraph it stays a `<figure>`. In every
  entry: `mdlayout()`, markdown-it, marked and remark.
- A font named in a hint falls back to a near family: `font:"Times New Roman"` gives `'Times New Roman', serif`,
  an unknown name `sans-serif`; a generic family or a list written whole stays as written.
- `mdlayout()`: a `$&` or `$$` in the document stays as written; it was read as a replacement pattern and turned into
  other text.
- markdown-it: documents with many merged or styled tables render in linear time (2,000 tables: from about 5 s to a few
  tens of milliseconds).
- markdown-it: a styled span in a heading (`## The [red]{color:red} plan`) carries its text in `content`, for what reads
  a heading's words (anchors, tables of contents).
- marked: a canvas that holds a fenced block with `::::` inside ends at its own `::::`, not at the one in the code; the
  plugin has its types (`marked-plugin.d.ts`).
- `stripLayout`: inline code stays as written; fences outside a canvas or a page (a Docusaurus `:::tip`) are kept;
  a slide mark becomes `***` (a `---` under a paragraph made that paragraph a heading).
- The generated CSS has no duplicate rules for media.
