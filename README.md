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

Le contenu se modifie dans le portail `espace.fenohasina.fr`. Le site demande la version en ligne
au démarrage (`/du/publication.json`, 3 secondes au plus) et l'affiche tout de suite. Si le portail
ne répond pas, ou répond autre chose que prévu, le site affiche `src/content/editorial.json`.
Le portail montre aussi le brouillon dans un cadre, à l'adresse du site suivie de `?apercu=1`.

Chaque construction en ligne (envoi sur `main`, bouton, puis une fois par semaine) reprend la
publication comme contenu de secours, après contrôle. Ce remplacement vaut pour la construction
seulement : le fichier du dépôt ne change pas.

Chaque nuit, `.github/workflows/garder-le-texte-publie.yml` copie la publication dans
`publications/du.json`, et l'enregistre sur `main` seulement si elle a changé. C'est une copie de
sécurité : le site ne la lit pas, et la tâche ne touche pas à `editorial.json`. Pour remettre un
ancien texte, prenez ce fichier dans l'historique du dépôt. Un texte retiré du site reste dans cet
historique, qui est public. Si une rubrique nouvelle apparaît, ajoutez-la d'abord au schéma.

Le format est dans `src/content/editorial.schema.json`, le même que dans le portail. Pour contrôler
un export : `npm run check:contenu -- chemin/vers/contenu.json`. Dans `editorial.json`, le tableau
`sections` fixe l'ordre du parcours. Conservez les `id` et `slug` des sections et les `slug` des
leçons déjà publiées : les liens et la progression les utilisent.

Les valeurs partagées viennent de `src/content/editorial.defaults.json`. Si elles changent, copiez
le fichier entier dans `du/contenu-par-defaut.json` du portail. Faites de même pour le schéma
vers `du/schema.json`. Lancez `DU_PORTAIL=/chemin/du/portail npm run check` avec les deux dépôts
à jour pour vérifier leur identité. Le contrôle porte sur les fichiers versionnés. Il ne lit ni
la publication ni les brouillons. Sans `DU_PORTAIL`, seuls les contrôles du site tournent.

Une section peut avoir une couleur (`aubergine`, `sarcelle`, `rose`, `cerise`) et n'avoir aucun
quiz. Une page peut montrer une image ou un document : leurs adresses mènent seulement à
`fichiers.fenohasina.fr`.

Les textes d'aide et les exemples des outils, ainsi que certains exemples dans les dessins, sont
dans `src/content/editorial.defaults.json`. Un export du portail peut contenir ses propres valeurs,
qui passent devant. Les dessins des animations, le nombre de leurs étapes et les moteurs des outils
relèvent du code.

Les règles de rédaction sont dans `docs/PLAN.md`, le parcours et la navigation dans
`docs/PARCOURS.md`, les scénarios des animations dans `docs/SCENES.md`.

Dans les textes :

- `**gras**` et `*italique*` ;
- `[[doi]]` ou `[[doi|le DOI]]` rend un mot survolable, à partir de `src/content/glossary.ts` ;
- `[texte](https://adresse)` crée un lien.

Pour les leçons déjà publiées, `src/content/lesson-practice.json` fournit un objectif et une mise en
pratique, identifiés par la section et la leçon. Pour remplacer cette activité dans le portail,
ajoutez un intertitre « Vérifier en pratique », puis le texte de la question et la proposition de
réponse dans un bloc repliable. L’activité du portail prend alors la place de l’activité fournie par
le site.

## Développement

Il faut Node.js 22 ou plus récent.

```bash
npm install
npm run dev          # site local
npm run check        # types, lint, tests
npm run check:liens  # liens externes
```

## Publication

Le site est publié sur GitHub Pages à chaque envoi sur `main`, et une fois par semaine. Le workflow
`.github/workflows/pages.yml` lance `npm run check`, reprend la publication du portail, construit,
et ne publie que si le contrôle passe. Dans les réglages du dépôt, Pages doit avoir pour source « GitHub Actions ». Pour
republier sans modification : onglet Actions, « Publier le site », « Run workflow ».

## Technique

React 19, TypeScript strict, Vite, React Router (routage par ancre pour GitHub Pages), CSS Modules,
Vitest et Testing Library. La logique de chaque fonctionnalité est séparée de ses composants, et
testée à part. Voir `CLAUDE.md` pour l'organisation du code.

## Droits

Depuis le 2 janvier 2027, les textes et les animations sont sous licence
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr), avec l'accord des auteurs :
partage et adaptation permis en citant les auteurs, sans usage commercial et sous la même licence.
La mention affichée est dans `src/content/licence.ts`. Le code du site garde tous ses droits.

Les règles APA suivent le guide de la BU Lyon 1 (licence CC BY-NC-ND), qui reste la référence et
n'est pas reproduit ici. Les logos appartiennent à leurs institutions.
