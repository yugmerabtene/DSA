/* DSA Lab — noyau : thème, navigation, player d'animations, utilitaires. */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const svgNS = "http://www.w3.org/2000/svg";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const DSA = {
    $, $$, svgNS, clamp,
    demos: {},
    register(name, init) { this.demos[name] = init; },
    initDemo(root) {
      const name = root.dataset.demo;
      if (this.demos[name]) {
        try { this.demos[name](root, DSA); }
        catch (err) { console.error("Démo " + name, err); }
      }
    }
  };
  window.DSA = DSA;

  /* ---------- thème ---------- */
  const root = document.documentElement;
  const saved = localStorage.getItem("dsa-theme");
  if (saved) root.dataset.theme = saved;
  function syncThemeButton() {
    const btn = $("#themeToggle");
    if (!btn) return;
    const dark = root.dataset.theme !== "light";
    btn.setAttribute("aria-label", dark ? "Activer le thème clair" : "Activer le thème sombre");
    btn.title = btn.getAttribute("aria-label");
    $(".theme-icon", btn).textContent = dark ? "◐" : "◑";
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("#themeToggle")) {
      root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
      localStorage.setItem("dsa-theme", root.dataset.theme);
      syncThemeButton();
    }
  });
  syncThemeButton();

  /* ---------- menu mobile ---------- */
  const sidebar = $("#sidebar");
  const menuBtn = $("#menuBtn");
  function closeMenu() { if (sidebar) sidebar.classList.remove("is-open"); }
  if (menuBtn) menuBtn.addEventListener("click", () => sidebar.classList.toggle("is-open"));
  if (sidebar) sidebar.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("click", (e) => {
    if (sidebar && sidebar.classList.contains("is-open") && !e.target.closest("#sidebar") && !e.target.closest("#menuBtn")) closeMenu();
  });

  /* ---------- progression + nav active ---------- */
  const progressBar = $("#scrollProgress");
  const navLinks = $$(".nav a");
  const navByHash = new Map(navLinks.map((a) => [a.getAttribute("href"), a]));
  const targets = $$("[id]").filter((el) => navByHash.has("#" + el.id));
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const progress = max > 0 ? Math.min(100, Math.max(0, (doc.scrollTop / max) * 100)) : 0;
      if (progressBar) progressBar.style.width = progress + "%";
      let current = null;
      for (const el of targets) {
        if (el.getBoundingClientRect().top <= 140) current = navByHash.get("#" + el.id);
        else break;
      }
      if (max > 0 && max - doc.scrollTop <= 2 && targets.length) {
        current = navByHash.get("#" + targets[targets.length - 1].id);
      }
      if (current) navLinks.forEach((a) => a.classList.toggle("active", a === current));
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();

  /* ---------- révélations ---------- */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { threshold: .06 });
    $$(".reveal").forEach((el) => io.observe(el));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- boutons copier ---------- */
  $$(".code-card").forEach((card) => {
    const head = $(".code-head", card);
    const code = $("code", card);
    if (!head || !code || $(".copy-btn", head)) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.textContent = "Copier";
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        btn.textContent = "Copié !";
        setTimeout(() => { btn.textContent = "Copier"; }, 1400);
      } catch (_) {
        btn.textContent = "Impossible";
        setTimeout(() => { btn.textContent = "Copier"; }, 1400);
      }
    });
    head.appendChild(btn);
  });

  /* ---------- StepPlayer ---------- */
  class StepPlayer {
    constructor(rootEl, opts = {}) {
      this.root = rootEl;
      this.delay = Number(opts.delay) || 800;
      this.frames = [];
      this.index = 0;
      this.timer = null;
      this.playing = false;
      this.onFrame = opts.onFrame || null;
      this.onEnd = opts.onEnd || null;
      this.loop = !!opts.loop;
      this.stage = $("[data-stage]", rootEl);
      this.statusEl = $("[data-status]", rootEl);
      this.progressEl = $("[data-progress]", rootEl);
      this.playBtn = $('[data-action="play"]', rootEl);
      this.speedEl = $("[data-speed]", rootEl);
      this.bind();
      this.sync();
    }
    bind() {
      this.root.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-action]");
        if (!btn) return;
        const action = btn.dataset.action;
        if (action === "play") this.toggle();
        if (action === "next") this.step(1);
        if (action === "prev") this.step(-1);
        if (action === "reset") this.reset();
        if (action === "end") this.goTo(this.frames.length - 1, false);
      });
      if (this.speedEl) {
        this.speedEl.addEventListener("input", () => {
          this.delay = Number(this.speedEl.value);
          if (this.playing) { this.pause(); this.play(); }
        });
      }
    }
    setFrames(frames, opts = {}) {
      this.pause();
      this.frames = frames || [];
      this.index = 0;
      this.loop = !!opts.loop;
      if (opts.keepStatus !== true) this.setStatus("");
      this.apply(0);
      this.sync();
      return this;
    }
    apply(i) {
      if (!this.frames.length) return;
      this.index = clamp(i, 0, this.frames.length - 1);
      const frame = this.frames[this.index];
      if (this.onFrame) this.onFrame(frame, this.index, this.frames.length);
      const status = typeof frame === "string" ? frame : (frame && frame.status) || "";
      this.setStatus(status);
      if (this.progressEl) {
        const p = this.frames.length <= 1 ? 100 : (this.index / (this.frames.length - 1)) * 100;
        this.progressEl.style.width = p + "%";
      }
      this.sync();
    }
    setStatus(text) { if (this.statusEl) this.statusEl.textContent = text; }
    play() {
      if (!this.frames.length) return;
      if (this.index >= this.frames.length - 1) this.apply(0);
      this.playing = true;
      this.sync();
      clearInterval(this.timer);
      this.timer = setInterval(() => {
        if (this.index >= this.frames.length - 1) {
          if (this.loop) this.apply(0);
          else { this.pause(); if (this.onEnd) this.onEnd(); }
          return;
        }
        this.apply(this.index + 1);
      }, this.delay);
    }
    pause() { this.playing = false; clearInterval(this.timer); this.timer = null; this.sync(); }
    toggle() { this.playing ? this.pause() : this.play(); }
    step(dir) { this.pause(); this.apply(this.index + dir); }
    goTo(i, pause = true) { if (pause) this.pause(); this.apply(i); }
    reset() { this.pause(); this.apply(0); }
    sync() {
      if (this.playBtn) this.playBtn.textContent = this.playing ? "Pause" : "Lecture";
      $$('[data-action="prev"]', this.root).forEach((b) => { b.disabled = this.index <= 0; });
      $$('[data-action="next"]', this.root).forEach((b) => { b.disabled = this.index >= this.frames.length - 1; });
    }
  }
  DSA.StepPlayer = StepPlayer;

  /* ---------- helpers de rendu ---------- */
  DSA.bars = function (stage, values, opts = {}) {
    const max = Math.max(...values, 1);
    const wrap = document.createElement("div");
    wrap.className = "bars";
    values.forEach((v, i) => {
      const col = document.createElement("div");
      col.className = "bar-wrap";
      const bar = document.createElement("div");
      bar.className = "bar";
      bar.style.height = Math.max(8, (v / max) * 100) + "%";
      bar.dataset.index = i;
      if (opts.showValues !== false) { const em = document.createElement("em"); em.textContent = v; bar.appendChild(em); }
      const idx = document.createElement("span");
      idx.className = "bar-index";
      idx.textContent = i;
      col.append(bar, idx);
      wrap.appendChild(col);
    });
    stage.textContent = "";
    stage.appendChild(wrap);
    return wrap;
  };
  DSA.cells = function (stage, values, opts = {}) {
    const wrap = document.createElement("div");
    wrap.className = "cells";
    values.forEach((v, i) => {
      const c = document.createElement("div");
      c.className = "cell";
      c.dataset.index = i;
      c.textContent = v;
      const idx = document.createElement("small");
      idx.textContent = opts.labels ? opts.labels[i] : i;
      c.appendChild(idx);
      if (opts.pointers && opts.pointers[i]) {
        const p = document.createElement("span");
        p.className = "ptr";
        p.textContent = opts.pointers[i];
        c.appendChild(p);
      }
      wrap.appendChild(c);
    });
    stage.textContent = "";
    stage.appendChild(wrap);
    return wrap;
  };
  DSA.mark = function (rootEl, selector, index, cls) {
    const node = rootEl.querySelector(selector + '[data-index="' + index + '"]');
    if (node) node.classList.add(cls);
  };
  DSA.clearMarks = function (rootEl, selector, classes) {
    rootEl.querySelectorAll(selector).forEach((n) => {
      classes.forEach((c) => n.classList.remove(c));
    });
  };
  DSA.esc = function (s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); };
  DSA.fmt = function (n) { return new Intl.NumberFormat("fr-FR").format(n); };

  /* ---------- init globale ---------- */
  function boot() {
    $$("[data-demo]").forEach((rootEl) => DSA.initDemo(rootEl));
    if (window.Prism) Prism.highlightAllUnder(document);
    if (window.renderMathInElement) {
      renderMathInElement(document.body, {
        delimiters: [
          { left: "\\[", right: "\\]", display: true },
          { left: "\\(", right: "\\)", display: false },
          { left: "$$", right: "$$", display: true }
        ],
        throwOnError: false,
        strict: false
      });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
