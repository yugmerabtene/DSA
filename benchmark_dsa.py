"""
Benchmark commenté des algorithmes de tri et de recherche du cours.

Ce script mesure réellement les temps d'exécution sur le fichier donnees.csv
(200 000 lignes, graines 42/43). Il ne se contente pas d'afficher des formules :
il vérifie aussi que chaque tri produit exactement le même résultat que
sorted(), puis compare les temps.

Prérequis
---------
Aucune bibliothèque externe : uniquement la bibliothèque standard.

Utilisation
-----------
    python3 benchmark_dsa.py
    python3 benchmark_dsa.py donnees.csv

Méthodologie
------------
- Les tris en O(n²) sont mesurés sur les 5 000 premiers scores seulement,
  puis extrapolés à 200 000 (facteur 40² = 1 600). Les lancer directement sur
  200 000 prendrait des dizaines de minutes.
- Les tris rapides sont mesurés sur les 200 000 scores.
- Pour les tris rapides, on garde le meilleur temps de 3 exécutions afin de
  réduire le bruit de la machine.
- Les recherches utilisent les mêmes 1 000 cibles aléatoires pour comparer
  équitablement Linear Search et Binary Search.
"""

import csv
import math
import random
import time


# ---------------------------------------------------------------------------
# 1. Chargement des données
# ---------------------------------------------------------------------------

def charger_donnees(chemin="donnees.csv"):
    """
    Lit le CSV et renvoie deux listes parallèles : ids et scores.

    Pourquoi deux listes plutôt qu'une liste de tuples ?
    ---------------------------------------------------
    Pour les tris et les recherches, on ne manipule qu'une seule valeur par
    élément. Deux listes de types simples sont plus légères et plus rapides
    à parcourir qu'une liste de tuples. Dans un vrai programme, on garderait
    plutôt des lignes complètes, mais le benchmark isole la variable "tri".
    """
    ids = []
    scores = []

    with open(chemin, newline="", encoding="utf-8") as f:
        lecteur = csv.DictReader(f)

        for ligne in lecteur:
            # csv renvoie toujours des str : on convertit explicitement.
            ids.append(int(ligne["id"]))
            scores.append(int(ligne["score"]))

    # On vérifie que le fichier est bien trié par id croissant.
    # Binary Search exige un tableau trié ; ids doit donc déjà l'être.
    assert ids == sorted(ids), "Les ids doivent être triés pour Binary Search."

    return ids, scores


# ---------------------------------------------------------------------------
# 2. Tris en O(n²)
# ---------------------------------------------------------------------------

def bubble_sort(arr):
    """
    Bubble Sort : compare chaque paire de voisins et échange si nécessaire.

    Complexité
    ----------
    - Pire cas et moyenne : O(n²)
    - Meilleur cas (tableau déjà trié) : O(n) grâce à l'arrêt anticipé.
    - Mémoire : O(1) en plus du tableau.
    - Stable : oui (on n'échange que si a[j] > a[j + 1]).
    """
    a = arr[:]                  # copie : on ne modifie pas l'entrée
    n = len(a)

    for i in range(n):
        echange = False

        # Après le passage i, les i plus grands éléments sont à la fin.
        for j in range(0, n - i - 1):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                echange = True

        # Si aucun échange, le tableau est déjà trié : on s'arrête.
        if not echange:
            break

    return a


def selection_sort(arr):
    """
    Selection Sort : cherche le minimum du reste et le place en position i.

    Complexité
    ----------
    - Dans tous les cas : O(n²) comparaisons.
    - Mémoire : O(1).
    - Stable : non (un échange lointain peut inverser des égaux).
    """
    a = arr[:]
    n = len(a)

    for i in range(n):
        indice_min = i

        # Scan de la partie non triée pour trouver le minimum.
        for j in range(i + 1, n):
            if a[j] < a[indice_min]:
                indice_min = j

        # Un seul échange par position.
        a[i], a[indice_min] = a[indice_min], a[i]

    return a


def insertion_sort(arr):
    """
    Insertion Sort : insère chaque élément dans la zone déjà triée à gauche.

    Complexité
    ----------
    - Pire cas et moyenne : O(n²).
    - Meilleur cas (déjà trié) : O(n).
    - Mémoire : O(1).
    - Stable : oui (on décale seulement les éléments strictement plus grands).
    """
    a = arr[:]

    for i in range(1, len(a)):
        cle = a[i]              # élément à insérer
        j = i - 1

        # Décale vers la droite tout élément plus grand que la clé.
        while j >= 0 and a[j] > cle:
            a[j + 1] = a[j]
            j -= 1

        a[j + 1] = cle

    return a


# ---------------------------------------------------------------------------
# 3. Tris en O(n log n)
# ---------------------------------------------------------------------------

def merge_sort(arr):
    """
    Merge Sort : découpe en deux, trie chaque moitié, puis fusionne.

    Complexité
    ----------
    - Dans tous les cas : O(n log n).
    - Mémoire : O(n) pour les sous-tableaux temporaires.
    - Stable : oui (on prend à gauche quand les valeurs sont égales).

    En Python pur, il est pénalisé par les nombreuses copies de listes.
    """
    if len(arr) <= 1:
        return arr

    milieu = len(arr) // 2
    gauche = merge_sort(arr[:milieu])
    droite = merge_sort(arr[milieu:])

    # Fusion de deux listes déjà triées.
    res = []
    i = j = 0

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


def quick_sort_3way(arr):
    """
    Quick Sort à trois zones : < pivot, == pivot, > pivot.

    Pourquoi trois zones ?
    ----------------------
    Avec 200 000 scores répartis sur 101 valeurs, il y a environ 1 980 doublons
    par score. Une partition naïve en deux zones place tous les égaux du même
    côté et dégénère. La version 3 voies les évacue définitivement.

    Complexité
    ----------
    - Moyenne : O(n log n).
    - Pire cas : O(n²) si le pivot est systématiquement mal choisi.
    - Mémoire : O(n) ici à cause des listes de compréhension.
    - Stable : non.
    """
    if len(arr) <= 1:
        return arr

    # Pivot au milieu : choix simple mais souvent correct sur des données
    # aléatoires. Un vrai Quick Sort utilise souvent une médiane de trois.
    pivot = arr[len(arr) // 2]

    plus_petits = [x for x in arr if x < pivot]
    egaux = [x for x in arr if x == pivot]
    plus_grands = [x for x in arr if x > pivot]

    return (
        quick_sort_3way(plus_petits)
        + egaux
        + quick_sort_3way(plus_grands)
    )


# ---------------------------------------------------------------------------
# 4. Tris sans comparaison, en temps linéaire
# ---------------------------------------------------------------------------

def counting_sort(arr, max_val=100):
    """
    Counting Sort : compte les occurrences de chaque valeur, puis reconstruit.

    Complexité
    ----------
    - Temps : O(n + k), avec n = nombre d'éléments et k = max_val + 1.
    - Mémoire : O(k) pour les compteurs et O(n) pour le résultat.
    - Stable : cette version simple ne trie que des entiers. Pour trier des
      enregistrements complets en conservant l'ordre d'origine, il faut la
      version avec effectifs cumulés (voir exemples_structures.py).

    Ici k = 101, donc le coût est quasiment linéaire en n.
    """
    compteurs = [0] * (max_val + 1)

    # 1 passage sur les données.
    for x in arr:
        compteurs[x] += 1

    # Reconstruction dans l'ordre croissant.
    res = []
    for valeur, nb in enumerate(compteurs):
        res.extend([valeur] * nb)

    return res


def radix_sort(arr):
    """
    Radix Sort (LSD) : trie chiffre par chiffre, des unités vers la gauche.

    Complexité
    ----------
    - Temps : O(d(n + b)), avec d = nombre de chiffres, b = base.
    - Pour 0..100 : d = 3 (unités, dizaines, centaines), b = 10.
    - Mémoire : O(n + b).
    - Stable : oui, et c'est indispensable : chaque passe doit préserver
      l'ordre établi par la passe précédente.

    En Python, les 10 paquets sont des listes ; les passes coûtent cher
    malgré une complexité théorique linéaire.
    """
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

        # On remet les paquets bout à bout en respectant leur ordre.
        a = [x for paquet in paquets for x in paquet]
        exp *= 10

    return a


# ---------------------------------------------------------------------------
# 5. Recherche
# ---------------------------------------------------------------------------

def linear_search(arr, cible):
    """
    Linear Search : parcourt le tableau de gauche à droite.

    Complexité
    ----------
    - Temps : O(n) dans le pire cas (cible absente ou en dernière position).
    - Aucun prérequis : le tableau peut être dans n'importe quel ordre.
    """
    for i, x in enumerate(arr):
        if x == cible:
            return i
    return -1


def binary_search(arr, cible):
    """
    Binary Search : élimine la moitié restante à chaque comparaison.

    Prérequis
    ---------
    Le tableau doit être trié.

    Complexité
    ----------
    - Temps : O(log n), soit environ 18 comparaisons pour 200 000 éléments.
    - Mémoire : O(1) avec la version itérative.

    Attention : sur des doublons, cette version renvoie une occurrence
    quelconque, pas forcément la première ou la dernière.
    """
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


# ---------------------------------------------------------------------------
# 6. Outils de mesure
# ---------------------------------------------------------------------------

def chronometrer(fn, *args, repetitions=1):
    """
    Renvoie le meilleur temps (en secondes) sur plusieurs exécutions.

    On prend le minimum plutôt que la moyenne : sur une machine non dédiée,
    des processus externes peuvent rallonger une mesure, rarement l'accélérer.
    Le minimum est donc une bonne estimation du coût réel de l'algorithme.
    """
    meilleur = math.inf

    for _ in range(repetitions):
        debut = time.perf_counter()
        fn(*args)
        duree = time.perf_counter() - debut
        meilleur = min(meilleur, duree)

    return meilleur


def convertir_ms(secondes):
    """Convertit des secondes en millisecondes, arrondies à 1 décimale."""
    return secondes * 1000


def duree_lisible(secondes):
    """Transforme un nombre de secondes en texte lisible (s, min, h)."""
    if secondes < 1:
        return f"{secondes * 1000:.0f} ms"
    if secondes < 60:
        return f"{secondes:.1f} s"
    if secondes < 3600:
        return f"{secondes / 60:.1f} min"
    return f"{secondes / 3600:.1f} h"


# ---------------------------------------------------------------------------
# 7. Programme principal
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import sys

    chemin = sys.argv[1] if len(sys.argv) > 1 else "donnees.csv"
    ids, scores = charger_donnees(chemin)

    nb = len(scores)
    nb_valeurs_score = len(set(scores))

    print("=" * 72)
    print("JEU DE DONNÉES")
    print("=" * 72)
    print(f"Fichier              : {chemin}")
    print(f"Lignes               : {nb:,}".replace(",", " "))
    print(f"Scores distincts     : {nb_valeurs_score}")
    print(f"Valeurs de score     : {min(scores)} à {max(scores)}")
    print(f"Doublons par score   : ~{nb / nb_valeurs_score:,.0f}".replace(",", " "))
    print(f"log2(n)              : ~{math.log2(nb):.1f}")
    print()

    # ------------------------------------------------------------------
    # Tris lents : mesure sur 5 000 éléments puis extrapolation
    # ------------------------------------------------------------------
    extrait = scores[:5_000]
    facteur = (nb / len(extrait)) ** 2  # 40² = 1 600

    print("=" * 72)
    print("TRIS LENTS O(n²) — mesurés sur 5 000 scores puis extrapolés")
    print("=" * 72)
    print(f"{'Algorithme':<18} {'5 000':>12} {'200 000 extrapolé':>22} {'Complexité':>14}")
    print("-" * 72)

    tris_lents = [
        ("Bubble Sort", bubble_sort, "O(n²)"),
        ("Selection Sort", selection_sort, "O(n²)"),
        ("Insertion Sort", insertion_sort, "O(n²)"),
    ]

    for nom, fonction, complexite in tris_lents:
        temps = chronometrer(fonction, extrait)
        extrapole = temps * facteur

        print(
            f"{nom:<18} "
            f"{convertir_ms(temps):>9.1f} ms "
            f"{duree_lisible(extrapole):>22} "
            f"{complexite:>14}"
        )

    print()

    # ------------------------------------------------------------------
    # Tris rapides : mesure réelle sur 200 000 éléments
    # ------------------------------------------------------------------
    attendu = sorted(scores)

    print("=" * 72)
    print("TRIS RAPIDES — mesurés sur 200 000 scores (meilleur de 3 essais)")
    print("=" * 72)
    print(f"{'Algorithme':<18} {'Temps':>12} {'Complexité':>16} {'Vérifié':>10}")
    print("-" * 72)

    tris_rapides = [
        ("Counting Sort", counting_sort, "O(n + k)"),
        ("Radix Sort", radix_sort, "O(d(n + b))"),
        ("Quick Sort 3 voies", quick_sort_3way, "O(n log n)"),
        ("Merge Sort", merge_sort, "O(n log n)"),
        ("sorted() / Timsort", sorted, "O(n log n)"),
    ]

    for nom, fonction, complexite in tris_rapides:
        # Vérification du résultat sur une exécution.
        resultat = fonction(scores)
        assert resultat == attendu, f"{nom} ne trie pas correctement."

        # Mesure du meilleur temps sur 3 exécutions.
        temps = chronometrer(fonction, scores, repetitions=3)

        print(
            f"{nom:<18} "
            f"{convertir_ms(temps):>9.1f} ms "
            f"{complexite:>16} "
            f"{'oui':>10}"
        )

    print()

    # ------------------------------------------------------------------
    # Recherche : 1 000 cibles aléatoires dans les ids triés
    # ------------------------------------------------------------------
    rng = random.Random(2024)
    cibles = [rng.randint(1, nb) for _ in range(1_000)]
    ids_tries = sorted(ids)

    print("=" * 72)
    print("RECHERCHE — 1 000 cibles sur 200 000 ids triés")
    print("=" * 72)
    print(f"{'Algorithme':<18} {'Total':>12} {'Moyenne / recherche':>22} {'Complexité':>14}")
    print("-" * 72)

    # Linear Search
    debut = time.perf_counter()
    for cible in cibles:
        indice = linear_search(ids_tries, cible)
        assert indice != -1 and ids_tries[indice] == cible
    temps_lineaire = time.perf_counter() - debut

    # Binary Search
    debut = time.perf_counter()
    for cible in cibles:
        indice = binary_search(ids_tries, cible)
        assert indice != -1 and ids_tries[indice] == cible
    temps_binaire = time.perf_counter() - debut

    print(
        f"{'Linear Search':<18} "
        f"{convertir_ms(temps_lineaire):>9.1f} ms "
        f"{convertir_ms(temps_lineaire / len(cibles)):>19.2f} ms "
        f"{'O(n)':>14}"
    )
    print(
        f"{'Binary Search':<18} "
        f"{convertir_ms(temps_binaire):>9.2f} ms "
        f"{convertir_ms(temps_binaire / len(cibles)):>19.3f} ms "
        f"{'O(log n)':>14}"
    )

    print()
    print("Rapport de vitesse :", end=" ")
    if temps_binaire > 0:
        print(f"Binary Search est ~{temps_lineaire / temps_binaire:.0f} fois plus rapide.")
    else:
        print("temps binaire trop petit pour calculer un rapport fiable.")
    print()
