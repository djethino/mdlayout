// Ce que Markdownazol écrit et relit (surlignage, ancres écrites, listes de définitions, liens wiki, format A4 et Letter,
// diapositives), dans l'aperçu de VS Code, contre le vrai markdown-it. Le rendu attendu est celui de l'application
// (`schema.ts`, `Presenter.svelte`, `settings.ts`) ; ses jumeaux de calcul sont confrontés dans `src/lib/doc/vscode-twins.test.ts`.
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import MarkdownIt from 'markdown-it';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const library = ['../../mdlayout/src', '../../src'].map((dir) => new URL(`${dir}/adapters/markdown-it-plugin.js`, import.meta.url)).find((url) => existsSync(fileURLToPath(url)));
const { markdownItMdLayout } = await import(library.href);
import { markdownItConventions } from '../src/conventions.js';
import { backgroundCss, formatOf } from '../src/frames.js';

/** Le rendu, sans les lignes vides que laisse le jeton caché de tête (sans effet sur la page). */
const tidy = (html) => html.replace(/\n{2,}/g, '\n').replace(/^\n/, '');
const reader = () => {
  const md = new MarkdownIt().use(markdownItMdLayout, { embeds: false }).use(markdownItConventions);
  const render = md.render.bind(md);
  md.render = (src, env) => tidy(render(src, env));
  return md;
};
/** Un document avec son en-tête, comme VS Code le lit (son plugin garde l'en-tête dans un jeton `front_matter`). */
function withFront(md, front, body) {
  md.core.ruler.before('block', 'front', (state) => {
    if (!state.src.startsWith('---\n')) return;
    const end = state.src.indexOf('\n---\n', 4);
    state.env.front = state.src.slice(4, end);
    state.src = state.src.slice(end + 5);
  });
  md.core.ruler.after('block', 'front_token', (state) => {
    if (state.env.front !== undefined) state.tokens.unshift(Object.assign(new state.Token('front_matter', '', 0), { block: true, hidden: true, meta: { content: state.env.front } }));
  });
  md.renderer.rules.front_matter = () => '';
  return md.render(`---\n${front}\n---\n${body}`, {});
}

test('surlignage : ==texte== est un <mark>, son texte lu en Markdown ; \\== et == seul restent du texte', () => {
  const md = reader();
  assert.equal(md.render('Un ==mot **clé**== ici.'), '<p>Un <mark>mot <strong>clé</strong></mark> ici.</p>\n');
  assert.equal(md.render('\\==pas surligné=='), '<p>==pas surligné==</p>\n');
  assert.equal(md.render('a == b et c == d'), '<p>a == b et c == d</p>\n');
  assert.equal(md.render('`==code==`'), '<p><code>==code==</code></p>\n');
});

test('ancre écrite : ## Titre {#nom} donne l’id nom, le texte sans elle, la table des matières suit', () => {
  const md = reader();
  const html = md.render('[[toc]]\n\n## Installation {#install}\n\n## Suite {#suite .classe}\n\n[aller](#install)\n');
  assert.match(html, /<h2 id="install">Installation<\/h2>/);
  assert.match(html, /<h2 id="suite">Suite<\/h2>/);
  assert.match(html, /<a href="#install">Installation<\/a>/);
  // Le rendu de VS Code pose d'abord son id, puis appelle la règle d'avant la sienne : l'ancre écrite y revient.
  const vscode = reader();
  const ours = vscode.renderer.rules.heading_open;
  vscode.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
    tokens[idx].attrSet('id', 'slug-de-vscode');
    return ours(tokens, idx, options, env, self);
  };
  assert.match(vscode.render('## Installation {#install}\n'), /<h2 id="install">Installation<\/h2>/);
});

test('listes de définitions : la forme serrée, des groupes qui se suivent en une liste, une autre forme reste un paragraphe', () => {
  const md = reader();
  assert.equal(
    md.render('Terme\n: Sa *définition*.\n: Une autre.\n\nAutre terme\n: La sienne.\n\nTexte.\n'),
    '<dl class="deflist">\n<dt>Terme</dt>\n<dd>Sa <em>définition</em>.</dd>\n<dd>Une autre.</dd>\n<dt>Autre terme</dt>\n<dd>La sienne.</dd>\n</dl>\n<p>Texte.</p>\n',
  );
  assert.equal(md.render('Terme\n\n: pas serrée\n'), '<p>Terme</p>\n<p>: pas serrée</p>\n');
  assert.equal(md.render('Terme\nsuite\n: def\n'), '<p>Terme\nsuite\n: def</p>\n');
  assert.match(md.render('- Terme\n  : def\n'), /<li>\n<dl class="deflist">\n<dt>Terme<\/dt>\n<dd>def<\/dd>\n<\/dl>\n<\/li>/);
});

test('liens wiki : un lien vers la page d’à côté, une image incluse à sa largeur, une note incluse en lien', () => {
  const md = reader();
  assert.equal(md.render('Voir [[Une page]].'), '<p>Voir <a href="Une%20page.md" class="wiki link" data-wiki="link" data-target="Une page">Une page</a>.</p>\n');
  assert.match(md.render('[[Une page#Un Titre|le texte]]'), /<a href="Une%20page\.md#un-titre" class="wiki link" data-wiki="link" data-target="Une page#Un Titre">le texte<\/a>/);
  assert.match(md.render('[[#Plus bas]]'), /href="#plus-bas"/);
  assert.match(md.render('![[photo.png|300]]'), /<img src="photo\.png" alt="" data-wiki="300" width="300">/);
  assert.match(md.render('![[Une note]]'), /<a href="Une%20note\.md" class="wiki embed" data-wiki="embed" data-target="Une note">Une note<\/a>/);
  // Ni la table des matières, ni celle de GitLab, ni un lien échappé ; un texte qui ressemble à du HTML est échappé.
  assert.match(md.render('[[toc]]'), /<nav class="toc">|^$/);
  assert.ok(!md.render('a [[_TOC_]] b').includes('class="wiki'));
  assert.match(md.render('\\[[Pas un lien]]'), /<p>\[\[Pas un lien\]\]<\/p>/);
  assert.ok(!md.render('[[<img src=x onerror=alert(1)>]]').includes('<img'));
  assert.ok(!md.render('[[javascript:alert(1)]]').includes('href="javascript:'));
});

test('format A4 et Letter : la largeur de la feuille de Markdownazol, permutée en paysage', () => {
  assert.deepEqual(formatOf('format: a4'), { kind: 'paper', width: 794 });
  assert.deepEqual(formatOf('format: letter landscape'), { kind: 'paper', width: 1056 });
  assert.deepEqual(formatOf('title: x\nformat: "a4 landscape"'), { kind: 'paper', width: 1123 });
  assert.equal(formatOf('format: free'), null);
  assert.deepEqual(formatOf('format: slides 4:3'), { kind: 'slides', ratio: '4:3' });
  assert.deepEqual(formatOf('format: slides 7:2'), { kind: 'slides', ratio: '16:9' });
  const alone = withFront(reader(), 'format: a4', '# Titre\n');
  assert.match(alone, /^<div class="mdr-paper" style="--mdr-page-width:794px">\n<h1[^>]*>Titre<\/h1>\n<\/div>\n$/);
  const themed = withFront(reader(), 'format: letter\ntheme: { font: serif, text: "#111111" }', 'Texte.\n');
  assert.match(themed, /<div class="mdr-themed mdr-paper" style="--mdr-page-width:816px;--mdr-text:#111111;/);
});

test('diapositives : coupées aux marqueurs avec leurs fonds, sinon aux titres 1 et 2, chacune à son format', () => {
  const marked = withFront(reader(), 'format: slides 4:3', 'Avant.\n\n---slide bg=solid:#1e293b---\n# Une\n\n## pas une coupe\n\n---slide bg=gradient:#4f46e5,#ec4899,90---\nDeux\n\n---slide---\nTrois\n');
  const frames = marked.match(/<section class="mdr-slide-frame[^"]*" style="[^"]*">/g);
  assert.deepEqual(frames, [
    '<section class="mdr-slide-frame" style="aspect-ratio:4 / 3">',
    '<section class="mdr-slide-frame tinted" style="aspect-ratio:4 / 3;background:#1e293b">',
    '<section class="mdr-slide-frame tinted" style="aspect-ratio:4 / 3;background:linear-gradient(90deg, #4f46e5, #ec4899)">',
    '<section class="mdr-slide-frame" style="aspect-ratio:4 / 3">',
  ]);
  assert.ok(!marked.includes('mdr-slide"'), 'les marqueurs ne sont plus des filets');
  const headings = withFront(reader(), 'format: slides', '# Une\nTexte\n\n## Deux\n\n```\n# pas un titre\n```\n\n### Trois reste dans Deux\n');
  assert.equal((headings.match(/<section class="mdr-slide-frame"/g) || []).length, 2);
  assert.match(headings, /aspect-ratio:16 \/ 9/);
  // Les notes de bas de page viennent après la dernière diapositive.
  const notes = withFront(reader(), 'format: slides', '# Une\nNote[^a]\n\n[^a]: Le texte.\n');
  assert.match(notes, /<\/section>\n<section class="footnotes">/);
  // Sans format de diapositives : un marqueur reste un filet.
  assert.match(reader().render('Un\n\n---slide---\nDeux\n'), /<hr class="mdr-slide">/);
});

test('fond d’une diapositive : une couleur, un dégradé, une image du dossier ; le reste est ignoré', () => {
  assert.equal(backgroundCss('bg=solid:red'), 'background:red');
  assert.equal(backgroundCss('bg=image:media/fond.jpg,contain'), 'background:center / contain no-repeat url("media/fond.jpg")');
  for (const doubtful of ['bg=solid:url(x)', 'bg=image:../hors.png', 'bg=image:/abs.png', 'bg=image:https://x.test/a.png', 'bg=image:a").png', 'bg=gradient:#fff,#000,abc']) {
    assert.equal(backgroundCss(doubtful), '', doubtful);
  }
});
