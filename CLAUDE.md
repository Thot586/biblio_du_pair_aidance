# Support biblio et IA du DU de pair-aidance

Site statique React 19 + TypeScript + Vite, publié sur GitHub Pages. Tout le contenu est en
français. Voir `docs/PLAN.md` pour les décisions et les règles de rédaction.

## Commandes

- `npm run dev` : serveur local.
- `npm run check` : types, lint et tous les tests. À lancer avant chaque commit.
- `npm run check:publication` : le contrôle qui bloque la publication (tout sauf la relecture du style).
- Publication : automatique à chaque envoi sur `main` (`.github/workflows/pages.yml` : contrôle, construit, publie). Il n'y a plus de commande `deploy` ni de branche `gh-pages` à alimenter.
- `npm run check:liens` : vérifie les liens externes du contenu.

## Organisation

- `src/content/data/` : tout le contenu, en JSON, modifié par l'éditeur Pages CMS (`.pages.yml`). Les modules de `src/content/` le chargent et corrigent l'apostrophe tapée au clavier.
- `src/features/` : une fonctionnalité par dossier. La logique pure et testée est séparée des composants.
- `src/scenes/` : une animation par fichier, dessinée avec `features/scene-player/kit.tsx`.
- `src/shared/` : utilitaires et composants d'interface communs.
- `src/pages/` : une page par route. Routage par ancre (`#/...`) à cause de GitHub Pages.

## À respecter

- Les PDF sources (articles, supports) ne vont jamais dans ce dépôt public.
- Aucune référence ni aucun chiffre de mémoire : vérifier dans Zotero, puis Crossref ou la source primaire.
- Le guide APA de la BU Lyon 1 est sous licence CC BY-NC-ND : on applique ses règles, on ne copie ni ses textes ni ses exemples.
- Un terme technique du contenu s'écrit `[[id]]` pour être survolable. Un test le vérifie.
- Une scène ne dépend que de `frame` (pas de CSS animé) : mêmes entrées, même image.
- Accessibilité non négociable : clavier, lecteur d'écran, mouvements réduits, téléphone 360 px.
- Avant de toucher à la navigation ou à l'ordre d'une page, lire `docs/PARCOURS.md`.
- La recherche se nourrit du contenu (`features/search/documents.ts`) : toute nouvelle page de
  contenu ou tout nouvel outil doit y apparaître. Un test le vérifie.
- Le contenu se modifie aussi depuis l'éditeur : un test ne recopie jamais un texte du contenu, il le
  lit dans les données. `content.test.ts` vérifie la structure et bloque la publication ;
  `editorial.test.ts` relit le style et signale sans bloquer.
- Une nouvelle sorte de bloc, animation, outil ou rubrique de ressources s'ajoute aussi dans
  `.pages.yml`. Un test le vérifie.
