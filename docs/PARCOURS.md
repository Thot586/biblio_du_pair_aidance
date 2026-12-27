# Le parcours dans le site

Ce document explique comment le site est organisé pour la personne qui s'en sert, et pourquoi.
À relire avant de toucher à la navigation ou à l'ordre d'une page. Révision du 1er novembre 2026.

## Les quatre situations

Le site doit répondre tout de suite à quatre situations. Chacune a son chemin le plus court.

| La personne se dit…                           | Elle trouve, sans défiler                                       |
| --------------------------------------------- | --------------------------------------------------------------- |
| « Je débute »                                 | Le bouton **Commencer le parcours** de l'accueil                |
| « Un point précis me bloque »                 | **Les six situations** de l'accueil, ou la recherche            |
| « Je reviens »                                | Le bouton **Continuer le parcours**, et le nombre de pages lues |
| « Je cherche un mot, un outil, une personne » | **La recherche**, présente sur toutes les pages, et le menu     |

## Le modèle : parcours, sections, pages

Trois niveaux, pas plus, et les mêmes mots partout :

- **le parcours** : les 7 sections, dans l'ordre conseillé ;
- **une section** : « Section 6 sur 7 » ;
- **une page** : « Page 3 sur 8 ». Dans le code, c'est une leçon (`Lesson`).

Le mot « étape » reste réservé aux six étapes de la recherche, enseignées dans le contenu.

## Les règles à garder

**L'essentiel d'abord.** Sur chaque page, ce qui compte le plus arrive en premier. Une leçon commence
par « L'essentiel », puis l'animation, puis le détail. Une section commence par son bouton d'action.

**Une seule action principale par écran.** C'est le bouton plein (`LinkButton`, ou `PagerLink` en bas de page). Le reste est
secondaire : bouton en contour, ligne ou lien.

**Toujours savoir où l'on est.** Un lien du menu reste allumé, le fil d'Ariane (`Breadcrumb`) donne
le chemin, et la position est écrite en clair. La page en cours n'est jamais un lien. Sur téléphone,
le fil d'Ariane se réduit au niveau parent, pour ne pas passer à la ligne : c'est pour cela que
chaque section a un `shortTitle`.

**Un lien dit où il mène.** Un lien ne se résume jamais à son sens (« Page précédente ») ni à un
verbe (« Ouvrir l'outil ») : il porte le titre de sa destination, dans les deux sens. Une personne
qui parcourt la liste des liens, ou qui lit au lecteur d'écran, ne lit pas ce qui les entoure.

- Les boutons de bas de page sont des `PagerLink` : le sens en petit, puis le titre. Le titre est
  obligatoire dans le composant.
- Quand le titre est déjà affiché à côté du lien (la carte d'un outil), on l'ajoute au lien en
  texte masqué (`visually-hidden`), sans l'afficher deux fois.
- `pages/linkNames.test.tsx` fait échouer la construction du site si un lien a un nom générique,
  ou si deux liens d'une page ont le même nom et des destinations différentes. En ajoutant un
  nouveau type de lien, on complète la liste de noms génériques de ce test.
- Les boutons « Étape précédente » et « Étape suivante » du lecteur d'animation sont laissés tels
  quels : ils sont dans le lecteur, qui donne leur contexte.

**Ce qui se clique doit se voir sans survol.** Sur un téléphone, il n'y a pas de survol.

- Une liste de destinations utilise `LinkRow` : toute la ligne est cliquable, avec son cadre, son
  titre dans la couleur des liens et son chevron.
- Un lien dans une phrase reste souligné.
- Un texte fixe ne prend jamais la couleur des liens.
- Une icône seule ne suffit que si elle est universelle, comme la loupe. Sinon, elle a un texte.

**Le menu reste visible.** Quatre liens, jamais de menu caché, y compris sur téléphone. Il reste
aussi collé en haut de l'écran pendant la lecture : changer de page ne demande pas de remonter.

**Les réglages de lecture se trouvent là où le besoin apparaît.** Une personne qui lit mal ne va pas
chercher « OpenDyslexic » : on nomme donc le besoin, et le réglage se trouve à plusieurs endroits,
toujours sous le même nom, « Affichage » :

- le bouton « Affichage » de l'en-tête, précédé d'une icône de curseurs (`SlidersIcon`). Un « Aa »
  écrit en lettres, ou même dessiné, se lit comme le début du libellé et change avec la police ;
- un lien « Affichage : texte, police, couleurs » dans le pied de page de toutes les pages, qui
  sert aussi d'accès sur téléphone quand la rangée du haut a défilé ;
- un bouton dans la leçon qui parle de dyslexie (bloc `display`) ;
- le bouton cité dans « À propos », qui ouvre lui aussi la fenêtre (`DisplaySettingsLink`).

Pour renvoyer vers ces réglages, on ouvre la fenêtre (`openDisplaySettings`) : on n'écrit jamais
« cliquez sur Affichage » sans bouton. Rien ne s'ouvre seul à la première visite. Le texte qui
présente la police ne dit pas qu'elle « aide à lire » : sans référence vérifiée, il dit seulement
que certaines personnes la trouvent plus confortable.

**La page ne change pas toute seule.** La recherche se lance à la validation, jamais pendant la
frappe. Seuls restent fixés à l'écran pendant la lecture la barre de navigation et, sur ordinateur,
la liste des pages de la section.

**Une recherche ratée n'est pas une impasse.** La plupart des gens ne reformulent pas : la page sans
résultat propose donc un conseil, des situations et une personne à contacter. La recherche accepte
les fautes, les accents oubliés, les pluriels et les questions en langage courant.

**La progression s'enregistre sans effort.** Passer à la page suivante marque la page comme lue. La
case « J'ai lu cette page » reste là pour qui lit à la carte.

**Un outil porte le nom de ce que la personne fait, à la première personne** : « Mettre ma référence
en APA », « Mes mots de recherche ». On évite « générateur » : sur un site qui apprend que l'IA
générative invente des références, il laisse croire que l'outil en invente aussi, ou qu'il faut le
déclarer comme un usage de l'IA. On évite aussi « assistant », qui désigne les IA. Le mot que les gens
tapent ailleurs reste cherchable, grâce à `aliases` dans `features/tools/catalog.ts`.

## Quand on ajoute quelque chose

- Une nouvelle page de contenu ou un nouvel outil doit entrer dans la recherche
  (`features/search/documents.ts`).
- Un nouvel outil doit être rangé dans un groupe de `TOOL_GROUPS`, selon ce que la personne veut
  faire.
- Une nouvelle page de niveau 2 ou plus reçoit un `Breadcrumb`.
- Une nouvelle situation fréquente va dans `content/shortcuts.ts`. Six suffisent : au-delà, on ne les
  lit plus.
- Tout ce qui se cale par rapport au haut de l'écran (liste latérale, ancres, bulles, fenêtres)
  part de `--barre-haut`, que le socle mesure (`vendor/socle/barre.js`). Ne jamais écrire une hauteur
  d'en-tête en dur.
- Le nom du site cède de la place plutôt que de pousser la recherche ou le menu : il passe à la
  ligne, puis se termine par « … » (sur tablette, il reste sur une seule ligne). Sans cela, la
  police pour dyslexiques en grand texte réduisait la recherche à 4 px sur tablette. La recherche
  garde au moins 5 rem sur téléphone et 8 rem dès 640 px.
- Un cinquième lien dans le menu, ou un libellé plus long, change les cas où le menu tient sur une
  rangée. Rien à régler : `useFixedBar` le mesure. L'en-tête reste en haut tant qu'il prend un sixième
  de la hauteur au plus ; au-delà, il défile avec la page.
- L'accueil montre le bouton du parcours et les 6 situations sans défiler, sur téléphone et sur
  ordinateur (`vendor/socle/ecran.js` et `HomePage.module.css`). Un texte de situation plus long, ou une
  septième, se vérifie à 360 × 560 et à 740 × 360.

## Lecture écran par écran, relief et grain (20 décembre 2026)

Repris des sites « Comprendre ses schémas » et « Négociation et leadership », sans changer le style du site.

- **Écran suivant.** Sur une page plus longue que l'écran, Entrée, Espace, → ou Page suivante descendent d'un écran ;
  Maj + Espace, ← ou Page précédente remontent. Le saut s'arrête au début d'un bloc, sous la barre collée : aucune
  ligne n'est sautée. Les touches restent aux champs, aux listes, au lecteur d'animation et aux fenêtres ; Entrée et
  Espace restent aux liens et aux boutons. Logique : `shared/lib/paging.ts`, testée par `paging.test.ts`.
- **Le bouton « Écran suivant »** flotte en bas à droite, en bouton secondaire : l'action principale de l'écran reste
  celle du contenu. Il s'efface dès que les boutons de page (`PagerLink`, marqués `data-pager`) sont à l'écran, et
  sur l'accueil. Ce n'est pas une barre : 44 px de haut, 46 % de la largeur à 390 px. Au doigt, le bouton qui
  remonte est retiré : on remonte en faisant glisser la page.
- **La ligne de lecture** montre la part lue de la page. Elle est posée sur le bord bas de la barre collée : elle ne
  prend rien au contenu.
- **Couleurs** : l'aubergine et la sarcelle du Vinatier depuis le 27 décembre 2026, à la place du pétrole du
  design system commun. La feuille `vendor/couleurs.css` est fabriquée par
  `python3 ../fenohasina-socle/outils/teinte.py vinatier .`, à refaire après chaque copie du socle.
- **Relief** : celui du design system commun (`vendor/socle`, registre `luxe`), depuis le 26 décembre 2026. Il
  remplace les 3 hauteurs `--relief-*`. Une réponse à choix unique porte un clou rond ; une case, un carré coché.
- **Grain de papier** très léger sur le fond et le bandeau seulement ; retiré en sombre, en contraste renforcé et à
  l'impression. Les cartes restent lisses.
- **Écarté :** le trait de feutre sous les titres et les lavis colorés des 2 autres sites. Ils mêleraient un second
  style à la mosaïque de la charte.

| Leçon « Comment combiner mes mots ? », en cours de lecture | En-tête en haut de page | Barre collée    | Hauteur laissée au contenu | Bouton flottant                 |
| ---------------------------------------------------------- | ----------------------- | --------------- | -------------------------- | ------------------------------- |
| Téléphone 390 × 844                                        | 108 px, inchangé        | 45 px, inchangé | 799 px, inchangée          | 180 × 44 px, 46 % de la largeur |
| Téléphone 360 × 640                                        | 108 px, inchangé        | 45 px, inchangé | 595 px, inchangée          | 180 × 44 px, 50 %               |
| Tablette 820 × 1180                                        | 113 px, inchangé        | 50 px, inchangé | 1 131 px, inchangée        | 180 × 44 px, 22 %               |
| Bureau 1440 × 900                                          | 72 px, inchangé         | 72 px, inchangé | 828 px, inchangée          | 233 × 44 px, 16 %               |

## Ce qui a été choisi, et écarté

- **Pas de barre fixe en bas de l'écran sur téléphone.** Elle s'empilerait sur la barre de Safari,
  et elle occuperait l'écran pendant toute la lecture. Le menu est en haut, en deux rangées.
- **Le menu reste collé en haut** (décision du 1er novembre 2026, qui remplace « pas d'en-tête
  fixe »). Le premier choix craignait la place perdue et les ancres cachées. Sur une page longue,
  remonter pour changer de page coûte pourtant plus que 45 px, et la demande est venue d'une lecture
  sur téléphone. Pour limiter le coût :
  - **Téléphone et tablette** : seule la rangée des quatre liens reste à l'écran (45 px). La
    rangée du logo, de la recherche et de l'affichage défile avec la page, et revient en remontant.
    L'en-tête entier ferait 108 px, soit plus de 12 % d'un écran de 844 px.
  - **Ordinateur** : la rangée unique reste entière (72 px), avec la recherche.
  - **L'en-tête ne se colle pas** sur un écran peu haut (téléphone couché, page très agrandie),
    en très grand texte, ni quand le menu passe à la ligne. Avec la police pour dyslexiques, cela
    arrive sur téléphone et sur ordinateur jusqu'à 1280 px environ, pas sur tablette ni sur un
    grand écran. Dans ces cas, la barre prendrait trop de place.
  - Les ancres, le focus au clavier, la liste latérale et les bulles tiennent compte de la barre.
- **Pas de recherche collée sur téléphone.** Elle revient en remontant : la garder aurait fait
  passer la barre de 45 à 108 px.
- **Pas de suggestions pendant la frappe.** Une page de résultats a sa propre adresse, le retour
  arrière la retrouve, et elle laisse la place pour aider quand rien n'est trouvé.
- **« Parcours » reste dans le menu**, même si le logo mène au même endroit. C'est le seul lien qui
  peut rester allumé dans une leçon, et tout le monde ne sait pas que le logo ramène à l'accueil.
- **La 8ᵉ tuile a disparu.** Pleinement colorée, elle se lisait comme « terminé », à l'inverse de ce
  que signifie la couleur des autres tuiles.

## Mesures

Relevées sur le site publié, à la première visite. Ordinateur 1280 × 800, téléphone 390 × 844.

| Mesure                                                         | Avant    | Après                |
| -------------------------------------------------------------- | -------- | -------------------- |
| Téléphone : hauteur de l'en-tête                               | 155 px   | 108 px               |
| Téléphone : première action de contenu de l'accueil            | 1 080 px | 404 px               |
| Téléphone : première situation fréquente                       | 2 486 px | 565 px               |
| Téléphone : actions de contenu dans le 1ᵉʳ écran de l'accueil  | 0        | 4                    |
| Téléphone : premier lien de contenu d'une leçon                | 2 522 px | 121 px               |
| Téléphone : longueur de l'accueil                              | 3 442 px | 2 450 px             |
| Ordinateur : première situation fréquente                      | 1 679 px | 145 px               |
| Ordinateur : actions de contenu dans le 1ᵉʳ écran de l'accueil | 0        | 9                    |
| Toutes tailles : recherche sur le site                         | aucune   | sur toutes les pages |

## Sources

Consultées le 1er novembre 2026, en ligne. Le système de design de l'État (DSFR) n'a pas pu être
consulté : son site bloque les accès automatiques.

- Nielsen, J. (2001). [Search: Visible and Simple](https://www.nngroup.com/articles/search-visible-and-simple/).
  Champ de saisie visible, présent sur toutes les pages. Les taux de réussite chutent à chaque
  reformulation. L'article est ancien, mais ses principes restent ceux du site.
- Loranger, H. (2015). [Beyond Blue Links: Making Clickable Elements Recognizable](https://www.nngroup.com/articles/clickable-elements/).
  Signes de ce qui se clique, couleur des liens, cibles élargies, icônes avec texte.
- Pernice, K., & Budiu, R. (2016). [Hamburger Menus and Hidden Navigation Hurt UX Metrics](https://www.nngroup.com/articles/hamburger-menus/).
  Sur téléphone, avec quatre liens ou moins, on les laisse visibles.
- Laubheimer, P. (2018, relu en 2026). [Breadcrumbs: 11 Design Guidelines for Desktop and Mobile](https://www.nngroup.com/articles/breadcrumbs/).
  Page en cours non cliquable, pas de retour à la ligne, niveau parent seul sur téléphone.
- Schade, A. (2018). [Inverted Pyramid: Writing for Comprehension](https://www.nngroup.com/articles/inverted-pyramid/).
  L'essentiel d'abord, avec éventuellement une liste de points à retenir.
- Nielsen Norman Group (2013). [Minimize Cognitive Load to Maximize Usability](https://www.nngroup.com/articles/minimize-cognitive-load/).
  Moins d'encombrement, des repères déjà connus, moins de choses à lire, retenir ou décider.
