# Modifier le site avec l'éditeur

Ce guide s'adresse aux personnes invitées à modifier les textes du site. Aucune connaissance
technique n'est nécessaire.

## Se connecter

Vous recevez une invitation de Pages CMS par courriel. Suivez son lien : vous n'avez pas besoin de
compte GitHub. L'éditeur s'ouvre ensuite sur [app.pagescms.org](https://app.pagescms.org).

À gauche, vous trouvez ce que vous pouvez modifier :

- **Parcours** : les sept sections, leurs pages et leurs quiz ;
- **Glossaire** : les mots expliqués au survol ;
- **Ressources conseillées** : les sites et les guides de la page du même nom ;
- **Textes des pages** : l'accueil, « Qui peut m'aider ? », « À propos », les introductions ;
- **Contacts des documentalistes**, **Sources du support**, **Titre, auteurs et contact du site**.

## Corriger un texte

1. Ouvrez **Parcours**, puis la section. Ses pages sont repliées : ouvrez celle dont le titre vous
   intéresse.
2. Le texte se modifie dans son champ. « Contenu de la page » est une suite de blocs : paragraphe,
   encadré, liste, tableau, « En savoir plus » replié, animation. Vous pouvez en ajouter, en
   supprimer ou les déplacer.
3. Cliquez sur **Enregistrer**. Le site se met à jour seul, en quelques minutes.

## Mettre en forme

| Vous tapez                                        | Le site affiche                                         |
| ------------------------------------------------- | ------------------------------------------------------- |
| `**mots importants**`                             | **mots importants**, en gras                            |
| `*titre de revue*`                                | _titre de revue_, en italique                           |
| `[[doi]]`                                         | DOI, survolable, avec son explication du glossaire      |
| `[[reference\|références]]`                       | « références », survolable, qui renvoie à « référence » |
| `[le portail](https://portaildoc.univ-lyon1.fr/)` | un lien vers un autre site                              |
| `[la page sur Zotero](/citer/zotero)`             | un lien vers une page du site                           |

L'apostrophe tapée au clavier (') devient d'elle-même l'apostrophe du site (’).

Sans texte après la barre, le mot s'affiche comme dans le glossaire, avec sa majuscule. En milieu de
phrase, écrivez donc `[[bibliographie|bibliographie]]`. Un mot du glossaire se marque une fois par
page, à sa première apparition. La liste des
identifiants est dans **Glossaire**, champ « Identifiant ».

## Ajouter une ressource

Ouvrez **Ressources conseillées**, puis **Ajouter** :

- **Nom** : le nom du site ou du guide, tel qu'il s'affichera ;
- **Adresse** : l'adresse complète, qui commence par `https://` ;
- **Rubrique** : où la ranger. Une rubrique vide reste cachée, comme « Comprendre la
  pair-aidance » tant qu'elle n'a aucune ressource ;
- **Précision**, facultative : quelques mots, sans majuscule au début ni point final, par exemple
  « la base française en psychiatrie ».

L'ordre de la liste est l'ordre d'affichage dans chaque rubrique.

## Ajouter un mot au glossaire

Ouvrez **Glossaire**, puis **Ajouter** : un identifiant court (minuscules sans accent, chiffres et
tirets, par exemple `texte-integral`), le mot, une explication courte, un détail, et les formes du
mot que l'on rencontre dans les textes (pluriel, verbe). Ensuite, dans un texte, écrivez
`[[texte-integral]]`.

## Ce qu'il vaut mieux demander au Dr FENOHASINA

- Ajouter, supprimer ou déplacer une page ou une section. Les adresses, grisées, ne changent pas :
  les liens partagés doivent toujours marcher.
- Modifier une animation ou un outil du site.
- Les parties « Vos données » et « Accessibilité » de la page « À propos » : elles décrivent ce que
  fait le code, et doivent rester vraies.

## Les règles à garder

- **Jamais de document déposé** (PDF, article, support) : le dépôt du site est public. Donnez un
  lien vers le document.
- **Jamais d'information qui permette de reconnaître une personne accompagnée.**
- Vouvoiement, pas de point médian, phrases de 42 mots au plus, titres de page en forme de
  question.
- Aucune référence ni aucun chiffre de mémoire : vérifiez la source.

## Si quelque chose ne va pas

- Chaque enregistrement est gardé dans l'historique : on peut toujours revenir en arrière.
- Avant chaque mise en ligne, des contrôles vérifient que rien ne casse : un mot du glossaire qui
  n'existe pas, un lien vers une page inconnue. Si l'un d'eux échoue, le site en ligne ne change
  pas, et le Dr FENOHASINA reçoit un ticket.
- Une relecture automatique signale aussi les écarts de style : une phrase trop longue, un mot du
  glossaire à marquer. Elle ne bloque rien : ses remarques arrivent dans un ticket, qui se ferme
  seul quand tout est corrigé.
