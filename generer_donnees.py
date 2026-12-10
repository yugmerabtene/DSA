"""
Générateur du jeu de données utilisé dans le cours sur la complexité temporelle.

Objectif
--------
Créer un fichier CSV volumineux mais parfaitement reproductible.
La graine (seed) fixée garantit que tout le monde obtient exactement les mêmes
lignes : les mesures de temps et les résultats sont donc comparables.

Format produit
--------------
Encodage : UTF-8
Séparateur : virgule
Colonnes : id, nom, score, actif

    id   : entier de 1 à nb_lignes (déjà trié)
    nom  : prénom réel tiré d'une liste de 120 prénoms (non unique)
    score: entier aléatoire entre 0 et 100 inclus
    actif: booléen aléatoire True / False (écrit "True" / "False" dans le CSV)

Important : à la relecture du CSV, toutes les valeurs arrivent en str.
"True" est une chaîne de caractères, pas le booléen True.

Les prénoms sont tirés avec un générateur séparé (seed + 1) : les scores et
les indicateurs actif ne dépendent que de la graine principale et restent donc
stables. Seule la colonne nom dépend de cette graine secondaire.

Comme il n'y a que 120 prénoms pour 200 000 lignes, un même prénom apparaît
de nombreuses fois. L'identifiant id reste la seule clé unique de chaque ligne.

Utilisation
-----------
    python3 generer_donnees.py 20 echantillon.csv
    python3 generer_donnees.py 200000 donnees.csv

Sans arguments, le script génère 200 000 lignes dans donnees.csv.
"""

import csv
import random
import sys
from pathlib import Path


# Liste de prénoms francophones courants.
# Elle est volontairement finie : les prénoms se répètent donc dans le CSV.
# L'identifiant id reste la clé unique de chaque ligne.
PRENOMS = (
    "Léa", "Emma", "Jade", "Chloé", "Manon", "Camille", "Sarah", "Inès",
    "Louise", "Alice", "Lina", "Mila", "Rose", "Anna", "Julia", "Zoé",
    "Léna", "Eva", "Ambre", "Juliette", "Clara", "Maëlys", "Romane",
    "Charlotte", "Nina", "Margaux", "Élise", "Océane", "Salomé", "Agathe",
    "Iris", "Lola", "Anaïs", "Éva", "Noémie", "Alix", "Maya", "Éléonore",
    "Jeanne", "Lucie", "Sofia", "Yasmine", "Amélie", "Célia", "Elsa",
    "Gabrielle", "Héloïse", "Joséphine", "Maëlle", "Marion", "Mélissa",
    "Ophélie", "Pauline", "Roxane", "Sabrina", "Sophie", "Valentine",
    "Victoire", "Aurore", "Bérénice",
    "Gabriel", "Louis", "Arthur", "Lucas", "Hugo", "Nathan", "Théo", "Tom",
    "Raphaël", "Ethan", "Sacha", "Jules", "Adam", "Maël", "Nolan", "Axel",
    "Paul", "Victor", "Baptiste", "Rayan", "Noah", "Timéo", "Gabin", "Liam",
    "Evan", "Mathis", "Antoine", "Maxime", "Alexis", "Clément", "Robin",
    "Simon", "Valentin", "Quentin", "Bastien", "Martin", "Samuel", "Yanis",
    "Aaron", "Abel", "Achille", "Adrien", "Alban", "Alphonse", "Amaury",
    "Armand", "Arnaud", "Aurélien", "Benjamin", "Charles", "Damien",
    "Daniel", "David", "Dimitri", "Dylan", "Émile", "Enzo", "Fabien",
    "Félix", "Florian",
)

# Vérification au chargement : la liste doit être unique et complète.
assert len(PRENOMS) == 120
assert len(set(PRENOMS)) == 120, "La liste PRENOMS contient des doublons."


def generer(nb_lignes: int, sortie: Path, seed: int = 42) -> None:
    """
    Écrit nb_lignes lignes de données dans le fichier sortie.

    Paramètres
    ----------
    nb_lignes : nombre de lignes de données (hors en-tête)
    sortie    : chemin du fichier CSV à créer
    seed      : graine du générateur pseudo-aléatoire

    Pourquoi random.Random(seed) plutôt que random.seed(seed) ?
    -----------------------------------------------------------
    On crée un générateur privé. On ne modifie donc pas l'état global du module
    random, ce qui rend le script plus propre et plus prévisible s'il est
    importé dans un autre programme.
    """
    # Deux générateurs indépendants et déterministes :
    # - rng       : scores et indicateurs actif (comme avant) ;
    # - rng_noms  : prénoms, pour ne pas décaler la suite des scores.
    rng = random.Random(seed)
    rng_noms = random.Random(seed + 1)

    # newline="" est le réglage recommandé par la documentation Python :
    # il évite les lignes vides parasites sous Windows.
    with sortie.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)

        # L'en-tête n'est pas compté comme une donnée.
        writer.writerow(["id", "nom", "score", "actif"])

        for i in range(1, nb_lignes + 1):
            writer.writerow([
                i,                            # identifiant entier, unique
                rng_noms.choice(PRENOMS),     # prénom réel, non unique
                rng.randint(0, 100),          # score entier dans [0, 100]
                rng.choice([True, False]),    # booléen (écrit True/False)
            ])


if __name__ == "__main__":
    # Nombre de lignes : premier argument, sinon 200 000.
    nb = int(sys.argv[1]) if len(sys.argv) > 1 else 200_000

    # Fichier de sortie : deuxième argument, sinon donnees.csv.
    sortie = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("donnees.csv")

    generer(nb, sortie)
    print(f"{nb} lignes écrites dans {sortie}")
