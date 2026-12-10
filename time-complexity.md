# Complexité temporelle — cours complet

![Courbes de complexité : O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ), O(n!)](assets/courbes-complexite.png)

> **Cours en français** sur la complexité temporelle, illustré par un jeu de données réel de **200 000 lignes** et des benchmarks reproductibles en Python.
>
> Ce cours fusionne le contenu initial du dépôt (courbes essentielles, structures et algorithmes associés à chaque classe de complexité) avec un cours détaillé, un jeu de données et des mesures.
>
> **Langage :** Python 3.12. **Données :** `donnees.csv`, 200 000 lignes, graines 42 (scores/actifs) et 43 (prénoms). **Mesures :** `resultats_benchmark.txt`, obtenues sur la machine de ce cours. Les temps absolus varient d'une machine à l'autre ; les raisonnements et le classement restent valables.

## Avant de commencer

### Objectifs du cours

À la fin de ce cours, vous saurez :

- lire et interpréter `O(1)`, `O(log n)`, `O(n)`, `O(n log n)`, `O(n²)`, `O(n³)`, `O(2ⁿ)` et `O(n!)` ;
- expliquer le rôle de `n`, `k`, `d`, `b` et `log n` dans les formules ;
- choisir entre liste, tuple, dictionnaire, set, pile, file, arbre et tas ;
- comprendre pourquoi un tri en `O(n²)` s'effondre sur 200 000 lignes ;
- savoir quand Counting Sort ou Radix Sort battent `sorted()` ;
- choisir entre recherche linéaire, recherche binaire et dictionnaire ;
- mesurer, vérifier et interpréter un benchmark sans se faire piéger par les constantes.

### Prérequis

- Savoir écrire une fonction et une boucle en Python.
- Savoir ouvrir un fichier et lancer un script dans un terminal.
- Aucun prérequis avancé en mathématiques : le cours explique `log n` et les formules au fur et à mesure.

### Les fichiers du cours

| Fichier | Rôle |
|---|---|
| `time-complexity.md` | Ce cours complet. |
| `README.md` | Présentation rapide et index du dépôt. |
| `donnees.csv` | Jeu de données principal : 200 000 lignes. |
| `echantillon.csv` | Échantillon de 20 lignes pour déboguer. |
| `generer_donnees.py` | Générateur commenté, graines 42 et 43. |
| `benchmark_dsa.py` | Benchmark commenté des tris et recherches. |
| `exemples_structures.py` | Exemples list/tuple/dict/set, Counting stable, `bisect`. |
| `resultats_benchmark.txt` | Sortie du benchmark. |
| `resultats_exemples.txt` | Sortie des exemples de structures. |
| `assets/courbes-complexite.png` | Courbes de complexité du cours initial. |

### Comment lire les mesures

Les temps présentés dans ce cours ne sont pas des vérités universelles : ils dépendent du processeur, de la mémoire, de la version de Python et de la charge de la machine.

- Le chronomètre utilisé est `time.perf_counter()`, plus précis que `time.time()` pour les durées courtes.
- Les tris rapides sont mesurés sur les 200 000 scores ; on garde le meilleur temps de 3 exécutions pour réduire le bruit.
- Les tris `O(n²)` sont mesurés sur les 5 000 premiers scores, puis extrapolés à 200 000 avec le facteur `(200 000 / 5 000)² = 1 600`. Les lancer directement prendrait des dizaines de minutes.
- Chaque tri est vérifié : le résultat doit être exactement égal à `sorted(scores)`.

Quand un temps est donné, il faut donc lire **l'ordre de grandeur et le classement**, pas seulement le nombre de millisecondes.

### Plan du cours

1. [Chapitre 1 — Comprendre la complexité temporelle](#ch1)
2. [Chapitre 2 — Données, CSV et structures](#ch2)
3. [Chapitre 3 — Trier](#ch3)
4. [Chapitre 4 — Rechercher dans 200 000 lignes](#ch4)
5. [Chapitre 5 — Mesurer, choisir et éviter les pièges](#ch5)
6. [Annexes](#annexes)

---

<a id="ch1"></a>
## Chapitre 1 — Comprendre la complexité temporelle

> **Objectifs du chapitre :** comprendre ce que mesure la complexité, lire une notation Big O, distinguer les grandes classes de croissance et savoir interpréter les lettres `n`, `k`, `d`, `b` et `log n`.

Ce chapitre pose les fondations. On y répond à trois questions : pourquoi le temps d'un programme augmente avec la taille des données, comment décrire cette augmentation sans dépendre de la machine, et comment comparer deux algorithmes sur 200 000 éléments.

### 1.1 Pourquoi parler de complexité temporelle ?

Un programme peut être « correct » et pourtant inutilisable : si trier 200 000 lignes prend une heure au lieu de 30 millisecondes, le problème n'est plus l'exactitude du résultat mais le **coût** du calcul.

La complexité temporelle répond à une question simple :

> **Quand la taille des données augmente, comment le temps de calcul augmente-t-il ?**

Elle ne répond pas à la question « combien de millisecondes ? ». Deux raisons :

- Les millisecondes dépendent du processeur, de la mémoire, du langage, du système, de la charge de la machine.
- La complexité décrit une **tendance de croissance**, valable sur toutes les machines.

Exemple concret avec notre jeu de données :

- Une recherche linéaire sur 200 000 identifiants inspecte en moyenne 100 000 cases par recherche.
- Une recherche binaire en inspecte au plus **18**.
- Ce n'est pas un détail : sur 1 000 recherches, on passe de plusieurs secondes à quelques millisecondes.

#### Théorie et mesure sont complémentaires

| Approche | Ce qu'elle apporte | Ce qu'elle ne dit pas |
|---|---|---|
| Analyse théorique (Big O) | Classe de croissance, comportement quand n grandit | Temps exact, impact des constantes |
| Benchmark | Temps réel sur une machine et un jeu donné | Comportement sur une autre machine ou d'autres données |

Un bon cours utilise les deux : la théorie pour choisir, la mesure pour vérifier. C'est exactement ce que fait ce dépôt.

#### Ce que vous saurez faire à la fin

- Lire une formule comme `O(n log n)`, `O(n + k)` ou `O(d(n + b))`.
- Distinguer `O(1)`, `O(log n)`, `O(n)`, `O(n log n)`, `O(n²)`, `O(n³)`, `O(2ⁿ)` et `O(n!)`.
- Choisir entre une liste, un tuple, un dictionnaire, un ensemble, une pile, un tas ou un arbre.
- Comprendre pourquoi un tri en `O(n²)` s'effondre sur 200 000 lignes.
- Savoir quand un tri sans comparaison (Counting, Radix) bat un tri en `O(n log n)`.
- Choisir entre recherche linéaire, recherche binaire et dictionnaire.
- Éviter les pièges classiques : constantes, doublons, stabilité, prérequis, `+=` dans une boucle.

### 1.2 La notation Big O et les classes de complexité

#### Définition intuitive

`O(g(n))` désigne l'ensemble des fonctions qui ne croissent pas plus vite qu'un multiple constant de `g(n)` quand `n` devient grand.

Formellement, `f(n) = O(g(n))` s'il existe deux constantes positives `c` et `n₀` telles que, pour tout `n ≥ n₀` :

```text
f(n) ≤ c × g(n)
```

En pratique :

- On ignore les constantes multiplicatives : `3n + 5` devient `O(n)`.
- On ignore les termes d'ordre inférieur : `n² + 100n + 7` devient `O(n²)`.
- On garde le terme qui domine quand `n` grandit.

#### Pourquoi ignorer les constantes ?

Parce qu'elles dépendent de la machine et du langage, alors que la classe de croissance est structurelle. Mais attention : **ignorer les constantes ne signifie pas qu'elles sont négligeables en pratique**. Un algorithme `O(n log n)` écrit en C peut battre un algorithme `O(n)` écrit en Python pur. Nous le verrons avec Counting Sort et `sorted()`.

#### Meilleur cas, cas moyen, pire cas

Un même algorithme peut avoir plusieurs complexités :

| Algorithme | Meilleur cas | Cas moyen | Pire cas |
|---|---|---|---|
| Bubble Sort (avec arrêt anticipé) | `O(n)` | `O(n²)` | `O(n²)` |
| Insertion Sort | `O(n)` | `O(n²)` | `O(n²)` |
| Quick Sort | `O(n log n)` | `O(n log n)` | `O(n²)` |
| Merge Sort | `O(n log n)` | `O(n log n)` | `O(n log n)` |
| Binary Search | `O(1)` | `O(log n)` | `O(log n)` |
| Counting Sort | `O(n + k)` | `O(n + k)` | `O(n + k)` |

En général, on retient le **pire cas** pour garantir une borne, mais le **cas moyen** et la **forme réelle des données** comptent pour choisir.

#### Les lettres des formules

| Symbole | Signification | Valeur dans notre jeu de données |
|---|---|---|
| `n` | Nombre d'éléments à traiter | 200 000 (ou 5 000 sur l'extrait des tris lents) |
| `k` | Nombre de valeurs possibles (étendue des clés) | 101, pour les scores de 0 à 100 |
| `d` | Nombre de chiffres du plus grand nombre | 3 pour 100 en base 10 |
| `b` | Base de découpage des chiffres | 10 (chiffres 0 à 9) |
| `log n` | Nombre de fois qu'on peut diviser `n` par 2 avant d'arriver à 1 | `log2(200 000) ≈ 17,6`, donc environ 18 étapes |

**Attention sur `k` :** `k` est l'**étendue** des valeurs possibles, pas forcément le nombre de valeurs distinctes. Si les scores valaient seulement `0`, `100` et `1000`, il y aurait 3 valeurs distinctes mais `k = 1001` pour Counting Sort. C'est un piège important.

#### Les grandes classes de complexité

| Classe | Nom | Comportement | Exemples d'algorithmes / opérations |
|---|---|---|---|
| `O(1)` | Constante | Le temps ne dépend pas de `n` | Accès à `tab[i]`, `push`/`pop` sur une pile, recherche moyenne dans une table de hachage |
| `O(log n)` | Logarithmique | La courbe s'aplatit vite : on divise l'espace de recherche à chaque étape | Binary Search, opérations dans un arbre binaire de recherche équilibré (AVL, Red-Black), tas binaire |
| `O(n)` | Linéaire | Le temps suit une droite proportionnelle à `n` | Linear Search, parcours d'une liste chaînée, recherche du minimum/maximum, Counting Sort et Radix Sort quand la plage est bornée |
| `O(n log n)` | Linéarithmique | Courbe intermédiaire, efficace pour trier de grands volumes | Merge Sort, Quick Sort en cas moyen, Heap Sort, tris natifs de la plupart des langages |
| `O(n²)` | Quadratique | Explosion rapide dès que `n` grandit ; souvent deux boucles imbriquées | Bubble Sort, Selection Sort, Insertion Sort dans le pire cas, Quick Sort avec un mauvais pivot |
| `O(n³)` | Cubique | Trois boucles imbriquées ; coûteux au-delà de quelques centaines d'éléments | Multiplication naïve de matrices, certains algorithmes de graphes |
| `O(2ⁿ)` | Exponentielle | Chaque nouvel élément double le volume de calcul | Fibonacci récursif naïf, énumération de tous les sous-ensembles, backtracking/force brute |
| `O(n!)` | Factorielle | La courbe la plus abrupte ; vite hors de portée | Génération de toutes les permutations, force brute naïve du voyageur de commerce (TSP) |

#### Les courbes expliquées

- **Constante (`O(1)`)** : la courbe est plate. Que `n` vaille 10 ou 200 000, le nombre d'opérations reste le même. Exemple : `arr[i]` calcule directement l'adresse de la case.
- **Logarithmique (`O(log n)`)** : la courbe monte puis s'aplatit. On divise l'espace de recherche par deux à chaque étape. Pour 200 000, il faut environ 18 étapes.
- **Linéaire (`O(n)`)** : la courbe est une droite. Doubler les données double le temps. Exemple : parcourir une liste une fois.
- **Linéarithmique (`O(n log n)`)** : la courbe « dorée » des tris efficaces. On découpe en environ 18 niveaux et on traite `n` éléments par niveau.
- **Quadratique (`O(n²)`)** : la courbe explose. `n` doublé donne un travail multiplié par 4 ; `n` multiplié par 40 donne un travail multiplié par 1 600.
- **Exponentielle (`O(2ⁿ)`)** : chaque élément supplémentaire double le travail. Inutilisable au-delà de quelques dizaines d'éléments.
- **Factorielle (`O(n!)`)** : chaque élément supplémentaire multiplie le travail par `n`. Inutilisable dès que `n` dépasse quelques dizaines.

#### Table de croissance

Voici des ordres de grandeur. Les valeurs exactes importent moins que les rapports.

| `n` | `log2 n` | `n` | `n log2 n` | `n²` | `n³` | `2ⁿ` | `n!` |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 3,3 | 10 | 33 | 100 | 1 000 | 1 024 | 3 628 800 |
| 20 | 4,3 | 20 | 86 | 400 | 8 000 | 1 048 576 | 2,4 × 10¹⁸ |
| 50 | 5,6 | 50 | 282 | 2 500 | 125 000 | 1,1 × 10¹⁵ | 3,0 × 10⁶⁴ |
| 100 | 6,6 | 100 | 664 | 10 000 | 1 000 000 | 1,3 × 10³⁰ | 9,3 × 10¹⁵⁷ |
| 200 000 | 17,6 | 200 000 | ≈ 3,5 × 10⁶ | 4,0 × 10¹⁰ | 8,0 × 10¹⁵ | 1,6 × 10⁶⁰²⁰⁵ | astronomique |

Lecture :

- Pour `n = 200 000`, un algorithme en `O(n log n)` fait environ **3,5 millions** d'opérations élémentaires.
- Un algorithme en `O(n²)` en fait **40 milliards**.
- Un algorithme en `O(2ⁿ)` ou `O(n!)` n'est même pas envisageable : le nombre d'opérations dépasse le nombre d'atomes de l'univers observable.
- Le rapport entre `n²` et `n log n` est d'environ **11 400** pour `n = 200 000`. C'est pourquoi quelques minutes remplacent quelques millisecondes.

#### Pourquoi `× 40² = × 1 600` ?

Quand on passe de 5 000 à 200 000 éléments, `n` est multiplié par 40.

- Un algorithme en `O(n)` voit son travail multiplié par **40**.
- Un algorithme en `O(n²)` voit son travail multiplié par **40² = 1 600**.
- Un algorithme en `O(n log n)` voit son travail multiplié par environ **40 × (18 / 12)** si on compare les logarithmes, mais l'ordre de grandeur reste bien plus faible qu'un facteur 1 600.

C'est ce facteur qui transforme 1,3 seconde sur 5 000 éléments en environ 35 minutes sur 200 000 pour Bubble Sort. L'extrapolation est approximative, mais le message est clair : un `O(n²)` ne passe pas à l'échelle.

#### Lire les formules sur nos données

| Formule | Traduction simple | Calcul sur nos données | Ce que ça donne |
|---|---|---|---|
| `O(1)` | Temps fixe, peu importe la taille | 1 accès `tab[i]` | Instantané |
| `O(log n)` | On coupe en deux à chaque étape | environ 18 étapes pour 200 000 | Binary Search : ultra rapide |
| `O(n)` | On parcourt tout une fois | 200 000 tours | Linear Search : un tour passe, 1 000 pèsent |
| `O(n + k)` | Un passage sur les données, un sur les compteurs | 200 000 + 101 | Counting Sort : gagne car `k` est petit |
| `O(d(n + b))` | `d` passes de rangement dans `b` paquets | 3 × (200 000 + 10) | Radix Sort : linéaire, mais 3 passes |
| `O(n log n)` | On découpe (environ 18 niveaux) et on traite `n` à chaque niveau | 200 000 × 18 ≈ 3,6 millions | Quick, Merge, `sorted()` : solide partout |
| `O(n²)` | Presque chaque élément comparé aux autres | 200 000² = 40 milliards | Bubble, Selection, Insertion : s'effondrent |
| `O(2ⁿ)` | Chaque élément double le travail | 2²⁰⁰⁰⁰⁰ | Impossible |
| `O(n!)` | Chaque élément multiplie le travail par `n` | 200 000! | Impossible |

#### Ce qui piège souvent

- **`O(1)` ne veut pas dire « zéro temps »** : cela veut dire que le temps ne dépend pas de `n`.
- **`O(log n)` n'est pas toujours plus rapide qu'un `O(n)`** pour de petites tailles : les constantes peuvent inverser le classement. Mais pour `n = 200 000`, l'écart est net.
- **Même `O(...)`, pas même chrono** : `sorted()` et Merge Sort sont tous les deux en `O(n log n)`, mais `sorted()` est écrit en C et alloue moins.
- **Le `O(...)` cache les prérequis** : Binary Search coûte `O(log n)` par recherche, mais exige un tableau déjà trié. Le tri initial coûte `O(n log n)`.
- **Le `O(...)` cache la forme des données** : beaucoup de doublons, un tableau déjà trié, des clés de grande taille : tout cela change le comportement réel.
- **Les constantes comptent** : un algorithme théoriquement meilleur peut perdre en pratique s'il est mal implémenté ou s'il alloue trop.

### À retenir — Chapitre 1

- La complexité décrit une **croissance**, pas une durée en millisecondes.
- Les classes usuelles sont `O(1)`, `O(log n)`, `O(n)`, `O(n log n)`, `O(n²)`, `O(n³)`, `O(2ⁿ)` et `O(n!)`.
- Pour `n = 200 000` : `log2 n ≈ 18`, `n log n ≈ 3,5 millions`, `n² = 40 milliards`.
- Les constantes, la forme des données et les prérequis cachés comptent autant que la classe de complexité.
- Un algorithme `O(n log n)` peut battre un `O(n)` en pratique s'il est mieux implémenté.

---

<a id="ch2"></a>
## Chapitre 2 — Données, CSV et structures

> **Objectifs du chapitre :** lire le fichier `donnees.csv`, convertir les types, comprendre les statistiques du jeu de données et choisir la bonne structure Python selon l'opération à effectuer.

Un algorithme ne vit pas dans le vide : il travaille sur des données stockées dans des structures. Avant de trier ou de chercher, il faut donc savoir ce que contient le fichier et ce que coûte chaque opération sur une liste, un tuple, un dictionnaire ou un ensemble.

### 2.1 Le fichier CSV expliqué de A à Z

#### Vue d'ensemble

Le fichier `donnees.csv` contient **200 000 lignes de données** plus une ligne d'en-tête.

| Caractéristique | Valeur |
|---|---|
| Nom du fichier | `donnees.csv` |
| Taille | environ 6,6 Mo |
| Encodage | UTF-8 |
| Séparateur | virgule `,` |
| Lignes de données | 200 000 |
| Lignes totales avec en-tête | 200 001 |
| Généré avec | `generer_donnees.py`, graines `42` (scores/actifs) et `43` (prénoms) |
| Échantillon réduit | `echantillon.csv`, 20 lignes |

Le fichier est **déterministe** : avec la même graine et la même version de Python, tout le monde obtient exactement les mêmes valeurs. C'est essentiel pour comparer des mesures et corriger des exercices.

#### L'en-tête et les colonnes

L'en-tête est :

```csv
id,nom,score,actif
```

Chaque ligne contient quatre champs :

| Colonne | Type réel dans le CSV | Type après conversion | Signification |
|---|---|---|---|
| `id` | chaîne de caractères | `int` | Identifiant unique, de 1 à 200 000 |
| `nom` | chaîne de caractères | `str` | Prénom réel tiré d'une liste de 120 prénoms ; non unique |
| `score` | chaîne de caractères | `int` | Score entier entre 0 et 100 inclus |
| `actif` | chaîne `True` ou `False` | `bool` | Indique si le profil est actif |

**Point crucial :** dans un fichier CSV, **tout est du texte**. Le module `csv` de Python ne devine pas les types. Quand on lit `81`, on obtient la chaîne `"81"`, pas l'entier `81`. Quand on lit `True`, on obtient la chaîne `"True"`, pas le booléen `True`.

#### Les 10 premières lignes

```csv
id,nom,score,actif
1,Manon,81,True
2,Maya,3,False
3,Clément,31,True
4,Yanis,17,True
5,Ambre,86,True
6,Bérénice,75,False
7,Joséphine,4,True
8,Mathis,11,True
9,Clément,29,True
10,Adrien,71,True
```

Lecture de la première ligne de données :

- `id = 1`
- `nom = "Manon"`
- `score = 81`
- `actif = "True"` (une chaîne, à convertir en booléen)

La ligne 453, par exemple, est `453,Amaury,29,True` : le prénom est Amaury, le score vaut 29 et le profil est actif.

#### Statistiques du jeu de données

| Statistique | Valeur |
|---|---|
| Nombre de lignes | 200 000 |
| Prénoms distincts | 120 |
| Occurrences par prénom | environ 1 667 en moyenne (de 1 562 à 1 770) |
| Scores distincts | 101 (toutes les valeurs de 0 à 100) |
| Occurrences par score | environ 1 980 en moyenne (de 1 857 à 2 094 selon la valeur) |
| Profils actifs (`True`) | 100 071 |
| Profils inactifs (`False`) | 99 929 |
| Score moyen des profils actifs | 49,80 |
| Identifiants | 1 à 200 000, déjà triés |
| `log2(200 000)` | environ 17,6 |

Ces chiffres ne sont pas décoratifs. Ils expliquent une grande partie des résultats :

- **120 prénoms pour 200 000 lignes** : un prénom apparaît environ 1 667 fois. `nom` n'est pas une clé unique ; `id` l'est.
- **101 valeurs possibles pour `score`** : le nombre de valeurs possibles `k` est minuscule devant `n = 200 000`. C'est le terrain idéal pour Counting Sort.
- **Environ 1 980 doublons par score** : un tri qui gère mal les égalités peut s'effondrer. Un Quick Sort naïf à deux zones souffre ; un Quick Sort à trois zones résiste.
- **Les `id` sont déjà triés** : Binary Search peut être utilisé directement sur les identifiants. Dans un fichier quelconque, il faudrait d'abord trier.
- **`actif` est presque équilibré** : les deux modalités sont représentées, ce qui évite un cas artificiel où une seule valeur existe.

#### Pourquoi un CSV plutôt qu'une liste collée dans le code ?

Pour 20 lignes, une liste Python est parfaitement raisonnable. Pour 200 000 lignes, le fichier CSV est nettement préférable :

| Critère | Fichier CSV | Liste collée dans le code |
|---|---|---|
| Fluidité de l'éditeur | bonne | l'éditeur ralentit ou fige |
| Taille du code | petite | énorme, illisible |
| Réutilisation | facile (Python, Excel, SQL) | coincée dans un seul script |
| Modification des données | on régénère le fichier | on doit tout réécrire |
| Git | un fichier de données séparé | pollue les diffs |
| Mémoire | lecture au fil de l'eau possible | tout le texte est dans le source |

Le CSV est un **format d'échange**, pas un format de calcul. On le lit une fois pour charger les données en mémoire, puis on travaille sur des listes, des dictionnaires ou des ensembles.

#### Ouvrir le CSV dans un tableur

- **LibreOffice Calc** : `Fichier > Ouvrir`, choisir `donnees.csv`, vérifier le séparateur virgule et l'encodage UTF-8.
- **Excel français** : Excel attend souvent le point-virgule `;` comme séparateur. Utiliser `Données > À partir d'un fichier texte` et choisir explicitement la virgule, ou régénérer un fichier avec `delimiter=";"`.
- **Attention** : ne pas enregistrer le fichier en CSV avec un autre encodage, sinon les accents et les noms peuvent être corrompus. Notre fichier contient des prénoms accentués (Chloé, Joséphine, etc.), donc l'UTF-8 est important.

#### Lire le CSV en Python, avec conversion des types

```python
import csv

def charger_lignes(chemin="donnees.csv"):
    """
    Lit le CSV et renvoie une liste de tuples typés :
    (id: int, nom: str, score: int, actif: bool)
    """
    lignes = []

    with open(chemin, newline="", encoding="utf-8") as f:
        for ligne in csv.DictReader(f):
            lignes.append((
                int(ligne["id"]),                    # "1" -> 1
                ligne["nom"],                        # déjà une str
                int(ligne["score"]),                 # "81" -> 81
                ligne["actif"].strip().lower() == "true",  # "True" -> True
            ))

    return lignes
```

Pourquoi `newline=""` ? La documentation Python le recommande pour éviter les lignes vides parasites, notamment sous Windows. Pourquoi `encoding="utf-8"` ? Pour lire les caractères accentués sans dépendre de l'encodage par défaut du système.

Pourquoi `.strip().lower() == "true"` plutôt que `== "True"` ? Pour être robuste aux espaces et aux variantes de casse. Dans notre fichier, `== "True"` suffit, mais la version robuste est une meilleure habitude.

#### Vérifier l'intégrité du fichier

Avant de mesurer quoi que ce soit, on vérifie que les données sont bien celles attendues :

```python
import csv
import collections

with open("donnees.csv", newline="", encoding="utf-8") as f:
    lecteur = csv.DictReader(f)
    lignes = list(lecteur)

assert len(lignes) == 200_000
assert lecteur.fieldnames == ["id", "nom", "score", "actif"]

scores = [int(ligne["score"]) for ligne in lignes]
actifs = [ligne["actif"] for ligne in lignes]
noms = [ligne["nom"] for ligne in lignes]

assert len(set(noms)) == 120
assert len(set(scores)) == 101
assert min(scores) == 0 and max(scores) == 100
assert actifs.count("True") == 100_071
assert actifs.count("False") == 99_929

print("Fichier valide :", len(lignes), "lignes")
```

#### Régénérer le fichier

```bash
python3 generer_donnees.py 20 echantillon.csv
python3 generer_donnees.py 200000 donnees.csv
```

Sous Windows, remplacer `python3` par `python` si nécessaire.

Le script `generer_donnees.py` est commenté et n'utilise que la bibliothèque standard. Il crée deux générateurs locaux et reproductibles : `random.Random(42)` pour les scores et `actif`, et `random.Random(43)` pour les prénoms. L'état global du module `random` n'est pas modifié. Les scores et `actif` ne dépendent que de la graine 42 ; la colonne `nom` dépend de la graine 43.

#### Ce qu'il faut retenir du CSV

- 200 000 lignes, 4 colonnes, UTF-8, séparateur virgule.
- Tout est lu en `str` : convertir `id` et `score` en `int`, `actif` en `bool`.
- `id` est unique et trié ; `nom` est un prénom réel, non unique (120 prénoms).
- `score` a 101 valeurs et beaucoup de doublons.
- Le fichier est un jeu de données de cours : il est assez gros pour que les complexités se voient, assez structuré pour être compris.
- Le fichier `echantillon.csv` sert à déboguer sans attendre ; `donnees.csv` sert à mesurer.

### 2.2 Structures de données et coût des opérations

#### Le tableau et la liste Python

En algorithmique, un **tableau** range ses éléments côte à côte en mémoire. Chaque case a la même taille, donc l'ordinateur calcule directement l'adresse de la case `i` sans parcourir le début.

En Python, une `list` est un **tableau dynamique de références** : les cases contiguës stockent des adresses vers des objets (`int`, `str`, `tuple`), pas les objets eux-mêmes. C'est pour cela qu'une liste Python peut contenir des types différents, contrairement à un tableau C typé.

Conséquences :

- Lire ou modifier `tab[i]` prend un temps constant, `O(1)` : case 3 ou case 199 999, même calcul.
- Ajouter à la fin avec `.append()` est rapide **en moyenne** : Python réserve un peu de marge et agrandit le tableau par paliers. Le coût est amorti `O(1)`.
- Insérer ou supprimer au milieu oblige à décaler tout ce qui suit : `O(n)`.
- Chercher une valeur avec `x in tab` parcourt la liste : `O(n)`.
- La mémoire d'une liste contient les références et un surplus de capacité ; elle n'est pas « gratuite ».

#### Le tuple

Un tuple est une séquence **immuable**. Il est adapté à une ligne de données figée `(id, nom, score, actif)`.

- Accès par index : `O(1)`.
- Recherche d'une valeur : `O(n)`.
- Modification : impossible ; il faut créer un nouveau tuple.
- Mémoire : légèrement plus léger qu'une liste.
- Hachabilité : un tuple est hachable si tous ses éléments le sont. Il peut donc servir de clé de dictionnaire ou d'élément de set.

#### Le dictionnaire

Un dictionnaire associe des clés à des valeurs. En interne, il utilise une **table de hachage**.

- Recherche par clé : `O(1)` en moyenne, `O(n)` dans le pire cas (collisions).
- Insertion et suppression : `O(1)` en moyenne.
- Clés uniques : une nouvelle valeur avec la même clé écrase l'ancienne.
- Ordre : depuis Python 3.7, l'ordre d'insertion est conservé.
- Mémoire : plus gourmand qu'une liste ou un tuple.

C'est la structure idéale pour un index `id -> ligne` (clé unique). Pour un prénom qui se répète, on utilise `prénom -> liste de lignes` ; un simple `prénom -> score` écrase les occurrences multiples.

#### Le set

Un ensemble stocke des valeurs **uniques**, sans association clé/valeur.

- Test d'appartenance `x in ensemble` : `O(1)` en moyenne.
- Ajout et suppression : `O(1)` en moyenne.
- Doublons : impossibles.
- Ordre : non garanti ; ne pas s'appuyer sur l'ordre d'affichage.
- Opérations mathématiques : union `|`, intersection `&`, différence `-`, différence symétrique `^`.
- Mémoire : table de hachage, donc plus gourmand qu'une liste.

C'est la structure idéale pour dédupliquer ou tester rapidement l'appartenance.

#### Tableau comparatif

| Caractéristique | Liste | Tuple | Dictionnaire | Set |
|---|---|---|---|---|
| Syntaxe | `[1, 2, 3]` | `(1, 2, 3)` | `{"a": 1}` | `{1, 2, 3}` |
| Modifiable | oui | non | oui | oui |
| Ordonné | oui | oui | oui (ordre d'insertion) | non garanti |
| Doublons | oui | oui | non pour les clés, oui pour les valeurs | non |
| Accès par index | `O(1)` | `O(1)` | non | non |
| Accès par clé | non | non | `O(1)` moyen | non |
| Appartenance | `O(n)` | `O(n)` | `O(1)` moyen | `O(1)` moyen |
| Ajout en fin | `O(1)` amorti | non | `O(1)` moyen | `O(1)` moyen |
| Insertion au milieu | `O(n)` | non | non | non |
| Mémoire | moyenne | faible | élevée | élevée |

#### Pile, file, liste chaînée, arbre et tas

Le cours initial du dépôt mentionnait plusieurs structures classiques. Voici leur complexité et leur usage :

| Structure | Opérations typiques | Complexité | Usage |
|---|---|---|---|
| Pile (stack) | `push`, `pop`, sommet | `O(1)` | Parenthèses, historique, parcours en profondeur |
| File (queue) | `enqueue`, `dequeue` | `O(1)` avec `collections.deque` | Parcours en largeur, files d'attente |
| Liste chaînée | parcours, insertion en tête | parcours `O(n)`, insertion en tête `O(1)` | Données fragmentées, pas d'accès par index |
| Arbre binaire de recherche équilibré (AVL, Red-Black) | recherche, insertion, suppression | `O(log n)` | Ensembles ordonnés, requêtes par intervalle |
| Tas binaire (binary heap) | `push`, `pop`, min/max | `O(log n)`, min/max `O(1)` | Files de priorité, plus petit/plus grand élément |
| Table de hachage | recherche, insertion, suppression | `O(1)` moyen, `O(n)` pire | Dictionnaires, sets, index |

En Python :

- `heapq` fournit un tas min.
- `collections.deque` fournit une file doublement terminée.
- Il n'y a pas d'arbre équilibré dans la bibliothèque standard ; on utilise `bisect` sur une liste triée ou une structure externe.

#### `+=` et complexité

L'opérateur `+=` est une **affectation composée** : `x += y` équivaut conceptuellement à `x = x + y`. Mais le comportement réel dépend du type, car Python peut modifier l'objet sur place ou en créer un nouveau.

##### Nombres

Les entiers Python sont immuables. `x += 1` crée un nouvel entier. Pour des entiers de taille machine, le coût est `O(1)`. Pour de très grands entiers, le coût dépend du nombre de bits.

##### Chaînes de caractères

Les chaînes sont immuables. `s += t` crée une nouvelle chaîne et copie le contenu de `s` puis celui de `t`. Dans une boucle qui concatène `n` petits morceaux, le coût total est `O(n²)` :

```python
# Mauvais : concaténation répétée, O(n²) au total
resultat = ""
for mot in mots:
    resultat += mot

# Bon : join, O(n) au total
resultat = "".join(mots)
```

C'est l'un des pièges de complexité les plus fréquents en Python. Le même code « marche » pour 1 000 mots et devient lent pour 1 000 000.

##### Listes

`liste += autre` étend la liste **en place** (équivalent à `liste.extend(autre)`). Le coût est amorti `O(k)` pour `k` éléments ajoutés. En revanche, `liste = liste + autre` crée une nouvelle liste et copie les deux, donc `O(len(liste) + len(autre))`.

```python
a = [1, 2]
b = a
a += [3]       # modifie a et b : même objet
a = a + [4]    # crée une nouvelle liste ; b n'est pas modifié
```

##### Tuples

Un tuple est immuable. `t += (x,)` crée un nouveau tuple et copie l'ancien : `O(len(t))`. Ne pas utiliser `+=` sur un tuple dans une boucle pour construire une collection ; préférer une liste puis `tuple(...)` à la fin.

##### Sets et dictionnaires

- `ensemble |= autre` met à jour l'ensemble en place ; coût moyen `O(len(autre))`.
- `dictionnaire.update(autre)` met à jour en place ; coût moyen `O(len(autre))`.
- Il n'y a pas de `+=` pour les dictionnaires.

#### Fonctions, appels et récursivité

Une fonction qui appelle une autre fonction ne change pas la complexité asymptotique : les coûts s'additionnent. Par exemple :

```python
def ajouter_tva(prix_ht):
    return prix_ht * 1.20        # O(1)

def afficher_facture(article, prix_ht):
    prix_ttc = ajouter_tva(prix_ht)  # O(1)
    print(f"{article} : {prix_ttc} €")  # O(1) pour une ligne
```

`afficher_facture` est en `O(1)`. Pour une liste de `n` articles, la boucle qui appelle `afficher_facture` est en `O(n)`.

La récursivité ajoute une dimension : la **pile d'appels**. Chaque appel occupe de la mémoire. Merge Sort a une profondeur `O(log n)` ; un parcours récursif naïf d'une liste a une profondeur `O(n)`, ce qui peut dépasser la limite de récursion Python (environ 1 000 par défaut). Une version itérative de Binary Search utilise `O(1)` mémoire, ce qui est un avantage.

#### Mémoire, cache et constantes

Deux algorithmes de même complexité peuvent avoir des temps très différents à cause de :

- **Allocations mémoire** : Merge Sort crée de nombreux sous-tableaux ; `sorted()` est optimisé en C.
- **Localité du cache** : parcourir un tableau contigu est plus rapide que suivre des pointeurs dispersés.
- **Interpréteur Python** : chaque boucle Python a un coût ; une boucle en C est beaucoup plus rapide.
- **Taille des objets** : les entiers Python sont des objets, pas des `int` machine bruts.
- **Charge de la machine** : un benchmark sur une machine occupée est bruité.

C'est pourquoi la complexité ne suffit pas : il faut mesurer dans les conditions réelles.

### À retenir — Chapitre 2

- Le CSV contient 200 000 lignes, 4 colonnes, en UTF-8 et séparées par des virgules.
- Toutes les valeurs sont lues en `str` : convertir `id` et `score` en `int`, `actif` en `bool`.
- `id` est unique et trié ; `nom` est un prénom réel, non unique (120 prénoms pour 200 000 lignes).
- `score` a 101 valeurs possibles et environ 1 980 doublons par valeur.
- Accès par index d'une liste : `O(1)` ; recherche d'une valeur : `O(n)`.
- Dict et set : `O(1)` moyen pour une recherche par clé, au prix de la mémoire.
- Un tuple est adapté à une ligne figée ; un dict à un index clé -> valeur ; un set aux valeurs uniques.
- `+=` n'est pas toujours `O(1)` : les chaînes et les tuples sont immuables, les listes s'étendent en place.

---

<a id="ch3"></a>
## Chapitre 3 — Trier

> **Objectifs du chapitre :** comprendre les tris quadratiques, les tris « diviser pour régner » et les tris sans comparaison ; savoir lequel choisir pour 200 000 scores.

Trier, c'est organiser des données selon un ordre. C'est l'opération qui révèle le mieux les différences de complexité : sur 200 000 éléments, un tri `O(n²)` prend des dizaines de minutes, tandis qu'un tri `O(n log n)` ou `O(n + k)` prend quelques millisecondes.

### 3.1 Vocabulaire commun

- **Stable** : deux éléments de même clé conservent leur ordre d'origine. Important quand on trie des enregistrements complets.
- **En place** : l'algorithme utilise peu de mémoire supplémentaire et réorganise le tableau d'origine.
- **Adaptatif** : l'algorithme profite d'un tableau déjà partiellement trié.
- **Comparaison** : l'algorithme compare des clés (`a < b`). Les tris par comparaison ont une borne inférieure `Ω(n log n)` dans le pire cas.
- **Sans comparaison** : Counting Sort et Radix Sort exploitent la structure des clés (entiers, chiffres) et peuvent descendre en dessous de `n log n`.

### 3.2 Bubble Sort

#### Principe

Bubble Sort compare des voisins et les échange s'ils sont à l'envers. À chaque passage, la plus grande valeur restante « remonte » à la fin, comme une bulle. Si aucun échange n'a lieu pendant un passage, le tableau est déjà trié et on s'arrête.

#### Code commenté

```python
def bubble_sort(arr):
    a = arr[:]                  # copie : on ne modifie pas l'entrée
    n = len(a)

    for i in range(n):
        echange = False

        # Après le passage i, les i plus grands éléments sont à la fin.
        for j in range(0, n - i - 1):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                echange = True

        # Aucun échange : le tableau est déjà trié.
        if not echange:
            break

    return a
```

#### Trace sur `[5, 3, 8, 1]`

- Passage 1 : `[3, 5, 8, 1]` puis `[3, 5, 1, 8]` (le 8 est à sa place).
- Passage 2 : `[3, 1, 5, 8]` (le 5 est à sa place).
- Passage 3 : `[1, 3, 5, 8]` (le 3 est à sa place).
- Passage 4 : aucun échange, arrêt.

#### Complexité

| Cas | Comparaisons | Complexité |
|---|---:|---|
| Meilleur (déjà trié) | `n - 1` | `O(n)` |
| Moyen | environ `n² / 2` | `O(n²)` |
| Pire (inversé) | `n(n - 1) / 2` | `O(n²)` |

- Mémoire : `O(1)`.
- Stable : oui (on n'échange que si `a[j] > a[j + 1]`).
- En place : oui.
- Adaptatif : oui, grâce à l'arrêt anticipé.

#### Mesure sur notre dataset

- 5 000 scores : **1 323,8 ms**.
- Extrapolation 200 000 : **environ 35,3 minutes**.
- Verdict : pédagogique, à éviter sur 200 000 lignes.

#### Quand l'utiliser ?

Pour comprendre les échanges et les invariants, ou pour de très petits tableaux presque triés. Pas pour un usage réel sur de gros volumes.

### 3.3 Selection Sort

#### Principe

À chaque position `i`, Selection Sort cherche le minimum de la partie non triée et l'échange avec la position `i`. Il fait beaucoup de comparaisons mais peu d'échanges.

#### Code commenté

```python
def selection_sort(arr):
    a = arr[:]
    n = len(a)

    for i in range(n):
        indice_min = i

        # Chercher le minimum dans la partie non triée.
        for j in range(i + 1, n):
            if a[j] < a[indice_min]:
                indice_min = j

        # Un seul échange par position.
        a[i], a[indice_min] = a[indice_min], a[i]

    return a
```

#### Complexité

- Comparaisons : `n(n - 1) / 2` dans **tous les cas**, même si le tableau est déjà trié.
- Temps : `O(n²)` dans tous les cas.
- Échanges : au plus `n - 1`.
- Mémoire : `O(1)`.
- Stable : non. Exemple : `[2a, 2b, 1]` devient `[1, 2b, 2a]` ; l'ordre relatif des deux `2` est inversé.
- En place : oui.
- Adaptatif : non.

#### Mesure sur notre dataset

- 5 000 scores : **520,3 ms**.
- Extrapolation 200 000 : **environ 13,9 minutes**.
- Verdict : un peu plus rapide que Bubble sur des données aléatoires, mais toujours inutilisable à grande échelle.

#### Quand l'utiliser ?

Quand le coût d'écriture est très supérieur au coût de comparaison, car il fait seulement `O(n)` échanges. Sur un tableau de taille modeste, il peut être acceptable. Sinon, préférer un tri `O(n log n)`.

### 3.4 Insertion Sort

#### Principe

Insertion Sort maintient une zone triée à gauche. Il prend l'élément suivant et l'insère à sa place en décalant les éléments plus grands vers la droite. C'est la façon dont on trie des cartes dans sa main.

#### Code commenté

```python
def insertion_sort(arr):
    a = arr[:]

    for i in range(1, len(a)):
        cle = a[i]              # élément à insérer
        j = i - 1

        # Décaler vers la droite les éléments plus grands que la clé.
        while j >= 0 and a[j] > cle:
            a[j + 1] = a[j]
            j -= 1

        a[j + 1] = cle

    return a
```

#### Complexité

| Cas | Complexité |
|---|---|
| Meilleur (déjà trié) | `O(n)` |
| Moyen | `O(n²)` |
| Pire (inversé) | `O(n²)` |

- Mémoire : `O(1)`.
- Stable : oui (on décale seulement les éléments strictement plus grands).
- En place : oui.
- Adaptatif : oui ; le nombre de décalages est proportionnel au nombre d'inversions.
- En ligne : oui, on peut insérer de nouveaux éléments au fur et à mesure.

#### Mesure sur notre dataset

- 5 000 scores : **573,7 ms**.
- Extrapolation 200 000 : **environ 15,3 minutes**.
- Verdict : sur des données aléatoires, il est ici un peu plus lent que Selection Sort. Mais sur un tableau presque trié, il devient très rapide. C'est un excellent exemple de « la forme des données compte ».

#### Quand l'utiliser ?

- Petits tableaux (quelques dizaines d'éléments).
- Tableaux presque triés.
- Données reçues en flux.
- À l'intérieur de tris hybrides : Timsort utilise Insertion Sort pour les petits blocs.

### 3.5 Merge Sort

#### Principe

Merge Sort applique la stratégie « diviser pour régner » :

1. Couper le tableau en deux.
2. Trier récursivement chaque moitié.
3. Fusionner les deux moitiés triées.

La fusion est le cœur de l'algorithme : on compare les têtes des deux listes et on prend la plus petite.

#### Code commenté

```python
def merge_sort(arr):
    if len(arr) <= 1:
        return arr

    milieu = len(arr) // 2
    gauche = merge_sort(arr[:milieu])
    droite = merge_sort(arr[milieu:])

    res = []
    i = j = 0

    # Fusion de deux listes triées.
    while i < len(gauche) and j < len(droite):
        if gauche[i] <= droite[j]:
            res.append(gauche[i])
            i += 1
        else:
            res.append(droite[j])
            j += 1

    res.extend(gauche[i:])
    res.extend(droite[j:])
    return res
```

#### Complexité

- Récurrence : `T(n) = 2T(n/2) + O(n)`.
- Résolution : `O(n log n)` dans tous les cas.
- Mémoire : `O(n)` pour les sous-tableaux temporaires.
- Stable : oui (`<=` prend la gauche en cas d'égalité).
- En place : non.
- Adaptatif : peu, dans cette version.

#### Mesure sur notre dataset

- 200 000 scores : **558,8 ms**.
- Verdict : régulier et stable, mais en Python pur il alloue beaucoup et reste loin de `sorted()`.

#### Quand l'utiliser ?

- Quand on a besoin d'une garantie `O(n log n)` dans le pire cas.
- Quand on a besoin d'un tri stable.
- Pour les listes chaînées (la fusion se fait bien sans accès aléatoire).
- Pour le tri externe (données trop grosses pour la RAM), avec des fichiers temporaires.
- En Python, préférer `sorted()` sauf besoin pédagogique ou contrainte spécifique.

### 3.6 Quick Sort à trois voies

#### Principe

Quick Sort choisit un pivot, répartit les éléments autour du pivot, puis trie récursivement les parties. La version à trois voies sépare :

- les éléments strictement plus petits que le pivot ;
- les éléments égaux au pivot ;
- les éléments strictement plus grands que le pivot.

Les égaux sont ainsi évacués d'un coup. C'est décisif sur notre dataset, où chaque score apparaît environ 1 980 fois.

#### Code commenté

```python
def quick_sort_3way(arr):
    if len(arr) <= 1:
        return arr

    pivot = arr[len(arr) // 2]

    plus_petits = [x for x in arr if x < pivot]
    egaux = [x for x in arr if x == pivot]
    plus_grands = [x for x in arr if x > pivot]

    return (
        quick_sort_3way(plus_petits)
        + egaux
        + quick_sort_3way(plus_grands)
    )
```

#### Complexité

- Moyenne : `O(n log n)`.
- Pire cas : `O(n²)` si le pivot est systématiquement mal choisi (par exemple, tableau déjà trié avec pivot au début).
- Mémoire : `O(n)` dans cette version à base de listes de compréhension ; une version en place utilise `O(log n)` de pile en moyenne, `O(n)` dans le pire cas.
- Stable : non.
- En place : non dans cette version ; oui dans la version classique avec partition.

#### Pourquoi la version 3 voies est importante ici

Avec une partition naïve en deux zones (`<= pivot` et `> pivot`), les nombreux doublons se retrouvent tous d'un côté, et les découpes deviennent déséquilibrées. La version 3 voies place tous les égaux dans un bloc central qui n'est plus jamais retouché. C'est plus robuste sur les données répétitives.

#### Mesure sur notre dataset

- 200 000 scores : **93,6 ms**.
- Verdict : très bon en Python pur, mais `sorted()` reste plus rapide car il est écrit en C.

#### Quand l'utiliser ?

- Enseignement de « diviser pour régner ».
- Implémentations système où l'on veut un tri en place et rapide en moyenne.
- Pas en Python applicatif : `sorted()` ou `list.sort()` est presque toujours le meilleur choix.

### 3.7 Counting Sort

#### Principe

Counting Sort ne compare pas les éléments. Il compte combien de fois apparaît chaque valeur, puis reconstruit le tableau trié à partir des compteurs.

Pour des scores de 0 à 100, il suffit d'un tableau de 101 compteurs.

#### Version simple pour des entiers

```python
def counting_sort(arr, max_val=100):
    compteurs = [0] * (max_val + 1)

    # 1. Compter les occurrences.
    for x in arr:
        compteurs[x] += 1

    # 2. Reconstruire dans l'ordre croissant.
    res = []
    for valeur, nb in enumerate(compteurs):
        res.extend([valeur] * nb)

    return res
```

#### Complexité

- Temps : `O(n + k)`, avec `k = max_val + 1`.
- Mémoire : `O(n + k)`.
- Stable : la version simple ne trie que des valeurs. Pour des enregistrements complets, il faut la version stable avec effectifs cumulés.
- En place : non.
- Sans comparaison : oui, donc pas de borne `Ω(n log n)`.

#### Version stable pour des lignes complètes

Si on veut trier `(id, nom, score, actif)` par score **en conservant l'ordre d'origine des lignes de même score**, on calcule la position de départ de chaque score, puis on place les lignes dans l'ordre de lecture.

```python
def tri_stable_par_comptage(lignes, max_val=100):
    compteurs = [0] * (max_val + 1)

    # 1. Compter les occurrences de chaque score.
    for ligne in lignes:
        compteurs[ligne[2]] += 1

    # 2. Calculer la première position libre de chaque score.
    positions = [0] * (max_val + 1)
    total = 0
    for score in range(max_val + 1):
        positions[score] = total
        total += compteurs[score]

    # 3. Placer chaque ligne à sa position, dans l'ordre d'origine.
    resultat = [None] * len(lignes)
    for ligne in lignes:
        score = ligne[2]
        resultat[positions[score]] = ligne
        positions[score] += 1

    return resultat
```

#### Pourquoi `k` doit être petit

Si `k` explose, Counting Sort devient mauvais :

- `k = 101` : tableau de 101 compteurs, parfait.
- `k = 100 000 000` : tableau de 100 millions de compteurs, lent à initialiser et à parcourir, gourmand en mémoire.
- Des valeurs négatives ou non entières nécessitent une adaptation (décalage, mapping).

#### Mesure sur notre dataset

- 200 000 scores : **9,7 ms**.
- Lignes complètes avec la version stable : **25,4 ms**.
- Verdict : imbattable ici, car `k = 101` est minuscule devant `n = 200 000`.

#### Quand l'utiliser ?

- Entiers dans un intervalle étroit et connu à l'avance.
- Besoin de tri stable d'enregistrements.
- Fréquences, histogrammes, comptage d'occurrences.
- Pas pour des clés de grande étendue ou des chaînes arbitraires.

### 3.8 Radix Sort

#### Principe

Radix Sort trie les nombres chiffre par chiffre, en commençant par les unités (LSD, Least Significant Digit). À chaque passe, il range les nombres dans `b` paquets selon le chiffre courant, puis les concatène.

Pour que cela fonctionne, chaque passe doit être **stable** : l'ordre établi par la passe précédente doit être préservé.

#### Code commenté

```python
def radix_sort(arr):
    a = arr[:]

    if not a:
        return a

    max_val = max(a)
    exp = 1  # 1 = unités, 10 = dizaines, 100 = centaines...

    while max_val // exp > 0:
        paquets = [[] for _ in range(10)]

        for x in a:
            chiffre = (x // exp) % 10
            paquets[chiffre].append(x)

        # Concaténation des paquets dans l'ordre des chiffres.
        a = [x for paquet in paquets for x in paquet]
        exp *= 10

    return a
```

#### Complexité

- Temps : `O(d(n + b))`, avec `d` = nombre de chiffres, `b` = base.
- Pour 0..100 : `d = 3`, `b = 10`.
- Mémoire : `O(n + b)`.
- Stable : oui, et c'est indispensable.
- En place : non.
- Sans comparaison : oui.

#### Pourquoi `d` et `b` comptent

- En base 10, 100 a 3 chiffres : 3 passes.
- En base 256, il y a 256 paquets mais moins de passes pour de grands entiers.
- Le choix de la base est un compromis entre nombre de passes et taille des paquets.
- Radix Sort est intéressant quand `k` est trop grand pour Counting Sort mais que les clés ont une longueur fixe raisonnable (entiers 32/64 bits, codes fixes).

#### Mesure sur notre dataset

- 200 000 scores : **42,4 ms**.
- Verdict : bon, mais 3 passes de paquets en Python coûtent plus cher qu'un seul passage de Counting Sort.

#### Quand l'utiliser ?

- Entiers de grande étendue mais de longueur fixe.
- Codes, identifiants numériques, dates encodées.
- Pas pour des flottants ou des chaînes sans transformation préalable.

### 3.9 Timsort et `sorted()`

#### Principe

Python utilise **Timsort**, un tri hybride stable et adaptatif, implémenté en C. Il combine :

- la détection de séquences déjà triées ;
- Insertion Sort pour les petits blocs ;
- des fusions intelligentes pour assembler les blocs.

#### Complexité

- Meilleur cas : `O(n)` sur des données déjà triées.
- Moyen et pire cas : `O(n log n)`.
- Mémoire : `O(n)` dans le pire cas.
- Stable : oui.
- En place : non (mais `list.sort()` modifie la liste en place et utilise un tampon interne).

#### Mesure sur notre dataset

- 200 000 scores : **22,3 ms**.
- Verdict : meilleur choix général. Il bat Merge Sort en Python pur malgré la même classe de complexité, car il est écrit en C et optimisé.

#### `sorted()` ou `list.sort()` ?

- `sorted(iterable)` renvoie une **nouvelle liste** ; l'original n'est pas modifié.
- `liste.sort()` trie **en place** et renvoie `None`.
- Les deux sont stables.
- Pour des enregistrements, utiliser une clé : `sorted(lignes, key=lambda ligne: ligne[2])`.

### 3.10 Tableau comparatif des tris

| Algorithme | Meilleur | Moyen | Pire | Mémoire | Stable | En place | Mesure sur 200 000 | Verdict |
|---|---|---|---|---|---|---|---|---|
| Bubble Sort | `O(n)` | `O(n²)` | `O(n²)` | `O(1)` | oui | oui | ~35,3 min (extrapolé) | Pédagogique |
| Selection Sort | `O(n²)` | `O(n²)` | `O(n²)` | `O(1)` | non | oui | ~13,9 min (extrapolé) | À éviter |
| Insertion Sort | `O(n)` | `O(n²)` | `O(n²)` | `O(1)` | oui | oui | ~15,3 min (extrapolé) | Petits ou presque triés |
| Merge Sort | `O(n log n)` | `O(n log n)` | `O(n log n)` | `O(n)` | oui | non | 558,8 ms | Stable, garanti |
| Quick Sort 3 voies | `O(n log n)` | `O(n log n)` | `O(n²)` | `O(log n)` à `O(n)` | non | oui/non selon version | 93,6 ms | Rapide, mais doublons à gérer |
| Counting Sort | `O(n + k)` | `O(n + k)` | `O(n + k)` | `O(n + k)` | oui (version stable) | non | 9,7 ms (scores) / 25,4 ms (lignes) | Meilleur si `k` petit |
| Radix Sort | `O(d(n + b))` | `O(d(n + b))` | `O(d(n + b))` | `O(n + b)` | oui | non | 42,4 ms | Grandes clés entières |
| `sorted()` / Timsort | `O(n)` | `O(n log n)` | `O(n log n)` | `O(n)` | oui | non | 22,3 ms | Choix par défaut |

### 3.11 La borne `Ω(n log n)` des tris par comparaison

Un tri qui ne fait que comparer des clés ne peut pas garantir mieux que `Ω(n log n)` comparaisons dans le pire cas. L'idée : il y a `n!` ordres possibles, et chaque comparaison binaire ne peut distinguer que deux cas. Il faut donc au moins `log2(n!)` comparaisons, et `log2(n!) = Θ(n log n)`.

Counting Sort et Radix Sort contournent cette borne parce qu'ils n'utilisent pas de comparaisons : ils exploitent la structure des clés (entiers, chiffres, intervalles). C'est pourquoi ils peuvent être en `O(n + k)` ou `O(d(n + b))`.

Mais cette performance a un prix :

- Il faut connaître l'étendue des clés.
- Il faut que les clés soient des entiers ou se ramènent à des entiers.
- Il faut accepter une mémoire supplémentaire.
- `k` ou `d` doivent rester raisonnables.

### À retenir — Chapitre 3

- Les tris `O(n²)` (Bubble, Selection, Insertion) sont pédagogiques mais inutilisables sur 200 000 lignes.
- Insertion Sort reste excellent sur un petit tableau ou un tableau presque trié.
- Merge Sort garantit `O(n log n)` et est stable, mais alloue beaucoup en Python pur.
- Quick Sort 3 voies est rapide et gère bien les doublons ; il n'est pas stable.
- Counting Sort est `O(n + k)` : idéal quand `k` est petit, comme nos 101 scores.
- Radix Sort est `O(d(n + b))` : intéressant pour des entiers de grande étendue et de longueur fixe.
- `sorted()` / Timsort est le choix par défaut en Python : stable, adaptatif, écrit en C.
- La stabilité, la mémoire et la forme des données comptent autant que la complexité théorique.

---

<a id="ch4"></a>
## Chapitre 4 — Rechercher dans 200 000 lignes

> **Objectifs du chapitre :** comparer recherche linéaire, recherche binaire, dictionnaire et set ; comprendre le coût du tri initial et gérer les doublons.

Chercher est l'autre opération fondamentale. Sur 200 000 lignes, la différence entre parcourir toute la liste et éliminer la moitié des cas à chaque étape est spectaculaire : quelques millisecondes contre plusieurs secondes.

### 4.1 Linear Search

#### Principe

Parcourir le tableau de gauche à droite jusqu'à trouver la cible.

```python
def linear_search(arr, cible):
    for i, x in enumerate(arr):
        if x == cible:
            return i
    return -1
```

#### Complexité

- Meilleur cas : `O(1)` si la cible est en première position.
- Moyen : `O(n)`.
- Pire cas : `O(n)` si la cible est absente ou en dernière position.
- Aucun prérequis : le tableau peut être dans n'importe quel ordre.
- Mémoire : `O(1)`.

#### Mesure sur notre dataset

- 1 000 recherches sur 200 000 identifiants : **4 777,0 ms**.
- Moyenne par recherche : **4,78 ms**.
- Cela correspond à environ 100 000 comparaisons par recherche en moyenne, soit 100 millions de comparaisons au total.

#### Quand l'utiliser ?

- Petits tableaux.
- Recherche unique sur des données non triées.
- Quand trier coûterait plus cher que parcourir une fois.

### 4.2 Binary Search

#### Principe

Binary Search élimine la moitié restante à chaque comparaison. Il faut que le tableau soit trié.

```python
def binary_search(arr, cible):
    gauche = 0
    droite = len(arr) - 1

    while gauche <= droite:
        milieu = (gauche + droite) // 2

        if arr[milieu] == cible:
            return milieu
        if arr[milieu] < cible:
            gauche = milieu + 1
        else:
            droite = milieu - 1

    return -1
```

#### Complexité

- Temps : `O(log n)`.
- Pour 200 000 éléments : environ **18 comparaisons** au plus.
- Mémoire : `O(1)` dans la version itérative.
- Prérequis : tableau trié.
- Sur des doublons : renvoie une occurrence quelconque, pas forcément la première ou la dernière.

#### Mesure sur notre dataset

- 1 000 recherches sur 200 000 identifiants triés : **3,34 ms**.
- Moyenne par recherche : **0,003 ms**.
- Binary Search est environ **1 430 fois plus rapide** que Linear Search sur ce test.

#### Le vrai coût : le tri initial

Binary Search n'est pas magique. Il faut trier le tableau une fois :

- Trier 200 000 scores avec `sorted()` : environ **22,3 ms**.
- 1 000 recherches binaires : environ **3,34 ms**.
- Total : environ **25,6 ms**.
- 1 000 recherches linéaires : environ **4 777 ms**.

Donc, dès qu'on répète les recherches sur des données stables, trier une fois puis utiliser Binary Search est largement rentable. Pour une seule recherche, Linear Search peut être plus simple et plus rapide.

#### Quand l'utiliser ?

- Données triées ou triables une fois.
- Nombreuses recherches sur des données stables.
- Recherche par intervalle, première/dernière occurrence, insertion ordonnée.
- En Python, `bisect` fournit des primitives optimisées.

### 4.3 Binary Search avec doublons : `bisect`

Sur notre dataset, le score 50 apparaît **2 001 fois**. Une recherche binaire classique trouve une occurrence, mais pas forcément la première ni la dernière. Pour récupérer toute la plage, on utilise `bisect_left` et `bisect_right`.

```python
import bisect

def premiere_et_derniere_occurrence(valeurs_triees, cible):
    gauche = bisect.bisect_left(valeurs_triees, cible)
    droite = bisect.bisect_right(valeurs_triees, cible) - 1

    if gauche <= droite and gauche < len(valeurs_triees) and valeurs_triees[gauche] == cible:
        return gauche, droite
    return -1, -1
```

Résultat mesuré sur les scores triés :

- première occurrence de 50 : indice **99 273** ;
- dernière occurrence de 50 : indice **101 273** ;
- nombre d'occurrences : **2 001**.

Complexité de chaque appel : `O(log n)`.

### 4.4 Dictionnaire et set : la recherche par clé

Quand on cherche par clé exacte (id, nom, code), une table de hachage est souvent la meilleure option :

- `dict[clé]` : `O(1)` en moyenne.
- `clé in dict` : `O(1)` en moyenne.
- `valeur in set` : `O(1)` en moyenne.

Mesure sur notre dataset :

- 300 recherches par id dans une liste de tuples : **774,23 ms**.
- 300 recherches par id dans un dictionnaire : **0,10 ms**.
- Le dictionnaire est environ **7 700 fois plus rapide** sur ce test.

Mais attention :

- Le pire cas d'une table de hachage est `O(n)` (collisions).
- Sur notre dataset, `id` est unique ; `nom` ne l'est pas. Un dict `nom -> score` ne garde qu'une ligne par prénom.
- Un dictionnaire consomme plus de mémoire qu'une liste.
- Un set ne donne pas d'ordre exploitable.
- Un dictionnaire ne permet pas les requêtes par intervalle (sauf à parcourir les clés).
- Les clés doivent être hachables : pas de liste, pas de set, pas de dictionnaire comme clé.

### 4.5 Tableau comparatif des recherches

| Algorithme | Prérequis | Complexité | 1 000 recherches mesurées | Usage typique |
|---|---|---|---:|---|
| Linear Search | aucun | `O(n)` | 4 777,0 ms | Petits tableaux, recherche unique |
| Binary Search | tableau trié | `O(log n)` | 3,34 ms | Données triées, recherches répétées |
| `dict` / `set` | clés hachables | `O(1)` moyen, `O(n)` pire | 0,10 ms pour 300 recherches | Recherche par clé exacte |
| `bisect` | tableau trié | `O(log n)` | quelques ms | Première/dernière occurrence, intervalles |

### 4.6 Faut-il trier avant de chercher ?

Cela dépend du nombre de recherches et de la stabilité des données :

- **Une seule recherche** : Linear Search est souvent suffisant.
- **Quelques recherches** : le coût du tri peut ne pas être amorti.
- **Beaucoup de recherches sur des données figées** : trier une fois + Binary Search.
- **Beaucoup de recherches sur des données qui changent** : un dictionnaire ou un set est souvent plus simple, même s'il faut le reconstruire après modification.
- **Requêtes par intervalle** : liste triée + `bisect`, ou arbre équilibré. Un dictionnaire n'est pas adapté.

### À retenir — Chapitre 4

- Linear Search est `O(n)`, sans prérequis, mais inspecte jusqu'à 200 000 cases par recherche.
- Binary Search est `O(log n)`, soit environ 18 comparaisons, mais exige un tableau trié.
- Trier une fois puis utiliser Binary Search devient rentable dès qu'on répète les recherches.
- `bisect_left` et `bisect_right` gèrent les doublons et les intervalles.
- Un dictionnaire ou un set donne une recherche `O(1)` moyenne par clé exacte.
- Sur notre dataset, `id` est unique ; les prénoms se répètent. Un dict `nom -> score` écrase les doublons.
- Pour un prénom, utiliser `nom -> liste de lignes` si l'on veut conserver toutes les occurrences.

---

<a id="ch5"></a>
## Chapitre 5 — Mesurer, choisir et éviter les pièges

> **Objectifs du chapitre :** lire les résultats du benchmark, choisir un algorithme selon les contraintes et reconnaître les pièges classiques de la complexité.

La théorie ne suffit pas : il faut mesurer, vérifier et interpréter. Ce chapitre rassemble la méthodologie du benchmark, les résultats obtenus sur `donnees.csv`, un arbre de décision et les erreurs les plus fréquentes.

### 5.1 Méthodologie du benchmark

#### Objectif

Le benchmark `benchmark_dsa.py` répond à trois questions :

1. Les algorithmes trient-ils correctement les 200 000 scores ?
2. Combien de temps prennent-ils sur cette machine ?
3. Le classement théorique est-il confirmé en pratique ?

#### Protocole

- Les données sont chargées depuis `donnees.csv` avec `csv.DictReader`.
- Les identifiants et les scores sont convertis en `int`.
- Les tris sont vérifiés : le résultat doit être exactement égal à `sorted(scores)`.
- Les tris lents (`O(n²)`) sont mesurés sur les **5 000 premiers scores**, puis extrapolés à 200 000 avec le facteur `(200 000 / 5 000)² = 1 600`. Les lancer directement prendrait des dizaines de minutes.
- Les tris rapides sont mesurés sur les **200 000 scores**.
- Pour les tris rapides, on garde le **meilleur temps de 3 exécutions** afin de réduire le bruit.
- Les recherches utilisent les mêmes 1 000 cibles aléatoires pour comparer équitablement Linear Search et Binary Search.
- Le chronomètre est `time.perf_counter()`, plus précis que `time.time()` pour les durées courtes.

#### Pourquoi le meilleur temps et pas la moyenne ?

Sur une machine non dédiée, des processus externes peuvent rallonger une mesure, rarement l'accélérer. Le minimum est donc une bonne estimation du coût réel de l'algorithme. La moyenne serait polluée par des pics imprévisibles.

#### Extrapolation : utile mais approximative

L'extrapolation `O(n²)` suppose que le coût suit exactement `n²`. En réalité, les effets de cache, la taille des objets et la charge mémoire peuvent modifier le résultat. L'extrapolation donne un **ordre de grandeur**, pas une prédiction exacte. Elle suffit pour conclure qu'un `O(n²)` est inutilisable sur 200 000 lignes.

#### Variabilité des mesures

Les temps absolus changent d'une machine à l'autre. Sur une autre machine, on avait par exemple mesuré :

| Algorithme | Autre machine | Machine de ce cours |
|---|---:|---:|
| Counting Sort | 26,6 ms | 9,7 ms |
| `sorted()` | 29,6 ms | 22,3 ms |
| Radix Sort | 161,5 ms | 42,4 ms |
| Quick Sort 3 voies | 364,0 ms | 93,6 ms |
| Merge Sort | 1 658,8 ms | 558,8 ms |
| Bubble Sort (5 000) | 3,77 s | 1,32 s |
| Selection Sort (5 000) | 1,49 s | 0,52 s |
| Insertion Sort (5 000) | 1,54 s | 0,57 s |
| Linear Search (1 000) | 11 828 ms | 4 777 ms |
| Binary Search (1 000) | 9,35 ms | 3,34 ms |

Le classement reste identique : Counting Sort puis `sorted()` en tête, Radix et Quick ensuite, Merge plus loin, `O(n²)` hors jeu, Binary Search des milliers de fois plus rapide que Linear Search. C'est le point essentiel : **Big O décrit la croissance, pas une durée exacte**.

### 5.2 Résultats, choix et recommandations

#### Les résultats du benchmark

##### Tris lents, mesurés sur 5 000 scores puis extrapolés

| Algorithme | 5 000 | 200 000 extrapolé | Complexité |
|---|---:|---:|---|
| Bubble Sort | 1 323,8 ms | ~35,3 min | `O(n²)` |
| Selection Sort | 520,3 ms | ~13,9 min | `O(n²)` |
| Insertion Sort | 573,7 ms | ~15,3 min | `O(n²)` |

##### Tris rapides, mesurés sur 200 000 scores

| Algorithme | Temps | Complexité | Vérifié |
|---|---:|---|---|
| Counting Sort | 9,7 ms | `O(n + k)` | oui |
| `sorted()` / Timsort | 22,3 ms | `O(n log n)` | oui |
| Radix Sort | 42,4 ms | `O(d(n + b))` | oui |
| Quick Sort 3 voies | 93,6 ms | `O(n log n)` | oui |
| Merge Sort | 558,8 ms | `O(n log n)` | oui |

##### Recherche, 1 000 cibles sur 200 000 identifiants triés

| Algorithme | Total | Moyenne par recherche | Complexité |
|---|---:|---:|---|
| Linear Search | 4 777,0 ms | 4,78 ms | `O(n)` |
| Binary Search | 3,34 ms | 0,003 ms | `O(log n)` |

#### Ce que ces résultats disent

1. **Counting Sort gagne sur les scores** parce que `k = 101` est minuscule devant `n = 200 000`. C'est un cas d'école pour un tri sans comparaison.
2. **`sorted()` est le meilleur choix général** : rapide, stable, écrit en C, adaptatif. Même s'il est théoriquement `O(n log n)`, il bat la plupart des implémentations Python pures.
3. **Radix Sort est bon mais pas optimal ici** : 3 passes de 10 paquets coûtent plus cher qu'un seul comptage.
4. **Quick Sort 3 voies est très bon** sur ces données, mais il faut faire attention au choix du pivot et aux doublons.
5. **Merge Sort est régulier mais lent en Python pur** à cause des allocations.
6. **Les tris `O(n²)` sont hors jeu** : 14 à 35 minutes extrapolées, contre quelques millisecondes.
7. **Binary Search écrase Linear Search** dès qu'on répète les recherches, mais il faut payer le tri initial.
8. **Le dictionnaire écrase la liste** pour une recherche par clé exacte.

#### Ce que ces résultats ne disent pas

- Ils ne disent pas que Counting Sort est toujours le meilleur : si `k` valait 100 millions, il s'effondrerait.
- Ils ne disent pas que `sorted()` est toujours le meilleur : si les données sont des entiers dans un petit intervalle, Counting Sort peut gagner.
- Ils ne disent pas que Binary Search est toujours meilleur : sans tri préalable ni recherches répétées, Linear Search peut suffire.
- Ils ne disent pas que les temps seront identiques sur une autre machine : les constantes changent.
- Ils ne disent pas que la mémoire est gratuite : Counting, Radix, Merge et les dictionnaires consomment de la mémoire supplémentaire.

#### Arbre de décision

**Pour trier :**

1. Les données tiennent-elles en mémoire ?
   - Oui : continuer.
   - Non : tri externe (Merge Sort sur fichiers).
2. Les clés sont-elles des entiers dans un petit intervalle ?
   - Oui : Counting Sort.
   - Non : continuer.
3. Les clés sont-elles des entiers de longueur fixe avec une grande étendue ?
   - Oui : Radix Sort.
   - Non : continuer.
4. A-t-on besoin d'un tri stable ?
   - Oui : Merge Sort ou `sorted()` (Timsort).
   - Non : Quick Sort ou `sorted()`.
5. En Python, par défaut : `sorted()` ou `list.sort()`. Mesurer si le tri est critique.

**Pour chercher :**

1. Les données sont-elles triées ou peuvent-elles l'être une fois ?
   - Oui, et il y a beaucoup de recherches : Binary Search / `bisect`.
   - Non : continuer.
2. Cherche-t-on par clé exacte ?
   - Oui : dictionnaire ou set.
   - Non : continuer.
3. Les données sont-elles petites ou la recherche est-elle unique ?
   - Oui : Linear Search.
   - Non : envisager un index, un arbre ou une base de données.

#### Recommandations pour notre dataset

| Besoin | Structure / algorithme | Pourquoi |
|---|---|---|
| Trier les scores | Counting Sort | `k = 101`, `O(n + k)` |
| Trier les lignes complètes | `sorted(lignes, key=...)` ou Counting stable | Timsort est stable et rapide ; Counting stable est `O(n + k)` |
| Rechercher un id | Binary Search ou dict | ids triés ; dict si recherche par clé exacte répétée |
| Rechercher un prénom | dict `prénom -> liste de lignes` | `O(1)` moyen ; un `prénom -> score` écraserait les doublons |
| Compter les scores distincts | set | déduplication en `O(n)` moyen |
| Vérifier si un score existe | set | `O(1)` moyen |
| Conserver une ligne figée | tuple | immuable, léger, hachable |
| Parcourir les lignes | list de tuples | ordre conservé, accès par index |
| Requêtes par intervalle de score | liste triée + `bisect` | `O(log n)` |

#### Règles pratiques

- **Par défaut, utiliser les fonctions natives** : `sorted()`, `list.sort()`, `bisect`, `dict`, `set`.
- **Ne pas réimplémenter un tri en Python** sauf pour apprendre ou pour un besoin très spécifique.
- **Mesurer avant d'optimiser** : les intuitions sur les constantes sont souvent fausses.
- **Choisir selon les contraintes** : temps, mémoire, stabilité, ordre, dynamique des données.
- **Penser à la taille** : un algorithme `O(n²)` peut être parfait pour `n = 100` et catastrophique pour `n = 200 000`.
- **Penser à la forme** : doublons, données déjà triées, intervalle des clés.
- **Penser au pire cas** : un tri rapide en moyenne peut avoir un pire cas dangereux.
- **Penser à la mémoire** : un algorithme plus rapide mais qui alloue des gigaoctets n'est pas toujours utilisable.

### 5.3 Pièges, idées reçues et erreurs classiques

#### Confondre complexité et temps exact

`O(n log n)` ne veut pas dire « 22 ms ». Cela veut dire « la croissance est en `n log n` ». Les constantes, le langage et la machine déterminent les millisecondes.

#### Croire que `O(1)` est instantané

`O(1)` signifie que le temps ne dépend pas de `n`, pas qu'il est nul. Un accès à un dictionnaire peut être plus lent qu'un accès à un tableau, même si les deux sont `O(1)` en moyenne.

#### Croire qu'un `O(n)` est toujours meilleur qu'un `O(n log n)`

Pour de petites tailles, les constantes peuvent inverser le classement. Et un `O(n)` mal implémenté peut être plus lent qu'un `O(n log n)` optimisé en C. La complexité est asymptotique.

#### Oublier les constantes

Deux algorithmes en `O(n log n)` peuvent avoir un rapport de 1 à 20 en pratique. C'est le cas de Merge Sort en Python pur et de `sorted()` en C.

#### Oublier la forme des données

- Un tableau déjà trié rend Insertion Sort très rapide.
- Beaucoup de doublons peuvent faire dégénérer un Quick Sort naïf.
- Un intervalle de clés minuscule rend Counting Sort imbattable.
- Un intervalle énorme rend Counting Sort catastrophique.

#### Oublier les prérequis

Binary Search exige un tableau trié. Counting Sort exige des entiers dans un intervalle connu. Un dictionnaire exige des clés hachables. Un set ne conserve pas d'ordre exploitable.

#### Oublier la stabilité

Si on trie des lignes par score et qu'on veut conserver l'ordre d'origine des lignes de même score, il faut un tri stable. Selection Sort et Quick Sort ne le sont pas. Merge Sort, Timsort, Counting Sort stable et Radix Sort le sont.

#### Utiliser `in` sur une liste dans une boucle

```python
# Mauvais : O(n²) au total
for x in donnees:
    if x in liste:   # O(n) à chaque tour
        ...
```

Utiliser un set ou un dictionnaire pour les tests d'appartenance répétés.

#### Concaténer des chaînes avec `+=` dans une boucle

```python
# Mauvais : O(n²) au total
resultat = ""
for mot in mots:
    resultat += mot
```

Utiliser `"".join(mots)`, qui est `O(n)`.

#### Utiliser Counting Sort avec un `k` énorme

Si les scores allaient de 0 à 100 000 000, le tableau de compteurs serait énorme. Counting Sort est bon quand `k` est petit devant `n`.

#### Faire une recherche binaire sur un tableau non trié

Le résultat est faux, même si le code « tourne ». Vérifier le prérequis ou trier avant.

#### Croire qu'un set est ordonné

Un set ne garantit pas l'ordre. Si on a besoin d'ordre, utiliser une liste triée, un dictionnaire (ordre d'insertion) ou un arbre.

#### Utiliser une liste comme clé de dictionnaire

Les listes ne sont pas hachables. Utiliser un tuple.

#### Mesurer une seule fois

Un seul chrono peut être pollué par le démarrage, le cache, un autre processus. Répéter, prendre le minimum ou la médiane, vérifier le résultat.

#### Mesurer la mauvaise chose

Le chargement du CSV, l'affichage et les conversions de types peuvent dominer le temps. Pour mesurer un algorithme, isoler la partie à mesurer.

#### Oublier la mémoire

Un algorithme qui alloue `O(n)` ou `O(n + k)` peut saturer la mémoire sur de très gros volumes. La complexité temporelle n'est pas toute l'histoire.

#### Oublier la récursion

Une récursion profonde peut dépasser la limite Python ou consommer beaucoup de pile. Une version itérative peut être préférable.

#### Croire que `sorted()` est toujours `O(n log n)`

Timsort est `O(n log n)` dans le pire cas, mais `O(n)` sur des données déjà triées ou presque triées. Il est adaptatif.

#### Croire que Radix Sort est toujours `O(n)`

Radix Sort est `O(d(n + b))`. Si `d` ou `b` augmentent, le coût augmente. Ce n'est pas magique.

#### Croire que les benchmarks sont universels

Un benchmark décrit une machine, une version de Python, un jeu de données. Il ne prédit pas exactement un autre contexte. Il faut mesurer dans son propre environnement.

### À retenir — Chapitre 5

- Mesurer avec `perf_counter`, répéter, vérifier le résultat et isoler la partie mesurée.
- Sur nos scores : Counting Sort 9,7 ms, `sorted()` 22,3 ms, Radix 42,4 ms, Quick 3 voies 93,6 ms, Merge 558,8 ms.
- Les tris `O(n²)` sont hors jeu sur 200 000 lignes (13,9 à 35,3 minutes extrapolées).
- Sur 1 000 recherches : Linear Search 4 777 ms, Binary Search 3,34 ms.
- Choisir selon le besoin : temps, mémoire, stabilité, ordre, dynamique des données.
- Par défaut en Python : `sorted()`, `list.sort()`, `bisect`, `dict`, `set`.
- Les constantes, les allocations et la forme des données peuvent changer le classement pratique.

---

<a id="annexes"></a>
## Annexes

Les annexes complètent le cours : questions fréquentes, glossaire, fichiers et commandes, puis une fiche mémo à relire avant un examen ou un entretien.

### A. Questions fréquentes

#### Pourquoi Counting Sort bat-il `sorted()` ici ?

Parce que `k = 101` est minuscule devant `n = 200 000`, et parce que Counting Sort ne fait qu'un passage de comptage et un passage de reconstruction. `sorted()` est en `O(n log n)` et doit comparer des éléments. Sur d'autres données, avec un `k` énorme, `sorted()` gagnerait.

#### Pourquoi Merge Sort est-il plus lent que Quick Sort alors qu'ils sont tous les deux en `O(n log n)` ?

Merge Sort crée de nombreux sous-tableaux et copie des données à chaque niveau. Quick Sort 3 voies, dans notre implémentation, fait des listes de compréhension mais évacue les doublons d'un coup. Les constantes et les allocations font la différence. En C, le classement pourrait changer.

#### Pourquoi `sorted()` est-il plus rapide que Merge Sort en Python ?

Parce que `sorted()` est implémenté en C, avec des optimisations mémoire et un algorithme adaptatif. Merge Sort est ici en Python pur, avec beaucoup d'appels de fonctions et d'allocations.

#### Pourquoi mesurer les tris lents sur 5 000 et pas 200 000 ?

Parce que `O(n²)` sur 200 000 prendrait des dizaines de minutes. On mesure sur 5 000, puis on extrapole avec le facteur 1 600. C'est une estimation, pas une mesure exacte.

#### Pourquoi le facteur est-il 1 600 ?

`200 000 / 5 000 = 40`. En `O(n²)`, le travail est multiplié par `40² = 1 600`. En `O(n)`, il serait multiplié par 40.

#### Pourquoi les temps changent-ils d'une machine à l'autre ?

À cause du processeur, de la mémoire, du cache, de la version de Python, du système, de la charge et des optimisations. Les classes de complexité restent, les constantes changent.

#### Pourquoi `id` est-il trié dans le CSV ?

Parce que le générateur écrit `i` de 1 à 200 000 dans l'ordre. C'est pratique pour tester Binary Search. Dans un fichier réel, il ne faut pas supposer que les ids sont triés.

#### Pourquoi `actif` est-il lu comme une chaîne ?

Parce que le module `csv` ne connaît pas les types. Il lit le texte brut. C'est au programmeur de convertir `"True"` en `True`.

#### Pourquoi y a-t-il autant de doublons sur `score` ?

Parce que les scores sont des entiers tirés entre 0 et 100. Avec 200 000 lignes et 101 valeurs possibles, chaque valeur apparaît environ 1 980 fois. C'est mathématiquement attendu.

#### Pourquoi les prénoms se répètent-ils ?

Parce que la colonne `nom` est tirée dans une liste de 120 prénoms. Avec 200 000 lignes, chaque prénom apparaît environ 1 667 fois. `nom` n'est donc pas une clé unique : pour identifier une ligne, utiliser `id`. Si on construit un dict `nom -> score`, les occurrences multiples sont écrasées ; pour les conserver, utiliser `nom -> liste de lignes`.

#### Pourquoi un set est-il plus rapide qu'une liste pour tester l'appartenance ?

Parce qu'un set utilise une table de hachage : il calcule un hash et va presque directement à la case. Une liste doit parcourir les éléments un par un.

#### Pourquoi un dictionnaire peut-il être plus lent qu'une liste pour de petites données ?

Parce qu'il a un surcoût de hachage et de mémoire. Pour 3 éléments, une liste peut être plus simple et plus rapide. Les avantages du dictionnaire apparaissent quand `n` grandit.

#### Pourquoi ne pas utiliser NumPy pour tout accélérer ?

NumPy est excellent pour les calculs numériques vectorisés, mais il change les constantes et sort du cadre algorithmique de ce cours. Ici, on veut comprendre les algorithmes et les structures de la bibliothèque standard. NumPy serait une optimisation supplémentaire, pas un remplacement de la réflexion sur la complexité.

#### Pourquoi ne pas utiliser `list.sort()` partout ?

En pratique, oui, c'est souvent le bon choix. Mais il faut parfois :

- trier des entiers dans un petit intervalle plus vite (Counting Sort) ;
- trier des enregistrements avec une clé et préserver la stabilité (Timsort le fait très bien) ;
- trier des données qui ne tiennent pas en mémoire (tri externe) ;
- comprendre ce qui se passe derrière `sorted()`.

#### Que faire pour 1 000 000 de lignes ?

- Mesurer.
- Éviter les `O(n²)`.
- Utiliser `sorted()` ou Counting Sort selon les clés.
- Lire le CSV au fil de l'eau si possible.
- Utiliser des générateurs pour ne pas tout charger en mémoire.
- Envisager une base de données ou un fichier indexé si les données dépassent la RAM.
- Pour les recherches répétées, construire un index (dict) ou trier une fois.

#### Que faire si les données changent tout le temps ?

- Pour des recherches par clé exacte : dictionnaire ou set, mis à jour à chaque changement.
- Pour des requêtes ordonnées : arbre équilibré ou liste triée avec insertions coûteuses.
- Pour des requêtes par intervalle : arbre ou base de données.
- Éviter de retrier tout le tableau à chaque modification.

### B. Glossaire

| Terme | Définition |
|---|---|
| **Algorithme** | Suite finie d'opérations pour résoudre un problème. |
| **Complexité temporelle** | Croissance du nombre d'opérations en fonction de la taille de l'entrée. |
| **Complexité spatiale** | Croissance de la mémoire utilisée en fonction de la taille de l'entrée. |
| **Big O** | Notation décrivant une borne supérieure asymptotique. |
| **Big Omega** | Notation décrivant une borne inférieure asymptotique. |
| **Big Theta** | Notation décrivant une borne asymptotique serrée (supérieure et inférieure). |
| **`n`** | Taille de l'entrée. |
| **`k`** | Étendue des valeurs possibles pour Counting Sort. |
| **`d`** | Nombre de chiffres pour Radix Sort. |
| **`b`** | Base de numération pour Radix Sort. |
| **`log n`** | Logarithmique : nombre de divisions par deux pour atteindre 1. |
| **Amorti** | Coût moyen d'une opération sur une longue séquence, même si certaines opérations isolées sont coûteuses. |
| **Stable** | Un tri est stable si les éléments de même clé gardent leur ordre d'origine. |
| **En place** | Algorithme utilisant peu de mémoire supplémentaire. |
| **Adaptatif** | Algorithme qui profite de l'ordre déjà présent dans les données. |
| **Tri par comparaison** | Tri qui compare des clés ; borne `Ω(n log n)` dans le pire cas. |
| **Tri sans comparaison** | Tri qui exploite la structure des clés (Counting, Radix). |
| **Table de hachage** | Structure associant des clés à des valeurs via une fonction de hachage. |
| **Collision** | Deux clés différentes qui produisent le même hash ; peut dégrader une table de hachage. |
| **Récursivité** | Une fonction qui s'appelle elle-même. |
| **Pile d'appels** | Mémoire utilisée par les appels de fonctions imbriqués. |
| **Benchmark** | Mesure comparative de performances dans des conditions contrôlées. |
| **Graine (seed)** | Valeur initialisant un générateur pseudo-aléatoire pour rendre les résultats reproductibles. |
| **CSV** | Comma-Separated Values : format texte où les champs sont séparés par un délimiteur. |

### C. Fichiers, commandes et reproductibilité

#### Contenu du dépôt

| Fichier | Rôle |
|---|---|
| `time-complexity.md` | Ce cours complet. |
| `README.md` | Présentation rapide et index du dépôt. |
| `donnees.csv` | Jeu de données principal : 200 000 lignes. |
| `echantillon.csv` | Échantillon de 20 lignes pour déboguer. |
| `generer_donnees.py` | Générateur commenté, graines 42/43. |
| `benchmark_dsa.py` | Benchmark commenté des tris et recherches. |
| `exemples_structures.py` | Exemples list/tuple/dict/set, Counting stable, `bisect`. |
| `resultats_benchmark.txt` | Sortie du benchmark. |
| `resultats_exemples.txt` | Sortie des exemples de structures. |
| `assets/courbes-complexite.png` | Courbes de complexité du cours initial. |

#### Commandes

Tout se lance depuis la racine du dépôt :

```bash
# 1. Générer l'échantillon et le fichier complet
python3 generer_donnees.py 20 echantillon.csv
python3 generer_donnees.py 200000 donnees.csv

# 2. Lancer le benchmark des tris et recherches
python3 benchmark_dsa.py

# 3. Lancer les exemples de structures
python3 exemples_structures.py
```

Sous Windows, remplacer `python3` par `python` si nécessaire.

#### Versions et reproductibilité

- Python 3.12.3 pour les mesures de ce dépôt.
- Aucune bibliothèque externe : uniquement la bibliothèque standard.
- Les données sont générées avec `random.Random(42)` pour les scores/actifs et `random.Random(43)` pour les prénoms.
- Les résultats peuvent varier légèrement selon la machine et la version de Python.
- Le benchmark vérifie que chaque tri produit exactement le même résultat que `sorted()`.
- Pour comparer deux machines, lancer le même script sur les deux et comparer les rapports, pas seulement les millisecondes.

#### Télécharger les données

Le fichier `donnees.csv` est versionné dans le dépôt. Il peut être téléchargé directement depuis GitHub (bouton **Download raw file**). L'échantillon `echantillon.csv` est plus léger pour les tests rapides.

#### Que faire en cas d'erreur de chemin ?

Les scripts utilisent par défaut `donnees.csv` dans le dossier courant. Si le fichier est ailleurs, passer le chemin en argument :

```bash
python3 benchmark_dsa.py chemin/vers/donnees.csv
```

Pour `exemples_structures.py`, modifier l'appel `charger_lignes("donnees.csv")` ou ajouter un argument si vous adaptez le script.

#### Bonnes pratiques Git

- Versionner les scripts et le cours.
- Versionner un échantillon léger.
- Pour un très gros jeu de données, envisager Git LFS ou un fichier compressé.
- Éviter de committer `__pycache__/` et les fichiers `.pyc`.
- Ne jamais committer de secrets (tokens, mots de passe).

### D. Fiche mémo

1. **La complexité décrit la croissance**, pas les millisecondes.
2. **Les classes principales** : `O(1)`, `O(log n)`, `O(n)`, `O(n log n)`, `O(n²)`, `O(n³)`, `O(2ⁿ)`, `O(n!)`.
3. **Les lettres** : `n` = taille, `k` = étendue des valeurs, `d` = nombre de chiffres, `b` = base, `log n` = nombre de divisions par deux.
4. **200 000 lignes** : `log2 n ≈ 18`, `n log n ≈ 3,5 millions`, `n² = 40 milliards`.
5. **Les tris `O(n²)` sont pédagogiques**, pas opérationnels sur 200 000 lignes.
6. **`sorted()` est le choix par défaut** en Python : stable, en C, adaptatif.
7. **Counting Sort gagne sur les scores** car `k = 101` est minuscule.
8. **Radix Sort** est bon pour les entiers de grande étendue et de longueur fixe.
9. **Quick Sort 3 voies** gère bien les doublons, mais n'est pas stable.
10. **Merge Sort** est stable et régulier, mais alloue beaucoup en Python pur.
11. **Insertion Sort** est excellent sur les petits tableaux ou presque triés.
12. **Binary Search** est `O(log n)` mais exige un tableau trié.
13. **Un dictionnaire ou un set** donne une recherche `O(1)` moyenne par clé exacte.
14. **L'`id` est la clé unique** ; les prénoms se répètent (120 prénoms pour 200 000 lignes). Un tuple convient à une ligne figée, un set aux valeurs uniques, un dict aux associations clé/valeur.
15. **`+=` n'est pas toujours `O(1)`** : les chaînes et les tuples sont immuables ; les listes s'étendent en place.
16. **Mesurer, vérifier, répéter** : un benchmark sans vérification du résultat ne vaut rien.
17. **Les constantes comptent** : un `O(n log n)` en C peut battre un `O(n)` en Python.
18. **La forme des données compte** : doublons, ordre initial, étendue des clés.
19. **La mémoire compte** : un algorithme rapide mais gourmand peut ne pas passer à l'échelle.
20. **Choisir selon le besoin** : temps, mémoire, stabilité, ordre, dynamique des données.
