# L'Estaminet des Nutons

Jeu de cartes façon Triple Triad dans l'univers des Nutons : 499 Nutons, Lampes à ouvrir, 12 chapitres saisonniers et un épilogue, Dresseurs de l'Ombre, Braderie et Duel du jour.

## Mettre le jeu sur GitHub Pages

1. Copie le dossier `estaminet-des-nutons/` tel quel à la racine du dépôt de ton pokédex (à côté du dossier de Fosse 99).
2. Fais le commit et le push.
3. Le jeu est jouable à l'adresse : `https://<ton-pseudo>.github.io/<ton-depot>/estaminet-des-nutons/`

Rien à installer, rien à compiler : ce sont des fichiers statiques.

## Contenu

- `index.html` : le jeu
- `data.json` : les 499 Nutons (stats, domaines, cris, saisons)
- `gen1.webp` … `gen5.webp`, `festifs.webp` : les dessins, découpés depuis les planches
- `music/` : les musiques (2 versions par ambiance) et les jingles

## Tester en local

Le jeu charge `data.json` : il ne marche pas en ouvrant `index.html` par double-clic.
Lance un petit serveur dans le dossier :

```
python -m http.server 8000
```

puis ouvre `http://localhost:8000`.

## Bon à savoir

- La sauvegarde est enregistrée dans le navigateur de chaque joueur (localStorage). Elle ne passe pas d'un appareil à l'autre.
- La musique démarre au premier clic (les navigateurs bloquent le son automatique). Volume musique et effets dans **Options**.
- **Options** permet aussi de réinitialiser la progression.
