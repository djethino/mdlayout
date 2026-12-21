// Les types du plugin marked de mdlayout (`@asymptomatik/mdlayout/marked`).
export interface MarkedMdLayoutOptions {
  /** Montrer le nom des blocs (d'office, oui). */
  includeLabels?: boolean;
  blockHeights?: Record<string, number>;
  /** Rendre le Markdown du texte des blocs ; sans elle, l'instance de marked qui lit le document. La sortie n'est pas
   *  assainie : c'est à l'appelant de le faire (DOMPurify, par exemple). */
  renderMarkdown?: (text: string) => string;
}
/** L'extension : `marked.use(markedMdLayout())`. Elle porte ses `extensions`, `walkTokens` et `hooks`, comme marked les
 *  attend. */
export function markedMdLayout(options?: MarkedMdLayoutOptions): {
  extensions: unknown[];
  walkTokens: (token: unknown) => void;
  hooks: { preprocess: (markdown: string) => string };
};
