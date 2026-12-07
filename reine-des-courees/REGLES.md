# La Reine des Courées — règles complètes

## Vue d'ensemble

La Reine des Courées est un jeu de cartes solo inspiré de Queen's Blood (Final Fantasy VII Rebirth), joué dans le navigateur, dans l'univers des Nutons. C'est la version « Queen's Blood » de L'Estaminet des Nutons : même estaminet, mêmes Nutons, mêmes Lampes, mêmes chapitres, mais un autre jeu sur la table.

- **Cadre** : on joue toujours à l'estaminet ; les trois rangées du plateau sont les « courées ».
- **Monnaie** : les liards.
- **Boucle de jeu** : gagner des duels → liards, XP et vol de cartes → allumer des Lampes → compléter le Nutonédex et améliorer son deck de 15 cartes → avancer dans les 12 chapitres et l'épilogue.
- **Écrans** : Jouer (l'estaminet), Chapitres, Lampes, Nutonédex, Mon deck, Options.

## Les cartes

Chaque carte a un **rang** (1, 2 ou 3 pions, ou R pour une Remplaçante), une **puissance**, un **motif** de 5×5 cases et parfois une **capacité**.

| Élément | Où sur la carte | Rôle |
| --- | --- | --- |
| Rang | pions dorés en haut à gauche | nombre de pions qu'il faut sur une case pour y poser la carte |
| Puissance | rond en haut à droite | points apportés à sa rangée |
| Capacité | pastille ✦ à la couleur du domaine | effet spécial, voir plus bas |
| Motif | petite grille en bas à gauche | case blanche = la carte, orange = pions posés, rouge = cases touchées par la capacité, orange et rouge = les deux |
| Domaines | pastilles à droite | le premier est le domaine principal (il donne la capacité) |
| Rareté | étoiles en bas à droite | comme avant, de Commun à Légende |

Le motif regarde toujours vers l'adversaire : il est retourné de gauche à droite pour les cartes adverses.

### Comment les cartes sont calculées

Les cartes sont générées à partir des données de chaque Nuton (pas de nouveau fichier de données), de façon fixe : un même Nuton a toujours la même carte.

- **Capacité** : chance d'en avoir une selon la rareté (Commun 30 %, Peu commun 55 %, Rare 75 %, Épique 90 %, Légende 100 %), son type dépend du domaine principal.
- **Rang** : tiré selon la rareté.

| Rareté | Rang 1 | Rang 2 | Rang 3 |
| --- | --- | --- | --- |
| Commun | 78 % | 22 % | 0 % |
| Peu commun | 45 % | 48 % | 7 % |
| Rare | 22 % | 55 % | 23 % |
| Épique | 8 % | 47 % | 45 % |
| Légende | 0 % | 35 % | 65 % |

- **Motif** : 2 à 5 cases de pions (1 à 4 pour un rang 3), choisies selon les stats : Vitesse = vers l'avant, Défense = haut et bas, Attaque = diagonales avant, PV = derrière, Déf. spé. = diagonales arrière, Att. spé. = deux cases plus haut ou plus bas.
- **Puissance** : de base 2 (rang 1), 3,6 (rang 2), 5,4 (rang 3), + bonus de rareté (0 ; 0,8 ; 1,6 ; 2,4 ; 3,4), −0,55 par case de pions au-delà de 3, moins le coût de la capacité, arrondie. Maximum 5 (rang 1), 7 (rang 2), 9 (rang 3), 4 (Remplaçante).

### Capacités (selon le domaine principal)

| Domaine | Capacité | Effet |
| --- | --- | --- |
| Braise | Brûlure | Posée : −N aux cartes ennemies des cases rouges. |
| Lumière | Lumière | Posée : +N aux cartes alliées des cases rouges. |
| Carnaval | Fanfare | En jeu : +N aux cartes alliées des cases rouges. |
| Frimas | Gel | En jeu : −N aux cartes ennemies des cases rouges. |
| Orage | Foudre | Posée : −N à toutes les cartes des cases rouges, alliées comprises. |
| Nuit | Malédiction | Détruite : −N aux cartes ennemies des cases rouges. |
| Force | Entraînement | Gagne +N chaque fois que tu poses une autre carte. |
| Vent | Bourrasque | Gagne +N chaque fois qu'une carte (alliée ou ennemie) est détruite. |
| Marée | Marée haute | Si tu gagnes sa rangée : +N points. |
| Bocage | Bocage | Ses pions montent de 2 rangs au lieu de 1. |
| Sortilège | Feux follets | Posée : ajoute N Feux follets à ta main (rang 1, puissance 1, motif en croix). |
| Terril | Remplaçante | Se pose sur une de tes cartes et gagne sa puissance (jamais en Commun). |

N grandit avec la rareté (par exemple Brûlure 1, 1, 2, 2, 3 de Commun à Légende).

### Raretés et recyclage

| Rareté | Étoiles (coût dans le deck) | Recyclage d'un doublon |
| --- | --- | --- |
| Commun | 1 | 5 liards |
| Peu commun | 2 | 10 liards |
| Rare | 3 | 25 liards |
| Épique | 4 | 60 liards |
| Légende | 5 | 150 liards |

Le recyclage garde maintenant 2 exemplaires de chaque carte (1 pour une Légende), puisqu'un deck peut en contenir deux.

### Variantes

Une variante coûte 1 étoile de plus dans le budget.

| Variante | Bonus |
| --- | --- |
| Shiny | +1 de puissance |
| Obscur | capacité renforcée de 1 (ou +1 de puissance si pas de capacité chiffrée) |
| Baron | ses pions montent de 2 rangs (+1 de puissance si elle a déjà Bocage) |
| Festif | +1 de puissance, +2 pendant les duels de son chapitre |

## Le duel

### Mise en place

- Plateau de 3 rangées × 5 cases. Tu as 1 pion sur chacune des 3 cases de gauche, l'adversaire sur celles de droite (2 avec la règle Grand départ).
- Chaque joueur mélange son deck de 15 cartes et en pioche 5. Tu peux renvoyer autant de cartes que tu veux dans ton deck et en repiocher autant, une seule fois (l'IA renvoie ses cartes de rang 3 et ses Remplaçantes).
- Le premier joueur est tiré au hasard (sauf affixe Endormi : tu commences toujours).

### Un tour

1. On pioche 1 carte (sauf au tout premier tour de la partie).
2. On pose une carte, ou on passe. Sans coup possible, on passe automatiquement.
3. Une carte de rang N se pose sur une case vide **à soi** qui a au moins N pions. Une Remplaçante se pose sur une de ses propres cartes.
4. Le motif pose des pions : sur une case à soi, +1 pion (3 au plus) ; sur une case vide, 1 pion à soi ; sur une case adverse, la case passe dans son camp avec ses pions. Les cases occupées par une carte ne bougent pas.
5. La capacité s'applique, puis les cartes tombées à 0 de puissance ou moins sont détruites (leurs pions restent sur la case).

### Fin et score

- La partie s'arrête quand les deux joueurs passent l'un après l'autre.
- Dans chaque rangée, on additionne la puissance des cartes de chaque camp. Le plus fort gagne la rangée et marque sa puissance (plus ses bonus Marée haute) ; le perdant ne marque rien ; une égalité ne rapporte rien à personne.
- Le plus gros total des trois rangées gagne le duel.

### Règles spéciales

| Règle | Effet |
| --- | --- |
| Élémentaire | Certaines cases portent un domaine (35 % par case ; dans un chapitre, 75 % de ces cases ont le domaine de la saison). Un Nuton de ce domaine posé dessus gagne +1 de puissance, les autres perdent 1. |
| Rangée d'or | Une rangée tirée au hasard (marquée ×2) rapporte le double. |
| Ascension | +1 de puissance par autre Nuton allié du même domaine principal dans la rangée. |
| Descension | −1 de puissance par autre Nuton du même domaine principal dans la rangée, quel que soit son camp. |
| Grand départ | Les cases de départ commencent avec 2 pions. |
| Mains ouvertes | Tu vois la main de l'adversaire (elle est cachée sinon, comme dans Queen's Blood). |

Élémentaire, Ascension et Descension ne sont jamais combinées.

### Affixes des Dresseurs de l'Ombre

| Affixe | Effet |
| --- | --- |
| Endormi | Tu joues toujours en premier. |
| Pétomane | Une case du milieu est enfumée : personne n'y pose de carte ni de pion. |
| Revenant | La première de ses cartes détruite revient dans sa main. |
| Costaud | Ses cartes ont +1 de puissance. |
| Tricheur | Il commence avec 6 cartes en main. |
| Frileux | Tes Nutons de Braise ont +1 de puissance. |
| Radin | Liards ×0,6, mais toutes ses cartes sont obscures. |
| Maudit (4 %) | Son deck cache une Légende obscure. Liards ×1,5. |

### Aides à la lecture

- Quand tu choisis une carte : les cases possibles brillent, et en survolant (ou en touchant une fois sur téléphone) une case, le motif s'affiche sur le plateau avant de poser. Un panneau sous ta main rappelle rang, puissance, capacité et motif en grand.
- Score de chaque rangée de part et d'autre du plateau, allumé pour le camp qui la gagne ; total en haut.
- Bulles « +2 Lumière », « −1 Brûlure », « Détruite ! » ; infobulles sur les cases, cartes, règles et affixes ; journal des coups.

## Deck et budget

- **15 cartes**, 2 exemplaires au plus d'un même Nuton (toutes variantes confondues), 1 seul pour une Légende.
- **Budget** : 24 étoiles au chapitre 1, +2 par chapitre ouvert (46 au chapitre 12), 50 à l'épilogue.
- **Deck auto** : prend au moins 7 cartes de rang 1, puis les meilleures cartes dans le budget, puis échange les plus faibles tant que c'est possible.
- **Édition** : toucher une carte de la collection pour l'ajouter, une carte du deck pour la retirer ; filtres par génération, rareté, domaine ; tri par force, rang, rareté ou numéro ; compteur de cartes par rang.
- **Adversaires** : ceux de l'histoire ont le budget du chapitre +2 (+4 pour le boss) ; Dresseurs de l'Ombre 24, 28, 32, 38 ou 44 étoiles selon leur niveau. Leurs decks ont toujours au moins 7 cartes de rang 1.

## Modes de jeu

### L'histoire

Même structure qu'avant : 12 chapitres saisonniers et un épilogue, 3 duels par chapitre, Nutons de saison chez les dresseurs (jusqu'à 5 cartes pour les dresseurs, 4 pour les boss et maîtres, 2 pour la Mère Nutonne), Légende de la saison en récompense, Lampe du chapitre, et le 2e duel ajoute Élémentaire si aucune règle de domaine n'est déjà là.

| Chapitre | Boss | Règles du boss |
| --- | --- | --- |
| 1 · Saint-Nicolas | Le Père Fouettard (1er duel : la Mère Nutonne, règles de base) | Élémentaire |
| 2 · Carnaval d'hiver | Le Capitaine de la péniche | Rangée d'or, Élémentaire |
| 3 · Chandeleur | La Boulangère | Élémentaire, Mains ouvertes |
| 4 · Cloches de Pâques | Le Sonneur du beffroi | Rangée d'or, Grand départ |
| 5 · L'Enfer du Nord | Les Galibots de la mine | Élémentaire, Grand départ |
| 6 · Les Géants du Nord | Gayant et Marie Cagenon | Ascension, Rangée d'or |
| 7 · Feux de la Saint-Jean | L'Allumeur de Lampes | Élémentaire, Grand départ |
| 8 · Orages d'été | Le Garde-champêtre | Élémentaire |
| 9 · Ducasses et plages | La Marchande de frites | Ascension, Grand départ |
| 10 · Braderies et foires | Le Bourgmestre | Rangée d'or, Élémentaire, Grand départ |
| 11 · Nuits de brume | La Chorchelle des marais | Descension, Rangée d'or |
| 12 · Saint-Martin | Saint Martin | Descension, Rangée d'or, Grand départ |
| Épilogue | Le Roi des Nutons (après deux Dresseurs Maudits) | Élémentaire, Rangée d'or, Grand départ |

### Les Dresseurs de l'Ombre

Inchangés (identité, niveaux, gains, enjeu), avec 0 à 2 règles parmi Élémentaire, Rangée d'or, Ascension, Descension, Grand départ, Mains ouvertes, et 25 % de cartes obscures.

### La Braderie

1. Entrée : 120 liards.
2. Chinage : 5 étals, chacun propose 3 lots de 3 Nutons ; on prend un lot. 5 lots = 15 cartes. Raretés des 3 premiers étals : 40, 36, 18, 5,5, 0,5 ; 2 derniers : 10, 34, 40, 15, 1. 8 % de variante. Le premier étal contient toujours des cartes de rang 1.
3. Duels jusqu'à 2 défaites ou 7 victoires, mêmes gains qu'avant ; à la fin on garde un des Nutons chinés.

### Le Duel du jour

Deck imposé de 15 cartes (6 Communs, 5 Peu communs, 3 Rares, 1 Épique, dont au moins 7 de rang 1), adversaire de niveau 3 tiré à partir de la date, mêmes récompenses qu'avant.

### Le vol de carte

Après une victoire (histoire, Dresseurs de l'Ombre), on choisit une carte parmi les Nutons différents du deck adverse (2 si duel à enjeu). Les Feux follets ne se volent pas.

## Lampes, progression, audio

Lampes, chance de Légende, révélation, XP, niveaux, connexion quotidienne, paliers du Nutonédex et musiques : identiques à L'Estaminet des Nutons. Seules les quêtes changent :

| Quête | Objectif | Récompense |
| --- | --- | --- |
| Gagner des duels | 2 | 50 liards |
| Détruire des cartes adverses | 3 | 50 liards |
| Gagner les 3 rangées dans un même duel | 1 | 60 liards |
| Allumer des Lampes | 2 | 40 liards |
| Battre un Dresseur de l'Ombre | 1 | 60 liards |
| Gagner avec 15 points d'écart ou plus | 1 | 60 liards |
| Gagner avec un Nuton du domaine du jour | 1 | 50 liards |
| Gagner un duel à la Braderie | 1 | 50 liards |
| Attraper de nouvelles espèces | 2 | 50 liards |

Départ : 300 liards, 18 cartes (15 Communs de gen 1 : 12 Nutons différents dont 9 de rang 1, 3 d'entre eux en double ; et 3 Peu communs), une Lampe de mineur offerte.

## IA

L'IA note chaque position : points des rangées gagnées et perdues, avance de puissance dans chaque rangée (×0,3), cases à pions encore libres (0,5 + 0,25 par pion), cartes Entraînement et Bourrasque en jeu.

| Niveau | Comportement |
| --- | --- |
| 0 (facile) | 40 % de coups au hasard, sinon le meilleur coup avec beaucoup de bruit. |
| 1 (moyenne) | Le meilleur coup immédiat, un peu de bruit, garde un peu ses meilleures cartes. |
| 2 (difficile) | Regarde aussi la meilleure réponse du joueur pour ses 14 meilleurs coups. |

L'IA passe quand tu viens de passer volontairement et qu'elle mène au score (elle ne profite pas d'un passage forcé). En simulation IA contre IA, le premier joueur gagne environ 52 % des duels.

## Sauvegarde

Navigateur (localStorage), clé `nutons-courees-v1`, séparée de celle de L'Estaminet (les deux jeux peuvent cohabiter sur le même site). Cris : `nutons-courees-mute`. Les volumes audio restent partagés (`nutons-audio`).

## Différences assumées avec le vrai Queen's Blood

- Une case adverse prise garde son nombre de pions.
- Le premier joueur ne pioche pas à son tout premier tour.
- Les capacités sont regroupées en 12 familles (une par domaine) ; pas de déclencheurs « quand elle est améliorée / affaiblie », pas de cartes qui en font apparaître d'autres sur le plateau.
- Règles spéciales, affixes, budget en étoiles et variantes viennent de L'Estaminet des Nutons.

## Fichiers du jeu

| Fichier | Rôle |
| --- | --- |
| index.html | le jeu complet (moteur, IA, cartes, styles, portraits SVG) |
| data.json | les 499 Nutons (inchangé) |
| gen1.webp … gen5.webp, festifs.webp | planches de dessins (inchangées) |
| music/ | les musiques Suno (inchangées) |
