// Les essais de mdlayout (Écume n'en avait aucun). Lancer : node --test packages/mdlayout/test/mdlayout.test.js
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { mdlayout, parseCanvas, parseHints, safeCssValue } from "../src/index.js";

const sample = "::::canvas{responsive}\n:::hero{full, bg:#1a1a2e, color:white, pad:loose}\n# Welcome\n:::\n:::sidebar{beside hero, third}\nNav\n:::\n::::";

test("les indications se lisent : mots, clés et valeurs, guillemets", () => {
  const hints = parseHints('{full, bg:#1a1a2e, below:"a b"}');
  assert.ok(JSON.stringify(hints).includes("full"));
  assert.ok(JSON.stringify(hints).includes("#1a1a2e"));
});

test("un canevas a ses blocs, dans l'ordre", () => {
  const [canvas] = parseCanvas(sample);
  assert.ok(canvas, "un canevas");
  const text = JSON.stringify(canvas);
  assert.ok(text.indexOf("hero") >= 0 && text.indexOf("hero") < text.indexOf("sidebar"), text);
});

test("le rendu échappe le texte : rien ne devient du code", () => {
  const html = mdlayout("::::canvas{responsive}\n:::a{full}\n<script>alert(1)</script>\n:::\n::::");
  assert.ok(!html.includes("<script>"), html);
  assert.ok(html.includes("&lt;script&gt;"), html);
});

test("une indication de style ne sort pas de sa valeur (pas de CSS injecté)", () => {
  for (const evil of ["red;position:fixed", "url(https://example.com/x.png)", "expression(alert(1))"]) {
    assert.equal(safeCssValue(evil), "", evil);
    const html = mdlayout(`::::canvas{responsive}\n:::a{bg:${evil}}\nx\n:::\n::::`);
    assert.ok(!html.includes("position:fixed") && !html.includes("url(") && !html.includes("expression("), `${evil} → ${html}`);
  }
  assert.equal(safeCssValue("#1a1a2e"), "#1a1a2e");
  assert.ok(mdlayout("::::canvas{responsive}\n:::a{bg:#1a1a2e}\nx\n:::\n::::").includes("background-color:#1a1a2e"));
});

test("le placement fixe tient avec un cycle (a sous b, b sous a)", () => {
  const html = mdlayout("::::canvas{fixed}\n:::a{below b}\nA\n:::\n:::b{below a}\nB\n:::\n::::");
  assert.ok(html.includes("mdl"), html);
});

test('a video page becomes a link where frames are not allowed (embeds: false)', async () => {
  const { renderToHTML, parseMedia } = await import('../src/index.js');
  const video = parseMedia('!video(https://www.youtube.com/watch?v=abc123){width:full}');
  assert.match(renderToHTML(video), /<iframe/);
  const link = renderToHTML(video, { embeds: false });
  assert.ok(!link.includes('<iframe'), link);
  assert.match(link, /<a class="mdl-media__link" href="https:\/\/www\.youtube\.com\/watch\?v=abc123">▶ youtube\.com<\/a>/);
  // A video file stays a player: nothing to frame.
  assert.match(renderToHTML(parseMedia('!video(film.mp4)'), { embeds: false }), /<video src="film\.mp4"/);
});

test("beside place le bloc à droite de sa référence ; à côté d'un bloc full, il passe à la ligne", () => {
  const grid = (text) => Object.fromEntries([...mdlayout(text).matchAll(/data-block-name="(\w+)"[^>]*?style="[^"]*?(grid-row:\d+;)?grid-column:([^"]+)"/g)].map((m) => [m[1], `${m[2] ?? ""}${m[3]}`]));
  assert.deepEqual(grid("::::canvas{responsive}\n:::programme{two-thirds}\nP\n:::\n:::infos{beside programme, third}\nI\n:::\n::::"), {
    programme: "grid-row:1;1 / span 8",
    infos: "grid-row:1;9 / span 4",
  });
  assert.deepEqual(grid("::::canvas{responsive}\n:::hero{full}\nH\n:::\n:::side{beside hero, third}\nS\n:::\n::::"), {
    hero: "auto / span 12",
    side: "auto / span 4",
  });
});

test("une largeur en pourcentage d'un bloc de grille est sa part de colonnes, pas un style de plus", () => {
  const html = mdlayout("::::canvas{responsive}\n:::a{width:40%}\nGauche\n:::\n:::b{width:60%}\nDroite\n:::\n::::\n");
  assert.ok(html.includes("span 5") && html.includes("span 7"), html);
  assert.ok(!/style="[^"]*width:/.test(html), html);
});

test("overlay pose le bloc sur sa référence, dans les mêmes cases", () => {
  const html = mdlayout("::::canvas{responsive}\n:::photo{half}\nImage\n:::\n:::legende{overlay photo}\nTexte\n:::\n::::\n");
  const cells = [...html.matchAll(/style="(grid-row:\d+;grid-column:\d+ \/ span \d+)"/g)].map((m) => m[1]);
  assert.equal(cells.length, 2, html);
  assert.equal(cells[0], cells[1], html);
});

test("un texte hors d'un bloc dans un canevas reste visible ; un nom de bloc peut avoir un tiret ou un accent", () => {
  const html = mdlayout("::::canvas{responsive}\n:::bloc-gauche{half}\nA\n:::\nperdu ?\n:::élan{half}\nB\n:::\n::::\n");
  assert.ok(html.includes("perdu ?"), html);
  assert.ok(html.includes('data-block-name="bloc-gauche"') && html.includes('data-block-name="élan"'), html);
});

test("un fond sans couleur de texte donne au texte l'encre qui se lit dessus (thème sombre compris)", () => {
  const pale = mdlayout('::::canvas{responsive}\n:::infos{third, bg:#f1f5f9}\nTexte\n:::\n::::\n');
  assert.match(pale, /background-color:#f1f5f9;[^"]*color:#1f2328/);
  const dark = mdlayout('[mot]{bg:#1e293b}');
  assert.match(dark, /color:#f5f5f7/);
  // Une couleur donnée reste celle-là ; un fond qui n'est pas un #hex ne devine rien.
  assert.ok(!/#1f2328/.test(mdlayout('[mot]{bg:#fde68a, color:#b91c1c}')));
  assert.ok(!/color:#/.test(mdlayout('[mot]{bg:yellow}').replace(/background-color:yellow/, '')));
});

test("un « $ » du texte reste tel quel : le HTML produit n'est pas lu comme un motif de remplacement", () => {
  for (const text of ["5 $$ et $& puis $` et $'", "prix : 3 $"]) {
    const html = mdlayout(`::::canvas{responsive}\n:::a{full}\n${text}\n:::\n::::`);
    assert.ok(html.includes(text.replace(/&/g, "&amp;").replace(/'/g, "'")), html);
    assert.ok(!html.includes("::::canvas"), `le texte source recopié : ${html}`);
    const page = mdlayout(`::::page{w:200, h:100}\n:::text{x:0, y:0, w:100, h:50}\n${text}\n:::\n::::`);
    assert.ok(!page.includes("::::page"), `la page recopiée : ${page}`);
    const inline = mdlayout(`avant [${text}]{color:red} après`);
    assert.ok(inline.includes("avant") && !inline.includes("<!--mdl-inline"), inline);
  }
});

test("mdlayout() : un média seul sur sa ligne est une figure, au milieu d'une phrase un <span>", () => {
  assert.match(mdlayout("![a](a.png){half}"), /^<figure class="mdl-media/);
  const html = mdlayout("Texte ![a](a.png){half} et !audio(son.mp3) ici.\n\n!video(clip.mp4)");
  assert.match(html, /^Texte <span class="mdl-media mdl-media--image mdl-media--inline[^>]*><img[^>]*><\/span> et <span class="mdl-media mdl-media--audio mdl-media--inline/);
  assert.match(html, /\n\n<figure class="mdl-media mdl-media--video/);
});

test("une police a sa famille de repli : celle de Markdownazol, sans-serif sinon ; une liste écrite reste", () => {
  const style = (font) => mdlayout(`[mot]{font:"${font}"}`).match(/style="([^"]*)"/)[1];
  assert.equal(style("Times New Roman"), "font-family:'Times New Roman', serif");
  assert.equal(style("Courier New"), "font-family:'Courier New', monospace");
  assert.equal(style("Inter"), "font-family:Inter, sans-serif");
  assert.equal(style("monospace"), "font-family:monospace");
});
