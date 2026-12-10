# DSA — cours interactif et complexité temporelle

Cours complet en français sur les structures de données et les algorithmes, avec une **version web interactive**, un support Markdown détaillé, un jeu de données réel de **200 000 lignes** et des benchmarks reproductibles en Python.

![Courbes de complexité](assets/courbes-complexite.png)

## Version web interactive

Le site tient dans [`index.html`](index.html) et fonctionne sans framework ni build : HTML, CSS et JavaScript natifs.

- 13 chapitres et 29 animations pilotables : tableaux, tris, recherches, listes, piles, files, hachage, arbres, graphes, plus courts chemins, arbres couvrants et flot maximal.
- Formules KaTeX, code Python coloré avec Prism, complexités détaillées pour chaque algorithme.
- Chaque formule complète est précédée d’une décomposition qui nomme ses symboles et suivie d’une explication du mécanisme.
- Thème clair/sombre, navigation sticky, barre de progression, boutons de copie, design responsive mobile et desktop.

Pour régénérer la page après une modification des fragments :

```bash
python3 build_site.py
```

Puis lancer un serveur local :

```bash
python3 -m http.server 8000
```

Ouvrir <http://localhost:8000>. Les sources HTML sont dans [`partials/`](partials/), les styles et scripts dans [`assets/`](assets/).

## Contenu

| Fichier | Description |
|---|---|
| [`index.html`](index.html) | Site interactif complet (page unique) |
| [`build_site.py`](build_site.py) | Régénère `index.html` par concaténation des fragments |
| [`partials/`](partials/) | Fragments HTML sources du site |
| [`assets/`](assets/) | Feuilles de style, animations JavaScript et courbes de complexité |
| [`time-complexity.md`](time-complexity.md) | Cours en 5 chapitres + annexes : Big O, structures, CSV, tris, recherches, benchmark, pièges |
| [`donnees.csv`](donnees.csv) | 200 000 lignes : `id, nom, score, actif` |
| [`echantillon.csv`](echantillon.csv) | Échantillon de 20 lignes pour les tests rapides |
| [`generer_donnees.py`](generer_donnees.py) | Générateur commenté, graines 42/43, bibliothèque standard uniquement |
| [`benchmark_dsa.py`](benchmark_dsa.py) | Benchmark commenté : Bubble, Selection, Insertion, Quick, Merge, Counting, Radix, Linear/Binary Search |
| [`exemples_structures.py`](exemples_structures.py) | List, tuple, dict, set, Counting Sort stable, `bisect` |
| [`resultats_benchmark.txt`](resultats_benchmark.txt) | Sortie du benchmark |
| [`resultats_exemples.txt`](resultats_exemples.txt) | Sortie des exemples de structures |

## Démarrage rapide

```bash
# Générer les données (déjà présentes dans le dépôt)
python3 generer_donnees.py 20 echantillon.csv
python3 generer_donnees.py 200000 donnees.csv

# Lancer le benchmark
python3 benchmark_dsa.py

# Lancer les exemples de structures
python3 exemples_structures.py
```

Sous Windows, utiliser `python` à la place de `python3`.

## Le jeu de données

- **200 000 lignes** + en-tête, UTF-8, séparateur virgule.
- Colonnes : `id` (entier unique et trié de 1 à 200 000), `nom` (prénom réel, non unique), `score` (entier de 0 à 100), `actif` (`True`/`False`).
- **120 prénoms distincts** : chaque prénom apparaît environ **1 667 fois** (de 1 562 à 1 770 occurrences). L'`id` est donc la clé unique, pas le prénom.
- **101 scores distincts**, environ **1 980 doublons par score**.
- **100 071** profils actifs, **99 929** inactifs.
- Les valeurs sont lues en `str` par le module `csv` ; il faut convertir `id` et `score` en `int`, et `actif` en `bool`.

Le cours explique le fichier ligne par ligne, les conversions de types, les statistiques et la vérification d'intégrité.

## Résultats clés

Mesures sur la machine de ce cours (Python 3.12, `donnees.csv`) :

| Algorithme | Temps | Complexité |
|---|---:|---|
| Counting Sort (scores) | 9,7 ms | `O(n + k)` |
| `sorted()` / Timsort | 22,3 ms | `O(n log n)` |
| Radix Sort | 42,4 ms | `O(d(n + b))` |
| Quick Sort 3 voies | 93,6 ms | `O(n log n)` |
| Merge Sort | 558,8 ms | `O(n log n)` |
| Bubble / Selection / Insertion (5 000) | 0,52 à 1,32 s | `O(n²)` |

Recherche sur 1 000 cibles dans 200 000 identifiants triés :

- **Linear Search** : 4 777,0 ms
- **Binary Search** : 3,34 ms

Les temps absolus varient selon la machine ; le classement et les raisonnements restent valables. Le détail est dans [`time-complexity.md`](time-complexity.md) et [`resultats_benchmark.txt`](resultats_benchmark.txt).

## Objectifs pédagogiques

- Lire et interpréter `O(1)`, `O(log n)`, `O(n)`, `O(n log n)`, `O(n²)`, `O(n³)`, `O(2ⁿ)` et `O(n!)`.
- Comprendre l'impact de `n`, `k`, `d`, `b` et `log n`.
- Choisir entre liste, tuple, dictionnaire, set, pile, tas et arbre.
- Savoir quand Counting Sort ou Radix Sort battent `sorted()`.
- Éviter les pièges : constantes, doublons, stabilité, prérequis, `+=` dans une boucle, mémoire.

## Reproductibilité

- Aucune dépendance externe.
- Données générées avec `random.Random(42)` pour les scores/actifs et `random.Random(43)` pour les prénoms.
- Chaque tri est vérifié contre `sorted()`.
- Les tris `O(n²)` sont mesurés sur 5 000 éléments puis extrapolés (facteur 1 600) pour éviter des dizaines de minutes d'exécution.

## Remarque sur les mesures

Un benchmark décrit une machine, une version de Python et un jeu de données. Il ne prédit pas exactement un autre contexte. Les valeurs absolues changent, mais les classes de complexité et le classement général restent instructifs. Pour toute décision critique, mesurer dans l'environnement cible.
