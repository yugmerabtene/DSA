"""
Exemples commentés autour des structures Python et de la complexité.

Ce fichier accompagne le cours. Il montre concrètement :
1. comment lire le CSV et convertir les types ;
2. pourquoi un tuple est adapté à une ligne figée ;
3. pourquoi un dict et un set rendent les recherches quasi instantanées ;
4. comment trier des lignes complètes avec un Counting Sort stable ;
5. comment gérer les doublons de score avec bisect ;
6. pourquoi un prénom n'est pas une clé unique, contrairement à l'id.

Utilisation :
    python3 exemples_structures.py
"""

import bisect
import csv
import random
import time
from collections import Counter


# ---------------------------------------------------------------------------
# Lecture du fichier
# ---------------------------------------------------------------------------

def charger_lignes(chemin="donnees.csv"):
    """
    Renvoie une liste de tuples (id, nom, score, actif).

    Pourquoi un tuple ?
    -------------------
    Une ligne lue est une donnée figée : on ne veut pas modifier son id ou son
    nom par accident. Le tuple est immuable, donc plus sûr, et légèrement plus
    léger qu'une liste. On peut malgré tout stocker les tuples dans une liste
    pour conserver l'ensemble des lignes et leur ordre.

    Conversion des types
    --------------------
    csv.DictReader renvoie des str. On convertit :
    - id et score en int ;
    - actif en booléen avec "True" == "True".
    """
    lignes = []

    with open(chemin, newline="", encoding="utf-8") as f:
        for ligne in csv.DictReader(f):
            lignes.append((
                int(ligne["id"]),
                ligne["nom"],
                int(ligne["score"]),
                ligne["actif"] == "True",
            ))

    return lignes


# ---------------------------------------------------------------------------
# 1. Listes et tuples : recherche linéaire
# ---------------------------------------------------------------------------

def chercher_dans_liste(lignes, id_cible):
    """
    Recherche linéaire dans une liste de tuples : O(n).

    On parcourt les lignes une par une et on compare l'id.
    Si la cible est absente, on inspecte les n lignes.
    """
    for ligne in lignes:
        if ligne[0] == id_cible:
            return ligne
    return None


# ---------------------------------------------------------------------------
# 2. Dictionnaire : recherche par clé
# ---------------------------------------------------------------------------

def construire_dict_par_nom(lignes):
    """
    Construit un dict {nom: score}.

    Complexité de construction : O(n) en moyenne.
    Complexité d'une recherche : O(1) en moyenne.

    Attention : les prénoms se répètent dans notre dataset (120 prénoms pour
    200 000 lignes). Le dict ne garde donc qu'un score par prénom : la dernière
    ligne lue écrase les précédentes. Pour un index complet, utiliser l'id
    comme clé, ou associer à chaque prénom une liste de lignes.
    """
    return {nom: score for _, nom, score, _ in lignes}


# ---------------------------------------------------------------------------
# 3. Set : valeurs uniques et test d'appartenance
# ---------------------------------------------------------------------------

def construire_set_scores(lignes):
    """
    Construit l'ensemble des scores distincts.

    Complexité de construction : O(n) en moyenne.
    Test d'appartenance : O(1) en moyenne.
    """
    return {score for _, _, score, _ in lignes}


# ---------------------------------------------------------------------------
# 4. Counting Sort stable sur des lignes complètes
# ---------------------------------------------------------------------------

def tri_stable_par_comptage(lignes, max_val=100):
    """
    Trie des lignes (id, nom, score, actif) par score, en conservant
    l'ordre d'origine des lignes qui ont le même score.

    Pourquoi "stable" ?
    -------------------
    La version simple du cours reconstruit [valeur] * nb à partir de compteurs.
    Elle ne sait trier que des entiers. Ici, on veut déplacer des lignes
    complètes. On calcule donc la position de départ de chaque score dans le
    tableau de sortie, puis on place les lignes dans l'ordre de lecture.

    Complexité : O(n + k), avec k = max_val + 1 = 101.
    Mémoire : O(n + k).
    """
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
    #    Comme on avance la position après chaque placement, les lignes de
    #    même score restent dans leur ordre initial : le tri est stable.
    resultat = [None] * len(lignes)
    for ligne in lignes:
        score = ligne[2]
        resultat[positions[score]] = ligne
        positions[score] += 1

    return resultat


# ---------------------------------------------------------------------------
# 5. Doublons et Binary Search avec bisect
# ---------------------------------------------------------------------------

def premiere_et_derniere_occurrence(valeurs_triees, cible):
    """
    Renvoie (premiere, derniere) position de cible dans une liste triée.

    bisect_left  : première position où insérer cible sans casser l'ordre.
    bisect_right : position juste après la dernière occurrence.

    Complexité : O(log n) pour chaque appel.
    """
    gauche = bisect.bisect_left(valeurs_triees, cible)
    droite = bisect.bisect_right(valeurs_triees, cible) - 1

    if gauche <= droite and gauche < len(valeurs_triees) and valeurs_triees[gauche] == cible:
        return gauche, droite
    return -1, -1


# ---------------------------------------------------------------------------
# Démonstration
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    lignes = charger_lignes("donnees.csv")
    print(f"Lignes chargées : {len(lignes)}")
    print(f"Trois premières : {lignes[:3]}")
    print()

    # --- Listes vs dict ---------------------------------------------------
    # On prépare 300 recherches pour garder la démonstration rapide.
    rng = random.Random(2024)
    cibles = [rng.randint(1, len(lignes)) for _ in range(300)]

    debut = time.perf_counter()
    for cible in cibles:
        assert chercher_dans_liste(lignes, cible) is not None
    temps_liste = time.perf_counter() - debut

    index_par_id = {ligne[0]: ligne for ligne in lignes}

    debut = time.perf_counter()
    for cible in cibles:
        assert index_par_id[cible] is not None
    temps_dict = time.perf_counter() - debut

    print("Recherche par id (300 cibles, 200 000 lignes)")
    print(f"  liste de tuples : {temps_liste * 1000:8.2f} ms")
    print(f"  dict            : {temps_dict * 1000:8.2f} ms")
    print(f"  rapport         : x{temps_liste / temps_dict:.0f} plus rapide avec un dict")
    print()

    # --- Dict nom -> score ------------------------------------------------
    scores_par_nom = construire_dict_par_nom(lignes)
    compteur_prenoms = Counter(ligne[1] for ligne in lignes)
    prenom_exemple = lignes[41][1]

    print("Dict nom -> score")
    print(f"  clés distinctes (prénoms) : {len(scores_par_nom)}")
    print(f"  exemple : score associé à {prenom_exemple!r} : {scores_par_nom[prenom_exemple]}")
    print("  remarque : les prénoms se répètent ; le dict garde un seul score par prénom.")
    print(f"  prénoms les plus fréquents : {compteur_prenoms.most_common(5)}")
    print()

    # --- Set des scores ---------------------------------------------------
    scores_distincts = construire_set_scores(lignes)
    print("Set des scores")
    print(f"  nombre de valeurs distinctes : {len(scores_distincts)}")
    print(f"  valeurs                      : {sorted(scores_distincts)}")
    print()

    # --- Tri stable de lignes complètes ----------------------------------
    debut = time.perf_counter()
    triees = tri_stable_par_comptage(lignes)
    temps_tri = time.perf_counter() - debut

    # Vérification 1 : les scores sont bien croissants.
    scores_tries = [ligne[2] for ligne in triees]
    assert scores_tries == sorted(scores_tries)

    # Vérification 2 : à score égal, les ids restent dans l'ordre d'origine.
    for score in range(101):
        ids_origine = [ligne[0] for ligne in lignes if ligne[2] == score]
        ids_tries = [ligne[0] for ligne in triees if ligne[2] == score]
        assert ids_origine == ids_tries

    print("Counting Sort stable sur les lignes complètes")
    print(f"  temps          : {temps_tri * 1000:.1f} ms")
    print(f"  trois premières: {triees[:3]}")
    print(f"  trois dernières: {triees[-3:]}")
    print()

    # --- Recherche des doublons d'un score --------------------------------
    debut, fin = premiere_et_derniere_occurrence(scores_tries, 50)
    print("Binary Search avec doublons (score 50)")
    print(f"  première occurrence : {debut}")
    print(f"  dernière occurrence : {fin}")
    print(f"  nombre d'occurrences: {fin - debut + 1}")
