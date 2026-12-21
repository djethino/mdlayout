// Le plugin remark, contre un vrai unified : les essais se sautent (et le disent) tant que unified, remark-parse et
// remark-gfm ne sont pas installés en dépendances de développement ; ceux qui vont jusqu'au HTML attendent aussi
// remark-rehype et rehype-stringify, et celui de la cohabitation remark-directive.
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { remarkMdLayout } from '../src/adapters/remark-plugin.js';

const load = async (name) => {
  try {
    const module = await import(name);
    return module.default ?? module;
  } catch {
    return null;
  }
};
const unifiedModule = await load('unified');
const unified = unifiedModule?.unified ?? null;
const remarkParse = await load('remark-parse');
const remarkGfm = await load('remark-gfm');
const remarkRehype = await load('remark-rehype');
const rehypeStringify = await load('rehype-stringify');
const remarkDirective = await load('remark-directive');

const tree = unified && remarkParse && remarkGfm ? false : 'unified, remark-parse or remark-gfm is not installed';
const html = !tree && remarkRehype && rehypeStringify ? false : 'remark-rehype or rehype-stringify is not installed';
const directive = !html && remarkDirective ? false : 'remark-directive is not installed';

/** The transformed mdast of `source`. */
async function mdast(source) {
  const processor = unified().use(remarkParse).use(remarkGfm).use(remarkMdLayout);
  return processor.run(processor.parse(source), source);
}
async function render(source, before = []) {
  let processor = unified().use(remarkParse).use(remarkGfm);
  for (const plugin of before) processor = processor.use(plugin);
  return String(await processor.use(remarkMdLayout).use(remarkRehype).use(rehypeStringify).process(source));
}
const find = (node, test) => (test(node) ? node : (node.children || []).map((child) => find(child, test)).find(Boolean) || null);
const hName = (name) => (node) => node.data?.hName === name;
const className = (name) => (node) => (node.data?.hProperties?.className || []).includes(name);

const ATELIER = `# Atelier {align:center}

::::canvas{responsive}
:::bandeau{full, bg:#1e293b, color:white}
## Six samedis
:::
:::programme{two-thirds}
1. Un **gras**

Vous repartez. [Huit places]{color:#b91c1c, weight:bold}
:::
::::

Après.
`;

test('remark : un canvas devient ses blocs, leur Markdown lu par remark', { skip: tree }, async () => {
  const root = await mdast(ATELIER);
  const canvas = find(root, className('mdl-canvas'));
  assert.ok(canvas, 'the canvas');
  assert.equal(canvas.data.hName, 'div');
  const blocks = canvas.children.filter(className('mdl-block'));
  assert.deepEqual(blocks.map((block) => block.data.hProperties['data-block-name']), ['bandeau', 'programme']);
  assert.match(blocks[0].data.hProperties.style, /background-color:#1e293b/);
  // Le corps d'un bloc : de vrais nœuds mdast, pas du HTML.
  assert.ok(find(blocks[1], (node) => node.type === 'strong'), 'the bold text');
  assert.ok(find(blocks[1], (node) => node.type === 'list'), 'the list');
  const styled = find(blocks[1], className('mdl-styled'));
  assert.match(styled.data.hProperties.style, /color:#b91c1c/);
  assert.equal(find(styled, (node) => node.type === 'text').value, 'Huit places');
  // Le titre aligné, sans son indication ; le paragraphe d'après, intact.
  assert.equal(root.children[0].type, 'heading');
  assert.equal(root.children[0].data.hProperties.style, 'text-align:center');
  assert.equal(root.children[0].children[0].value, 'Atelier');
  assert.equal(root.children.at(-1).children[0].value, 'Après.');
  assert.ok(!JSON.stringify(root).includes('::::'), 'no mark left');
});

test('remark : médias, texte stylé, code laissé tel quel', { skip: tree }, async () => {
  const root = await mdast('Une image ![carte](carte.svg){width:half, radius:md} et `[code]{x}` et !audio(son.mp3).\n');
  const figure = find(root, className('mdl-media--image'));
  assert.ok(figure.data.hProperties.className.includes('mdl--half'));
  assert.equal(find(figure, hName('img')).data.hProperties.src, 'carte.svg');
  assert.equal(find(root, (node) => node.type === 'inlineCode').value, '[code]{x}');
  assert.equal(find(find(root, className('mdl-media--audio')), hName('audio')).data.hProperties.src, 'son.mp3');
});

test('remark : un tableau aux cellules fusionnées et colorées', { skip: tree }, async () => {
  const root = await mdast('| Équipe | T1 | T2 |\n|---|---|---|\n| York | Fermé {bg:#fef3c7} | > |\n| Leeds | 1 | 2 |\n');
  const table = find(root, hName('table'));
  const rows = table.children[1].children;
  const cells = rows[0].children;
  assert.equal(cells.length, 2, 'the covered cell is gone');
  assert.equal(cells[1].data.hProperties.colSpan, 2);
  assert.match(cells[1].data.hProperties.style, /background:#fef3c7/);
  assert.equal(cells[1].children[0].value, 'Fermé');
  assert.equal(rows[1].children.length, 3);
});

test('remark : un bloc jamais fermé reste du texte', { skip: tree }, async () => {
  const open = await mdast('::::canvas{responsive}\n:::a{half}\nTexte\n:::\n');
  assert.ok(!find(open, className('mdl-canvas')));
  assert.match(JSON.stringify(open), /Texte/);
});

test('remark jusqu’au HTML : canvas, styles, tableau', { skip: html }, async () => {
  const out = await render(ATELIER);
  assert.match(out, /<h1 style="text-align:center">Atelier<\/h1>/);
  assert.match(out, /<div class="mdl-canvas mdl-canvas--responsive"/);
  assert.match(out, /<strong>gras<\/strong>/);
  assert.match(out, /<span class="mdl-styled" style="color:#b91c1c;font-weight:bold">Huit places<\/span>/);
  const table = await render('| A | B |\n|---|---|\n| x | > |\n');
  assert.match(table, /<td colspan="2">x<\/td>/);
  assert.ok(!/<td><\/td>/.test(table), table);
});

test('remark avec remark-directive : le canvas est lu, les autres directives restent', { skip: directive }, async () => {
  const out = await render(`${ATELIER}\n:::note\nUne note.\n:::\n`, [remarkDirective]);
  assert.match(out, /<div class="mdl-canvas mdl-canvas--responsive"/);
  assert.match(out, /data-block-name="programme"/);
  assert.match(out, /Une note\./);
  assert.ok(!out.includes(':::'), out);
});

test('remark : un média parmi du texte est un <span>, seul dans son paragraphe une figure', { skip: html }, async () => {
  const among = await render('Une image ![carte](carte.svg){half} dans la phrase.\n');
  assert.match(among, /<p>Une image <span class="mdl-media mdl-media--image mdl-media--inline[^"]*"/);
  assert.ok(!among.includes('<figure'));
  assert.match(await render('![carte](carte.svg){half}\n'), /<figure class="mdl-media mdl-media--image/);
});
