---
format: a4
theme: { name: "Blackboard", font: sans, headings: serif, text: "#f1f5f0", heading: "#fde68a", link: "#93c5fd", accent: "#fde68a", surface: "#24423a" }
background: "#1b3a33"
---

# Le manuel du phare {align:center}

[[toc]]

## Colonnes

::::canvas{responsive}
:::texte{two-thirds}
Le phare guide les navires depuis 1902. Un [mot surligné]{bg:#fde68a, color:#1b3a33}, un <u>mot souligné</u> et une note[^histoire].
:::
:::image{third}
![La carte du phare](carte.svg){#fig-carte, radius:md}
:::
::::

Voir @fig-carte pour l’emplacement.

## Page libre

::::page{size:16:9, bg:#0f172a}
:::titre{x:8%, y:12%, w:84%, h:30%, size:48px, weight:700, color:#fde68a}
Une page composée comme une diapositive
:::
:::forme{x:8%, y:55%, w:30%, h:30%, shape:ellipse, fill:#93c5fd}
:::
::::

## Tableau fusionné

| Poste | Matin | Après-midi |
|---|---|---|
| Lundi {bg:#24423a} | Ouvert | > |
| Mardi | Fermé | Ouvert |
| Mercredi | ^ | Fermé |

## Encadrés et tâches {#encadres}

> [!NOTE]
> Le phare se visite sur rendez-vous.

> [!WARNING]
> L’escalier compte 230 marches.

> [!tip] Avant de monter
> Prévoir une ==lampe frontale== et de bonnes chaussures.

> [!faq]- Peut-on monter seul ?
> Non : un gardien accompagne chaque groupe.

> [!tldr]+
> Visite guidée, 230 marches, une heure.

> [!bug] Lampe de secours
> > [!quote]
> > « Elle clignote les soirs de brume. » (le gardien)

- [x] Vérifier la lampe
- [ ] Repeindre la porte

## Vocabulaire

Lanterne
: La salle vitrée au sommet, où tourne l’optique.

Feu à éclats
: Un feu dont la lumière s’allume et s’éteint à un rythme fixe.
: Chaque phare a le sien, pour qu’on le reconnaisse.

## Liens

Les diapositives de la visite : [[slides|la présentation]], et la [[slides#Le phare la nuit|nuit au phare]]. Retour aux
[encadrés](#encadres). La carte dans la phrase ![carte](carte.svg){width:60px} reste dans la ligne, et en grand :

![[carte.svg|200]]

## Équation

$$
d = \sqrt{2 R h} \label{portee}
$$

La portée est donnée par $\eqref{portee}$.

## Vidéo

!video(https://www.youtube.com/watch?v=dQw4w9WgXcQ){width:full}

---slide---

```mermaid
flowchart LR
  A[Appel reçu] --> B{Urgence ?}
  B -->|oui| C[Transférer au dentiste]
  B -->|non| D[Proposer un rendez-vous]
  D --> E((Fin))
```

Fin du manuel, avec une deuxième note[^gardien] et un rappel de la première[^histoire].

[^histoire]: Construit après le naufrage de 1899.

[^gardien]: Le dernier gardien est parti en 1994.

    Depuis, le feu est télécommandé depuis la côte.


