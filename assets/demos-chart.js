/* Démo : courbes de croissance asymptotique. */
(function () {
  "use strict";
  const DSA = window.DSA;

  const series = [
    { id: "one", label: "O(1)", color: "#67e8f9", f: () => 1 },
    { id: "log", label: "O(log n)", color: "#a78bfa", f: (n) => Math.log2(n) },
    { id: "n", label: "O(n)", color: "#34d399", f: (n) => n },
    { id: "nlogn", label: "O(n log n)", color: "#fbbf24", f: (n) => n * Math.log2(n) },
    { id: "n2", label: "O(n²)", color: "#fb7185", f: (n) => n * n },
    { id: "exp", label: "O(2^n)", color: "#f472b6", f: (n) => Math.pow(2, n) }
  ];

  function initChart(rootEl) {
    const stage = rootEl.querySelector("[data-stage]");
    const visible = new Set(series.map((s) => s.id));
    const N = 32;
    const W = 720, H = 340, pad = { l: 52, r: 16, t: 18, b: 40 };
    const maxLog = Math.log10(Math.pow(2, N) + 1);
    const x = (n) => pad.l + (n / N) * (W - pad.l - pad.r);
    const y = (v) => pad.t + (1 - Math.log10(Math.max(v, 1)) / maxLog) * (H - pad.t - pad.b);

    function fmt(v) {
      if (v >= 1e6) return v.toExponential(2).replace("e+", " × 10^");
      if (v >= 1000) return DSA.fmt(Math.round(v));
      if (v < 10) return (Math.round(v * 100) / 100).toString().replace(".", ",");
      return DSA.fmt(Math.round(v));
    }

    function draw() {
      const grid = [];
      for (let i = 0; i <= 4; i++) {
        const gx = pad.l + (i / 4) * (W - pad.l - pad.r);
        const nVal = Math.round((i / 4) * N);
        grid.push(`<line class="chart-grid" x1="${gx}" y1="${pad.t}" x2="${gx}" y2="${H - pad.b}"/><text class="chart-axis-label" x="${gx}" y="${H - 16}" text-anchor="middle">${nVal}</text>`);
      }
      for (let i = 0; i <= 4; i++) {
        const gy = pad.t + (i / 4) * (H - pad.t - pad.b);
        const exp = Math.round(maxLog * (1 - i / 4));
        grid.push(`<line class="chart-grid" x1="${pad.l}" y1="${gy}" x2="${W - pad.r}" y2="${gy}"/><text class="chart-axis-label" x="${pad.l - 8}" y="${gy + 4}" text-anchor="end">10^${exp}</text>`);
      }
      const paths = series.filter((s) => visible.has(s.id)).map((s) => {
        let d = "";
        for (let n = 1; n <= N; n++) {
          const px = x(n), py = y(s.f(n));
          d += (n === 1 ? "M" : "L") + px.toFixed(1) + " " + py.toFixed(1) + " ";
        }
        return `<path class="chart-line" d="${d}" stroke="${s.color}"/>`;
      }).join("");
      const legend = series.map((s) => `<label><input type="checkbox" data-series="${s.id}" ${visible.has(s.id) ? "checked" : ""}><i style="background:${s.color}"></i>${s.label}</label>`).join("");
      const readout = series.map((s) => `<div><span>${s.label} à n = ${N}</span><strong style="color:${s.color}">${fmt(s.f(N))}</strong></div>`).join("");
      stage.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbes de complexité"><line class="chart-axis" x1="${pad.l}" y1="${H - pad.b}" x2="${W - pad.r}" y2="${H - pad.b}"/><line class="chart-axis" x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${H - pad.b}"/>${grid.join("")}${paths}<text class="chart-axis-label" x="${W - 18}" y="${H - pad.b + 24}" text-anchor="end">taille n</text><text class="chart-axis-label" x="${pad.l + 8}" y="${pad.t + 12}">opérations (log)</text></svg><div class="chart-legend">${legend}</div><div class="chart-readout">${readout}</div>`;
      stage.querySelectorAll("[data-series]").forEach((cb) => {
        cb.addEventListener("change", () => {
          if (cb.checked) visible.add(cb.dataset.series);
          else visible.delete(cb.dataset.series);
          draw();
        });
      });
    }
    draw();
  }

  DSA.register("chart", initChart);
})();
