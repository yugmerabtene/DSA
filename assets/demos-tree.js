/* Démos : arbres binaires, parcours, BST et AVL. */
(function () {
  "use strict";
  const DSA = window.DSA;

  function makeNode(v) { return { v, left: null, right: null, height: 1 }; }
  function clone(n) { return n ? { v: n.v, height: n.height || 1, left: clone(n.left), right: clone(n.right) } : null; }
  function bstInsert(n, v) {
    if (!n) return makeNode(v);
    if (v < n.v) n.left = bstInsert(n.left, v);
    else if (v > n.v) n.right = bstInsert(n.right, v);
    return n;
  }
  function height(n) { return n ? n.height || 1 : 0; }
  function update(n) { n.height = 1 + Math.max(height(n.left), height(n.right)); }
  function balance(n) { return n ? height(n.left) - height(n.right) : 0; }
  function rotateRight(y) {
    const x = y.left;
    y.left = x.right;
    x.right = y;
    update(y); update(x);
    return x;
  }
  function rotateLeft(x) {
    const y = x.right;
    x.right = y.left;
    y.left = x;
    update(x); update(y);
    return y;
  }
  function avlInsert(n, v, log) {
    if (!n) return makeNode(v);
    if (v < n.v) n.left = avlInsert(n.left, v, log);
    else if (v > n.v) n.right = avlInsert(n.right, v, log);
    else return n;
    update(n);
    const b = balance(n);
    if (b > 1 && v < n.left.v) { log.push(`Rotation droite autour de ${n.v}.`); return rotateRight(n); }
    if (b < -1 && v > n.right.v) { log.push(`Rotation gauche autour de ${n.v}.`); return rotateLeft(n); }
    if (b > 1 && v > n.left.v) { log.push(`Double rotation gauche-droite autour de ${n.v}.`); n.left = rotateLeft(n.left); return rotateRight(n); }
    if (b < -1 && v < n.right.v) { log.push(`Double rotation droite-gauche autour de ${n.v}.`); n.right = rotateRight(n.right); return rotateLeft(n); }
    return n;
  }

  function layout(root) {
    const pos = new Map();
    const edges = [];
    let index = 0, maxDepth = 0;
    (function walk(n, d) {
      if (!n) return;
      walk(n.left, d + 1);
      pos.set(n.v, { x: 50 + index * 72, y: 48 + d * 72, depth: d });
      index++;
      maxDepth = Math.max(maxDepth, d);
      walk(n.right, d + 1);
    })(root, 0);
    if (!root) return { pos, edges, width: 760, height: 300 };
    (function collect(n) {
      if (!n) return;
      if (n.left) { edges.push([n.v, n.left.v]); collect(n.left); }
      if (n.right) { edges.push([n.v, n.right.v]); collect(n.right); }
    })(root);
    return { pos, edges, width: Math.max(720, 100 + index * 72), height: Math.max(320, 110 + maxDepth * 72) };
  }

  function renderTree(stage, frame) {
    const root = frame.tree;
    if (!root) {
      stage.innerHTML = '<p class="fine-print" style="text-align:center">Arbre vide.</p>' + outputHtml(frame.output);
      return;
    }
    const l = layout(root);
    const active = frame.active;
    const visited = frame.visited || [];
    const edges = l.edges.map(([a, b]) => {
      const p = l.pos.get(a), q = l.pos.get(b);
      return `<line class="tree-edge ${active === a || active === b ? "is-active" : ""}" x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"/>`;
    }).join("");
    const nodes = [];
    l.pos.forEach((p, v) => {
      const cls = [];
      if (v === active) cls.push("is-active");
      if (visited.includes(v)) cls.push("is-visited");
      nodes.push(`<g class="tree-node ${cls.join(" ")}" transform="translate(${p.x},${p.y})"><circle r="19"/><text>${v}</text></g>`);
    });
    stage.innerHTML = `<svg class="tree-svg" viewBox="0 0 ${l.width} ${l.height}" role="img" aria-label="Arbre binaire">${edges}${nodes.join("")}</svg>${outputHtml(frame.output)}`;
  }

  function outputHtml(output) {
    if (!output || !output.length) return "";
    return `<div class="tree-output">${output.map((v) => `<span>${v}</span>`).join("")}</div>`;
  }

  function initTree(rootEl) {
    const mode = rootEl.dataset.mode || "inorder";
    const stage = rootEl.querySelector("[data-stage]");
    const base = [8, 3, 10, 1, 6, 14, 4, 7, 13];
    let root = null;
    base.forEach((v) => { root = bstInsert(root, v); });
    let player;

    function traversalFrames(type) {
      const frames = [];
      let out = [], visited = [];
      const label = type === "preorder" ? "préfixé (racine, gauche, droite)" : type === "postorder" ? "postfixé (gauche, droite, racine)" : "infixé (gauche, racine, droite)";
      frames.push({ tree: clone(root), output: [], visited: [], status: `Parcours ${label}.` });
      function visit(n) {
        if (!n) return;
        if (type === "preorder") {
          out.push(n.v); visited.push(n.v);
          frames.push({ tree: root, output: out.slice(), visited: visited.slice(), active: n.v, status: `On affiche ${n.v} avant ses enfants.` });
        }
        visit(n.left);
        if (type === "inorder") {
          out.push(n.v); visited.push(n.v);
          frames.push({ tree: root, output: out.slice(), visited: visited.slice(), active: n.v, status: `On affiche ${n.v} entre le sous-arbre gauche et droit.` });
        }
        visit(n.right);
        if (type === "postorder") {
          out.push(n.v); visited.push(n.v);
          frames.push({ tree: root, output: out.slice(), visited: visited.slice(), active: n.v, status: `On affiche ${n.v} après ses enfants.` });
        }
      }
      visit(root);
      frames.push({ tree: root, output: out.slice(), visited: visited.slice(), status: "Parcours terminé." });
      return frames;
    }

    function bstFrames() {
      const frames = [];
      let current = null;
      frames.push({ tree: null, output: [], status: "Arbre vide : la première valeur devient la racine." });
      base.forEach((v, idx) => {
        if (!current) {
          current = makeNode(v);
          frames.push({ tree: clone(current), active: v, status: `insert(${v}) : racine créée.` });
          return;
        }
        let cur = current;
        while (cur) {
          const dir = v < cur.v ? "gauche" : "droite";
          frames.push({ tree: clone(current), active: cur.v, status: `insert(${v}) : comparaison avec ${cur.v}, on va à ${dir}.` });
          if (v < cur.v) {
            if (cur.left) cur = cur.left;
            else { cur.left = makeNode(v); break; }
          } else if (v > cur.v) {
            if (cur.right) cur = cur.right;
            else { cur.right = makeNode(v); break; }
          } else break;
        }
        frames.push({ tree: clone(current), active: v, status: `insert(${v}) : nouvelle feuille. L’arbre reste un BST.` });
      });
      frames.push({ tree: clone(current), status: "BST construit : pour tout nœud, gauche < nœud < droite." });
      return frames;
    }

    function avlFrames() {
      const frames = [];
      const seq = [10, 20, 30, 40, 50, 25];
      let current = null, allRotations = [];
      frames.push({ tree: null, output: [], status: "AVL : un BST qui garde |hauteur(gauche) − hauteur(droite)| ≤ 1." });
      seq.forEach((v) => {
        const log = [];
        current = avlInsert(current, v, log);
        allRotations = allRotations.concat(log);
        frames.push({ tree: clone(current), active: v, status: `insert(${v}) : hauteur rééquilibrée.` + (log.length ? " " + log.join(" ") : "") });
      });
      frames.push({ tree: clone(current), status: "AVL équilibré après " + seq.length + " insertions, avec " + allRotations.length + " rotation(s)." });
      return frames;
    }

    const isTraversal = ["preorder", "inorder", "postorder"].includes(mode);
    const frames = mode === "avl" ? avlFrames() : mode === "bst" ? bstFrames() : traversalFrames(mode);
    player = new DSA.StepPlayer(rootEl, { delay: 850, onFrame: (frame) => renderTree(stage, frame) });
    player.setFrames(frames);
    renderTree(stage, frames[0]);

    if (mode === "bst" || mode === "avl") {
      rootEl.querySelectorAll("[data-op]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (btn.dataset.op === "replay") {
            player.setFrames(mode === "avl" ? avlFrames() : bstFrames());
            player.play();
          }
        });
      });
    }
    if (isTraversal) {
      rootEl.querySelectorAll("[data-op]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (btn.dataset.op === "replay") { player.setFrames(traversalFrames(mode)); player.play(); }
        });
      });
    }
  }

  DSA.register("tree", initTree);
})();
