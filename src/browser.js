// L'entrée de la version pour une page web sans npm (`dist/mdlayout.iife.js`, global `mdlayout`) : toute la
// bibliothèque, et les trois greffons, pour qui charge marked, markdown-it ou unified par une balise <script>.
export * from './index.js';
export { markedMdLayout } from './adapters/marked-plugin.js';
export { markdownItMdLayout } from './adapters/markdown-it-plugin.js';
export { remarkMdLayout } from './adapters/remark-plugin.js';
