/* Démos : graphes, plus courts chemins, arbres couvrants, flot maximal. */
(function () {
  "use strict";
  const DSA = window.DSA;

  const graph = {
    nodes: [
      { id: "A", x: 80, y: 120 }, { id: "B", x: 230, y: 50 }, { id: "C", x: 230, y: 200 },
      { id: "D", x: 380, y: 120 }, { id: "E", x: 380, y: 250 }, { id: "F", x: 530, y: 190 },
      { id: "G", x: 530, y: 70 }, { id: "H", x: 680, y: 130 }
    ],
    edges: [
      { u: "A", v: "B", w: 4 }, { u: "A", v: "C", w: 2 }, { u: "B", v: "C", w: 1 },
      { u: "B", v: "D", w: 5 }, { u: "C", v: "D", w: 8 }, { u: "C", v: "E", w: 10 },
      { u: "D", v: "E", w: 2 }, { u: "D", v: "F", w: 6 }, { u: "E", v: "F", w: 3 },
      { u: "E", v: "G", w: 5 }, { u: "F", v: "G", w: 1 }, { u: "F", v: "H", w: 7 },
      { u: "G", v: "H", w: 2 }
    ]
  };
  const nodeById = Object.fromEntries(graph.nodes.map((n) => [n.id, n]));
  const adj = {};
  graph.nodes.forEach((n) => { adj[n.id] = []; });
  graph.edges.forEach((e, i) => {
    adj[e.u].push({ v: e.v, w: e.w, i });
    adj[e.v].push({ v: e.u, w: e.w, i });
  });

  function edgeKey(a, b) { return a < b ? a + "-" + b : b + "-" + a; }
  function hasEdge(list, i) { return list && list.includes(i); }

  function renderGraph(stage, frame) {
    const activeEdges = frame.activeEdges || [];
    const selected = frame.selectedEdges || [];
    const path = frame.pathEdges || [];
    const visited = frame.visited || [];
    const frontier = frame.frontier || [];
    const pathNodes = frame.pathNodes || [];
    const edgeHtml = graph.edges.map((e, i) => {
      const p = nodeById[e.u], q = nodeById[e.v];
      const cls = path.includes(i) ? "is-path" : selected.includes(i) ? "is-selected" : activeEdges.includes(i) ? "is-active" : "";
      const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
      return `<line class="graph-edge ${cls}" x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"/><text class="graph-edge-label" x="${mx}" y="${my - 6}">${e.w}</text>`;
    }).join("");
    const nodeHtml = graph.nodes.map((n) => {
      const cls = pathNodes.includes(n.id) ? "is-path" : frontier.includes(n.id) ? "is-frontier" : n.id === frame.active ? "is-active" : visited.includes(n.id) ? "is-visited" : "";
      const dist = frame.dist && frame.dist[n.id] !== undefined && frame.dist[n.id] !== Infinity ? `<text class="graph-dist" x="${n.x}" y="${n.y + 34}">${frame.dist[n.id]}</text>` : "";
      return `<g class="graph-node ${cls}" transform="translate(${n.x},${n.y})"><circle r="22"/><text>${n.id}</text></g>${dist}`;
    }).join("");
    let tags = "";
    if (frame.dist) {
      tags = `<div class="graph-side">${graph.nodes.map((n) => `<span class="tag ${visited.includes(n.id) ? "is-selected" : ""}">${n.id}: ${frame.dist[n.id] === Infinity ? "∞" : frame.dist[n.id]}</span>`).join("")}</div>`;
    } else if (frame.total !== undefined) {
      tags = `<div class="graph-side"><span class="tag is-selected">Poids total : ${frame.total}</span></div>`;
    }
    stage.innerHTML = `<svg class="graph-svg" viewBox="0 0 760 330" role="img" aria-label="Graphe pondéré">${edgeHtml}${nodeHtml}</svg>${tags}`;
  }

  function initGraph(rootEl) {
    const mode = rootEl.dataset.mode || "bfs";
    const stage = rootEl.querySelector("[data-stage]");
    let frames = [];

    if (mode === "bfs") {
      const visited = new Set(["A"]);
      const queue = ["A"];
      const order = [];
      frames.push({ visited: [], frontier: ["A"], status: "File initiale : A. BFS explore par niveaux." });
      while (queue.length) {
        const u = queue.shift();
        visited.add(u);
        order.push(u);
        frames.push({ visited: Array.from(visited), active: u, frontier: queue.slice(), status: `On défile ${u}.` });
        for (const e of adj[u]) {
          if (!visited.has(e.v) && !queue.includes(e.v)) {
            queue.push(e.v);
            frames.push({ visited: Array.from(visited), active: u, frontier: queue.slice(), activeEdges: [e.i], status: `Découverte de ${e.v} via ${u}.` });
          }
        }
      }
      frames.push({ visited: Array.from(visited), status: "BFS terminé : ordre " + order.join(" → ") + "." });
    }

    if (mode === "dfs") {
      const visited = new Set();
      const order = [];
      frames.push({ visited: [], frontier: ["A"], status: "DFS : on descend le plus loin possible avant de revenir." });
      (function dfs(u) {
        visited.add(u);
        order.push(u);
        frames.push({ visited: Array.from(visited), active: u, status: `Visite de ${u}.` });
        for (const e of adj[u]) {
          if (!visited.has(e.v)) {
            frames.push({ visited: Array.from(visited), active: u, activeEdges: [e.i], status: `Descente ${u} → ${e.v}.` });
            dfs(e.v);
          }
        }
      })("A");
      frames.push({ visited: Array.from(visited), status: "DFS terminé : ordre " + order.join(" → ") + "." });
    }

    if (mode === "cycle") {
      const visited = new Set();
      let found = false;
      frames.push({ visited: [], status: "Détection de cycle par DFS avec parent." });
      (function dfs(u, parent) {
        if (found) return;
        visited.add(u);
        frames.push({ visited: Array.from(visited), active: u, status: `Visite de ${u}, parent = ${parent || "aucun"}.` });
        for (const e of adj[u]) {
          if (found) return;
          if (e.v === parent) continue;
          if (visited.has(e.v)) {
            found = true;
            frames.push({ visited: Array.from(visited), active: u, activeEdges: [e.i], status: `Arête arrière ${u} — ${e.v} : cycle détecté !` });
            return;
          }
          frames.push({ visited: Array.from(visited), active: u, activeEdges: [e.i], status: `Exploration ${u} → ${e.v}.` });
          dfs(e.v, u);
        }
      })("A", null);
      if (!found) frames.push({ visited: Array.from(visited), status: "Aucun cycle détecté." });
      else frames.push({ visited: Array.from(visited), status: "Un graphe non orienté avec une arête vers un ancêtre contient un cycle." });
    }

    if (mode === "dijkstra") {
      const dist = {}; graph.nodes.forEach((n) => { dist[n.id] = Infinity; });
      dist.A = 0;
      const visited = new Set();
      const pq = [["A", 0]];
      frames.push({ dist: Object.assign({}, dist), visited: [], status: "Source A : distance 0, autres ∞." });
      while (pq.length) {
        pq.sort((a, b) => a[1] - b[1]);
        const [u, d] = pq.shift();
        if (visited.has(u)) continue;
        visited.add(u);
        frames.push({ dist: Object.assign({}, dist), visited: Array.from(visited), active: u, status: `On extrait ${u} (distance ${d}).` });
        for (const e of adj[u]) {
          if (visited.has(e.v)) continue;
          const nd = d + e.w;
          if (nd < dist[e.v]) {
            dist[e.v] = nd;
            pq.push([e.v, nd]);
            frames.push({ dist: Object.assign({}, dist), visited: Array.from(visited), active: u, activeEdges: [e.i], status: `Relâchement ${u} → ${e.v} : ${d} + ${e.w} = ${nd}.` });
          }
        }
      }
      frames.push({ dist: Object.assign({}, dist), visited: Array.from(visited), status: "Distances minimales depuis A calculées." });
    }

    if (mode === "bellman") {
      const dist = {}; graph.nodes.forEach((n) => { dist[n.id] = Infinity; });
      dist.A = 0;
      const all = [];
      graph.edges.forEach((e, i) => { all.push([e.u, e.v, e.w, i]); all.push([e.v, e.u, e.w, i]); });
      frames.push({ dist: Object.assign({}, dist), status: "Bellman-Ford : on relâche toutes les arêtes à chaque passe." });
      for (let pass = 1; pass < graph.nodes.length; pass++) {
        let changed = false;
        for (const [u, v, w, i] of all) {
          if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
            dist[v] = dist[u] + w;
            changed = true;
            frames.push({ dist: Object.assign({}, dist), activeEdges: [i], status: `Passe ${pass} : ${u} → ${v} = ${dist[v]}.` });
          }
        }
        if (!changed) { frames.push({ dist: Object.assign({}, dist), status: `Passe ${pass} : aucune amélioration, on arrête.` }); break; }
      }
      frames.push({ dist: Object.assign({}, dist), status: "Bellman-Ford terminé en au plus V−1 passes." });
    }

    if (mode === "prim") {
      const inTree = new Set(["A"]);
      const selected = [];
      frames.push({ visited: ["A"], selectedEdges: [], status: "Prim : on démarre en A et on ajoute l’arête la plus légère sortante." });
      while (inTree.size < graph.nodes.length) {
        let best = null;
        graph.edges.forEach((e, i) => {
          if (inTree.has(e.u) && !inTree.has(e.v) || inTree.has(e.v) && !inTree.has(e.u)) {
            if (!best || e.w < best.e.w) best = { e, i };
          }
        });
        if (!best) break;
        const next = inTree.has(best.e.u) ? best.e.v : best.e.u;
        inTree.add(next);
        selected.push(best.i);
        frames.push({ visited: Array.from(inTree), selectedEdges: selected.slice(), activeEdges: [best.i], status: `Ajout de ${best.e.u} — ${best.e.v} (poids ${best.e.w}) : sommet ${next} rejoint l’arbre.` });
      }
      const total = selected.reduce((s, i) => s + graph.edges[i].w, 0);
      frames.push({ visited: Array.from(inTree), selectedEdges: selected, total, status: "Arbre couvrant minimal (Prim), poids total " + total + "." });
    }

    if (mode === "kruskal") {
      const parent = {}; graph.nodes.forEach((n) => { parent[n.id] = n.id; });
      function find(x) { return parent[x] === x ? x : (parent[x] = find(parent[x])); }
      function union(a, b) { const ra = find(a), rb = find(b); if (ra === rb) return false; parent[rb] = ra; return true; }
      const order = graph.edges.map((e, i) => ({ e, i })).sort((a, b) => a.e.w - b.e.w);
      const selected = [];
      frames.push({ selectedEdges: [], status: "Kruskal : trier les arêtes par poids croissant." });
      for (const { e, i } of order) {
        if (union(e.u, e.v)) {
          selected.push(i);
          frames.push({ selectedEdges: selected.slice(), activeEdges: [i], status: `Arête ${e.u} — ${e.v} (${e.w}) acceptée : pas de cycle.` });
        } else {
          frames.push({ selectedEdges: selected.slice(), activeEdges: [i], status: `Arête ${e.u} — ${e.v} (${e.w}) rejetée : elle créerait un cycle.` });
        }
      }
      const total = selected.reduce((s, i) => s + graph.edges[i].w, 0);
      frames.push({ selectedEdges: selected, total, status: "Arbre couvrant minimal (Kruskal), poids total " + total + "." });
    }

    const player = new DSA.StepPlayer(rootEl, { delay: 800, onFrame: (frame) => renderGraph(stage, frame) });
    player.setFrames(frames);
    renderGraph(stage, frames[0]);
  }

  /* ---------- flot maximal ---------- */
  function initFlow(rootEl) {
    const stage = rootEl.querySelector("[data-stage]");
    const nodes = [
      { id: "S", x: 60, y: 165 }, { id: "A", x: 220, y: 70 }, { id: "B", x: 220, y: 260 },
      { id: "C", x: 430, y: 70 }, { id: "D", x: 430, y: 260 }, { id: "T", x: 620, y: 165 }
    ];
    const edges = [
      { u: "S", v: "A", c: 10 }, { u: "S", v: "B", c: 8 },
      { u: "A", v: "C", c: 6 }, { u: "A", v: "D", c: 3 }, { u: "B", v: "D", c: 7 },
      { u: "C", v: "T", c: 7 }, { u: "D", v: "T", c: 9 }, { u: "D", v: "C", c: 2 }
    ];
    const pos = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const flow = {}, cap = {};
    edges.forEach((e, i) => { flow[i] = 0; cap[e.u + "|" + e.v] = e.c; });
    function indexOf(u, v) { return edges.findIndex((e) => e.u === u && e.v === v); }
    function residual(u, v) {
      const forward = indexOf(u, v);
      const backward = indexOf(v, u);
      let r = forward >= 0 ? (edges[forward].c - flow[forward]) : 0;
      if (backward >= 0) r += flow[backward];
      return r;
    }

    function render(frame) {
      const currentFlow = frame.flow || flow;
      const edgeHtml = edges.map((e, i) => {
        const p = pos[e.u], q = pos[e.v];
        const onPath = (frame.path || []).includes(i);
        const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
        const dx = q.x - p.x, dy = q.y - p.y;
        const len = Math.hypot(dx, dy) || 1;
        const ax = q.x - dx / len * 26, ay = q.y - dy / len * 26;
        return `<line class="graph-edge ${onPath ? "is-path" : frame.activeEdges && frame.activeEdges.includes(i) ? "is-active" : ""}" x1="${p.x}" y1="${p.y}" x2="${ax}" y2="${ay}" marker-end="url(#arrow)"/><text class="graph-edge-label" x="${mx}" y="${my - 7}">${currentFlow[i]}/${e.c}</text>`;
      }).join("");
      const nodeHtml = nodes.map((n) => `<g class="graph-node ${frame.active === n.id ? "is-active" : ""}" transform="translate(${n.x},${n.y})"><circle r="22"/><text>${n.id}</text></g>`).join("");
      const side = `<div class="graph-side"><span class="tag is-selected">Flot : ${frame.total || 0}</span>${frame.path ? `<span class="tag is-active">Chemin augmentant : ${frame.pathNames.join(" → ")}</span>` : ""}</div>`;
      stage.innerHTML = `<svg class="graph-svg" viewBox="0 0 700 330" role="img" aria-label="Réseau de flot"><defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(148,163,184,.7)"/></marker></defs>${edgeHtml}${nodeHtml}</svg>${side}`;
    }

    const frames = [];
    frames.push({ total: 0, flow: Object.assign({}, flow), status: "Réseau de flot : chaque arête affiche flot / capacité." });
    let total = 0;
    for (let guard = 0; guard < 20; guard++) {
      const parent = {}; const seen = new Set(["S"]); const q = ["S"];
      while (q.length) {
        const u = q.shift();
        if (u === "T") break;
        for (const v of nodes.map((n) => n.id)) {
          if (!seen.has(v) && residual(u, v) > 0) { seen.add(v); parent[v] = u; q.push(v); }
        }
      }
      if (!seen.has("T")) break;
      const path = [];
      let v = "T";
      while (v !== "S") { const u = parent[v]; path.unshift([u, v]); v = u; }
      let bottleneck = Infinity;
      path.forEach(([u, v]) => { bottleneck = Math.min(bottleneck, residual(u, v)); });
      const pathIdx = path.map(([u, v]) => indexOf(u, v)).filter((i) => i >= 0);
      frames.push({ total, flow: Object.assign({}, flow), path: pathIdx, pathNames: ["S"].concat(path.map((p) => p[1])), status: `Chemin augmentant trouvé, capacité résiduelle ${bottleneck}.` });
      path.forEach(([u, v]) => {
        const i = indexOf(u, v);
        if (i >= 0) flow[i] += bottleneck;
        else {
          const j = indexOf(v, u);
          if (j >= 0) flow[j] -= bottleneck;
        }
      });
      total += bottleneck;
      frames.push({ total, flow: Object.assign({}, flow), path: pathIdx, pathNames: ["S"].concat(path.map((p) => p[1])), status: `Augmentation de ${bottleneck} : flot total = ${total}.` });
    }
    frames.push({ total, flow: Object.assign({}, flow), status: "Flot maximal atteint : " + total + " (Edmonds-Karp, plus court chemin augmentant)." });
    const player = new DSA.StepPlayer(rootEl, { delay: 900, onFrame: render });
    player.setFrames(frames);
    render(frames[0]);
  }

  DSA.register("graph", initGraph);
  DSA.register("flow", initFlow);
})();
