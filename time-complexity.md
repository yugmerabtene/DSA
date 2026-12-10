<img width="1408" height="768" alt="image" src="https://github.com/user-attachments/assets/4dea0d61-3c4a-431d-89d2-6a9288a9d3f2" />

### Courbes essentielles et algorithmes associés

* **Constante (`O(1)`)** : le nombre d'opérations reste plat quand `n` augmente.
* **Algorithmes / opérations :** accès direct par index dans un tableau (`arr[i]`), `push`/`pop` sur une pile, recherche moyenne dans une table de hachage (`Hash Table`).


* **Logarithmique (`O(log n)`)** : la courbe s'aplatit vite car l'espace de recherche est divisé à chaque étape.
* **Algorithmes / opérations :** **Binary Search** (recherche binaire sur tableau trié), recherche/insertion/suppression dans un arbre binaire de recherche équilibré (`AVL` / `Red-Black Tree`) ou un tas binaire (`Binary Heap`).


* **Linéaire (`O(n)`)** : la croissance suit une droite proportionnelle à `n`.
* **Algorithmes / opérations :** **Linear Search** (recherche linéaire), parcours d'une liste chaînée, recherche du minimum/maximum, **Counting Sort** et **Radix Sort** (quand la plage de valeurs est bornée).


* **Linéarithmique (`O(n log n)`)** : courbe dorée intermédiaire, efficace pour trier de grands volumes.
* **Algorithmes / opérations :** **Merge Sort**, **Quick Sort** (en cas moyen), **Heap Sort**, et les tris natifs de la plupart des langages standard.


* **Quadratique (`O(n²)`)** : explosion rapide dès que `n` grandit (souvent deux boucles imbriquées).
* **Algorithmes / opérations :** **Bubble Sort**, **Selection Sort**, **Insertion Sort** (dans le pire cas ou sur liste inversée), et **Quick Sort** avec un mauvais pivot dans le pire cas.


* **Exponentielle (`O(2ⁿ)`)** : chaque nouvel élément double le volume de calcul.
* **Algorithmes / opérations :** suite de Fibonacci récursive naïve sans mémoïsation, énumération de tous les sous-ensembles d'un ensemble, certains problèmes de *backtracking* / force brute.


* **Factorielle (`O(n!)`)** : la courbe la plus abrupte à gauche du graphique, vite hors de portée.
* **Algorithmes / opérations :** génération de toutes les permutations d'une liste, résolution par force brute naïve du problème du voyageur de commerce (`TSP`).
