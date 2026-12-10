/* Démos : tableaux, tris, recherches. */
(function () {
  "use strict";
  const DSA = window.DSA;

  const baseValues = {
    min: [42, 17, 68, 31, 9, 55, 23],
    bubble: [29, 10, 14, 37, 13, 5],
    selection: [29, 10, 14, 37, 13, 5],
    insertion: [12, 11, 13, 5, 6],
    quick: [10, 7, 8, 9, 1, 5],
    merge: [38, 27, 43, 3, 9, 82, 10],
    linear: [7, 12, 19, 24, 31, 38, 45],
    binary: [3, 8, 12, 19, 24, 31, 38, 45, 56, 67]
  };

  function randomValues(mode) {
    const n = mode === "binary" ? 10 : mode === "merge" ? 7 : 6;
    const vals = Array.from({ length: n }, () => 5 + Math.floor(Math.random() * 91));
    if (mode === "binary" || mode === "linear") vals.sort((a, b) => a - b);
    return vals;
  }

  function arrayFrames(mode, values) {
    const frames = [];
    const a = values.slice();
    let sorted = [];
    const push = (status, extra = {}) => {
      const frame = Object.assign({ a: a.slice(), status, sorted: sorted.slice() }, extra);
      if (extra.sorted) frame.sorted = extra.sorted.slice();
      frames.push(frame);
    };

    if (mode === "min") {
      let best = 0;
      push("On suppose que la première valeur est le minimum.", { cand: [0], active: [0] });
      for (let i = 1; i < a.length; i++) {
        push(`Comparaison : ${a[i]} < ${a[best]} ?`, { comp: [i], cand: [best] });
        if (a[i] < a[best]) {
          best = i;
          push(`Nouveau minimum : ${a[best]}`, { cand: [best], active: [i] });
        }
      }
      push(`Minimum trouvé : ${a[best]} à l’index ${best}.`, { cand: [best], done: true });
    }

    if (mode === "bubble") {
      for (let end = a.length - 1; end > 0; end--) {
        let swapped = false;
        for (let j = 0; j < end; j++) {
          push(`Comparaison de ${a[j]} et ${a[j + 1]}.`, { comp: [j, j + 1], sorted });
          if (a[j] > a[j + 1]) {
            [a[j], a[j + 1]] = [a[j + 1], a[j]];
            swapped = true;
            push(`Échange : ${a[j + 1]} passe à droite.`, { swap: [j, j + 1], sorted });
          }
        }
        sorted.unshift(end);
        push(`La position ${end} est définitivement triée.`, { sorted });
        if (!swapped) { sorted = a.map((_, i) => i); push("Aucun échange : le tableau est déjà trié.", { sorted }); break; }
      }
      sorted = a.map((_, i) => i);
      push("Tableau trié.", { sorted, done: true });
    }

    if (mode === "selection") {
      for (let i = 0; i < a.length - 1; i++) {
        let min = i;
        push(`On cherche le minimum de la zone non triée à partir de ${i}.`, { cand: [min], sorted });
        for (let j = i + 1; j < a.length; j++) {
          push(`Comparaison : ${a[j]} < ${a[min]} ?`, { comp: [j], cand: [min], sorted });
          if (a[j] < a[min]) {
            min = j;
            push(`Nouveau minimum : ${a[min]}.`, { cand: [min], sorted });
          }
        }
        if (min !== i) {
          [a[i], a[min]] = [a[min], a[i]];
          push(`Placement du minimum ${a[i]} à l’index ${i}.`, { swap: [i, min], sorted });
        }
        sorted.push(i);
        push(`Index ${i} trié.`, { sorted });
      }
      sorted = a.map((_, i) => i);
      push("Tableau trié.", { sorted, done: true });
    }

    if (mode === "insertion") {
      push("Le premier élément est considéré comme trié.", { sorted: [0] });
      for (let i = 1; i < a.length; i++) {
        const key = a[i];
        let j = i - 1;
        push(`Clé à insérer : ${key}.`, { key: [i], sorted: Array.from({ length: i }, (_, k) => k) });
        while (j >= 0 && a[j] > key) {
          push(`${a[j]} > ${key} : décalage vers la droite.`, { comp: [j], key: [i], active: [j] });
          a[j + 1] = a[j];
          j--;
          push("Espace libéré pour la clé.", { swap: [j + 1, i], key: [i] });
        }
        a[j + 1] = key;
        push(`Insertion de ${key} à l’index ${j + 1}.`, { cand: [j + 1], sorted: Array.from({ length: i + 1 }, (_, k) => k) });
      }
      sorted = a.map((_, i) => i);
      push("Tableau trié.", { sorted, done: true });
    }

    if (mode === "quick") {
      function partition(lo, hi) {
        const pivot = a[hi];
        let i = lo;
        push(`Partition [${lo}..${hi}] avec pivot ${pivot}.`, { pivot: [hi], active: [lo, hi] });
        for (let j = lo; j < hi; j++) {
          push(`Comparaison : ${a[j]} ≤ ${pivot} ?`, { comp: [j], pivot: [hi] });
          if (a[j] <= pivot) {
            if (i !== j) {
              [a[i], a[j]] = [a[j], a[i]];
              push(`Échange de ${a[j]} et ${a[i]}.`, { swap: [i, j], pivot: [hi] });
            }
            i++;
          }
        }
        [a[i], a[hi]] = [a[hi], a[i]];
        push(`Le pivot ${pivot} prend sa place définitive à l’index ${i}.`, { cand: [i], sorted: [i] });
        return i;
      }
      function quick(lo, hi) {
        if (lo >= hi) {
          if (lo === hi && !sorted.includes(lo)) { sorted.push(lo); push(`Un seul élément à l’index ${lo}.`, { sorted }); }
          return;
        }
        const p = partition(lo, hi);
        if (!sorted.includes(p)) sorted.push(p);
        quick(lo, p - 1);
        quick(p + 1, hi);
      }
      quick(0, a.length - 1);
      sorted = a.map((_, i) => i);
      push("Tableau trié.", { sorted, done: true });
    }

    if (mode === "merge") {
      const aux = new Array(a.length);
      function merge(lo, mid, hi) {
        push(`Fusion des zones [${lo}..${mid}] et [${mid + 1}..${hi}].`, { active: [lo, hi] });
        for (let k = lo; k <= hi; k++) aux[k] = a[k];
        let i = lo, j = mid + 1;
        for (let k = lo; k <= hi; k++) {
          if (i > mid) {
            a[k] = aux[j++];
            push(`On recopie la valeur restante ${a[k]}.`, { write: [k] });
          } else if (j > hi) {
            a[k] = aux[i++];
            push(`On recopie la valeur restante ${a[k]}.`, { write: [k] });
          } else if (aux[j] < aux[i]) {
            a[k] = aux[j++];
            push(`Comparaison : ${aux[j - 1]} < ${aux[i]} → on écrit ${a[k]}.`, { write: [k] });
          } else {
            a[k] = aux[i++];
            push(`Comparaison : ${aux[i - 1]} ≤ ${aux[j]} → on écrit ${a[k]}.`, { write: [k] });
          }
        }
      }
      function msort(lo, hi) {
        if (lo >= hi) return;
        const mid = (lo + hi) >> 1;
        push(`Division [${lo}..${hi}] au milieu (${mid}).`, { active: [lo, hi] });
        msort(lo, mid);
        msort(mid + 1, hi);
        merge(lo, mid, hi);
      }
      msort(0, a.length - 1);
      sorted = a.map((_, i) => i);
      push("Tableau trié.", { sorted, done: true });
    }

    if (mode === "linear") {
      const target = values[Math.floor(values.length / 2)];
      for (let i = 0; i < a.length; i++) {
        push(`Comparaison : ${a[i]} === ${target} ?`, { comp: [i], sorted: Array.from({ length: i }, (_, k) => k) });
        if (a[i] === target) {
          push(`Trouvé : ${target} à l’index ${i}.`, { cand: [i], done: true });
          return { frames, target };
        }
      }
      push("Valeur absente du tableau.", { done: true });
      return { frames, target };
    }

    return { frames, target: null };
  }

  function renderBars(rootEl, values, frame, target) {
    const stage = rootEl.querySelector("[data-stage]");
    if (!stage.querySelector(".bars")) {
      DSA.bars(stage, values);
    }
    const bars = Array.from(stage.querySelectorAll(".bar"));
    const max = Math.max(...values, 1);
    bars.forEach((bar, i) => {
      bar.style.height = Math.max(8, (frame.a[i] / max) * 100) + "%";
      bar.className = "bar";
      const em = bar.querySelector("em");
      if (em) em.textContent = frame.a[i];
      if ((frame.comp || []).includes(i)) bar.classList.add("is-compare");
      if ((frame.swap || []).includes(i)) bar.classList.add("is-swap");
      if ((frame.pivot || []).includes(i)) bar.classList.add("is-pivot");
      if ((frame.cand || []).includes(i)) bar.classList.add("is-candidate");
      if ((frame.write || []).includes(i)) bar.classList.add("is-swap");
      if ((frame.key || []).includes(i)) bar.classList.add("is-key");
      if ((frame.sorted || []).includes(i)) bar.classList.add("is-sorted");
    });
    const status = frame.status + (target && frame.a.includes(target) && !frame.comp ? "" : "");
    return status;
  }

  function initArray(rootEl) {
    const mode = rootEl.dataset.mode || "bubble";
    let values = (baseValues[mode] || baseValues.bubble).slice();
    let target = null;
    let player;

    function build() {
      const stage = rootEl.querySelector("[data-stage]");
      const result = arrayFrames(mode, values);
      target = result.target;
      if (!player) {
        player = new DSA.StepPlayer(rootEl, {
          delay: Number((rootEl.querySelector("[data-speed]") || {}).value) || 800,
          onFrame: (frame) => renderBars(rootEl, values, frame, target)
        });
      }
      DSA.bars(stage, values);
      player.setFrames(result.frames);
      player.apply(0);
    }

    function renderBinary(stage, vals, frame, p) {
      const ptrs = {};
      if (frame.low !== undefined) ptrs[frame.low] = "low";
      if (frame.high !== undefined) ptrs[frame.high] = "high";
      if (frame.mid !== undefined) {
        ptrs[frame.mid] = ptrs[frame.mid] ? ptrs[frame.mid] + " / mid" : "mid";
      }
      DSA.cells(stage, vals, { pointers: ptrs });
      const cells = Array.from(stage.querySelectorAll(".cell"));
      cells.forEach((cell, i) => {
        if (frame.low !== undefined && (i < frame.low || i > frame.high)) cell.classList.add("is-discard");
        if (i === frame.mid) cell.classList.add("is-mid");
        if (i === frame.found) cell.classList.add("is-found");
        if (i === frame.low) cell.classList.add("is-low");
        if (i === frame.high) cell.classList.add("is-high");
      });
      if (p) p.setStatus(frame.status);
    }

    function binaryFrames() {
      const frames = [];
      let low = 0, high = values.length - 1, found = -1;
      frames.push({ status: `Recherche de ${target} dans un tableau trié.`, low, high });
      while (low <= high) {
        const mid = (low + high) >> 1;
        frames.push({ status: `milieu = ${mid}, valeur = ${values[mid]}.`, low, high, mid });
        if (values[mid] === target) {
          found = mid;
          frames.push({ status: `Trouvé : ${target} à l’index ${mid}.`, low, high, mid, found });
          break;
        }
        if (values[mid] < target) {
          frames.push({ status: `${values[mid]} < ${target} : on cherche à droite.`, low, high, mid });
          low = mid + 1;
        } else {
          frames.push({ status: `${values[mid]} > ${target} : on cherche à gauche.`, low, high, mid });
          high = mid - 1;
        }
      }
      if (found === -1) frames.push({ status: `${target} est absent du tableau.`, low: 0, high: -1 });
      return frames;
    }

    if (mode === "binary") {
      values.sort((a, b) => a - b);
      target = values[Math.floor(values.length / 2)];
      const stage = rootEl.querySelector("[data-stage]");
      player = new DSA.StepPlayer(rootEl, {
        delay: 900,
        onFrame: (frame) => renderBinary(stage, values, frame, player)
      });
      player.setFrames(binaryFrames());
      player.apply(0);
    } else {
      build();
    }

    const shuffle = rootEl.querySelector('[data-action="shuffle"]');
    if (shuffle) {
      shuffle.addEventListener("click", () => {
        values = randomValues(mode);
        if (mode === "binary") {
          values.sort((a, b) => a - b);
          target = values[Math.floor(values.length / 2)];
          player.setFrames(binaryFrames());
        } else {
          const result = arrayFrames(mode, values);
          target = result.target;
          DSA.bars(rootEl.querySelector("[data-stage]"), values);
          player.setFrames(result.frames);
        }
      });
    }
  }

  /* ---------- counting & radix ---------- */
  function initBucket(rootEl) {
    const mode = rootEl.dataset.mode || "counting";
    const stage = rootEl.querySelector("[data-stage]");
    const frames = [];
    let values = mode === "radix" ? [170, 45, 75, 90, 802, 24, 2, 66] : [4, 2, 2, 8, 3, 3, 1, 9, 2, 5];
    let maxDigits = 1;

    function chips(arr, cls) {
      return arr.map((v) => `<span class="key ${cls || ""}">${v}</span>`).join("");
    }

    function buildCounting() {
      frames.length = 0;
      const counts = new Array(10).fill(0);
      const output = [];
      frames.push({ status: "On compte les occurrences de chaque valeur (0 à 9).", counts: counts.slice(), output: [] });
      values.forEach((v, i) => {
        counts[v]++;
        frames.push({ status: `Valeur ${v} : compteur[${v}] = ${counts[v]}.`, counts: counts.slice(), output: [], active: v });
      });
      frames.push({ status: "On transforme les compteurs en positions cumulées.", counts: counts.slice(), output: [] });
      for (let i = 1; i < counts.length; i++) counts[i] += counts[i - 1];
      frames.push({ status: "Compteurs cumulés : chaque valeur connaît sa dernière position.", counts: counts.slice(), output: [] });
      for (let i = values.length - 1; i >= 0; i--) {
        const v = values[i];
        counts[v]--;
        output[counts[v]] = v;
        frames.push({ status: `Placement de ${v} à l’index ${counts[v]} (parcours arrière pour rester stable).`, counts: counts.slice(), output: output.slice(), active: counts[v] });
      }
      frames.push({ status: "Tableau trié, stable.", counts: counts.slice(), output: output.slice(), done: true });
    }

    function buildRadix() {
      frames.length = 0;
      let arr = values.slice();
      maxDigits = Math.max(...arr.map((v) => String(v).length));
      frames.push({ status: `Tri par base 10 : ${maxDigits} passages (unités, dizaines, centaines).`, arr: arr.slice(), pass: 0 });
      for (let d = 0; d < maxDigits; d++) {
        const buckets = Array.from({ length: 10 }, () => []);
        const place = Math.pow(10, d);
        frames.push({ status: `Passage ${d + 1} : on regarde le chiffre des ${place === 1 ? "unités" : place === 10 ? "dizaines" : "centaines"}.`, arr: arr.slice(), buckets: buckets.map((b) => b.slice()), pass: d });
        arr.forEach((v) => {
          const digit = Math.floor(v / place) % 10;
          buckets[digit].push(v);
          frames.push({ status: `On range ${v} dans le seau ${digit}.`, arr: arr.slice(), buckets: buckets.map((b) => b.slice()), pass: d, activeDigit: digit });
        });
        arr = [].concat(...buckets);
        frames.push({ status: `On relit les seaux dans l’ordre : ${arr.join(", ")}.`, arr: arr.slice(), buckets: buckets.map((b) => b.slice()), pass: d, donePass: true });
      }
      frames.push({ status: "Tableau trié.", arr: arr.slice(), done: true });
    }

    function render(frame) {
      if (mode === "radix") {
        const buckets = frame.buckets || Array.from({ length: 10 }, () => []);
        stage.innerHTML = `
          <div class="bucket-input">${chips(frame.arr || values, "")}</div>
          <div class="bucket-grid">
            ${buckets.map((b, i) => `<div class="bucket-col ${frame.activeDigit === i ? "is-active" : ""}"><b>${i}</b>${b.map((v) => `<span class="bucket-chip">${v}</span>`).join("")}</div>`).join("")}
          </div>
          <p class="bucket-label">${frame.done ? "Résultat trié" : "Passage " + Math.min((frame.pass || 0) + 1, maxDigits) + " / " + maxDigits}</p>`;
      } else {
        const counts = frame.counts || new Array(10).fill(0);
        stage.innerHTML = `
          <div class="bucket-input">${chips(values, "")}</div>
          <div class="bucket-counts">${counts.map((c, i) => `<div class="bucket-count ${frame.active === i ? "is-active" : ""}"><b>${i}</b><br>${c}</div>`).join("")}</div>
          <p class="bucket-label">Positions / compteurs</p>
          <div class="bucket-output">${chips(frame.output || [], "is-found")}</div>`;
      }
    }

    if (mode === "radix") buildRadix(); else buildCounting();
    const player = new DSA.StepPlayer(rootEl, { delay: 700, onFrame: render });
    player.setFrames(frames);
    player.apply(0);

    const shuffle = rootEl.querySelector('[data-action="shuffle"]');
    if (shuffle) {
      shuffle.addEventListener("click", () => {
        if (mode === "radix") {
          values = Array.from({ length: 7 }, () => Math.floor(Math.random() * 900) + 1);
          buildRadix();
        } else {
          values = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));
          buildCounting();
        }
        player.setFrames(frames);
      });
    }
  }

  DSA.register("array", initArray);
  DSA.register("bucket", initBucket);
})();
