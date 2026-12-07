# Kit de reprise — La Reine des Courées

## Message à coller dans une nouvelle conversation Claude

> Voici le kit de mon jeu « La Reine des Courées » : la version Queen's Blood (FF7 Rebirth) de mon jeu L'Estaminet des Nutons, dans mon univers des Nutons (créatures des légendes du Nord-Pas-de-Calais).
> Lis d'abord PROMPT_DEMARRAGE.md puis REGLES.md : ce sont les règles qui font foi. Le jeu jouable est jeu/index.html (avec data.json, les planches .webp et le dossier music/ à côté). Ne change rien aux règles tant que je ne te le demande pas.
> Ce que je veux faire : [décris ici]

## Repères techniques pour Claude

- Une page HTML sans dépendance ni build, à lancer avec un petit serveur local (`python -m http.server`) car data.json est chargé par fetch.
- Les cartes Queen's Blood ne sont pas stockées : `baseDef(n)` les calcule à partir de data.json (rang, puissance, motif `[dx,dy,'p'|'a'|'b']`, capacité `{t,n}`), avec un hasard fixé par le numéro du Nuton. `def(k,saison)` applique la variante.
- Moteur pur (utilisé par l'IA) : `newState`, `play(état, camp, index en main, case)` → `{st,log,pops}`, `legal`, `moves`, `eff` (puissance effective), `lanes`, `totals`. Plateau = 15 cases `{o,r,c,x,e}` (camp, pions, carte, enfumée, domaine), case i = rangée i÷5, colonne i mod 5.
- IA : `evalSt` + `aiPick` (niveaux 0 à 2).
- Deck : 15 cartes, `DECK`, `MAXC`, `budget()`, `deckProblem()`, `bestDeck()`, `genDeck()` pour les adversaires.
- Le reste (Lampes, chapitres `CH`, boss `BOSS`, maîtres `OPP`, dresseurs `genTrainer`, Nutonédex, audio, portraits) vient de L'Estaminet des Nutons.
- Sauvegarde localStorage `nutons-courees-v1`. Objet de debug `window.NT`.
