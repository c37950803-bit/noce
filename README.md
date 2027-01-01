# La Noce royale

Roguelike narratif en français, jouable dans le navigateur. Invité à un mariage royal,
vous traversez la forêt, le château, la chapelle et le donjon, puis menez l’enquête.

Version refondue de *The Royal Wedding*, un jeu d’Ondřej Žára.

## Sommaire

[Apports](#apports-par-rapport-au-projet-initial) · [Démarrage](#démarrage) ·
[Commandes](#commandes) · [Développement](#développement) · [Crédits](#crédits)

## Apports par rapport au projet initial

| Domaine | Projet initial | Cette version |
|---|---|---|
| Langue | Anglais | Français, accords compris |
| Histoire | Une fin | Cinq indices, deux lieux (bibliothèque, crypte), un procès, trois fins |
| Progression | Perdue au rechargement | Sauvegarde automatique, graine de hasard |
| Moteur | rot.js 0.4 (développement) | rot.js 2.2.1 |
| Code | Scripts globaux | Modules ES dans `js/`, regroupés par esbuild |
| Interface | Parchemin ASCII, clavier | Interface adaptative, barre de santé, boutons tactiles |
| Confort | Redémarrage en rechargeant la page | Menu, touche `R`, triche facultative |
| Lancement | Serveur web nécessaire | Double-clic sur `index.html` |
| Fiabilité | Bugs d’hostilité, de portes, de portails et de labyrinthe | Corrigés, avec tests automatisés |

Le concept, les personnages, les cartes et le cœur du jeu restent ceux de l’œuvre d’origine.

## Démarrage

Ouvrez `index.html` dans un navigateur récent. Aucune installation n’est nécessaire pour jouer.

## Commandes

| Touches | Action |
|---|---|
| `↑` `←` `↓` `→` | Se déplacer, parler ou attaquer |
| `h` `j` `k` `l`, `y` `u` `b` `n`, pavé numérique | Déplacements, dont diagonales |
| `.` | Attendre |
| `1` `2` `3` | Choisir une fin, répondre au procès |
| `Échap` | Ouvrir ou fermer la carte (tous les lieux, votre position, l’objectif) |
| `Espace` | Tracer en rose le chemin vers l’objectif, ou vers la prochaine sortie |
| `R` | Recommencer après la fin |

Sur écran tactile, un pavé reprend la disposition des flèches. `?tactile` force son affichage.
`?graine=42` fixe le hasard. La triche, dans le menu, est signalée à la fin de la partie.

## Développement

Prérequis : Node.js, et Python avec Playwright pour les tests.

```sh
npm install
npm run build
pip install playwright && playwright install chromium
npm test
```

Relancez `npm run build` après toute modification dans `js/`.

| Chemin | Contenu |
|---|---|
| `index.html`, `css/` | Page et mise en page |
| `js/main.js` | Point d’entrée des modules |
| `js/niveau-*.js` | Niveaux et cartes |
| `js/extras.js` | Enquête, sauvegarde, triche, tactile |
| `js/carte.js` | Carte et tracé du chemin |
| `js/legend.js` | Légende des personnages |
| `js/bundle.js` | Fichier généré, chargé par la page |
| `tests/` | Parcours complet et sauvegarde |

### Limites connues

- Les modules partagent encore un objet `Game` et n’utilisent pas la syntaxe `class`.
- Les tests automatisés résolvent les combats d’office : ils ne mesurent pas l’équilibrage.
- La sauvegarde après changement de lieu n’est pas couverte par les tests.

## Crédits

Cette version : audit, traduction, histoire, modernisation, triche facultative, design
et documentation.

**Ondřej Žára** ([github.com/ondras](https://github.com/ondras)), créateur de *The Royal Wedding* et de rot.js.

**Remerciements** à Claude, l’assistant d’Anthropic, qui a réalisé l’audit et écrit le code,
les textes ajoutés, les tests et la documentation de cette version.

**Buffy** (Freebuff), agent de codage, a contribué aux corrections : légende des personnages,
anneaux dorés et carte du lieu.

## Licence

`LICENSE` couvre uniquement les modifications. Le jeu d’origine reste la propriété de son auteur :
son accord est nécessaire avant publication. Voir `NOTICE.md` et `LICENSE-rot.js.txt`.
