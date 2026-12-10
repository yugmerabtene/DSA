/* Démo : décomposition de la récurrence T(n) = T(n/2) + O(1). */
(function () {
  "use strict";
  const DSA = window.DSA;

  function initRecurrence(rootEl) {
    const stage = rootEl.querySelector("[data-stage]");
    const sizeInput = rootEl.querySelector("[data-size]");
    const sizeValue = rootEl.querySelector("[data-size-value]");
    let levels = [];

    const player = new DSA.StepPlayer(rootEl, {
      delay: 760,
      onFrame: (frame) => {
        const current = frame.levels[frame.levels.length - 1];
        const rows = frame.levels.map((size, k) => {
          const next = Math.floor(size / 2);
          const expr = size > 1
            ? `T(${size}) = T(${next}) + O(1)`
            : "T(1) = O(1) · cas de base";
          return `<div class="recurrence-level${k === frame.levels.length - 1 ? " is-current" : ""}">
            <span class="recurrence-k">niveau ${k}</span>
            <span class="recurrence-size">${expr}</span>
            <span class="recurrence-cost">${size > 1 ? "coût local O(1)" : "base"}</span>
          </div>`;
        }).join("");
        const complete = frame.levels.length === levels.length && current === 1;
        stage.innerHTML = `<div class="recurrence-formula">T(n) = T(⌊n/2⌋) + O(1)</div>
          <div class="recurrence">${rows}</div>
          <div class="recurrence-total">${complete
            ? `${levels.length} niveaux = ⌊log₂ ${frame.n}⌋ + 1 ⇒ Θ(log n)`
            : `Niveaux affichés : ${frame.levels.length} / ${levels.length}`}</div>`;
      }
    });

    function build() {
      const n = Number(sizeInput.value);
      sizeValue.textContent = n;
      const sizes = [];
      let size = n;
      while (true) {
        sizes.push(size);
        if (size <= 1) break;
        size = Math.floor(size / 2);
      }
      levels = sizes;
      const total = sizes.length;
      const frames = sizes.map((value, k) => ({
        n,
        levels: sizes.slice(0, k + 1),
        status: value > 1
          ? `Niveau ${k + 1}/${total} : T(${value}) = T(${Math.floor(value / 2)}) + O(1).`
          : `Cas de base atteint : ${total} niveaux = ⌊log₂ ${n}⌋ + 1 ⇒ Θ(log n).`
      }));
      player.setFrames(frames);
    }

    sizeInput.addEventListener("input", build);
    build();
  }

  DSA.register("recurrence", initRecurrence);
})();
