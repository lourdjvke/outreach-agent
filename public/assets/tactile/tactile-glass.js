/*!
 * Tactile Glass JS — Runtime, Origin-Morph Engine & Goldilocks Haptic Soup
 * Zero external dependencies. Works via <script> CDN or declarative data-gl-* hooks.
 */

(function (global) {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const DEFAULT_EASING = "cubic-bezier(0.22, 1, 0.3, 1)";

  /* ------------------------------------------------------------------------ */
  /* 1. SVG Refraction Filters + M3 Expressive Shape Clip Paths               */
  /* ------------------------------------------------------------------------ */

  const FILTER_PRESETS = {
    "gl-refract-soft":   { baseFrequency: "0.008 0.01",  numOctaves: 2, seed: 14, blur: 2.5, scale: 28,  prism: false },
    "gl-refract-liquid": { baseFrequency: "0.012 0.012", numOctaves: 2, seed: 92, blur: 2.0, scale: 66,  prism: false },
    "gl-refract-strong": { baseFrequency: "0.015 0.014", numOctaves: 3, seed: 42, blur: 1.6, scale: 102, prism: false },
    "gl-refract-wave":   { baseFrequency: "0.004 0.026", numOctaves: 2, seed: 7,  blur: 1.8, scale: 50,  prism: false },
    "gl-refract-prism":  { baseFrequency: "0.01 0.014",  numOctaves: 2, seed: 64, blur: 1.8, scale: 68,  prism: true  },
    "gl-refract-chroma":     { baseFrequency: "0.016 0.032", numOctaves: 2, seed: 31, blur: 1.3, scale: 20,  prism: true,  spread: 16, pad: 20, postBlur: 0.7, saturate: 1.36 },
    "gl-refract-color-lens": { baseFrequency: "0.016 0.028", numOctaves: 2, seed: 19, blur: 1.2, scale: 32,  prism: false, pad: 16 },
  };

  // M3 Expressive Shape Generator (35-shape family paths in normalized 0..100 viewBox)
  function radialPolygonPath(lobes, innerRatio, outerRatio, roundness = 0.25) {
    const pts = [];
    const total = lobes * 2;
    for (let i = 0; i < total; i++) {
      const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? outerRatio : innerRatio;
      pts.push([50 + Math.cos(angle) * r, 50 + Math.sin(angle) * r]);
    }
    let d = "";
    for (let i = 0; i < pts.length; i++) {
      const prev = pts[(i - 1 + pts.length) % pts.length];
      const curr = pts[i];
      const next = pts[(i + 1) % pts.length];
      const p1 = [curr[0] + (prev[0] - curr[0]) * roundness, curr[1] + (prev[1] - curr[1]) * roundness];
      const p2 = [curr[0] + (next[0] - curr[0]) * roundness, curr[1] + (next[1] - curr[1]) * roundness];
      d += i === 0 ? `M ${p1[0].toFixed(2)} ${p1[1].toFixed(2)} ` : `L ${p1[0].toFixed(2)} ${p1[1].toFixed(2)} `;
      d += `Q ${curr[0].toFixed(2)} ${curr[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)} `;
    }
    return d + "Z";
  }

  const SHAPE_PATHS = {
    circle:       "M 50 4 A 46 46 0 1 1 49.99 4 Z",
    clover4:      radialPolygonPath(4, 29, 47, 0.34),
    cookie6:      radialPolygonPath(6, 36, 47, 0.32),
    cookie9:      radialPolygonPath(9, 39, 47, 0.30),
    cookie12:     radialPolygonPath(12, 40, 47, 0.28),
    sunny:        radialPolygonPath(8, 34, 48, 0.24),
    softBurst:    radialPolygonPath(10, 31, 48, 0.22),
    diamond:      radialPolygonPath(2, 34, 48, 0.22),
    arch:         "M 14 92 L 14 48 A 36 36 0 0 1 86 48 L 86 92 Q 86 96 82 96 L 18 96 Q 14 96 14 92 Z",
    heart:        "M 50 88 C 22 69 8 50 8 33 A 21 21 0 0 1 50 26 A 21 21 0 0 1 92 33 C 92 50 78 69 50 88 Z",
  };

  function ensureFilters() {
    if (typeof document === "undefined") return null;
    let svg = document.getElementById("gl-svg-filters");
    if (svg) return svg;

    svg = document.createElementNS(NS, "svg");
    svg.id = "gl-svg-filters";
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.setAttribute("aria-hidden", "true");
    svg.style.position = "absolute";
    svg.style.pointerEvents = "none";

    const defs = document.createElementNS(NS, "defs");
    Object.entries(FILTER_PRESETS).forEach(([id, cfg]) => {
      const filter = document.createElementNS(NS, "filter");
      filter.id = id;
      const pad = cfg.pad || 12;
      filter.setAttribute("x", `-${pad}%`);
      filter.setAttribute("y", `-${pad}%`);
      filter.setAttribute("width", `${100 + pad * 2}%`);
      filter.setAttribute("height", `${100 + pad * 2}%`);
      filter.setAttribute("color-interpolation-filters", "sRGB");

      const turb = document.createElementNS(NS, "feTurbulence");
      turb.setAttribute("type", "fractalNoise");
      turb.setAttribute("baseFrequency", cfg.baseFrequency);
      turb.setAttribute("numOctaves", String(cfg.numOctaves));
      turb.setAttribute("seed", String(cfg.seed));
      turb.setAttribute("result", "noise");

      const blur = document.createElementNS(NS, "feGaussianBlur");
      blur.setAttribute("in", "noise");
      blur.setAttribute("stdDeviation", String(cfg.blur));
      blur.setAttribute("result", "blurred");

      filter.append(turb, blur);

      if (cfg.prism) {
        const spread = cfg.spread || 8;
        const dispR = document.createElementNS(NS, "feDisplacementMap");
        dispR.setAttribute("in", "SourceGraphic");
        dispR.setAttribute("in2", "blurred");
        dispR.setAttribute("scale", String(cfg.scale + spread));
        dispR.setAttribute("xChannelSelector", "R");
        dispR.setAttribute("yChannelSelector", "G");
        dispR.setAttribute("result", "dispR");

        const dispG = document.createElementNS(NS, "feDisplacementMap");
        dispG.setAttribute("in", "SourceGraphic");
        dispG.setAttribute("in2", "blurred");
        dispG.setAttribute("scale", String(cfg.scale));
        dispG.setAttribute("xChannelSelector", "R");
        dispG.setAttribute("yChannelSelector", "G");
        dispG.setAttribute("result", "dispG");

        const dispB = document.createElementNS(NS, "feDisplacementMap");
        dispB.setAttribute("in", "SourceGraphic");
        dispB.setAttribute("in2", "blurred");
        dispB.setAttribute("scale", String(Math.max(0, cfg.scale - spread)));
        dispB.setAttribute("xChannelSelector", "R");
        dispB.setAttribute("yChannelSelector", "G");
        dispB.setAttribute("result", "dispB");

        const isoR = document.createElementNS(NS, "feColorMatrix");
        isoR.setAttribute("in", "dispR");
        isoR.setAttribute("values", "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0");
        isoR.setAttribute("result", "r");

        const isoG = document.createElementNS(NS, "feColorMatrix");
        isoG.setAttribute("in", "dispG");
        isoG.setAttribute("values", "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0");
        isoG.setAttribute("result", "g");

        const isoB = document.createElementNS(NS, "feColorMatrix");
        isoB.setAttribute("in", "dispB");
        isoB.setAttribute("values", "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0");
        isoB.setAttribute("result", "b");

        const blendRG = document.createElementNS(NS, "feBlend");
        blendRG.setAttribute("in", "r");
        blendRG.setAttribute("in2", "g");
        blendRG.setAttribute("mode", "screen");
        blendRG.setAttribute("result", "rg");

        const blendRGB = document.createElementNS(NS, "feBlend");
        blendRGB.setAttribute("in", "rg");
        blendRGB.setAttribute("in2", "b");
        blendRGB.setAttribute("mode", "screen");

        filter.append(dispR, dispG, dispB, isoR, isoG, isoB, blendRG, blendRGB);
        if (cfg.postBlur) {
          blendRGB.setAttribute("result", "rgb");
          const pBlur = document.createElementNS(NS, "feGaussianBlur");
          pBlur.setAttribute("in", "rgb");
          pBlur.setAttribute("stdDeviation", String(cfg.postBlur));
          pBlur.setAttribute("result", "crisp");
          filter.appendChild(pBlur);
          if (cfg.saturate) {
            const sat = document.createElementNS(NS, "feColorMatrix");
            sat.setAttribute("in", "crisp");
            sat.setAttribute("type", "saturate");
            sat.setAttribute("values", String(cfg.saturate));
            filter.appendChild(sat);
          }
        }
      } else {
        const disp = document.createElementNS(NS, "feDisplacementMap");
        disp.setAttribute("in", "SourceGraphic");
        disp.setAttribute("in2", "blurred");
        disp.setAttribute("scale", String(cfg.scale));
        disp.setAttribute("xChannelSelector", "R");
        disp.setAttribute("yChannelSelector", "G");
        filter.appendChild(disp);
      }
      defs.appendChild(filter);
    });

    // Inject normalized clipPath masks for M3 Expressive shapes
    [
      ["gl-clip-clover", SHAPE_PATHS.clover4],
      ["gl-clip-cookie", SHAPE_PATHS.cookie9],
      ["gl-clip-burst",  SHAPE_PATHS.softBurst],
    ].forEach(([id, d]) => {
      const cp = document.createElementNS(NS, "clipPath");
      cp.id = id;
      cp.setAttribute("clipPathUnits", "objectBoundingBox");
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      p.setAttribute("transform", "scale(0.01 0.01)");
      cp.appendChild(p);
      defs.appendChild(cp);
    });

    svg.appendChild(defs);
    document.body.appendChild(svg);
    return svg;
  }

  /* ------------------------------------------------------------------------ */
  /* 2. Goldilocks Haptic Soup Synthesizer (Calibrated LRA Pulse-Spacing PWM)   */
  /* ------------------------------------------------------------------------ */
  // Rules for "Just Right" feel:
  // - Never fire < 6ms (lost to actuator mechanical inertia = "too subtle").
  // - Never leave < 13ms off-gap on multi-pulses (fuses into a jackhammer = "too hard").
  // - Modulate BOTH pulse width (7-15ms) and inter-pulse spacing (14-34ms) along the curve.

  const PROFILE_WEIGHTS = {
    gentle:   { minOn: 6, maxOn: 11, minOff: 18, maxOff: 38, audioGain: 0.032 },
    balanced: { minOn: 7, maxOn: 14, minOff: 14, maxOff: 30, audioGain: 0.048 },
    crisp:    { minOn: 9, maxOn: 17, minOff: 12, maxOff: 24, audioGain: 0.064 },
  };

  const HAPTIC_RECIPES = {
    tap:            { label: "Crisp Tap",       steps: 1, minOn: 8,  maxOn: 10, curve: () => 0.7 },
    softPop:        { label: "Soft Pop",        steps: 3, curve: (t) => Math.sin(t * Math.PI) * 0.85 },
    detent:         { label: "Magnetic Detent", steps: 2, curve: (t) => (t < 0.5 ? 0.95 : 0.45) },
    swooshUp:       { label: "Swoosh Up",       steps: 7, curve: (t) => 0.25 + 0.75 * Math.pow(t, 1.15) * Math.sin(t * Math.PI * 0.88) },
    swooshDown:     { label: "Swoosh Down",     steps: 6, curve: (t) => 0.25 + 0.75 * Math.pow(1 - t, 1.15) * Math.sin(t * Math.PI * 0.9 + 0.2) },
    swoop:          { label: "Liquid Swoop",    steps: 8, curve: (t) => Math.sin(t * Math.PI) * (0.55 + 0.45 * Math.sin(t * Math.PI * 2)) },
    liquidMorph:    { label: "Liquid Morph",    steps: 9, curve: (t) => Math.sin(t * Math.PI) * (0.6 + 0.4 * Math.pow(Math.cos(t * Math.PI * 2.2), 2)) },
    toggleOn:       { label: "Toggle Latch",    steps: 4, curve: (t) => (t < 0.65 ? 0.35 + 0.25 * t : 1.0) },
    toggleOff:      { label: "Toggle Release",  steps: 3, curve: (t) => 0.85 - 0.6 * t },
    rubberBand:     { label: "Rubber Band",     steps: 7, curve: (t) => Math.exp(-2.6 * t) * (0.35 + 0.65 * Math.abs(Math.sin(t * Math.PI * 3.2))) },
    successCascade: { label: "Success Cascade", steps: 6, curve: (t) => 0.35 + 0.65 * Math.pow(t, 0.9) },
    warningPulse:   { label: "Soft Caution",    steps: 5, curve: (t) => 0.4 + 0.55 * Math.abs(Math.sin(t * Math.PI * 2)) },
  };

  function compileGoldilocksPWM(recipe, profileName = "balanced", scale = 1) {
    const prof = PROFILE_WEIGHTS[profileName] || PROFILE_WEIGHTS.balanced;
    if (recipe.steps <= 1) {
      const val = Math.round((recipe.minOn || prof.minOn) + ((recipe.maxOn || prof.maxOn) - (recipe.minOn || prof.minOn)) * 0.5 * scale);
      return [Math.max(6, Math.min(18, val))];
    }
    const pattern = [];
    for (let i = 0; i < recipe.steps; i++) {
      const t = (i + 0.5) / recipe.steps;
      const amp = Math.max(0.08, Math.min(1, recipe.curve(t) * scale));
      const onMs = Math.round(prof.minOn + (prof.maxOn - prof.minOn) * amp);
      // Higher curve intensity tightens gap slightly; lower intensity lets LRA breathe
      const offMs = Math.round(prof.maxOff - (prof.maxOff - prof.minOff) * amp);
      pattern.push(onMs);
      if (i < recipe.steps - 1) pattern.push(offMs);
    }
    return pattern;
  }

  let audioCtx = null;
  function playLRAAudio(pattern, profileName = "balanced", scale = 1) {
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const prof = PROFILE_WEIGHTS[profileName] || PROFILE_WEIGHTS.balanced;
      let cursor = audioCtx.currentTime;

      for (let i = 0; i < pattern.length; i += 2) {
        const onMs = pattern[i];
        const offMs = pattern[i + 1] || 0;
        const norm = Math.max(0.2, Math.min(1, (onMs - prof.minOn + 2) / (prof.maxOn - prof.minOn + 2))) * scale;

        // Damped sine sub-thump modeling an LRA actuator resonance (~74-122Hz)
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const f0 = 76 + norm * 48;
        osc.type = "sine";
        osc.frequency.setValueAtTime(f0, cursor);
        osc.frequency.exponentialRampToValueAtTime(48, cursor + 0.024);

        gain.gain.setValueAtTime(0.0001, cursor);
        gain.gain.linearRampToValueAtTime(prof.audioGain * norm, cursor + 0.003);
        gain.gain.exponentialRampToValueAtTime(0.0001, cursor + 0.028);

        osc.connect(gain).connect(audioCtx.destination);
        osc.start(cursor);
        osc.stop(cursor + 0.032);

        cursor += (onMs + offMs) / 1000;
      }
    } catch (_) {}
  }

  const haptics = {
    enabled: true,
    audioPreview: false,
    profile: "balanced", // "gentle" | "balanced" | "crisp"
    intensity: 1,
    recipes: HAPTIC_RECIPES,

    compile(name) {
      const recipe = HAPTIC_RECIPES[name] || HAPTIC_RECIPES.tap;
      return compileGoldilocksPWM(recipe, this.profile, this.intensity);
    },

    play(name, overrideOpts = {}) {
      const recipe = HAPTIC_RECIPES[name] || HAPTIC_RECIPES.tap;
      const profile = overrideOpts.profile || this.profile;
      const intensity = overrideOpts.intensity ?? this.intensity;
      const pattern = compileGoldilocksPWM(recipe, profile, intensity);

      if ((overrideOpts.vibrate ?? this.enabled) && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        try { navigator.vibrate(pattern); } catch (_) {}
      }
      if (overrideOpts.audio ?? this.audioPreview) {
        playLRAAudio(pattern, profile, intensity);
      }
      return pattern;
    },

    scrub(velocity = 0.5) {
      const v = Math.max(0.15, Math.min(1, Math.abs(velocity)));
      const pulse = Math.round(6 + v * 5);
      if (this.enabled && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        try { navigator.vibrate([pulse]); } catch (_) {}
      }
      if (this.audioPreview) {
        playLRAAudio([pulse], this.profile, v * 0.75);
      }
    },
  };

  /* ------------------------------------------------------------------------ */
  /* 3. Universal Viewport-Clamped Origin-Morph Floating Sheet Engine         */
  /* ------------------------------------------------------------------------ */

  const frameOf = (left, top, width, height, radius) => ({
    left: `${Math.round(left)}px`,
    top: `${Math.round(top)}px`,
    width: `${Math.round(width)}px`,
    height: `${Math.round(height)}px`,
    borderRadius: `${Math.round(radius)}px`,
  });

  const rectOf = (el) => {
    const r = el.getBoundingClientRect();
    return frameOf(r.left, r.top, Math.max(36, r.width), Math.max(36, r.height), Math.min(r.height / 2, 30));
  };

  function liftTwin(source) {
    if (!source || !source.isConnected || source.tagName === "HEADER") return null;
    const box = source.getBoundingClientRect();
    if (box.width < 4 || box.height < 4) return null;
    const style = getComputedStyle(source);
    const cap = source.cloneNode(true);
    cap.classList.remove("gl-tactile", "gl-refracted", "gl-frosted");
    const isClear = style.backgroundColor === "rgba(0, 0, 0, 0)";
    Object.assign(cap.style, {
      position: "fixed",
      margin: "0",
      zIndex: "var(--gl-z-cap, 65)",
      pointerEvents: "none",
      left: `${box.left}px`,
      top: `${box.top}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
      color: style.color,
      borderRadius: style.borderRadius,
      overflow: "hidden",
      backdropFilter: "none",
      background: isClear ? "var(--gl-surface-container-high)" : style.backgroundColor,
    });
    document.body.appendChild(cap);
    return cap;
  }

  function createSheetEngine() {
    let scrimEl = null;
    let sheetEl = null;
    let scrollEl = null;
    let bodyEl = null;
    let origin = null;
    let originRect = null;
    let activeCap = null;
    let activeAnim = null;

    function clearCap() {
      if (activeCap) {
        activeCap.remove();
        activeCap = null;
      }
    }

    function ensureDOM() {
      if (sheetEl) return;
      ensureFilters();
      scrimEl = document.createElement("div");
      scrimEl.className = "gl-scrim";
      scrimEl.addEventListener("click", close);

      sheetEl = document.createElement("div");
      sheetEl.className = "gl-sheet";
      sheetEl.setAttribute("role", "dialog");
      sheetEl.setAttribute("aria-modal", "true");

      scrollEl = document.createElement("div");
      scrollEl.className = "gl-sheet-scroll";

      bodyEl = document.createElement("div");
      bodyEl.className = "gl-sheet-body";
      scrollEl.appendChild(bodyEl);
      sheetEl.appendChild(scrollEl);
      document.body.append(scrimEl, sheetEl);

      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && origin) close();
      });
    }

    function computeTargetFrame(maxWidth = 440, fromTop = false, forceFull = false) {
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = document.documentElement.clientHeight || window.innerHeight;
      const width = Math.min(vw - 24, maxWidth);
      const left = (vw - width) / 2;

      if (forceFull) {
        return frameOf(left, 14, width, vh - 28, 36);
      }

      sheetEl.style.width = `${width}px`;
      sheetEl.style.height = "auto";
      const naturalH = Math.max(120, Math.min(sheetEl.scrollHeight, vh - 32));
      const top = fromTop ? 14 : Math.max(14, vh - naturalH - 14);
      return frameOf(left, top, width, naturalH, 36);
    }

    function flow(from, to, revealBody, done) {
      if (activeAnim) activeAnim.cancel();
      sheetEl.classList.add("morphing");
      const prevTransition = sheetEl.style.transition;
      sheetEl.style.transition = "none";
      Object.assign(sheetEl.style, to);
      const anim = sheetEl.animate([from, to], { duration: 340, easing: DEFAULT_EASING });
      activeAnim = anim;
      if (revealBody) setTimeout(() => sheetEl.classList.remove("morphing"), 100);
      anim.onfinish = () => {
        if (activeAnim === anim) activeAnim = null;
        sheetEl.style.transition = prevTransition;
        if (revealBody) sheetEl.classList.remove("morphing");
        if (done) done();
      };
      anim.oncancel = () => {
        if (activeAnim === anim) activeAnim = null;
      };
    }

    function open(source, html, options = {}) {
      ensureDOM();
      clearCap();
      const surface = options.surface || "tactile";
      sheetEl.className = `gl-sheet gl-${surface}`;
      origin = source;
      originRect = source && source.isConnected ? rectOf(source) : frameOf(20, window.innerHeight - 60, 100, 44, 22);
      bodyEl.innerHTML = (options.grab !== false ? '<button class="gl-sheet-grab" aria-label="Expand or dismiss"></button>' : "") + html;
      if (scrollEl) scrollEl.scrollTop = 0;
      sheetEl.style.display = "block";
      scrimEl.style.display = "block";
      void scrimEl.offsetWidth;
      scrimEl.classList.add("open");

      const to = computeTargetFrame(options.maxWidth || 440, !!options.fromTop, false);
      const from = originRect;
      activeCap = liftTwin(source);
      activeCap?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, fill: "forwards" });
      flow(from, to, true, clearCap);
      haptics.play("swooshUp");

      const grabBtn = bodyEl.querySelector(".gl-sheet-grab");
      if (grabBtn) {
        let startY = null;
        grabBtn.addEventListener("pointerdown", (e) => { startY = e.clientY; });
        grabBtn.addEventListener("pointerup", (e) => {
          if (startY === null) return;
          const dy = e.clientY - startY;
          startY = null;
          if (dy < -30) expand();
          else if (dy > 30) close();
          else expand();
        });
      }
      if (options.onReady) options.onReady(bodyEl, sheetEl);
    }

    function expand() {
      if (!origin || !sheetEl) return;
      const from = rectOf(sheetEl);
      const to = computeTargetFrame(parseFloat(sheetEl.style.width) || 440, false, true);
      flow(from, to, true);
      haptics.play("liquidMorph");
    }

    function fit() {
      if (!origin || !sheetEl || !bodyEl) return;
      const from = rectOf(sheetEl);
      const to = computeTargetFrame(parseFloat(sheetEl.style.width) || 440, false, false);
      flow(from, to, true);
    }

    function close() {
      if (!origin || !sheetEl) return;
      clearCap();
      const current = rectOf(sheetEl);
      const source = origin;
      const targetRect = source.isConnected ? rectOf(source) : originRect;
      origin = null;
      scrimEl.classList.remove("open");
      if (source.isConnected) {
        activeCap = liftTwin(source);
        activeCap?.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 170, duration: 120, fill: "both" });
      }
      haptics.play("swooshDown");
      flow(current, targetRect, false, () => {
        clearCap();
        if (!origin) {
          sheetEl.style.display = "none";
          sheetEl.className = "gl-sheet";
          scrimEl.style.display = "none";
        }
      });
    }

    return { open, close, expand, fit };
  }

  /* ------------------------------------------------------------------------ */
  /* 4. Toast, Wave Drift, and Declarative Auto-Init                          */
  /* ------------------------------------------------------------------------ */

  let toastEl = null;
  let toastTimer = null;

  function toast(message, surface = "tactile") {
    ensureFilters();
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.className = `gl-toast gl-${surface}`;
    toastEl.textContent = message;
    requestAnimationFrame(() => toastEl.classList.add("show"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1900);
    haptics.play("softPop");
  }

  function animateWave(filterId = "gl-refract-wave", speed = 0.00045) {
    ensureFilters();
    const turb = document.getElementById(filterId)?.querySelector("feTurbulence");
    if (!turb) return () => {};
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => {};
    }
    let raf = 0;
    let lastPaint = 0;
    const start = performance.now();
    const tick = (now) => {
      if (!document.hidden && now - lastPaint >= 36) {
        lastPaint = now;
        const t = (now - start) * speed;
        turb.setAttribute("baseFrequency", `${(0.004 + Math.sin(t) * 0.0014).toFixed(5)} ${(0.025 + Math.cos(t * 0.75) * 0.005).toFixed(5)}`);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }

  function bindDeclarative(root = document) {
    root.querySelectorAll("[data-gl-haptic]").forEach((el) => {
      if (el._glBoundHaptic) return;
      el._glBoundHaptic = true;
      el.addEventListener("click", () => haptics.play(el.dataset.glHaptic || "softPop"));
    });

    root.querySelectorAll(".gl-switch[data-gl-switch]").forEach((el) => {
      if (el._glBoundSwitch) return;
      el._glBoundSwitch = true;
      el.addEventListener("click", () => {
        const next = el.getAttribute("aria-checked") !== "true";
        el.setAttribute("aria-checked", String(next));
        haptics.play(next ? "toggleOn" : "toggleOff");
      });
    });

    root.querySelectorAll("[data-gl-toast]").forEach((el) => {
      if (el._glBoundToast) return;
      el._glBoundToast = true;
      el.addEventListener("click", () => toast(el.dataset.glToast));
    });
  }

  /* ------------------------------------------------------------------------ */
  /* 5. Tactile Color Engine — Real SVG RGB-Spectrum Refraction               */
  /*    Supports .tactile-bg-[#hex], .tactile-color-[#hex], .tactile-border-[#hex] */
  /* ------------------------------------------------------------------------ */

  const TC_HEX_RE = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
  const TC_BG_RE = /^tactile-bg-\[(#[0-9a-f]{3,6})\]$/i;
  const TC_COLOR_RE = /^tactile-(?:color|text)-\[(#[0-9a-f]{3,6})\]$/i;
  const TC_BORDER_RE = /^tactile-border-\[(#[0-9a-f]{3,6})\]$/i;

  const TC_CURATED = {
    "#1e88f5": { deep: "#0b47a8", a: "#00c8ff", b: "#3b4eff", c: "#69e8ff", caustic: "#e0f7ff", ink: "#ffffff" },
    "#1d6bf3": { deep: "#0c3f9e", a: "#00c2ff", b: "#5046f7", c: "#67e2ff", caustic: "#def5ff", ink: "#ffffff" },
    "#f20000": { deep: "#8c0020", a: "#ff661a", b: "#e8006e", c: "#ffae3d", caustic: "#ffe6d1", ink: "#ffffff" },
    "#7c3aed": { deep: "#3d1296", a: "#3888ff", b: "#e03ef0", c: "#a394ff", caustic: "#f2e8ff", ink: "#ffffff" },
    "#0d9f6e": { deep: "#045740", a: "#00e0b8", b: "#2ecc40", c: "#3ee8f5", caustic: "#dcfff4", ink: "#ffffff" },
    "#ea580c": { deep: "#8f2700", a: "#ffc11f", b: "#f72c64", c: "#ff9a52", caustic: "#fff0d6", ink: "#ffffff" },
  };

  let tcRefraction = 1;
  const tcUriCache = new Map();

  function tcNormHex(raw) {
    const m = String(raw || "").trim().match(TC_HEX_RE);
    if (!m) return null;
    let h = m[1].toLowerCase();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return "#" + h;
  }

  function tcRgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    if (max === min) return [0, 0, l * 100];
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h = 0;
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
    return [h * 360, s * 100, l * 100];
  }

  function tcLum(r, g, b) {
    const f = (c) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }

  const tcClamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const tcHsl = (h, s, l) => `hsl(${Math.round(((h % 360) + 360) % 360)} ${Math.round(tcClamp(s, 0, 100))}% ${Math.round(tcClamp(l, 0, 100))}%)`;
  const tcSetVar = (el, k, v) => { if (el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v); };
  const tcAddCls = (el, c) => { if (el.classList && !el.classList.contains(c)) el.classList.add(c); };

  function buildTactileColor(rawHex, isDark) {
    const hex = tcNormHex(rawHex);
    if (!hex) return null;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const [h, s, l] = tcRgbToHsl(r, g, b);
    const lum = tcLum(r, g, b);
    const cur = TC_CURATED[hex];
    const sat = s < 10 ? s : tcClamp(s + 16, 74, 100);
    const deep = (cur && cur.deep) || tcHsl(h + 14, tcClamp(sat, 62, 100), tcClamp(l - 22, 14, 42));
    const a = (cur && cur.a) || tcHsl(h - 32, sat, tcClamp(l + (lum > 0.52 ? -4 : 14), 38, 78));
    const bCol = (cur && cur.b) || tcHsl(h + 36, sat, tcClamp(l + (lum > 0.52 ? -8 : -4), 32, 68));
    const c = (cur && cur.c) || tcHsl(h - 48, tcClamp(sat, 68, 100), tcClamp(l + 18, 48, 86));
    const caustic = (cur && cur.caustic) || tcHsl(h - 18, tcClamp(sat * 0.75, 42, 95), tcClamp(l + 38, 84, 96));
    const ink = (cur && cur.ink) || (lum > 0.54 ? tcHsl(h, tcClamp(s * 0.55, 14, 48), 12) : "#ffffff");
    const textL = isDark ? tcClamp(l + 18, 60, 78) : tcClamp(l, 36, 52);
    const textSat = s < 10 ? s : tcClamp(s + 18, 78, 100);
    return {
      base: hex, deep, a, b: bCol, c, caustic, ink,
      textBase: isDark ? tcHsl(h, textSat, textL) : (cur ? hex : tcHsl(h, textSat, textL)),
      textDeep: isDark ? tcHsl(h + 12, textSat, tcClamp(textL - 22, 34, 58)) : deep,
      textA: isDark ? tcHsl(h - 30, textSat, tcClamp(textL + 10, 62, 86)) : a,
      textB: isDark ? tcHsl(h + 34, textSat, tcClamp(textL - 6, 46, 74)) : bCol,
      textC: isDark ? tcHsl(h - 46, textSat, tcClamp(textL + 14, 68, 90)) : c,
      textCaustic: isDark ? tcHsl(h - 12, 85, 95) : caustic,
    };
  }

  function buildTactileRawDataUri(rawHex, level = tcRefraction, isDark = false, forText = true, soft = false) {
    const t = buildTactileColor(rawHex, isDark);
    if (!t) return "";
    const step = Math.round(tcClamp(level, 0, 2) * 20) / 20;
    const key = `raw|${t.base}|${step}|${isDark ? 1 : 0}|${forText ? 1 : 0}|${soft ? 1 : 0}`;
    if (tcUriCache.has(key)) return tcUriCache.get(key);
    const base = forText ? t.textBase : t.base;
    const deep = forText ? t.textDeep : t.deep;
    const a = forText ? t.textA : t.a;
    const b = forText ? t.textB : t.b;
    const c = forText ? t.textC : t.c;
    const caustic = forText ? t.textCaustic : t.caustic;
    let svg;
    if (step <= 0.02) {
      svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice"><rect width="320" height="160" fill="${base}"/></svg>`;
    } else {
      const sR = Math.round(36 * step), sG = Math.round(20 * step), sB = Math.round(5 * step);
      const nBlur = (0.75 + 0.55 * Math.min(1.4, step)).toFixed(2);
      const postBlur = (0.35 + 0.35 * Math.min(1.4, step)).toFixed(2);
      const sat = (1.16 + step * 0.2).toFixed(2);
      const facetOp = tcClamp((soft ? 0.36 : 0.68) * Math.min(1.15, 0.45 + step * 0.55), 0.16, 0.92).toFixed(2);
      const veinOp = tcClamp((soft ? 0.34 : 0.62) * Math.min(1.2, 0.38 + step * 0.58), 0.14, 0.88).toFixed(2);
      const fluteOp = tcClamp((soft ? 0.14 : 0.26) * Math.min(1.1, 0.4 + step * 0.5), 0.06, 0.4).toFixed(2);
      svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${deep}"/><stop offset="48%" stop-color="${base}"/><stop offset="100%" stop-color="${b}"/></linearGradient><linearGradient id="fc" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="${a}" stop-opacity="0.95"/><stop offset="52%" stop-color="${c}" stop-opacity="0.72"/><stop offset="100%" stop-color="${caustic}" stop-opacity="0.9"/></linearGradient><linearGradient id="cs" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="${caustic}" stop-opacity="0"/><stop offset="32%" stop-color="${caustic}" stop-opacity="0.95"/><stop offset="68%" stop-color="${c}" stop-opacity="0.88"/><stop offset="100%" stop-color="${caustic}" stop-opacity="0"/></linearGradient><filter id="rf" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.016 0.032" numOctaves="2" seed="31" result="n"/><feGaussianBlur in="n" stdDeviation="${nBlur}" result="ns"/><feDisplacementMap in="SourceGraphic" in2="ns" scale="${sR}" xChannelSelector="R" yChannelSelector="G" result="dR"/><feDisplacementMap in="SourceGraphic" in2="ns" scale="${sG}" xChannelSelector="R" yChannelSelector="G" result="dG"/><feDisplacementMap in="SourceGraphic" in2="ns" scale="${sB}" xChannelSelector="R" yChannelSelector="G" result="dB"/><feColorMatrix in="dR" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r"/><feColorMatrix in="dG" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g"/><feColorMatrix in="dB" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="bl"/><feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="bl" mode="screen" result="rgb"/><feGaussianBlur in="rgb" stdDeviation="${postBlur}"/><feColorMatrix type="saturate" values="${sat}"/></filter></defs><rect width="320" height="160" fill="${base}"/><g filter="url(#rf)"><rect x="-51" y="-35" width="422" height="230" fill="url(#bg)"/><polygon points="-10,175 118,-20 176,-20 62,175" fill="${deep}" opacity="${facetOp}"/><polygon points="56,175 162,-20 226,-20 128,175" fill="url(#fc)" opacity="${facetOp}"/><polygon points="160,175 266,-20 336,-20 232,175" fill="${a}" opacity="${facetOp}"/><polygon points="216,175 304,-20 350,-20 274,175" fill="${deep}" opacity="${(Number(facetOp) * 0.85).toFixed(2)}"/><g opacity="${fluteOp}" fill="none" stroke="${caustic}" stroke-width="2.6"><line x1="24" y1="-18" x2="-4" y2="178"/><line x1="64" y1="-18" x2="36" y2="178"/><line x1="108" y1="-18" x2="80" y2="178"/><line x1="154" y1="-18" x2="126" y2="178"/><line x1="202" y1="-18" x2="174" y2="178"/><line x1="248" y1="-18" x2="220" y2="178"/><line x1="292" y1="-18" x2="264" y2="178"/></g><g opacity="${veinOp}" fill="none" stroke-linecap="round"><path d="M -18 116 C 62 28, 138 148, 226 44 S 302 72, 342 18" stroke="url(#cs)" stroke-width="6.5"/><path d="M -10 52 C 72 132, 156 12, 254 112 S 312 88, 344 138" stroke="${caustic}" stroke-width="3.2" opacity="0.9"/><path d="M -14 148 C 94 84, 192 158, 340 56" stroke="${c}" stroke-width="4.8" opacity="0.86"/><path d="M 20 -14 C 98 74, 188 -4, 286 168" stroke="${deep}" stroke-width="7.0" opacity="0.48"/></g></g></svg>`;
    }
    const rawUri = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    if (tcUriCache.size > 120) tcUriCache.clear();
    tcUriCache.set(key, rawUri);
    return rawUri;
  }

  function buildTactileSvgDataUri(rawHex, level = tcRefraction, isDark = false, forText = true) {
    const raw = buildTactileRawDataUri(rawHex, level, isDark, forText, false);
    return raw ? `url("${raw}")` : "none";
  }

  function tcSeedHex() {
    const h = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--gl-seed-h")) || 230;
    if (h >= 120 && h < 195) return "#0d9f6e";
    if (h > 255 && h <= 315) return "#7c3aed";
    if (h >= 0 && h < 55) return "#ea580c";
    return "#1e88f5";
  }

  function tcUpdatePresets(level, isDark) {
    const root = document.documentElement;
    const p = tcSeedHex();
    tcSetVar(root, "--tc-img-primary", buildTactileSvgDataUri(p, level, isDark, true));
    tcSetVar(root, "--tc-img-blue", buildTactileSvgDataUri("#1e88f5", level, isDark, true));
    tcSetVar(root, "--tc-img-green", buildTactileSvgDataUri("#0d9f6e", level, isDark, true));
    tcSetVar(root, "--tc-img-violet", buildTactileSvgDataUri("#7c3aed", level, isDark, true));
    tcSetVar(root, "--tc-img-coral", buildTactileSvgDataUri("#ea580c", level, isDark, true));
    tcSetVar(root, "--tc-img-crimson", buildTactileSvgDataUri("#f20000", level, isDark, true));
    tcSetVar(root, "--tc-border-img-default", buildTactileSvgDataUri(p, level, isDark, false));
    tcSetVar(root, "--tc-bg-blue", buildTactileSvgDataUri("#60a5fa", level, isDark, false));
    tcSetVar(root, "--tc-bg-blue-vivid", buildTactileSvgDataUri("#1e88f5", level, isDark, false));
    tcSetVar(root, "--tc-bg-green", buildTactileSvgDataUri("#0d9f6e", level, isDark, false));
    tcSetVar(root, "--tc-bg-violet", buildTactileSvgDataUri("#7c3aed", level, isDark, false));
    tcSetVar(root, "--tc-bg-coral", buildTactileSvgDataUri("#ea580c", level, isDark, false));
    tcSetVar(root, "--tc-bg-crimson", buildTactileSvgDataUri("#f20000", level, isDark, false));
  }

  function hydrateTactileColorEl(el, isDark) {
    if (!el || el.nodeType !== 1 || !el.style) return;
    let bgHex = el.dataset && el.dataset.tactileBg;
    let colHex = el.dataset && el.dataset.tactileColor;
    let bdHex = el.dataset && el.dataset.tactileBorder;
    if (el.classList) {
      el.classList.forEach((cls) => {
        const mb = cls.match(TC_BG_RE);
        if (mb) bgHex = mb[1];
        const mc = cls.match(TC_COLOR_RE);
        if (mc) colHex = mc[1];
        const md = cls.match(TC_BORDER_RE);
        if (md) bdHex = md[1];
      });
    }
    if (bgHex) {
      const t = buildTactileColor(bgHex, isDark);
      if (t) {
        tcAddCls(el, "gl-tactile-bg");
        tcSetVar(el, "--tc-base", t.base);
        tcSetVar(el, "--tc-a", t.a);
        tcSetVar(el, "--tc-b", t.b);
        tcSetVar(el, "--tc-c", t.c);
        tcSetVar(el, "--tc-ink", t.ink);
        tcSetVar(el, "--tc-bg-img", buildTactileSvgDataUri(t.base, tcRefraction, isDark, false));
      }
    }
    if (colHex) {
      const t = buildTactileColor(colHex, isDark);
      if (t) {
        tcAddCls(el, "gl-tactile-color");
        tcSetVar(el, "--tc-text-base", t.textBase);
        tcSetVar(el, "--tc-text-a", t.textA);
        tcSetVar(el, "--tc-text-b", t.textB);
        tcSetVar(el, "--tc-text-c", t.textC);
        tcSetVar(el, "--tc-text-img", buildTactileSvgDataUri(t.base, tcRefraction, isDark, true));
      }
    }
    if (bdHex) {
      const t = buildTactileColor(bdHex, isDark);
      if (t) {
        tcAddCls(el, "gl-tactile-border");
        tcSetVar(el, "--tc-border-img", buildTactileSvgDataUri(t.base, tcRefraction, isDark, false));
      }
    }
  }

  function tcIsDark() {
    return document.documentElement.classList.contains("dark") || document.documentElement.classList.contains("gl-dark");
  }

  function hydrateTactileColors(root = document) {
    if (typeof document === "undefined") return;
    const isDark = tcIsDark();
    if (root.nodeType === 1) hydrateTactileColorEl(root, isDark);
    root.querySelectorAll && root.querySelectorAll('[class*="tactile-bg-["], [class*="tactile-color-["], [class*="tactile-text-["], [class*="tactile-border-["], [data-tactile-bg], [data-tactile-color], [data-tactile-border]').forEach((el) => hydrateTactileColorEl(el, isDark));
  }

  function getTactileRefraction() {
    return tcRefraction;
  }

  function setTactileRefraction(level = 1) {
    if (typeof document === "undefined") return;
    const v = tcClamp(Number(level) || 0, 0, 2);
    tcRefraction = v;
    const root = document.documentElement;
    const isDark = tcIsDark();
    tcSetVar(root, "--tc-refract", v.toFixed(2));
    tcSetVar(root, "--tc-blur", `${(v * 0.5).toFixed(2)}px`);
    tcSetVar(root, "--tc-sat", (1 + v * 0.14).toFixed(2));
    tcSetVar(root, "--tc-text-sat", (1 + v * 0.12).toFixed(2));
    tcSetVar(root, "--tc-mesh-alpha", tcClamp(v, 0, 1).toFixed(2));
    tcUpdatePresets(v, isDark);
    hydrateTactileColors(document);

    const chroma = document.getElementById("gl-refract-chroma");
    if (chroma) {
      const maps = chroma.querySelectorAll("feDisplacementMap");
      if (maps[0]) maps[0].setAttribute("scale", String(Math.round(36 * v)));
      if (maps[1]) maps[1].setAttribute("scale", String(Math.round(20 * v)));
      if (maps[2]) maps[2].setAttribute("scale", String(Math.round(5 * v)));
      const blurs = chroma.querySelectorAll("feGaussianBlur");
      if (blurs[0]) blurs[0].setAttribute("stdDeviation", (0.75 + 0.55 * Math.min(1.4, v)).toFixed(2));
      if (blurs[1]) blurs[1].setAttribute("stdDeviation", (0.35 + 0.35 * Math.min(1.4, v)).toFixed(2));
    }
    const lens = document.getElementById("gl-refract-color-lens");
    if (lens) {
      const map = lens.querySelector("feDisplacementMap");
      if (map) map.setAttribute("scale", String(Math.round(32 * v)));
    }
    if (typeof window !== "undefined" && typeof CustomEvent === "function") {
      window.dispatchEvent(new CustomEvent("tactile-refraction-change", { detail: v }));
    }
  }

  function startTactileColorObserver() {
    if (typeof document === "undefined" || typeof MutationObserver === "undefined") return;
    let lastDark = tcIsDark();
    tcUpdatePresets(tcRefraction, lastDark);
    hydrateTactileColors(document);
    const mo = new MutationObserver((muts) => {
      const dark = tcIsDark();
      muts.forEach((m) => {
        if (m.type === "attributes" && m.target === document.documentElement) {
          if (dark !== lastDark) {
            lastDark = dark;
            tcUpdatePresets(tcRefraction, dark);
            hydrateTactileColors(document);
          }
        } else if (m.type === "attributes" && m.target.nodeType === 1) {
          hydrateTactileColorEl(m.target, dark);
        } else if (m.type === "childList") {
          m.addedNodes.forEach((n) => n.nodeType === 1 && hydrateTactileColors(n));
        }
      });
    });
    mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "data-tactile-bg", "data-tactile-color", "data-tactile-border"] });
  }

  const sheet = createSheetEngine();

  function enhanceRange(inputEl, opts = {}) {
    if (!inputEl || inputEl.tagName !== "INPUT" || inputEl.type !== "range") return () => {};
    if (inputEl._glRangeCleanup) return inputEl._glRangeCleanup;
    const hex = opts.hex || inputEl.dataset.glColor || "#1e88f5";
    const thumb = opts.thumb || inputEl.dataset.glThumb || "line";
    const shapeSet = opts.shapes || ["clover4", "cookie9", "softBurst", "diamond", "sunny"];
    const thumbSize = Number(opts.thumbSize || inputEl.dataset.glThumbSize || 20);
    const amp = Number(opts.amplitude ?? inputEl.dataset.glAmplitude ?? 0);
    const wavelength = Number(opts.wavelength || 28);
    const sw = Number(opts.strokeWidth || 4);

    const wrap = document.createElement("div");
    wrap.className = "gl-range-wrap";
    const svgH = Math.max(26, thumb === "line" ? 26 : thumbSize + 8);
    wrap.style.height = svgH + "px";
    inputEl.parentNode && inputEl.parentNode.insertBefore(wrap, inputEl);
    wrap.appendChild(inputEl);

    const maskId = "gl-rng-" + Math.random().toString(36).slice(2, 9);
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("aria-hidden", "true");
    wrap.insertBefore(svg, inputEl);

    const draw = () => {
      const w = Math.max(80, wrap.clientWidth || 240);
      const cy = svgH / 2;
      const min = Number(inputEl.min || 0);
      const max = Number(inputEl.max || 100);
      const val = Number(inputEl.value || 0);
      const p = tcClamp((val - min) / ((max - min) || 1), 0, 1);
      const isShape = thumb !== "line";
      const padX = isShape ? thumbSize * 0.5 : 2.5;
      const ax = padX + p * Math.max(1, w - padX * 2);
      const waveEnd = Math.max(0, ax - padX - 3.3);
      const trackStart = Math.min(w, ax + padX + 5);
      const rawUri = buildTactileRawDataUri(hex, tcRefraction, tcIsDark(), false, false);
      const activeD = waveEnd > 4 ? wavyPath(waveEnd, cy, amp, wavelength, 0, 2.5) : "";

      let thumbMarkup = "";
      if (isShape) {
        const idx = thumb === "morph" ? Math.min(shapeSet.length - 1, Math.floor(p * shapeSet.length)) : 0;
        const shapeName = thumb === "morph" ? shapeSet[idx] : thumb;
        const d = SHAPE_PATHS[shapeName] || SHAPE_PATHS.cookie9;
        const angle = thumb === "morph" ? (p * 270).toFixed(1) : "0";
        const sc = (thumbSize / 100).toFixed(4);
        thumbMarkup = `<path d="${d}" transform="translate(${(ax - thumbSize / 2).toFixed(1)}, ${(cy - thumbSize / 2).toFixed(1)}) scale(${sc}) rotate(${angle} 50 50)" fill="#fff"/>`;
      } else {
        thumbMarkup = `<rect x="${Math.max(0, Math.min(w - 5, ax - 2.5)).toFixed(1)}" y="${(cy - 10).toFixed(1)}" width="5" height="20" rx="2.5" fill="#fff"/>`;
      }

      svg.setAttribute("viewBox", `0 0 ${w} ${svgH}`);
      svg.innerHTML = [
        trackStart < w - 2 ? `<line x1="${trackStart.toFixed(1)}" y1="${cy}" x2="${(w - sw * 0.5).toFixed(1)}" y2="${cy}" stroke="rgba(128,134,152,0.28)" stroke-width="${sw}" stroke-linecap="round"/>` : "",
        `<defs><mask id="${maskId}">`,
        activeD ? `<path d="${activeD}" fill="none" stroke="#fff" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>` : "",
        p < 0.96 ? `<circle cx="${(w - sw * 0.6).toFixed(1)}" cy="${cy}" r="${(sw * 0.55).toFixed(1)}" fill="#fff"/>` : "",
        thumbMarkup,
        `</mask></defs>`,
        `<g mask="url(#${maskId})"><image href="${rawUri}" x="-6" y="-6" width="${w + 12}" height="${svgH + 12}" preserveAspectRatio="xMidYMid slice"/></g>`,
      ].join("");
    };

    const onInput = () => draw();
    const onRefract = () => draw();
    inputEl.addEventListener("input", onInput);
    window.addEventListener("tactile-refraction-change", onRefract);
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(draw) : null;
    if (ro) ro.observe(wrap);
    draw();

    const cleanup = () => {
      inputEl.removeEventListener("input", onInput);
      window.removeEventListener("tactile-refraction-change", onRefract);
      if (ro) ro.disconnect();
      delete inputEl._glRangeCleanup;
    };
    inputEl._glRangeCleanup = cleanup;
    return cleanup;
  }

  function bindRanges(root = document) {
    if (!root.querySelectorAll) return;
    root.querySelectorAll('input[type="range"][data-gl-thumb]').forEach((el) => enhanceRange(el));
  }

  function init() {
    ensureFilters();
    bindDeclarative();
    startTactileColorObserver();
    bindRanges();
  }

  function shouldIgnoreSheetTrigger(target) {
    if (!target || typeof target.closest !== "function") return false;
    return !!target.closest('[data-no-sheet], button, a, input, select, textarea, [role="slider"], [role="switch"]');
  }

  function clampMenu(anchorEl, menuEl, preferredSide = "above", margin = 12) {
    if (!anchorEl || !menuEl) return;
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;
    const a = anchorEl.getBoundingClientRect();
    const m = menuEl.getBoundingClientRect();
    const w = Math.max(176, m.width);
    const h = Math.max(48, m.height);

    let left = a.right - w;
    if (left < margin) left = a.left;
    left = Math.max(margin, Math.min(left, vw - w - margin));

    let top = preferredSide === "above" ? a.top - h - 10 : a.bottom + 10;
    if (preferredSide === "above" && top < margin) top = a.bottom + 10;
    else if (preferredSide === "below" && top + h > vh - margin) top = a.top - h - 10;
    top = Math.max(margin, Math.min(top, vh - h - margin));

    menuEl.style.position = "fixed";
    menuEl.style.left = `${Math.round(left)}px`;
    menuEl.style.top = `${Math.round(top)}px`;
    menuEl.style.maxWidth = `calc(100vw - ${margin * 2}px)`;
  }

  function wavyPath(width, centerY, amplitude = 3.5, wavelength = 32, phaseRad = 0, stepPx = 2.5) {
    if (width <= 1) return "";
    if (amplitude <= 0.08) return `M 0 ${centerY.toFixed(2)} L ${width.toFixed(2)} ${centerY.toFixed(2)}`;
    const freq = (Math.PI * 2) / Math.max(12, wavelength);
    let d = "";
    for (let x = 0; x <= width; x += stepPx) {
      const taper = Math.min(1, x / 10, (width - x) / 10);
      const y = centerY + Math.sin(x * freq - phaseRad) * amplitude * Math.max(0.25, taper);
      d += x === 0 ? `M ${x.toFixed(2)} ${y.toFixed(2)}` : ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
    }
    return d;
  }

  const LOADER_SEQUENCE = ["softBurst", "cookie9", "pentagon", "pill", "sunny", "cookie4", "oval"];

  const TactileGlass = {
    init,
    ensureFilters,
    haptics,
    sheet,
    toast,
    animateWave,
    shouldIgnoreSheetTrigger,
    clampMenu,
    wavyPath,
    enhanceRange,
    getTactileRefraction,
    setTactileRefraction,
    hydrateTactileColors,
    buildTactileColor,
    buildTactileRawDataUri,
    buildTactileSvgDataUri,
    loaderSequence: LOADER_SEQUENCE,
    shapes: SHAPE_PATHS,
    presets: FILTER_PRESETS,
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }

  global.TactileGlass = TactileGlass;
  global.TactileHaptics = haptics;
})(typeof window !== "undefined" ? window : globalThis);
