// L'adaptateur marked sans marked (pas installé) : son extension de bloc, appelée comme marked l'appelle.
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { markedMdLayout } from '../src/adapters/marked-plugin.js';

const canvas = markedMdLayout().extensions.find((extension) => extension.name === 'mdlayout');

test('un canevas pour marked va jusqu’à son « :::: » seul, pas jusqu’à celui d’un bloc de code', () => {
  const source = '::::canvas{responsive}\n:::a{full}\n```markdown\n::::\n```\n:::\n::::\nAprès.\n';
  const token = canvas.tokenizer(source);
  assert.ok(token && !token.error, JSON.stringify(token));
  assert.equal(token.raw, '::::canvas{responsive}\n:::a{full}\n```markdown\n::::\n```\n:::\n::::\n');
  // Un canevas jamais refermé reste du texte ; un « :::: » au milieu d’une ligne ne ferme rien.
  assert.equal(canvas.tokenizer('::::canvas\n:::a\nx ::::\n:::\n'), undefined);
  // Les fins de ligne CRLF.
  assert.equal(canvas.tokenizer('::::canvas\r\n:::a{full}\r\nx\r\n:::\r\n::::\r\nsuite').raw, '::::canvas\r\n:::a{full}\r\nx\r\n:::\r\n::::\r\n');
});

test('marked : un média seul dans son paragraphe est une figure, parmi du texte un <span>', () => {
  const plugin = markedMdLayout();
  const media = plugin.extensions.find((extension) => extension.name === 'mdlayout-media');
  const token = () => media.tokenizer('![a](a.png){half}');
  const alone = { type: 'paragraph', tokens: [token()] };
  plugin.walkTokens(alone);
  assert.match(media.renderer(alone.tokens[0]), /^<figure class="mdl-media mdl-media--image/);
  const among = { type: 'paragraph', tokens: [{ type: 'text', raw: 'Voici ' }, token(), { type: 'text', raw: ' ici.' }] };
  plugin.walkTokens(among);
  assert.match(media.renderer(among.tokens[1]), /^<span class="mdl-media mdl-media--image mdl-media--inline/);
});
