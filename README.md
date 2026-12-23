# Recherche documentaire et IA, pas à pas

Support pédagogique pour la recherche bibliographique et l'utilisation de l'IA dans le cadre du DU
de pair aidance (Université Lyon 1, Le Vinatier, Centre ressource de réhabilitation).

Conception : Dr FENOHASINA T.J. Félicien et Mme LONG Aude.

**Site en ligne : https://thot586.github.io/biblio_du_pair_aidance/**

## Ce que contient le site

- Un parcours en sept sections, chacune sous forme de question, lisibles dans n'importe quel ordre.
- Une recherche sur tout le site, qui accepte les fautes et les questions en langage courant.
- Des animations avec lecture, pause, retour et vitesse, accompagnées de leur texte.
- Des quiz sans note et des termes techniques expliqués au survol et au clic.
- Sept outils : atelier de question, mots de recherche, choix de l'outil, mise en forme d'une
  référence APA, vérification d'une référence, préparation d'une demande à une IA, déclaration d'usage de l'IA.

Aucun compte, aucune mesure d'audience : la progression reste dans le navigateur.

## Modifier le contenu

Le fichier `src/content/editorial.json` contient le contenu éditorial versionné : parcours, leçons,
quiz, glossaire, sources, contacts, pages d’information et textes des animations. Le tableau
`sections` fixe l’ordre du parcours. Conservez les champs `id` et `slug` des sections et le
`slug` des leçons déjà publiées, car les liens et la progression les utilisent.

Le contrat est dans `src/content/editorial.schema.json`. Le site contrôle la forme, les adresses,
les renvois vers le glossaire et la cohérence des blocs avant le build. Pour contrôler un export
sans le recopier dans le site, lancez `npm run check:contenu -- chemin/vers/contenu.json`.
Pour construire le site avec cet export, placez le JSON validé à la place du fichier éditorial.
Les dessins des animations, le nombre de leurs étapes et les moteurs des outils relèvent du code.

Les textes d’aide et les exemples des outils, ainsi que certains exemples dans les dessins,
sont dans `src/content/editorial.defaults.json`. Un export de l’atelier peut contenir ses propres
valeurs, qui priment sur ces défauts. Les exports plus anciens récupèrent les rubriques manquantes.
Aude peut aussi ajouter des blocs aux pages existantes : paragraphes, encadrés, listes, animations
ou liens et documents. Le format définit les longueurs des textes placés dans les dessins.

Les règles de rédaction sont dans `docs/PLAN.md`, le parcours et la navigation dans
`docs/PARCOURS.md`, les scénarios des animations dans `docs/SCENES.md`.

Dans les textes :

- `**gras**` et `*italique*` ;
- `[[doi]]` ou `[[doi|le DOI]]` rend un mot survolable, à partir de `src/content/glossary.ts` ;
- `[texte](https://adresse)` crée un lien.

## Développement

Il faut Node.js 22 ou plus récent.

```bash
npm install
npm run dev          # site local
npm run check        # types, lint, tests
npm run check:liens  # liens externes
```

## Publication

Le site est publié sur GitHub Pages à chaque envoi sur `main`. Le workflow
`.github/workflows/pages.yml` lance `npm run check` puis `npm run build`, et ne publie que si le
contrôle passe. Dans les réglages du dépôt, Pages doit avoir pour source « GitHub Actions ». Pour
republier sans modification : onglet Actions, « Publier le site », « Run workflow ».

## Technique

React 19, TypeScript strict, Vite, React Router (routage par ancre pour GitHub Pages), CSS Modules,
Vitest et Testing Library. La logique de chaque fonctionnalité est séparée de ses composants, et
testée à part. Voir `CLAUDE.md` pour l'organisation du code.

## Droits

Les règles APA suivent le guide de la BU Lyon 1 (licence CC BY-NC-ND), qui reste la référence et
n'est pas reproduit ici. Les logos appartiennent à leurs institutions.
