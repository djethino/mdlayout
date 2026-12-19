// Les types du greffon remark de mdlayout (`@asymptomatik/mdlayout/remark`).
export interface RemarkMdLayoutOptions {
  /** Montrer le nom des blocs (d'office, oui). */
  includeLabels?: boolean;
  blockHeights?: Record<string, number>;
  /** Faux : une page de vidéo en ligne devient un lien, pas un cadre (là où les cadres sont interdits). */
  embeds?: boolean;
}
/** Le greffon : `unified().use(remarkParse).use(remarkMdLayout)…` (après remark-gfm et remark-directive). */
export function remarkMdLayout(this: unknown, options?: RemarkMdLayoutOptions): (tree: unknown, file: unknown) => void;
export default remarkMdLayout;
