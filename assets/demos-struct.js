/* Démos : listes chaînées, piles, files, tables de hachage. */
(function () {
  "use strict";
  const DSA = window.DSA;

  /* ---------- liste chaînée ---------- */
  function initList(rootEl) {
    const stage = rootEl.querySelector("[data-stage]");
    let nodes = [12, 24, 36, 48];
    let player;

    function render(frame) {
      const list = frame.list || nodes;
      const active = frame.active || [];
      const html = list.map((v, i) => {
        const cls = active.includes(i) ? "is-active" : "";
        return `<div class="node ${cls}"><strong>${v}</strong><small>next →</small></div>${i < list.length - 1 ? '<span class="chain-arrow">→</span>' : '<span class="chain-null">null</span>'}`;
      }).join("");
      stage.innerHTML = `<div class="chain-label">head</div><div class="chain">${html}</div>`;
      if (frame.newIndex !== undefined) {
        const n = stage.querySelectorAll(".node")[frame.newIndex];
        if (n) n.classList.add("is-new");
      }
      if (frame.removeIndex !== undefined) {
        const n = stage.querySelectorAll(".node")[frame.removeIndex];
        if (n) n.classList.add("is-remove");
      }
    }

    function playTraverse() {
      const frames = [{ list: nodes.slice(), status: "On part de head et on suit chaque pointeur next." }];
      nodes.forEach((v, i) => frames.push({ list: nodes.slice(), active: [i], status: `Visite du nœud ${v} (index ${i}).` }));
      frames.push({ list: nodes.slice(), status: "Fin de liste : next vaut null." });
      player.setFrames(frames);
      player.play();
    }
    function insertHead() {
      const v = Math.floor(Math.random() * 90) + 10;
      const old = nodes.slice();
      nodes.unshift(v);
      player.setFrames([
        { list: old, status: "État initial." },
        { list: old, status: `Création d’un nouveau nœud ${v}.` },
        { list: nodes.slice(), newIndex: 0, status: `next du nouveau nœud pointe vers l’ancien head, puis head devient ${v}. Coût O(1).` }
      ]);
      player.play();
    }
    function removeHead() {
      if (!nodes.length) return;
      const old = nodes.slice();
      const removed = nodes.shift();
      player.setFrames([
        { list: old, status: "État initial." },
        { list: old, removeIndex: 0, status: `Le nœud ${removed} est retiré.` },
        { list: nodes.slice(), status: "head pointe vers le deuxième nœud. Coût O(1)." }
      ]);
      player.play();
    }
    function resetList() {
      nodes = [12, 24, 36, 48];
      player.setFrames([{ list: nodes.slice(), status: "Liste réinitialisée." }]);
    }

    player = new DSA.StepPlayer(rootEl, { onFrame: render });
    player.setFrames([{ list: nodes.slice(), status: "Une liste chaînée relie des nœuds par des pointeurs next." }]);
    render({ list: nodes });
    rootEl.querySelectorAll("[data-op]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const op = btn.dataset.op;
        if (op === "traverse") playTraverse();
        if (op === "insert-head") insertHead();
        if (op === "remove-head") removeHead();
        if (op === "reset") resetList();
      });
    });
  }

  /* ---------- pile ---------- */
  function initStack(rootEl) {
    const stage = rootEl.querySelector("[data-stage]");
    let stack = [14, 27, 38];
    let player;

    function render(frame) {
      const items = frame.stack || stack;
      const active = frame.active;
      const blocks = items.map((v, i) => `<div class="stack-block ${i === active ? "is-active" : ""}">${v}</div>`).join("");
      stage.innerHTML = `<div class="stack-top">sommet ↓</div><div class="stack-stage">${blocks || '<span class="hash-empty">pile vide</span>'}</div>`;
    }
    function push() {
      const v = Math.floor(Math.random() * 90) + 10;
      const old = stack.slice();
      stack.push(v);
      player.setFrames([
        { stack: old, status: "État initial." },
        { stack: old, active: old.length - 1, status: `push(${v}) : on empile au sommet.` },
        { stack: stack.slice(), active: stack.length - 1, status: `${v} est maintenant au sommet. Coût O(1).` }
      ]);
      player.play();
    }
    function pop() {
      if (!stack.length) return;
      const old = stack.slice();
      const v = stack.pop();
      player.setFrames([
        { stack: old, active: old.length - 1, status: `pop() : le sommet ${v} est retiré. LIFO.` },
        { stack: stack.slice(), status: "Nouveau sommet mis à jour. Coût O(1)." }
      ]);
      player.play();
    }
    player = new DSA.StepPlayer(rootEl, { onFrame: render });
    player.setFrames([{ stack: stack.slice(), status: "Dernier entré, premier sorti (LIFO)." }]);
    render({ stack });
    rootEl.querySelectorAll("[data-op]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.op === "push") push();
        if (btn.dataset.op === "pop") pop();
        if (btn.dataset.op === "reset") { stack = [14, 27, 38]; player.setFrames([{ stack: stack.slice(), status: "Pile réinitialisée." }]); }
      });
    });
  }

  /* ---------- file ---------- */
  function initQueue(rootEl) {
    const stage = rootEl.querySelector("[data-stage]");
    let queue = [14, 27, 38];
    let player;

    function render(frame) {
      const items = frame.queue || queue;
      const active = frame.active;
      const blocks = items.map((v, i) => `<div class="queue-block ${i === active ? "is-active" : ""}">${v}</div>`).join("");
      stage.innerHTML = `<div class="queue-stage">${blocks || '<span class="hash-empty">file vide</span>'}</div><div class="queue-labels"><span>↑ front (sortie)</span><span>rear (entrée) ↑</span></div>`;
    }
    function enqueue() {
      const v = Math.floor(Math.random() * 90) + 10;
      const old = queue.slice();
      queue.push(v);
      player.setFrames([
        { queue: old, status: "État initial." },
        { queue: old, active: old.length - 1, status: `enqueue(${v}) : on ajoute à l’arrière.` },
        { queue: queue.slice(), active: queue.length - 1, status: `${v} rejoint la file. Coût O(1).` }
      ]);
      player.play();
    }
    function dequeue() {
      if (!queue.length) return;
      const old = queue.slice();
      const v = queue.shift();
      player.setFrames([
        { queue: old, active: 0, status: `dequeue() : ${v} sort par l’avant. FIFO.` },
        { queue: queue.slice(), status: "L’élément suivant devient le front. Coût O(1) avec une file circulaire." }
      ]);
      player.play();
    }
    player = new DSA.StepPlayer(rootEl, { onFrame: render });
    player.setFrames([{ queue: queue.slice(), status: "Premier entré, premier sorti (FIFO)." }]);
    render({ queue });
    rootEl.querySelectorAll("[data-op]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.op === "enqueue") enqueue();
        if (btn.dataset.op === "dequeue") dequeue();
        if (btn.dataset.op === "reset") { queue = [14, 27, 38]; player.setFrames([{ queue: queue.slice(), status: "File réinitialisée." }]); }
      });
    });
  }

  /* ---------- table de hachage ---------- */
  function initHash(rootEl) {
    const stage = rootEl.querySelector("[data-stage]");
    const size = 7;
    let buckets = Array.from({ length: size }, () => []);
    let player;

    function hash(v) { return v % size; }
    function render(frame) {
      const b = frame.buckets || buckets;
      const activeBucket = frame.activeBucket;
      stage.innerHTML = `<div class="hash-grid">${b.map((chain, i) => `
        <div class="bucket ${i === activeBucket ? "is-active" : ""}">
          <span class="bucket-index">${i}</span>
          <div class="bucket-chain">${chain.length ? chain.map((v) => `<span class="key ${frame.found === v ? "is-found" : ""}">${v}</span>`).join("") : '<span class="hash-empty">∅</span>'}</div>
        </div>`).join("")}</div>`;
    }
    function insert() {
      const v = Math.floor(Math.random() * 90) + 10;
      const idx = hash(v);
      const old = buckets.map((c) => c.slice());
      buckets[idx].push(v);
      const frames = [{ buckets: old, status: "État initial." }];
      if (old[idx].length) {
        frames.push({ buckets: old, activeBucket: idx, status: `Collision : ${old[idx].join(", ")} déjà dans le seau ${idx}. Chaînage séparé.` });
      }
      frames.push({ buckets: buckets.map((c) => c.slice()), activeBucket: idx, status: `insert(${v}) : seau ${idx} = ${v} mod ${size}.` });
      player.setFrames(frames);
      player.play();
    }
    function search() {
      const all = buckets.flat();
      if (!all.length) return;
      const v = all[Math.floor(Math.random() * all.length)];
      const idx = hash(v);
      const chain = buckets[idx];
      const frames = [{ buckets, status: `lookup(${v}) : on calcule ${v} mod ${size} = ${idx}.` }];
      for (let i = 0; i < chain.length; i++) {
        frames.push({ buckets, activeBucket: idx, found: chain[i] === v ? v : undefined, status: `Comparaison avec ${chain[i]} dans le seau ${idx}.` });
        if (chain[i] === v) {
          frames.push({ buckets, activeBucket: idx, found: v, status: `Trouvé ! Coût moyen O(1), pire O(n) si tout est dans un seau.` });
          break;
        }
      }
      player.setFrames(frames);
      player.play();
    }
    player = new DSA.StepPlayer(rootEl, { onFrame: render });
    [18, 23, 33, 10, 41, 52].forEach((v) => buckets[hash(v)].push(v));
    player.setFrames([{ buckets, status: "Chaque clé est rangée dans le seau (clé mod 7)." }]);
    render({ buckets });
    rootEl.querySelectorAll("[data-op]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.op === "insert") insert();
        if (btn.dataset.op === "search") search();
        if (btn.dataset.op === "reset") {
          buckets = Array.from({ length: size }, () => []);
          [18, 23, 33, 10, 41, 52].forEach((v) => buckets[hash(v)].push(v));
          player.setFrames([{ buckets, status: "Table réinitialisée." }]);
        }
      });
    });
  }

  DSA.register("list", initList);
  DSA.register("stack", initStack);
  DSA.register("queue", initQueue);
  DSA.register("hash", initHash);
})();
