# L'Estaminet des Nutons

Jeu de cartes façon Triple Triad dans l'univers des Nutons : 499 Nutons, Lampes à ouvrir, 12 chapitres saisonniers et un épilogue, Dresseurs de l'Ombre, Braderie et Duel du jour.

## Mettre le jeu sur GitHub Pages

1. Copie le dossier `estaminet-des-nutons/` tel quel à la racine du dépôt de ton pokédex (à côté du dossier de Fosse 99). Le dossier `music/` doit rester à côté de `index.html`.
2. Fais le commit et le push.
3. Le jeu est jouable à l'adresse : `https://<ton-pseudo>.github.io/<ton-depot>/estaminet-des-nutons/`

## Tester en local

Le jeu charge `data.json` : il ne marche pas en ouvrant `index.html` par double-clic. Lance `python -m http.server 8000` dans le dossier puis ouvre `http://localhost:8000`.

## Son

- La musique démarre au premier clic, ou avec le bouton **Musique** en haut (les navigateurs bloquent le son automatique).
- Volume musique et effets dans **Options**.
- Si un fichier manque, le jeu affiche « Musique introuvable » avec le chemin cherché.

## Bon à savoir

La sauvegarde est enregistrée dans le navigateur de chaque joueur. **Options** permet de réinitialiser la progression.
