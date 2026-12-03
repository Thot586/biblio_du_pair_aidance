# Plan du support

Support pédagogique pour la recherche bibliographique et l'utilisation de l'IA dans le cadre du DU
de pair aidance. Conception : Dr FENOHASINA T.J. Félicien et Mme LONG Aude.

## Pour qui, pour quoi

Des pair-aidantes et pair-aidants en santé mentale et neurodiversité, sans formation académique.
Le site doit rassurer, rester facile à lire et ne jamais surcharger la vue.

## Décisions de cadrage

- **Vidéos** : animations SVG/React dans la page, avec lecture, pause, retour, vitesse et texte à
  côté. Pas de fichier vidéo. Le bouton Écouter utilise la voix du navigateur.
- **Règle IA** : brainstorming, recherche, analyse de PDF, plan, aide à la rédaction et correction
  sont permis, à condition de tout vérifier et ajuster. Toute donnée sensible doit être anonymisée.
  L'IA n'est pas une source : on déclare son usage en annexe.
- **APA** : le guide de la BU Lyon 1 de juillet 2026 fait référence (« & », « In », « (Ed.) »,
  « s. d. »). Il est sous licence CC BY-NC-ND : ne rien copier, tout réécrire, créditer et renvoyer
  vers lui.
- **Termes techniques** : survol pour l'explication courte, clic pour le détail.
- **Publication** : GitHub Pages public, avec contacts et logos.

## Plan du site

1. Par où commencer ?
2. Comment trouver ma question de recherche ?
3. Quels mots utiliser pour chercher ?
4. Où chercher : quel outil choisir ?
5. Comment trier ce que je trouve ?
6. Comment citer et faire ma bibliographie ?
7. L'IA peut-elle m'aider ?
8. Boîte à outils : outils interactifs, glossaire, contacts, sources.

Hors périmètre : méthodes d'enquête (entretien, questionnaire, observation).

Le parcours de la personne dans le site, et ce qu'il faut respecter en ajoutant une page, sont
décrits dans `docs/PARCOURS.md`.

## Fil rouge

Sam, personne fictive de la promotion, travaille en addictologie. Son sujet : la pair-aidance en
addictologie. Sa question : « Comment une personne pair-aidante trouve-t-elle sa place dans une
équipe d'addictologie ? ». Ne pas utiliser de pronom genré pour Sam.

## Règles de rédaction

**La voix : une personne qui anime un atelier, pas un robot.**

- On s'adresse à quelqu'un : « Prenons un exemple », « Regardons ensemble », « Vous vous demandez
  peut-être… ».
- On explique pourquoi avant d'expliquer comment.
- On anticipe les blocages et on les rend normaux : « Si cela vous paraît flou, c'est normal au
  début ».
- On relie les idées entre elles : « Maintenant que vous avez votre question, cherchons les mots ».
- On part d'un exemple concret, le plus souvent celui de Sam.
- Bannis : les formules de slogan, les aphorismes, les antithèses à la chaîne (« ce n'est pas X,
  c'est Y »), le ton publicitaire, les suites de phrases de cinq mots.

**La forme.**

- Des phrases simples, de longueur variée. Le vouvoiement. La voix active.
- Chaque leçon commence par « L'essentiel » (la réponse et les points à retenir), puis l'animation,
  puis le détail dans un « voir plus ».
- Le titre d'une leçon est la question que se pose la personne. Les titres restent courts.
- Pas de point médian : des tournures épicènes, ou « étudiantes et étudiants ».
- Chiffres et références : uniquement des sources vérifiées (DOI, titre, auteurs, année).
- Faits datés : ce qui change vite (prix, limites des outils) porte sa date de vérification.

## Vérifications

`npm run check` lance les types, le lint et tous les tests. `content.test.ts` contrôle la structure
du contenu (identifiants, liens, termes du glossaire) et bloque la publication. `editorial.test.ts`
relit la lisibilité et la typographie, et signale sans bloquer : un texte corrigé dans l'éditeur
paraît tout de suite.
