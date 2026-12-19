// La version <script src> (`dist/mdlayout.iife.js`, global `mdlayout`) : chargée comme une page la chargerait, elle
// rend un canvas et donne ses feuilles de style. L'essai se saute (et le dit) tant qu'elle n'est pas construite
// (`vite build --config vite.iife.config.js`, fait par scripts/publish-mdlayout.mjs avant de publier).
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const file = new URL('../dist/mdlayout.iife.js', import.meta.url);
const built = existsSync(file) ? false : 'dist/mdlayout.iife.js is not built';

test('la version <script src> pose le global mdlayout', { skip: built }, () => {
  const page = { console };
  page.window = page;
  page.self = page;
  runInNewContext(readFileSync(file, 'utf8'), page);
  const { mdlayout } = page;
  assert.equal(typeof mdlayout.mdlayout, 'function');
  const html = mdlayout.mdlayout('::::canvas{responsive}\n:::a{half}\nGauche\n:::\n:::b{half}\nDroite\n:::\n::::\n');
  assert.match(html, /mdl-canvas--responsive/);
  assert.match(html, /Droite/);
  assert.match(mdlayout.generateBaseCSS(), /\.mdl-canvas/);
  assert.match(mdlayout.generatePageCSS(), /\.mdl-page/);
  for (const plugin of ['markedMdLayout', 'markdownItMdLayout', 'remarkMdLayout']) assert.equal(typeof mdlayout[plugin], 'function', plugin);
});
