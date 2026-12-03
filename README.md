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
- Une page de ressources conseillées, rangées par rubrique.

Aucun compte, aucune mesure d'audience : la progression reste dans le navigateur.

## Modifier le contenu

Tous les textes sont des données, dans `src/content/data/`, séparées du code. On les modifie dans
l'éditeur en ligne Pages CMS ([app.pagescms.org](https://app.pagescms.org)), configuré par
`.pages.yml` : une personne invitée par courriel n'a pas besoin de compte GitHub. Le mode d'emploi
est dans `docs/GUIDE-EDITION.md`. Les règles de rédaction sont dans `docs/PLAN.md`, le parcours et la
navigation dans `docs/PARCOURS.md`, les scénarios des animations dans `docs/SCENES.md`.

Pour ouvrir l'éditeur la première fois : se connecter avec GitHub sur app.pagescms.org, installer
son application GitHub sur ce seul dépôt, ouvrir le dépôt, puis inviter les personnes par courriel.

Dans les textes :

- `**gras**` et `*italique*` ;
- `[[doi]]` ou `[[doi|le DOI]]` rend un mot survolable, à partir de `src/content/data/glossaire.json` ;
- `[texte](https://adresse)` crée un lien.

## Développement

Il faut Node.js 22 ou plus récent.

```bash
npm install
npm run dev          # site local
npm run check             # types, lint, tous les tests
npm run check:publication # ce qui bloque la publication : types, lint, tests sauf la relecture
npm run test:relecture    # la relecture du style du contenu, seule
npm run check:liens       # liens externes
```

## Publication

Le site est publié sur GitHub Pages à chaque envoi sur `main`, y compris depuis l'éditeur. Le
workflow `.github/workflows/pages.yml` lance `npm run check:publication` puis `npm run build`, et ne
publie que si ce contrôle passe. En parallèle, la relecture du style ne bloque rien : ses remarques
vont dans un ticket, qui se ferme seul quand tout est corrigé. Un échec de publication ouvre aussi
un ticket, assigné au propriétaire du dépôt. Dans les réglages du dépôt, Pages doit avoir pour source « GitHub Actions ». Pour
republier sans modification : onglet Actions, « Publier le site », « Run workflow ».

## Technique

React 19, TypeScript strict, Vite, React Router (routage par ancre pour GitHub Pages), CSS Modules,
Vitest et Testing Library. La logique de chaque fonctionnalité est séparée de ses composants, et
testée à part. Voir `CLAUDE.md` pour l'organisation du code.

## Droits

Les règles APA suivent le guide de la BU Lyon 1 (licence CC BY-NC-ND), qui reste la référence et
n'est pas reproduit ici. Les logos appartiennent à leurs institutions.
