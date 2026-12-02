/*!
 * ANEZ Psikolojik Danışmanlık Merkezi — Cohesive Cinema & Editorial Interaction Engine
 * Purpose-built motion choreography:
 *   1. Real-Time WebGL Diagonal Fluted-Glass Prism Refraction Hero (Function Health × AnimatedWebs Cinema)
 *   2. Adaptive Hide-on-Down / Show-on-Up Masthead (Mistfold Retreat choreography)
 *   3. Scroll-Driven Optical Photography Parallax & Staggered Editorial Unmask (Casa Altea)
 *   4. Interactive 6-Domain Terracotta Therapy Compass Bento
 *   5. Drag-Snap Horizontal Photographic Showcase (Superpower gallery)
 *   6. Working 2-Step Interactive Personal Care Planner (Destek Alanı × Şube/Online)
 *   7. Clean 3-Column Client Stories Pager (synced quotes + room photography)
 *   8. Subtle Concentric Orbital Rings & Sunlit Motes Closing Sanctuary Canvas
 */
(function () {
  "use strict";

  var prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isCoarse =
    window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /* ========================================================================
     1. REAL-TIME WEBGL FLUTED-GLASS PRISM REFRACTION HERO
     Refracts the 35mm Portra editorial portrait through subtle diagonal
     architectural fluted glass ribs on the left/center while keeping the
     sunlit portrait crisp on the right + subtle warm dust motes.
     ======================================================================== */
  (function initPrismHero() {
    var canvas = document.getElementById("aw-prism-canvas");
    var hero = document.querySelector(".an-hero");
    if (!canvas || !hero) return;

    var imgSrc = canvas.getAttribute("data-src") || "assets/images/editorial/hero-cinematic.webp";
    if (prefersReduced) {
      canvas.style.display = "none";
      return;
    }

    var gl =
      canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "high-performance" }) ||
      canvas.getContext("experimental-webgl", { alpha: true, antialias: false });
    if (!gl) {
      canvas.style.display = "none";
      return;
    }

    var vertSrc =
      "attribute vec2 a_pos;" +
      "varying vec2 v_uv;" +
      "void main(){" +
      "  v_uv = a_pos * 0.5 + 0.5;" +
      "  v_uv.y = 1.0 - v_uv.y;" +
      "  gl_Position = vec4(a_pos, 0.0, 1.0);" +
      "}";

    var fragSrc =
      "precision highp float;" +
      "varying vec2 v_uv;" +
      "uniform sampler2D u_tex;" +
      "uniform vec2 u_res;" +
      "uniform vec2 u_imgRes;" +
      "uniform vec2 u_mouse;" +
      "uniform float u_time;" +
      "uniform float u_scroll;" +
      "vec2 coverUv(vec2 uv, vec2 res, vec2 imgRes){" +
      "  float sr = res.x / max(res.y, 1.0);" +
      "  float ir = imgRes.x / max(imgRes.y, 1.0);" +
      "  vec2 s = sr > ir ? vec2(1.0, ir / sr) : vec2(sr / ir, 1.0);" +
      "  vec2 outUv = (uv - 0.5) * s + 0.5;" +
      "  /* Bias slightly right on narrow screens to keep subject framed */" +
      "  float narrowBias = clamp((1.25 - sr) * 0.14, 0.0, 0.14);" +
      "  outUv.x = clamp(outUv.x + narrowBias, 0.0, 1.0);" +
      "  return outUv;" +
      "}" +
      "void main(){" +
      "  vec2 uv = coverUv(v_uv, u_res, u_imgRes);" +
      "  /* Gentle optical zoom + subtle scroll drift */" +
      "  float z = 1.0 + u_scroll * 0.055;" +
      "  uv = (uv - 0.5) / z + 0.5 + vec2(0.0, u_scroll * 0.025);" +
      "  /* Diagonal architectural fluted glass bands (Function Health signature) */" +
      "  float diag = v_uv.x * 1.18 + v_uv.y * 0.34;" +
      "  float ribFreq = mix(11.0, 16.0, smoothstep(640.0, 1440.0, u_res.x));" +
      "  float phase = diag * ribFreq - u_time * 0.18 - u_mouse.x * 1.35;" +
      "  float flute = sin(phase);" +
      "  float fluteSharp = pow(abs(flute), 1.35) * sign(flute);" +
      "  /* Strongest architectural glass ribs across left/center, gently opening clear over the right portrait */" +
      "  float glassMask = smoothstep(0.92, 0.24, v_uv.x) * 0.88 + 0.12;" +
      "  /* Subtle pointer breathing distortion */" +
      "  vec2 toM = v_uv - u_mouse;" +
      "  float mDist = length(toM * vec2(u_res.x / max(u_res.y, 1.0), 1.0));" +
      "  float mGlow = exp(-mDist * 3.2) * 0.011;" +
      "  float disp = (fluteSharp * 0.0115 * glassMask) + mGlow * sin(phase * 1.5);" +
      "  vec2 rUv = clamp(uv + vec2(disp * 1.18, disp * 0.18), 0.002, 0.998);" +
      "  vec2 gUv = clamp(uv + vec2(disp * 0.92, disp * 0.12), 0.002, 0.998);" +
      "  vec2 bUv = clamp(uv + vec2(disp * 0.68, disp * 0.06), 0.002, 0.998);" +
      "  vec3 col;" +
      "  col.r = texture2D(u_tex, rUv).r;" +
      "  col.g = texture2D(u_tex, gUv).g;" +
      "  col.b = texture2D(u_tex, bUv).b;" +
      "  /* Warm golden-hour specular caustics along glass rib ridges */" +
      "  float ridge = smoothstep(0.76, 0.99, abs(sin(phase * 0.5 + 0.4)));" +
      "  float caustic = ridge * glassMask * 0.095;" +
      "  col += vec3(1.0, 0.86, 0.68) * caustic;" +
      "  /* Warm architectural film contrast & subtle left-bottom readability shadow */" +
      "  float leftDark = smoothstep(0.66, 0.02, v_uv.x) * 0.34;" +
      "  float botDark = smoothstep(0.45, 1.0, v_uv.y) * 0.40;" +
      "  float topDark = smoothstep(0.24, 0.0, v_uv.y) * 0.24;" +
      "  col *= (1.0 - max(leftDark, botDark) - topDark * 0.5);" +
      "  /* Subtle golden pointer warmth */" +
      "  col += vec3(0.95, 0.72, 0.50) * exp(-mDist * 2.8) * 0.055;" +
      "  gl_FragColor = vec4(col, 1.0);" +
      "}";

    function compile(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    }

    var vs = compile(gl.VERTEX_SHADER, vertSrc);
    var fs = compile(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) {
      canvas.style.display = "none";
      return;
    }
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      canvas.style.display = "none";
      return;
    }
    gl.useProgram(prog);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    var posLoc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    var uRes = gl.getUniformLocation(prog, "u_res");
    var uImgRes = gl.getUniformLocation(prog, "u_imgRes");
    var uMouse = gl.getUniformLocation(prog, "u_mouse");
    var uTime = gl.getUniformLocation(prog, "u_time");
    var uScroll = gl.getUniformLocation(prog, "u_scroll");

    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    var imgReady = false;
    var imgW = 1376;
    var imgH = 768;
    var img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = function () {
      imgW = img.naturalWidth || 1376;
      imgH = img.naturalHeight || 768;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      imgReady = true;
      canvas.classList.add("is-ready");
    };
    img.src = imgSrc;

    var curMx = 0.55;
    var curMy = 0.48;
    var tgtMx = 0.55;
    var tgtMy = 0.48;
    var visible = true;
    var startT = performance.now();

    function resize() {
      var rect = hero.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      var w = Math.max(1, Math.round(rect.width * dpr));
      var h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    }

    if (!isCoarse) {
      hero.addEventListener(
        "pointermove",
        function (e) {
          var rect = hero.getBoundingClientRect();
          tgtMx = clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1);
          tgtMy = clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0, 1);
        },
        { passive: true }
      );
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          visible = entries[0] ? entries[0].isIntersecting : true;
        },
        { rootMargin: "120px 0px" }
      );
      io.observe(hero);
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });

    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible || !imgReady) return;
      curMx = lerp(curMx, tgtMx, 0.055);
      curMy = lerp(curMy, tgtMy, 0.055);
      var t = (now - startT) * 0.001;
      var sc = clamp((window.scrollY || 0) / Math.max(1, hero.offsetHeight), 0, 1.2);

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uImgRes, imgW, imgH);
      gl.uniform2f(uMouse, curMx, curMy);
      gl.uniform1f(uTime, t);
      gl.uniform1f(uScroll, sc);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    requestAnimationFrame(frame);
  })();

  /* ========================================================================
     1B. ANIMATEDWEBS PRO LIQUID GLASS DYNAMIC ISLAND + SPRING PROXIMITY DOCK
     Adapted directly from AnimatedWebs Pro topDockController.ts (Hooke's law
     proximity spring physics + morphing Dynamic Island concierge sheet)
     ======================================================================== */
  (function initLiquidGlassIsland() {
    var header = document.getElementById("ky-header");
    var island = document.getElementById("an-island");
    if (!island) return;

    var toggleBtn = island.querySelector("[data-island-toggle]");
    var closeBtn = island.querySelector("[data-island-close]");
    var panel = document.getElementById("an-island-panel");
    var dockRoot = island.querySelector("[data-top-dock]");

    /* 1. Pointer specular spotlight on Liquid Glass surface */
    if (!isCoarse && !prefersReduced) {
      island.addEventListener(
        "pointermove",
        function (e) {
          var r = island.getBoundingClientRect();
          var px = clamp(((e.clientX - r.left) / Math.max(1, r.width)) * 100, 0, 100);
          var py = clamp(((e.clientY - r.top) / Math.max(1, r.height)) * 100, 0, 100);
          island.style.setProperty("--ix", px.toFixed(1) + "%");
          island.style.setProperty("--iy", py.toFixed(1) + "%");
        },
        { passive: true }
      );
    }

    /* 2. Synchronized Mechanical Split-Flap Istanbul Clock (Top Bar C + Unified Scrolled Sticky C) */
    var flapGroups = Array.from(document.querySelectorAll("[data-flap-clock]"));
    var shortEls = Array.from(document.querySelectorAll("[data-live-short]"));
    var prevDigits = "";

    function flipTiles(forceFlip) {
      try {
        var now = new Date();
        var hhmm = now.toLocaleTimeString("tr-TR", {
          timeZone: "Europe/Istanbul",
          hour: "2-digit",
          minute: "2-digit",
        });
        var digits = hhmm.replace(/\D/g, "").slice(0, 4);
        if (digits.length < 4) digits = "0900";
        var changed = digits !== prevDigits;

        flapGroups.forEach(function (grp) {
          var tiles = grp.querySelectorAll("[data-flap-d]");
          tiles.forEach(function (tile, idx) {
            var ch = digits.charAt(idx) || "0";
            var prevCh = prevDigits.charAt(idx);
            tile.textContent = ch;
            if (!prefersReduced && (forceFlip || (changed && prevDigits && ch !== prevCh))) {
              tile.classList.remove("is-flipping");
              void tile.offsetWidth;
              window.setTimeout(function () {
                tile.classList.add("is-flipping");
              }, idx * 55);
            }
          });
        });
        prevDigits = digits;

        if (shortEls.length) {
          var trDate = new Date(now.toLocaleString("en-US", { timeZone: "Europe/Istanbul" }));
          var isSun = trDate.getDay() === 0;
          var mins = trDate.getHours() * 60 + trDate.getMinutes();
          var open = mins >= (isSun ? 600 : 540) && mins < (isSun ? 1140 : 1260);
          var txt = open ? "Şu an açık" : "09:00'da açılır";
          shortEls.forEach(function (el) {
            el.textContent = txt;
          });
        }
      } catch (_e) {}
    }
    flipTiles(true);
    setInterval(function () {
      flipTiles(false);
    }, 15000);
    window.__anezFlipClock = function () {
      flipTiles(true);
    };

    /* 3. Dynamic Island Morph Toggle (Desktop & Mobile) */
    function setIslandOpen(open) {
      island.classList.toggle("is-open", open);
      if (header) header.classList.toggle("has-island-open", open);
      if (toggleBtn) toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (panel) panel.setAttribute("aria-hidden", open ? "false" : "true");
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        setIslandOpen(!island.classList.contains("is-open"));
      });
    }
    var quickBtn = document.querySelector("[data-island-quick]");
    if (quickBtn) {
      quickBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setIslandOpen(!island.classList.contains("is-open"));
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        setIslandOpen(false);
      });
    }
    document.addEventListener("click", function (e) {
      if (island.classList.contains("is-open") && !island.contains(e.target)) {
        setIslandOpen(false);
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && island.classList.contains("is-open")) {
        setIslandOpen(false);
      }
    });

    /* 4. AnimatedWebs Pro topDockController.ts Spring Proximity Physics */
    if (!dockRoot || isCoarse || prefersReduced) return;
    var dockEls = Array.from(dockRoot.querySelectorAll("[data-dock-item]"));
    if (!dockEls.length) return;

    var states = dockEls.map(function (el) {
      return { el: el, value: 0, vel: 0, target: 0 };
    });
    var dirty = false;
    var rafId = 0;

    function tickSpring() {
      rafId = 0;
      if (!dirty) return;
      var moving = false;
      for (var i = 0; i < states.length; i++) {
        var s = states[i];
        s.vel += (s.target - s.value) * 0.2;
        s.vel *= 0.72;
        s.value += s.vel;
        if (Math.abs(s.target - s.value) < 0.002 && Math.abs(s.vel) < 0.002) {
          s.value = s.target;
          s.vel = 0;
        } else {
          moving = true;
        }
        var v = clamp(s.value, 0, 1.06);
        var sc = 1 + v * 0.065;
        var ty = v * 2.4;
        s.el.style.transform =
          v > 0.002 ? "translateY(" + ty.toFixed(2) + "px) scale(" + sc.toFixed(4) + ")" : "";
      }
      if (moving) {
        rafId = requestAnimationFrame(tickSpring);
      } else {
        dirty = false;
      }
    }

    function wake() {
      dirty = true;
      if (!rafId) rafId = requestAnimationFrame(tickSpring);
    }

    dockRoot.addEventListener(
      "pointermove",
      function (e) {
        if (window.innerWidth <= 720) return;
        for (var i = 0; i < states.length; i++) {
          var rect = states[i].el.getBoundingClientRect();
          if (rect.width === 0) continue;
          var cx = rect.left + rect.width * 0.5;
          var prox = clamp(1 - Math.abs(e.clientX - cx) / 138, 0, 1);
          var inf = prox * prox * (3 - 2 * prox);
          states[i].target = inf;
          states[i].el.dataset.dockNear = inf > 0.14 ? "true" : "false";
        }
        wake();
      },
      { passive: true }
    );

    dockRoot.addEventListener("pointerleave", function () {
      for (var i = 0; i < states.length; i++) {
        states[i].target = 0;
        states[i].el.dataset.dockNear = "false";
      }
      wake();
    });
  })();

  /* ========================================================================
     1C. ELASTIC LIQUID GLASS NAV GLIDER & SCROLL READING PROGRESS THREAD
     ======================================================================== */
  (function initNavGliderAndProgress() {
    var nav = document.getElementById("an-nav-track");
    var glider = document.getElementById("an-nav-glider");
    var progBar = document.getElementById("an-nav-progress");

    if (nav && glider) {
      var links = Array.from(nav.querySelectorAll(".ky-nav-link"));
      var activeLink = nav.querySelector(".ky-nav-link.is-active") || null;

      function snapTo(el) {
        if (!el || nav.offsetWidth === 0) {
          glider.classList.remove("is-visible");
          return;
        }
        var nRect = nav.getBoundingClientRect();
        var eRect = el.getBoundingClientRect();
        glider.style.width = eRect.width.toFixed(1) + "px";
        glider.style.transform =
          "translate3d(" + (eRect.left - nRect.left).toFixed(1) + "px, -50%, 0)";
        glider.classList.add("is-visible");
      }

      links.forEach(function (lnk) {
        lnk.addEventListener("mouseenter", function () {
          snapTo(lnk);
        });
        lnk.addEventListener("focus", function () {
          snapTo(lnk);
        });
      });

      nav.addEventListener("mouseleave", function () {
        snapTo(activeLink);
      });

      window.addEventListener(
        "resize",
        function () {
          snapTo(activeLink);
        },
        { passive: true }
      );
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
          snapTo(activeLink);
        });
      }
      snapTo(activeLink);
    }

    if (progBar) {
      var pTick = false;
      function syncProg() {
        pTick = false;
        var docH =
          Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) -
          (window.innerHeight || 900);
        var pct = docH > 0 ? clamp((window.scrollY || 0) / docH, 0, 1) : 0;
        progBar.style.transform = "scaleX(" + pct.toFixed(4) + ")";
      }
      window.addEventListener(
        "scroll",
        function () {
          if (!pTick) {
            pTick = true;
            requestAnimationFrame(syncProg);
          }
        },
        { passive: true }
      );
      syncProg();
    }
  })();

  /* ========================================================================
     2. ADAPTIVE MASTHEAD (TRANSPARENT OVER HERO -> ALABASTER + SMART HIDE)
     ======================================================================== */
  (function initAdaptiveHeader() {
    var header = document.getElementById("ky-header");
    if (!header) return;
    var hero = document.querySelector(".an-hero");
    var lastY = window.scrollY || 0;
    var ticking = false;

    var wasScrolled = false;

    function update() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      if (hero) {
        var threshold = Math.max(120, hero.offsetHeight - 96);
        var overHero = y < threshold;
        header.classList.toggle("is-on-dark", overHero);
        header.classList.toggle("is-on-paper", !overHero);
      } else {
        header.classList.remove("is-on-dark");
        header.classList.add("is-on-paper");
      }

      var nowScrolled = y > 28;
      header.classList.toggle("is-scrolled", nowScrolled);
      header.classList.remove("is-hidden");

      if (nowScrolled && !wasScrolled && typeof window.__anezFlipClock === "function") {
        window.__anezFlipClock();
      }
      wasScrolled = nowScrolled;
      lastY = y;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", update, { passive: true });
    update();
  })();

  /* ========================================================================
     3. SCROLL-DRIVEN OPTICAL PHOTOGRAPHY PARALLAX & EDITORIAL UNMASK
     ======================================================================== */
  (function initEditorialMotion() {
    var reveals = Array.from(document.querySelectorAll("[data-reveal]"));
    function checkReveals() {
      var vh = window.innerHeight || 900;
      for (var i = 0; i < reveals.length; i++) {
        var el = reveals[i];
        if (el.classList.contains("is-in")) continue;
        var r = el.getBoundingClientRect();
        if (r.top < vh + 160 && r.bottom > -120) {
          el.classList.add("is-in");
        }
      }
    }
    if (reveals.length) {
      if ("IntersectionObserver" in window && !prefersReduced) {
        var io = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (en) {
              if (en.isIntersecting) {
                en.target.classList.add("is-in");
                io.unobserve(en.target);
              }
            });
          },
          { threshold: 0.01, rootMargin: "120px 0px 180px 0px" }
        );
        reveals.forEach(function (el) {
          io.observe(el);
        });
        window.addEventListener("scroll", checkReveals, { passive: true });
        window.addEventListener("resize", checkReveals, { passive: true });
        checkReveals();
      } else {
        reveals.forEach(function (el) {
          el.classList.add("is-in");
        });
      }
    }

    var parallaxEls = Array.from(document.querySelectorAll("[data-parallax-media]"));
    if (!parallaxEls.length || prefersReduced) return;

    var pTick = false;
    function updateParallax() {
      pTick = false;
      var vh = window.innerHeight || 900;
      for (var i = 0; i < parallaxEls.length; i++) {
        var wrap = parallaxEls[i];
        var img = wrap.querySelector("img");
        if (!img) continue;
        var r = wrap.getBoundingClientRect();
        if (r.bottom < -120 || r.top > vh + 120) continue;
        var prog = clamp((vh - r.top) / (vh + r.height), 0, 1);
        var scale = lerp(1.08, 1.0, prog);
        var ty = lerp(-24, 24, prog);
        img.style.transform = "translate3d(0," + ty.toFixed(1) + "px,0) scale(" + scale.toFixed(4) + ")";
      }
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!pTick) {
          pTick = true;
          requestAnimationFrame(updateParallax);
        }
      },
      { passive: true }
    );
    updateParallax();
  })();

  /* ========================================================================
     3B. ANIMATEDWEBS PRO INK BLEED HEADLINE REVEAL + 4-CHAPTER SANCTUARY STAGE
     ======================================================================== */
  (function initInkBleedAndSanctuary() {
    /* 1. AnimatedWebs Pro Ink Bleed SVG Filter Reveal (settles 100% crisp) */
    var defs = document.getElementById("an-ink-filters");
    var bleedEl = document.querySelector("[data-ink-bleed]");
    if (defs && bleedEl && !prefersReduced && "IntersectionObserver" in window) {
      var NS = "http://www.w3.org/2000/svg";
      function mk(tag, attrs, parent) {
        var n = document.createElementNS(NS, tag);
        for (var k in attrs) n.setAttribute(k, attrs[k]);
        parent.appendChild(n);
        return n;
      }
      var f = mk(
        "filter",
        {
          id: "an-bleed-0",
          x: "-6%",
          y: "-18%",
          width: "112%",
          height: "136%",
          "color-interpolation-filters": "sRGB",
        },
        defs
      );
      mk("feTurbulence", { type: "fractalNoise", baseFrequency: "0.022 0.048", numOctaves: 4, seed: 11, result: "n" }, f);
      var blur = mk("feGaussianBlur", { in: "SourceGraphic", stdDeviation: "6", result: "b" }, f);
      var disp = mk(
        "feDisplacementMap",
        { in: "b", in2: "n", scale: "18", xChannelSelector: "R", yChannelSelector: "B", result: "d" },
        f
      );
      var played = false;

      function playBleed() {
        if (played) return;
        played = true;
        bleedEl.style.filter = "url(#an-bleed-0)";
        var start = performance.now();
        var dur = 1650;
        function step(now) {
          var t = clamp((now - start) / dur, 0, 1);
          var e = 1 - Math.pow(1 - t, 3);
          blur.setAttribute("stdDeviation", (5.5 * (1 - e)).toFixed(2));
          disp.setAttribute("scale", (18 * (1 - e)).toFixed(2));
          if (t < 1) {
            requestAnimationFrame(step);
          } else {
            bleedEl.style.filter = "";
          }
        }
        requestAnimationFrame(step);
      }

      var bio = new IntersectionObserver(
        function (entries) {
          if (entries[0] && entries[0].isIntersecting) {
            playBleed();
            bio.disconnect();
          }
        },
        { threshold: 0.35 }
      );
      bio.observe(bleedEl);
    }

    /* 2. Interactive 4-Chapter Architectural Sanctuary Cinema Stage */
    var stage = document.querySelector("[data-sanctuary-stage]");
    if (!stage) return;

    var imgs = Array.from(stage.querySelectorAll("[data-sc-img]"));
    var panes = Array.from(stage.querySelectorAll("[data-sc-pane]"));
    var tabs = Array.from(stage.querySelectorAll("[data-sc-tab]"));
    var counterEl = stage.querySelector("[data-sc-counter]");
    var prevBtn = stage.querySelector("[data-sc-prev]");
    var nextBtn = stage.querySelector("[data-sc-next]");
    if (!tabs.length) return;

    var cur = 0;
    var timer = 0;
    var paused = false;

    function select(idx) {
      cur = (idx + tabs.length) % tabs.length;
      imgs.forEach(function (im, i) {
        im.classList.toggle("is-active", i === cur);
      });
      panes.forEach(function (p, i) {
        var on = i === cur;
        p.hidden = !on;
        p.classList.toggle("is-active", on);
      });
      tabs.forEach(function (t, i) {
        var on = i === cur;
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", on ? "true" : "false");
        if (on) {
          void t.offsetWidth;
          t.classList.add("is-active");
          if (counterEl) counterEl.textContent = t.getAttribute("data-sc-label") || "";
        }
      });
      schedule();
    }

    function schedule() {
      if (timer) clearTimeout(timer);
      if (prefersReduced || paused) return;
      timer = setTimeout(function () {
        select(cur + 1);
      }, 6500);
    }

    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () {
        select(i);
      });
    });
    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        select(cur - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        select(cur + 1);
      });
    }

    stage.addEventListener("mouseenter", function () {
      paused = true;
      stage.classList.add("is-paused");
      if (timer) clearTimeout(timer);
    });
    stage.addEventListener("mouseleave", function () {
      paused = false;
      stage.classList.remove("is-paused");
      schedule();
    });

    schedule();
  })();

  /* ========================================================================
     4. ARCHITECTURAL SILKFOLD WEBGL STAGE, JOURNEY RAIL & TOPO DRIFT CANVAS
     (AnimatedWebs Pro Silkfold Backdrop + Topo Drift + Prism Cards)
     ======================================================================== */
  (function initBentoInteractiveSuite() {
    function hexToRgb(hex) {
      var v = parseInt(String(hex || "#1c0e0a").slice(1), 16);
      return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
    }

    /* A. AnimatedWebs Pro Silkfold WebGL Shader (with real-time 6-palette unit morphing) */
    var silkStage = document.getElementById("an-silk-stage");
    var silkCanvas = document.getElementById("an-silk-canvas");
    var setSilkPalette = function () {};

    if (silkStage && silkCanvas) {
      var gl = null;
      try {
        gl = silkCanvas.getContext("webgl", {
          antialias: false,
          alpha: false,
          powerPreference: "low-power",
          preserveDrawingBuffer: false,
        });
      } catch (_e) {
        gl = null;
      }

      if (!gl) {
        silkStage.classList.add("is-no-gl");
      } else {
        var VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
        var FS =
          "precision highp float;" +
          "uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uPull;" +
          "uniform vec3 uDeep; uniform vec3 uMid; uniform vec3 uSheen; uniform float uFold; uniform float uSheenAmt;" +
          "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }" +
          "float height(vec2 p){" +
          "  float t = uTime;" +
          "  vec2 q = mat2(0.87, 0.5, -0.5, 0.87) * p;" +
          "  q.x += 0.34 * sin(q.y * 1.3 + t * 0.21) + 0.16 * sin(q.y * 2.6 - t * 0.17 + 1.7);" +
          "  q.y += 0.22 * sin(q.x * 0.9 - t * 0.11);" +
          "  float h = 0.5 * sin(q.x * 3.6 + t * 0.23);" +
          "  h += 0.26 * sin(q.x * 6.1 + q.y * 0.9 - t * 0.19 + 1.1);" +
          "  h += 0.12 * sin(q.x * 8.7 - q.y * 1.6 + t * 0.29 + 2.4);" +
          "  h += 0.24 * sin(q.y * 1.6 + q.x * 0.5 + t * 0.13);" +
          "  h *= uFold;" +
          "  vec2 d = p - uMouse;" +
          "  float g = exp(-dot(d, d) * 3.0);" +
          "  h += uPull * g * (0.6 + 0.4 * sin(length(d) * 10.0 - t * 1.4));" +
          "  return h;" +
          "}" +
          "void main(){" +
          "  vec2 uv = gl_FragCoord.xy / uRes;" +
          "  vec2 p = (uv - 0.5) * vec2(uRes.x / max(1.0, uRes.y), 1.0) * 1.7;" +
          "  float e = 0.004;" +
          "  float h = height(p);" +
          "  float hx = (height(p + vec2(e, 0.0)) - h) / e;" +
          "  float hy = (height(p + vec2(0.0, e)) - h) / e;" +
          "  vec3 n = normalize(vec3(-hx * 0.34, -hy * 0.34, 1.0));" +
          "  vec3 L = normalize(vec3(-0.35, 0.55, 0.75));" +
          "  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));" +
          "  float dif = clamp((dot(n, L) + 0.25) / 1.25, 0.0, 1.0);" +
          "  float nh = max(dot(n, H), 0.0);" +
          "  float broad = pow(nh, 18.0);" +
          "  float crisp = pow(nh, 140.0);" +
          "  float rim = pow(1.0 - n.z, 2.0);" +
          "  float ao = smoothstep(-1.2, 0.9, h);" +
          "  vec3 col = mix(uDeep, uMid, dif * dif) * (0.52 + 0.48 * ao);" +
          "  col += uMid * rim * 0.58;" +
          "  col += uSheen * (broad * 0.34 + crisp * uSheenAmt) * (0.45 + 0.55 * ao);" +
          "  col = col / (1.0 + 0.22 * col);" +
          "  vec2 v = uv - 0.5;" +
          "  col *= 1.0 - 0.5 * dot(v, v);" +
          "  col += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * (3.0 / 255.0);" +
          "  gl_FragColor = vec4(col, 1.0);" +
          "}";

        function compileSilk(type, src) {
          var s = gl.createShader(type);
          gl.shaderSource(s, src);
          gl.compileShader(s);
          return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
        }
        var vs = compileSilk(gl.VERTEX_SHADER, VS);
        var fs = compileSilk(gl.FRAGMENT_SHADER, FS);
        var prog = gl.createProgram();
        if (vs && fs) {
          gl.attachShader(prog, vs);
          gl.attachShader(prog, fs);
          gl.linkProgram(prog);
        }
        if (!vs || !fs || !gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          silkStage.classList.add("is-no-gl");
        } else {
          gl.useProgram(prog);
          var buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
          var loc = gl.getAttribLocation(prog, "a");
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

          var U = {};
          ["uRes", "uTime", "uMouse", "uPull", "uDeep", "uMid", "uSheen", "uFold", "uSheenAmt"].forEach(function (n) {
            U[n] = gl.getUniformLocation(prog, n);
          });

          var curDeep = hexToRgb("#1c0e0a");
          var curMid = hexToRgb("#9e4d2e");
          var curSheen = hexToRgb("#ffe3cf");
          var tgtDeep = curDeep.slice();
          var tgtMid = curMid.slice();
          var tgtSheen = curSheen.slice();

          gl.uniform1f(U.uFold, 1.02);
          gl.uniform1f(U.uSheenAmt, 0.88);

          var scale = 1;
          var W = 0;
          var Hh = 0;
          function resizeSilk() {
            var r = silkStage.getBoundingClientRect();
            var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
            W = Math.max(1, Math.round(r.width * dpr * scale));
            Hh = Math.max(1, Math.round(r.height * dpr * scale));
            if (silkCanvas.width !== W || silkCanvas.height !== Hh) {
              silkCanvas.width = W;
              silkCanvas.height = Hh;
              gl.viewport(0, 0, W, Hh);
            }
            gl.uniform2f(U.uRes, W, Hh);
          }

          var target = { x: 0.45, y: 0.12 };
          var mouse = { x: 0.45, y: 0.12 };
          var pull = 0.24;
          var pullTarget = 0.24;

          silkStage.addEventListener(
            "pointermove",
            function (e) {
              var r = silkStage.getBoundingClientRect();
              target.x = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * (r.width / Math.max(1, r.height)) * 1.7;
              target.y = (0.5 - (e.clientY - r.top) / Math.max(1, r.height)) * 1.7;
              pullTarget = 0.42;
            },
            { passive: true }
          );
          silkStage.addEventListener("pointerleave", function () {
            pullTarget = 0.2;
          });

          var raf = 0;
          var last = 0;
          var t = prefersReduced ? 14.0 : 6.0;
          var onScreen = true;

          function drawSilk() {
            gl.useProgram(prog);
            gl.uniform3fv(U.uDeep, curDeep);
            gl.uniform3fv(U.uMid, curMid);
            gl.uniform3fv(U.uSheen, curSheen);
            gl.uniform1f(U.uTime, t);
            gl.uniform2f(U.uMouse, mouse.x, mouse.y);
            gl.uniform1f(U.uPull, pull);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
          }

          setSilkPalette = function (pal) {
            if (!Array.isArray(pal) || pal.length < 3) return;
            tgtDeep = hexToRgb(pal[0]);
            tgtMid = hexToRgb(pal[1]);
            tgtSheen = hexToRgb(pal[2]);
            if (prefersReduced) {
              curDeep = tgtDeep.slice();
              curMid = tgtMid.slice();
              curSheen = tgtSheen.slice();
              drawSilk();
            }
          };

          function frameSilk(now) {
            raf = requestAnimationFrame(frameSilk);
            var dt = last ? Math.min(80, now - last) : 16.7;
            last = now;
            t += (dt / 1000) * 0.85;
            mouse.x += (target.x - mouse.x) * 0.06;
            mouse.y += (target.y - mouse.y) * 0.06;
            pull += (pullTarget - pull) * 0.04;
            for (var c = 0; c < 3; c++) {
              curDeep[c] += (tgtDeep[c] - curDeep[c]) * 0.12;
              curMid[c] += (tgtMid[c] - curMid[c]) * 0.12;
              curSheen[c] += (tgtSheen[c] - curSheen[c]) * 0.12;
            }
            drawSilk();
          }

          function syncSilk() {
            var run = !prefersReduced && onScreen && !document.hidden;
            if (run && !raf) {
              last = 0;
              raf = requestAnimationFrame(frameSilk);
            } else if (!run && raf) {
              cancelAnimationFrame(raf);
              raf = 0;
            }
          }

          if ("IntersectionObserver" in window) {
            new IntersectionObserver(function (en) {
              onScreen = Boolean(en[0] && en[0].isIntersecting);
              syncSilk();
            }).observe(silkStage);
          }
          document.addEventListener("visibilitychange", syncSilk);
          silkCanvas.addEventListener("webglcontextlost", function (e) {
            e.preventDefault();
            cancelAnimationFrame(raf);
            raf = 0;
            silkStage.classList.add("is-no-gl");
          });
          var rTimer = 0;
          window.addEventListener("resize", function () {
            clearTimeout(rTimer);
            rTimer = setTimeout(function () {
              resizeSilk();
              if (!raf) drawSilk();
            }, 140);
          });
          resizeSilk();
          drawSilk();
          syncSilk();
        }
      }
    }

    /* B. 6-Unit Silkfold Index & Floating Liquid Glass Showcase Switcher */
    var root = document.querySelector("[data-bento-compass]");
    var dataEl = document.getElementById("bentoDomainsData");
    if (root && dataEl) {
      var items = [];
      try {
        items = JSON.parse(dataEl.textContent || "[]");
      } catch (_e) {}
      if (items.length) {
        var btns = Array.from(root.querySelectorAll("[data-bento-idx]"));
        var counterEl = root.querySelector("[data-bc-counter]");
        var badgeEl = root.querySelector("[data-bc-badge]");
        var titleEl = root.querySelector("[data-bc-title]");
        var descEl = root.querySelector("[data-bc-desc]");
        var chipsEl = root.querySelector("[data-bc-chips]");
        var metaEl = root.querySelector("[data-bc-meta]");
        var linkEl = root.querySelector("[data-bc-link]");
        var linkLblEl = root.querySelector("[data-bc-link-lbl]");
        var metricEl = root.querySelector("[data-bc-metric]");
        var metricSubEl = root.querySelector("[data-bc-metric-sub]");
        var avatarsEl = root.querySelector("[data-bc-avatars]");
        var teamNoteEl = root.querySelector("[data-bc-team-note]");

        function select(idx) {
          var it = items[idx];
          if (!it) return;
          btns.forEach(function (b, i) {
            var on = i === idx;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-pressed", on ? "true" : "false");
          });
          if (counterEl) counterEl.textContent = (it.num || "01") + " / 0" + items.length;
          if (badgeEl) badgeEl.textContent = it.badge;
          if (titleEl) titleEl.textContent = it.title;
          if (descEl) descEl.textContent = it.desc;
          if (metaEl) metaEl.textContent = it.meta;
          if (linkEl) linkEl.setAttribute("href", it.href);
          if (linkLblEl) linkLblEl.textContent = it.cta;
          if (metricEl) metricEl.textContent = it.metric || "";
          if (metricSubEl) metricSubEl.textContent = it.metric_sub || "";
          if (teamNoteEl) teamNoteEl.textContent = it.team_note || "";
          if (chipsEl && Array.isArray(it.chips)) {
            chipsEl.innerHTML = it.chips
              .map(function (c) {
                return "<span>" + c + "</span>";
              })
              .join("");
          }
          if (avatarsEl && Array.isArray(it.avatars)) {
            avatarsEl.innerHTML = it.avatars
              .map(function (a) {
                return '<img src="' + a.image + '" alt="' + a.name + '" width="36" height="36" loading="lazy" />';
              })
              .join("");
          }
          if (it.palette) setSilkPalette(it.palette);
        }

        btns.forEach(function (b) {
          b.addEventListener("click", function () {
            select(parseInt(b.getAttribute("data-bento-idx") || "0", 10));
          });
        });
      }
    }

    /* C. Architectural Journey Atelier (AnimatedWebs Pro Stepline Spine × Visual Stage) */
    var rmRoot = document.querySelector("[data-roadmap]");
    if (rmRoot) {
      var itemsRm = Array.from(rmRoot.querySelectorAll("[data-rm-item]"));
      var steps = Array.from(rmRoot.querySelectorAll("[data-rm-step]"));
      var imgsRm = Array.from(rmRoot.querySelectorAll("[data-rm-img]"));
      var panesRm = Array.from(rmRoot.querySelectorAll("[data-rm-pane]"));
      var fill = rmRoot.querySelector("[data-rm-fill]");
      var rmBadge = rmRoot.querySelector("[data-rm-badge]");
      var prevRm = rmRoot.querySelector("[data-rm-prev]");
      var nextRm = rmRoot.querySelector("[data-rm-next]");
      var mobTitle = rmRoot.querySelector("[data-rm-mob-title]");
      var mobDesc = rmRoot.querySelector("[data-rm-mob-desc]");
      var curStep = 0;

      function setStep(idx) {
        curStep = (idx + steps.length) % Math.max(1, steps.length);
        itemsRm.forEach(function (li, i) {
          li.classList.toggle("is-active", i === curStep);
          li.classList.toggle("is-done", i < curStep);
        });
        steps.forEach(function (st, i) {
          st.setAttribute("aria-selected", i === curStep ? "true" : "false");
        });
        imgsRm.forEach(function (im, i) {
          im.classList.toggle("is-active", i === curStep);
        });
        panesRm.forEach(function (p, i) {
          var on = i === curStep;
          p.hidden = !on;
          p.classList.toggle("is-active", on);
        });
        if (fill) {
          var p = steps.length > 1 ? curStep / (steps.length - 1) : 1;
          fill.style.setProperty("--jp", p.toFixed(4));
          fill.style.transform = window.innerWidth <= 860 ? "scaleX(" + p + ")" : "scaleY(" + p + ")";
        }
        if (rmBadge && steps[curStep]) {
          rmBadge.textContent = steps[curStep].getAttribute("data-rm-label") || "";
        }
        if (mobTitle && steps[curStep]) {
          var stTitle = steps[curStep].querySelector(".an-ja-row strong");
          var stDesc = steps[curStep].querySelector(".an-ja-desc");
          if (stTitle) mobTitle.textContent = stTitle.textContent;
          if (mobDesc && stDesc) mobDesc.textContent = stDesc.textContent;
        }
      }

      steps.forEach(function (st, idx) {
        st.addEventListener("click", function () {
          setStep(idx);
        });
      });
      if (prevRm) {
        prevRm.addEventListener("click", function () {
          setStep(curStep - 1);
        });
      }
      if (nextRm) {
        nextRm.addEventListener("click", function () {
          setStep(curStep + 1);
        });
      }
      window.addEventListener("resize", function () {
        if (fill) {
          var p = steps.length > 1 ? curStep / (steps.length - 1) : 1;
          fill.style.transform = window.innerWidth <= 860 ? "scaleX(" + p + ")" : "scaleY(" + p + ")";
        }
      });
      setStep(0);
    }

    /* D. Interactive Scale Chips + AnimatedWebs Pro Topo Drift Contour Canvas */
    var tpRoot = document.querySelector("[data-test-preview]");
    if (tpRoot) {
      var chips = Array.from(tpRoot.querySelectorAll("[data-test-note]"));
      var readout = tpRoot.querySelector("[data-test-readout]");
      var ageOut = tpRoot.querySelector("[data-test-age-out]");
      chips.forEach(function (ch) {
        function activate() {
          chips.forEach(function (c) {
            var on = c === ch;
            c.classList.toggle("is-active", on);
            c.setAttribute("aria-pressed", on ? "true" : "false");
          });
          if (readout) readout.textContent = ch.getAttribute("data-test-note") || "";
          if (ageOut) ageOut.textContent = ch.getAttribute("data-test-age") || "";
        }
        ch.addEventListener("click", activate);
        ch.addEventListener("mouseenter", function () {
          if (!isCoarse) activate();
        });
      });

      /* AnimatedWebs Pro Topo Drift (Marching-Squares Warm Contour Terrain) */
      var topoCanvas = document.getElementById("an-topo-canvas");
      if (topoCanvas) {
        var ctx = topoCanvas.getContext("2d");
        if (ctx) {
          var perm = new Uint8Array(512);
          var pArr = [];
          for (var pi = 0; pi < 256; pi++) pArr.push(pi);
          for (var pj = 255; pj > 0; pj--) {
            var pk = (((Math.sin(pj * 91.7) * 43758.5453) % 1 + 1) % 1) * (pj + 1) | 0;
            var tmp = pArr[pj];
            pArr[pj] = pArr[pk];
            pArr[pk] = tmp;
          }
          for (var pm = 0; pm < 512; pm++) perm[pm] = pArr[pm & 255];

          var tFade = function (v) {
            return v * v * (3 - 2 * v);
          };
          var tHash = function (x, y, z) {
            return perm[(perm[(perm[x & 255] + y) & 255] + z) & 255] / 255;
          };
          function tNoise(x, y, z) {
            var X = Math.floor(x);
            var Y = Math.floor(y);
            var Z = Math.floor(z);
            var fx = tFade(x - X);
            var fy = tFade(y - Y);
            var fz = tFade(z - Z);
            var a = lerp(lerp(tHash(X, Y, Z), tHash(X + 1, Y, Z), fx), lerp(tHash(X, Y + 1, Z), tHash(X + 1, Y + 1, Z), fx), fy);
            var b = lerp(
              lerp(tHash(X, Y, Z + 1), tHash(X + 1, Y, Z + 1), fx),
              lerp(tHash(X, Y + 1, Z + 1), tHash(X + 1, Y + 1, Z + 1), fx),
              fy
            );
            return lerp(a, b, fz);
          }
          function tField(x, y, tt) {
            return tNoise(x, y, tt) * 0.62 + tNoise(x * 2.1, y * 2.1, tt * 1.25) * 0.28 + tNoise(x * 4.2, y * 4.2, tt) * 0.1;
          }

          var tw = 0;
          var th = 0;
          var cols = 0;
          var rows = 0;
          var grid = new Float32Array(0);
          var cell = 10;
          var levels = 15;

          function resizeTopo() {
            var r = tpRoot.getBoundingClientRect();
            var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            tw = Math.max(1, Math.round(r.width));
            th = Math.max(1, Math.round(r.height));
            topoCanvas.width = Math.round(tw * dpr);
            topoCanvas.height = Math.round(th * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            cols = Math.ceil(tw / cell) + 1;
            rows = Math.ceil(th / cell) + 1;
            grid = new Float32Array(cols * rows);
          }

          var tpx = -1e4;
          var tpy = -1e4;
          var tTime = 2.4;
          var tLast = performance.now();
          var tRaf = 0;
          var topoVisible = false;

          tpRoot.addEventListener(
            "pointermove",
            function (e) {
              var r = tpRoot.getBoundingClientRect();
              tpx = e.clientX - r.left;
              tpy = e.clientY - r.top;
            },
            { passive: true }
          );
          tpRoot.addEventListener("pointerleave", function () {
            tpx = -1e4;
            tpy = -1e4;
          });

          function drawTopo() {
            var sc = 0.0036;
            var R = Math.min(tw, th) * 0.32;
            for (var j = 0; j < rows; j++) {
              for (var i = 0; i < cols; i++) {
                var x = i * cell;
                var y = j * cell;
                var v = tField(x * sc, y * sc, tTime);
                if (tpx > -500) {
                  var d = Math.hypot(x - tpx, y - tpy);
                  v += 0.34 * Math.exp(-(d * d) / (R * R));
                }
                grid[j * cols + i] = v;
              }
            }
            ctx.fillStyle = "#171311";
            ctx.fillRect(0, 0, tw, th);
            for (var l = 1; l < levels; l++) {
              var iso = (l / levels) * 1.12 - 0.04;
              ctx.beginPath();
              for (var r2 = 0; r2 < rows - 1; r2++) {
                for (var c2 = 0; c2 < cols - 1; c2++) {
                  var a = grid[r2 * cols + c2];
                  var b = grid[r2 * cols + c2 + 1];
                  var cc = grid[(r2 + 1) * cols + c2 + 1];
                  var dd = grid[(r2 + 1) * cols + c2];
                  var idx = (a > iso ? 8 : 0) + (b > iso ? 4 : 0) + (cc > iso ? 2 : 0) + (dd > iso ? 1 : 0);
                  if (idx === 0 || idx === 15) continue;
                  var cx = c2 * cell;
                  var cy = r2 * cell;
                  var f = function (p1, q1) {
                    return (iso - p1) / (q1 - p1 || 1e-5);
                  };
                  var T = [cx + cell * f(a, b), cy];
                  var Rr = [cx + cell, cy + cell * f(b, cc)];
                  var B = [cx + cell * f(dd, cc), cy + cell];
                  var L = [cx, cy + cell * f(a, dd)];
                  var seg = function (p1, q1) {
                    ctx.moveTo(p1[0], p1[1]);
                    ctx.lineTo(q1[0], q1[1]);
                  };
                  switch (idx) {
                    case 1:
                    case 14:
                      seg(L, B);
                      break;
                    case 2:
                    case 13:
                      seg(B, Rr);
                      break;
                    case 3:
                    case 12:
                      seg(L, Rr);
                      break;
                    case 4:
                    case 11:
                      seg(T, Rr);
                      break;
                    case 6:
                    case 9:
                      seg(T, B);
                      break;
                    case 7:
                    case 8:
                      seg(L, T);
                      break;
                    case 5:
                      seg(L, T);
                      seg(B, Rr);
                      break;
                    case 10:
                      seg(T, Rr);
                      seg(L, B);
                      break;
                  }
                }
              }
              var major = l % 4 === 0;
              ctx.strokeStyle = major ? "#f0b48e" : "#bd6842";
              ctx.globalAlpha = major ? 0.52 : 0.24;
              ctx.lineWidth = major ? 1.35 : 0.85;
              ctx.stroke();
            }
            ctx.globalAlpha = 1;
          }

          function frameTopo(now) {
            if (!topoVisible || document.hidden) {
              tRaf = 0;
              return;
            }
            var dt = Math.min((now - tLast) / 1000, 0.05);
            tLast = now;
            tTime += dt * 0.032;
            drawTopo();
            tRaf = requestAnimationFrame(frameTopo);
          }

          function syncTopo() {
            if (prefersReduced) {
              drawTopo();
              return;
            }
            if (topoVisible && !document.hidden && !tRaf) {
              tLast = performance.now();
              tRaf = requestAnimationFrame(frameTopo);
            } else if ((!topoVisible || document.hidden) && tRaf) {
              cancelAnimationFrame(tRaf);
              tRaf = 0;
            }
          }

          resizeTopo();
          drawTopo();
          if ("IntersectionObserver" in window) {
            new IntersectionObserver(function (en) {
              topoVisible = Boolean(en[0] && en[0].isIntersecting);
              syncTopo();
            }).observe(tpRoot);
          } else {
            topoVisible = true;
            syncTopo();
          }
          document.addEventListener("visibilitychange", syncTopo);
          var trTimer = 0;
          window.addEventListener("resize", function () {
            clearTimeout(trTimer);
            trTimer = setTimeout(function () {
              resizeTopo();
              drawTopo();
            }, 150);
          });
        }
      }
    }

    /* E. AnimatedWebs Pro Prism Cards Subtle Pointer Spotlight & Glowing Rim */
    if (!isCoarse && !prefersReduced) {
      document.querySelectorAll("[data-prism-card]").forEach(function (card) {
        var raf = 0;
        card.addEventListener(
          "pointermove",
          function (e) {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(function () {
              var r = card.getBoundingClientRect();
              var x = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
              var y = clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1);
              card.style.setProperty("--pmx", (x * 100).toFixed(1) + "%");
              card.style.setProperty("--pmy", (y * 100).toFixed(1) + "%");
              card.style.setProperty("--po", "1");
            });
          },
          { passive: true }
        );
        card.addEventListener("pointerleave", function () {
          cancelAnimationFrame(raf);
          card.style.setProperty("--po", "0");
        });
      });
    }
  })();

  /* ========================================================================
     5. ANIMATEDWEBS PRO PERSPECTIVE EDITORIAL FILMSTRIP RAIL (SECTION 03)
     ======================================================================== */
  (function initPerspectiveFilmstrip() {
    var root = document.querySelector("[data-filmstrip-root]");
    if (!root) return;
    var stage = root.querySelector("[data-fs-stage]");
    var cards = Array.from(root.querySelectorAll("[data-fs-idx]"));
    var dots = Array.from(root.querySelectorAll("[data-fs-go]"));
    var prevBtns = Array.from(root.querySelectorAll("[data-fs-prev]"));
    var nextBtns = Array.from(root.querySelectorAll("[data-fs-next]"));
    var toggleBtn = root.querySelector("[data-fs-toggle]");
    var toggleLabel = root.querySelector("[data-fs-toggle-label]");
    var progressEl = root.querySelector("[data-fs-progress]");
    var insMain = root.querySelector("[data-fs-ins-main]");
    var dataEl = document.getElementById("filmstripRealmsData");
    if (!stage || !cards.length) return;

    var realms = [];
    try {
      realms = JSON.parse((dataEl && dataEl.textContent) || "[]");
    } catch (_e) {}

    var countEl = root.querySelector("[data-fs-count]");
    var pillEl = root.querySelector("[data-fs-pill]");
    var titleEl = root.querySelector("[data-fs-title]");
    var descEl = root.querySelector("[data-fs-desc]");
    var linkEl = root.querySelector("[data-fs-link]");
    var ctaEl = root.querySelector("[data-fs-cta]");

    var AUTO_INTERVAL = 3800;
    var count = cards.length;
    var state = {
      phase: 1,
      target: 1,
      pointerX: 0,
      pointerY: 0,
      dragging: false,
      dragStartX: 0,
      dragStartTarget: 1,
      dragMoved: 0,
      lastSynced: -1,
      autoElapsed: 1600,
      userPaused: prefersReduced,
    };

    function wrappedDelta(index, phase) {
      var delta = index - phase;
      while (delta > count / 2) delta -= count;
      while (delta < -count / 2) delta += count;
      return delta;
    }

    function nearestIndex() {
      return ((Math.round(state.phase) % count) + count) % count;
    }

    function updateProgressBar() {
      if (!progressEl) return;
      var ratio = state.userPaused ? 0 : clamp(state.autoElapsed / AUTO_INTERVAL, 0, 1);
      progressEl.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    function updateToggleUi() {
      if (!toggleBtn) return;
      toggleBtn.classList.toggle("is-paused", state.userPaused);
      toggleBtn.setAttribute("aria-pressed", state.userPaused ? "true" : "false");
      toggleBtn.setAttribute(
        "aria-label",
        state.userPaused ? "Otomatik kaydırmayı başlat" : "Otomatik kaydırmayı duraklat"
      );
      if (toggleLabel) {
        toggleLabel.textContent = state.userPaused ? "Duraklatıldı" : "Otomatik Akış";
      }
      updateProgressBar();
    }

    function syncInspector(idx) {
      if (idx === state.lastSynced) return;
      var wasSynced = state.lastSynced !== -1;
      state.lastSynced = idx;
      var it = realms[idx];
      if (it) {
        if (countEl) countEl.textContent = it.num + " / 0" + count;
        if (pillEl) pillEl.textContent = it.pill;
        if (titleEl) titleEl.textContent = it.title;
        if (descEl) descEl.textContent = it.desc;
        if (linkEl) linkEl.setAttribute("href", it.href);
        if (ctaEl) ctaEl.textContent = it.cta;
      }
      if (wasSynced && insMain && !prefersReduced) {
        insMain.classList.remove("is-swapping");
        void insMain.offsetWidth;
        insMain.classList.add("is-swapping");
      }
      dots.forEach(function (d, i) {
        var on = i === idx;
        d.classList.toggle("is-active", on);
        d.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    function moveTo(index) {
      var current = nearestIndex();
      var delta = index - current;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      state.target = Math.round(state.phase) + delta;
      state.autoElapsed = 0;
      updateProgressBar();
      wake();
    }

    function stepBy(dir) {
      state.target = Math.round(state.target) + dir;
      state.autoElapsed = 0;
      updateProgressBar();
      wake();
    }

    cards.forEach(function (card, index) {
      card.addEventListener("click", function (e) {
        if (state.dragMoved > 10) {
          e.preventDefault();
          return;
        }
        if (index !== nearestIndex()) {
          e.preventDefault();
          moveTo(index);
        }
      });
    });

    dots.forEach(function (dot, index) {
      dot.addEventListener("click", function () {
        moveTo(index);
      });
    });

    prevBtns.forEach(function (btn) {
      btn.addEventListener("pointerdown", function (e) {
        e.stopPropagation();
      });
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        stepBy(-1);
      });
    });

    nextBtns.forEach(function (btn) {
      btn.addEventListener("pointerdown", function (e) {
        e.stopPropagation();
      });
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        stepBy(1);
      });
    });

    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        state.userPaused = !state.userPaused;
        if (!state.userPaused) {
          state.autoElapsed = Math.min(state.autoElapsed, AUTO_INTERVAL * 0.65);
          wake();
        }
        updateToggleUi();
      });
    }

    /* Smooth Pointer Drag & Horizontal Touch Swipe */
    stage.addEventListener("pointerdown", function (e) {
      if (e.button && e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest(".an-fs-stage-arrow")) return;
      state.dragging = true;
      state.dragMoved = 0;
      state.dragStartX = e.clientX;
      state.dragStartTarget = state.target;
      stage.classList.add("is-dragging");
      wake();
    });

    window.addEventListener(
      "pointermove",
      function (e) {
        var rect = stage.getBoundingClientRect();
        if (e.clientY >= rect.top - 40 && e.clientY <= rect.bottom + 40) {
          var nx = clamp(((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2, -1, 1);
          var ny = clamp(((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2, -1, 1);
          state.pointerX = nx;
          state.pointerY = ny;
          stage.style.setProperty("--pointer-x", ((nx + 1) * 50).toFixed(1) + "%");
          wake();
        }
        if (!state.dragging) return;
        var dx = e.clientX - state.dragStartX;
        state.dragMoved = Math.abs(dx);
        var pxPerCard = Math.max(130, rect.width * 0.22);
        state.target = state.dragStartTarget - dx / pxPerCard;
        state.autoElapsed = 0;
      },
      { passive: true }
    );

    function endDrag() {
      if (!state.dragging) return;
      state.dragging = false;
      stage.classList.remove("is-dragging");
      state.target = Math.round(state.target);
      state.autoElapsed = 0;
      updateProgressBar();
      wake();
    }
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    stage.addEventListener("pointerleave", function () {
      state.pointerX = 0;
      state.pointerY = 0;
      stage.style.setProperty("--pointer-x", "50%");
    });

    /* Horizontal Trackpad Swipe Only (Never Hijacks Vertical Page Scroll) */
    var wheelLock = 0;
    stage.addEventListener(
      "wheel",
      function (e) {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return;
        e.preventDefault();
        var now = performance.now();
        if (now - wheelLock < 240) return;
        wheelLock = now;
        stepBy(e.deltaX > 0 ? 1 : -1);
      },
      { passive: false }
    );

    var raf = 0;
    var lastTime = performance.now();
    var onScreen = true;

    function layoutCards() {
      var rect = stage.getBoundingClientRect();
      var w = rect.width || window.innerWidth;
      var compact = w < 640;
      var activeIdx = nearestIndex();
      var spacing = compact ? Math.min(182, w * 0.52) : Math.min(286, Math.max(180, w * 0.235));

      cards.forEach(function (card, index) {
        var delta = wrappedDelta(index, state.phase);
        var dist = Math.abs(delta);
        var focus = Math.exp(-dist * dist * 1.18);
        var side = Math.max(0, 1 - dist / 3.4);
        var edgeFade = clamp(1 - (dist - 2.25) / 0.7, 0, 1);

        var arcForeshorten = 1 - Math.min(dist, 3) * 0.065;
        var x = delta * spacing * arcForeshorten;
        var y = dist * (compact ? 7 : 10) + state.pointerY * focus * (compact ? 0 : 8);
        /* Keep every visible card strictly in positive Z so Chromium preserve-3d hit-testing never clips flanking clicks */
        var z = Math.max(10, (compact ? 176 : 238) + focus * (compact ? 64 : 96) - dist * (compact ? 64 : 78));
        var scale = (compact ? 0.62 : 0.6) + side * 0.14 + focus * 0.26;
        var rotX = compact ? 0 : -state.pointerY * focus * 4.5;
        var smoothTurn = Math.tanh(delta * 1.45);
        var rotY = -smoothTurn * (18 + Math.min(dist, 2.5) * 4.5) + (compact ? 0 : state.pointerX * focus * 4.2);
        var rotZ = delta * (compact ? 1.1 : 0.8);

        card.style.setProperty("--focus", focus.toFixed(4));
        card.style.zIndex = String(Math.round(1000 - dist * 120));
        card.style.opacity = (Math.min(1, side * 0.78 + focus * 0.22) * edgeFade).toFixed(4);
        card.style.pointerEvents = edgeFade < 0.08 ? "none" : "auto";
        card.style.filter = "blur(" + (Math.max(0, dist - 1.15) * 0.55).toFixed(2) + "px)";
        card.style.transform =
          "translate(-50%, -50%) " +
          "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px," + z.toFixed(2) + "px) " +
          "rotateX(" + rotX.toFixed(2) + "deg) " +
          "rotateY(" + rotY.toFixed(2) + "deg) " +
          "rotateZ(" + rotZ.toFixed(2) + "deg) " +
          "scale(" + scale.toFixed(4) + ")";
        card.setAttribute("aria-current", index === activeIdx ? "true" : "false");
      });

      syncInspector(activeIdx);
    }

    function render(now) {
      raf = 0;
      var dt = Math.min(34, Math.max(8, now - lastTime));
      lastTime = now;

      var autoActive = onScreen && !document.hidden && !prefersReduced && !state.userPaused && !state.dragging;
      if (autoActive) {
        state.autoElapsed += dt;
        if (state.autoElapsed >= AUTO_INTERVAL) {
          state.autoElapsed = 0;
          state.target = Math.round(state.target) + 1;
        }
        updateProgressBar();
      }

      var easeBase = state.dragging ? 0.0004 : 0.0042;
      var ease = prefersReduced ? 1 : 1 - Math.pow(easeBase, dt / 1000);
      state.phase += (state.target - state.phase) * ease;
      layoutCards();

      var settling = Math.abs(state.target - state.phase) > 0.0008;
      if (onScreen && !document.hidden && (autoActive || state.dragging || settling || Math.abs(state.pointerX) > 0.01)) {
        raf = requestAnimationFrame(render);
      }
    }

    function wake() {
      if (prefersReduced) {
        state.phase = state.target;
        layoutCards();
        return;
      }
      if (!raf && onScreen && !document.hidden) {
        lastTime = performance.now();
        raf = requestAnimationFrame(render);
      }
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        onScreen = Boolean(en[0] && en[0].isIntersecting);
        if (onScreen) wake();
      }, { threshold: 0.12 }).observe(stage);
    }

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && onScreen) wake();
    });

    window.addEventListener("resize", function () {
      layoutCards();
    });

    updateToggleUi();
    layoutCards();
    if (!prefersReduced) wake();
  })();

  /* ========================================================================
     5B. CHAPTER 03B: SPLIT VISUAL EDITORIAL DIRECTORY + ELASTIC DOCK + PRISM SPOTLIGHT
     ======================================================================== */
  (function initEditorialDirectory() {
    var root = document.querySelector("[data-dir-root]");
    if (!root) return;
    var dataEl = document.getElementById("dirServicesData");
    if (!dataEl) return;

    var itemsData = [];
    try {
      itemsData = JSON.parse(dataEl.textContent || "[]");
    } catch (_e) {
      return;
    }
    if (!itemsData.length) return;

    var dock = root.querySelector("[data-dir-filter-bar]");
    var glider = root.querySelector("[data-dir-glider]");
    var tabs = Array.from(root.querySelectorAll("[data-dir-filter]"));
    var searchInput = root.querySelector("[data-dir-search]");
    var countEl = root.querySelector("[data-dir-count]");
    var emptyEl = root.querySelector("[data-dir-empty]");
    var resetBtn = root.querySelector("[data-dir-reset]");
    var rows = Array.from(root.querySelectorAll("[data-dir-item]"));

    var preview = root.querySelector("[data-dir-preview]");
    var imgA = root.querySelector("[data-dir-img-a]");
    var imgB = root.querySelector("[data-dir-img-b]");
    var prevNum = root.querySelector("[data-dir-prev-num]");
    var prevCat = root.querySelector("[data-dir-prev-cat]");
    var prevDur = root.querySelector("[data-dir-prev-dur]");
    var prevBody = root.querySelector("[data-dir-prev-body]");
    var prevTitle = root.querySelector("[data-dir-prev-title]");
    var prevDesc = root.querySelector("[data-dir-prev-desc]");
    var prevMethods = root.querySelector("[data-dir-prev-methods]");
    var prevLink = root.querySelector("[data-dir-prev-link]");
    var prevBtn = root.querySelector("[data-dir-prev-btn]");
    var nextBtn = root.querySelector("[data-dir-next-btn]");

    var activeFilter = "all";
    var activeIdx = 0;
    var imgSlotA = true;
    var lastImgSrc = itemsData[0].img;
    var visibleIndices = itemsData.map(function (_d, i) { return i; });

    function moveGlider(tab) {
      if (!dock || !glider || !tab) return;
      var left = tab.offsetLeft;
      var width = tab.offsetWidth;
      glider.style.width = width + "px";
      glider.style.transform = "translate3d(" + left + "px, 0, 0)";
    }

    function setPreview(idx, animate) {
      var item = itemsData[idx];
      if (!item) return;
      var changed = idx !== activeIdx;
      activeIdx = idx;

      rows.forEach(function (row) {
        var rIdx = parseInt(row.getAttribute("data-dir-item"), 10);
        row.classList.toggle("is-active", rIdx === idx);
      });

      if (prevNum) prevNum.textContent = item.num + " / " + itemsData.length;
      if (prevCat) prevCat.textContent = item.catLabel;
      if (prevDur) prevDur.textContent = item.duration;
      if (prevTitle) prevTitle.textContent = item.title;
      if (prevDesc) prevDesc.textContent = item.summary;
      if (prevLink) prevLink.setAttribute("href", item.href);

      if (prevMethods) {
        prevMethods.innerHTML = "";
        (item.methods || []).forEach(function (m) {
          var chip = document.createElement("span");
          chip.className = "an-dir-mchip";
          chip.textContent = m;
          prevMethods.appendChild(chip);
        });
      }

      if (animate && changed && prevBody && !prefersReduced) {
        prevBody.classList.remove("is-swapping");
        void prevBody.offsetWidth;
        prevBody.classList.add("is-swapping");
      }

      if (imgA && imgB && item.img !== lastImgSrc) {
        lastImgSrc = item.img;
        var incoming = imgSlotA ? imgB : imgA;
        var outgoing = imgSlotA ? imgA : imgB;
        imgSlotA = !imgSlotA;
        incoming.src = item.img;
        incoming.alt = item.title;
        incoming.classList.add("is-visible");
        outgoing.classList.remove("is-visible");
      }
    }

    function applyFilter(animateRows) {
      var q = searchInput ? (searchInput.value || "").trim().toLocaleLowerCase("tr") : "";
      visibleIndices = [];
      var stagger = 0;

      rows.forEach(function (row) {
        var idx = parseInt(row.getAttribute("data-dir-item"), 10);
        var item = itemsData[idx];
        var catMatch = activeFilter === "all" || (item && item.cat === activeFilter);
        var qMatch = !q || (item && item.search.indexOf(q) !== -1);
        var show = Boolean(catMatch && qMatch);

        row.hidden = !show;
        if (show) {
          visibleIndices.push(idx);
          row.style.setProperty("--stagger-i", String(stagger++));
          if (animateRows && !prefersReduced) {
            row.classList.remove("is-entering");
            void row.offsetWidth;
            row.classList.add("is-entering");
          }
        }
      });

      if (countEl) {
        countEl.textContent = visibleIndices.length + " alan";
      }
      if (emptyEl) {
        emptyEl.hidden = visibleIndices.length > 0;
      }
      if (visibleIndices.length > 0 && visibleIndices.indexOf(activeIdx) === -1) {
        setPreview(visibleIndices[0], true);
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        activeFilter = tab.getAttribute("data-dir-filter") || "all";
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        moveGlider(tab);
        applyFilter(true);
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        applyFilter(false);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (searchInput) searchInput.value = "";
        activeFilter = "all";
        tabs.forEach(function (t, i) {
          var on = i === 0;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        moveGlider(tabs[0]);
        applyFilter(true);
      });
    }

    /* AnimatedWebs Pro Prism Spotlight + Live Hover/Focus Preview Sync */
    function bindSpotlight(el) {
      if (!el || isCoarse) return;
      var sRaf = 0;
      el.addEventListener(
        "pointermove",
        function (e) {
          if (sRaf) return;
          sRaf = requestAnimationFrame(function () {
            sRaf = 0;
            var r = el.getBoundingClientRect();
            el.style.setProperty("--mx", (((e.clientX - r.left) / Math.max(1, r.width)) * 100).toFixed(1) + "%");
            el.style.setProperty("--my", (((e.clientY - r.top) / Math.max(1, r.height)) * 100).toFixed(1) + "%");
            el.style.setProperty("--o", "1");
          });
        },
        { passive: true }
      );
      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--o", "0");
      });
    }

    bindSpotlight(preview);

    rows.forEach(function (row) {
      var idx = parseInt(row.getAttribute("data-dir-item"), 10);
      bindSpotlight(row);
      row.addEventListener("pointerenter", function () {
        if (!isCoarse) setPreview(idx, true);
      });
      row.addEventListener("focus", function () {
        setPreview(idx, true);
      });
    });

    function stepPreview(dir) {
      if (!visibleIndices.length) return;
      var pos = visibleIndices.indexOf(activeIdx);
      if (pos === -1) pos = 0;
      var nextPos = (pos + dir + visibleIndices.length) % visibleIndices.length;
      setPreview(visibleIndices[nextPos], true);
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        stepPreview(-1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        stepPreview(1);
      });
    }

    var activeTab = root.querySelector(".an-dir-tab.is-active") || tabs[0];
    requestAnimationFrame(function () {
      moveGlider(activeTab);
    });
    window.addEventListener(
      "resize",
      function () {
        var cur = root.querySelector(".an-dir-tab.is-active") || tabs[0];
        moveGlider(cur);
      },
      { passive: true }
    );
  })();

  /* ========================================================================
     5C. CHAPTER 05: ANIMATEDWEBS PRO MAGNETIC TEAM GRID (CHARGED FIELD + FLIP CARDS)
     ======================================================================== */
  (function initMagneticTeamGrid() {
    var root = document.querySelector("[data-mt-root]");
    if (!root) return;

    var grid = root.querySelector("[data-mt-grid]");
    var dock = root.querySelector("[data-mt-filter-bar]");
    var glider = root.querySelector("[data-mt-glider]");
    var tabs = Array.from(root.querySelectorAll("[data-mt-filter]"));
    var countEl = root.querySelector("[data-mt-count]");
    var underline = root.querySelector("[data-mt-underline]");
    var slots = Array.from(root.querySelectorAll(".an-mt-slot"));
    var specSlots = Array.from(root.querySelectorAll("[data-mt-card]"));
    var matchSlot = root.querySelector("[data-mt-match]");
    var mobPrev = root.querySelector("[data-mt-mob-prev]");
    var mobNext = root.querySelector("[data-mt-mob-next]");

    var activeFilter = "all";

    function moveGlider(tab) {
      if (!dock || !glider || !tab) return;
      glider.style.width = tab.offsetWidth + "px";
      glider.style.transform = "translate3d(" + tab.offsetLeft + "px, 0, 0)";
    }

    /* Scroll-expanding copper headline underline */
    if (underline) {
      if ("IntersectionObserver" in window && !prefersReduced) {
        new IntersectionObserver(
          function (en, obs) {
            if (en[0] && en[0].isIntersecting) {
              underline.classList.add("is-drawn");
              obs.disconnect();
            }
          },
          { threshold: 0.2 }
        ).observe(root);
      } else {
        underline.classList.add("is-drawn");
      }
    }

    /* Elastic Category Filtering + Choreographed Stagger */
    function applyFilter() {
      var visible = 0;
      specSlots.forEach(function (slot) {
        var groups = (slot.getAttribute("data-groups") || "").split(/\s+/);
        var show = activeFilter === "all" || groups.indexOf(activeFilter) !== -1;
        slot.hidden = !show;
        slot.classList.remove("is-flipped");
        if (show) {
          slot.style.setProperty("--stagger-i", String(visible++));
          if (!prefersReduced) {
            slot.classList.remove("is-entering");
            void slot.offsetWidth;
            slot.classList.add("is-entering");
          }
        }
      });
      if (matchSlot) {
        matchSlot.hidden = activeFilter !== "all";
      }
      if (countEl) {
        countEl.textContent = visible + " uzman";
      }
      if (grid && window.innerWidth <= 640) {
        grid.scrollTo({ left: 0, behavior: prefersReduced ? "auto" : "smooth" });
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        activeFilter = tab.getAttribute("data-mt-filter") || "all";
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        moveGlider(tab);
        applyFilter();
      });
    });

    /* Mobile Snap-X Carousel Arrow Controls */
    if (grid && mobPrev && mobNext) {
      var scrollStep = function (dir) {
        var step = Math.max(240, grid.clientWidth * 0.8);
        grid.scrollBy({ left: dir * step, behavior: prefersReduced ? "auto" : "smooth" });
      };
      mobPrev.addEventListener("click", function () { scrollStep(-1); });
      mobNext.addEventListener("click", function () { scrollStep(1); });
    }

    /* Intentional Hover Flip (Desktop) + Tap-to-Flip (Touch/Button) + Prism Copper Back-Plate Spotlight */
    specSlots.forEach(function (slot) {
      var hoverTimer = 0;
      var flipBtn = slot.querySelector("[data-mt-flip-trigger]");
      var closeBtn = slot.querySelector("[data-mt-flip-close]");
      var backPlate = slot.querySelector("[data-mt-back]");

      function setFlipped(val) {
        if (val) {
          specSlots.forEach(function (other) {
            if (other !== slot) other.classList.remove("is-flipped");
          });
        }
        slot.classList.toggle("is-flipped", val);
      }

      if (!isCoarse && backPlate) {
        var bRaf = 0;
        backPlate.addEventListener(
          "pointermove",
          function (e) {
            if (bRaf) return;
            bRaf = requestAnimationFrame(function () {
              bRaf = 0;
              var r = backPlate.getBoundingClientRect();
              backPlate.style.setProperty("--bmx", (((e.clientX - r.left) / Math.max(1, r.width)) * 100).toFixed(1) + "%");
              backPlate.style.setProperty("--bmy", (((e.clientY - r.top) / Math.max(1, r.height)) * 100).toFixed(1) + "%");
              backPlate.style.setProperty("--bo", "1");
            });
          },
          { passive: true }
        );
        backPlate.addEventListener("pointerleave", function () {
          backPlate.style.setProperty("--bo", "0");
        });
      }

      if (!isCoarse) {
        slot.addEventListener("pointerenter", function () {
          clearTimeout(hoverTimer);
          hoverTimer = window.setTimeout(function () {
            setFlipped(true);
          }, 190);
        });
        slot.addEventListener("pointerleave", function () {
          clearTimeout(hoverTimer);
          setFlipped(false);
        });
      }

      slot.addEventListener("click", function (e) {
        if (e.target && e.target.closest && e.target.closest("a, [data-spec-quick], [data-mt-flip-close]")) {
          return;
        }
        if (isCoarse || (e.target && e.target.closest && e.target.closest("[data-mt-flip-trigger]"))) {
          e.preventDefault();
          clearTimeout(hoverTimer);
          setFlipped(!slot.classList.contains("is-flipped"));
        }
      });

      if (flipBtn) {
        flipBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          clearTimeout(hoverTimer);
          setFlipped(true);
        });
      }
      if (closeBtn) {
        closeBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          clearTimeout(hoverTimer);
          setFlipped(false);
        });
      }
    });

    /* AnimatedWebs Pro Section-Wide Magnetic Spring Field Physics (60fps rAF) */
    if (!isCoarse && !prefersReduced && grid) {
      var pointer = { active: false, x: 0, y: 0 };
      var springs = slots.map(function () {
        return { x: 0, y: 0, rx: 0, ry: 0, vx: 0, vy: 0, vrx: 0, vry: 0 };
      });
      var magRaf = 0;
      var inView = true;

      function tickMagnetic() {
        magRaf = 0;
        if (!inView || document.hidden || window.innerWidth <= 640) return;

        var moving = false;
        var radius = 460;
        var stiffness = 0.14;
        var damping = 0.72;

        for (var i = 0; i < slots.length; i++) {
          var el = slots[i];
          if (el.hidden) continue;
          var sp = springs[i];
          var tx = 0;
          var ty = 0;
          var trx = 0;
          var tryDeg = 0;

          if (pointer.active) {
            var r = el.getBoundingClientRect();
            var cx = r.left + r.width * 0.5;
            var cy = r.top + r.height * 0.5;
            var dx = pointer.x - cx;
            var dy = pointer.y - cy;
            var dist = Math.hypot(dx, dy);

            if (dist < radius) {
              var strength = Math.pow(1 - dist / radius, 1.6);
              var isHovered = el.matches(":hover");
              el.classList.toggle("is-near", dist < 240);
              if (isHovered) {
                tx = clamp(dx / Math.max(1, r.width * 0.5), -1, 1) * 6;
                ty = clamp(dy / Math.max(1, r.height * 0.5), -1, 1) * 6 - 5;
                if (!el.classList.contains("is-flipped")) {
                  trx = clamp(-dy / Math.max(1, r.height * 0.5), -1, 1) * 6.5;
                  tryDeg = clamp(dx / Math.max(1, r.width * 0.5), -1, 1) * 6.5;
                }
              } else {
                /* Gentle charged-particle repulsion on neighboring cards */
                var inv = dist > 1 ? 1 / dist : 0;
                tx = -dx * inv * strength * 11;
                ty = -dy * inv * strength * 11;
                trx = (dy * inv) * strength * 4.2;
                tryDeg = (-dx * inv) * strength * 4.2;
              }
            } else {
              el.classList.remove("is-near");
            }
          } else {
            el.classList.remove("is-near");
          }

          sp.vx = (sp.vx + (tx - sp.x) * stiffness) * damping;
          sp.vy = (sp.vy + (ty - sp.y) * stiffness) * damping;
          sp.vrx = (sp.vrx + (trx - sp.rx) * stiffness) * damping;
          sp.vry = (sp.vry + (tryDeg - sp.ry) * stiffness) * damping;

          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.rx += sp.vrx;
          sp.ry += sp.vry;

          if (
            Math.abs(sp.x) + Math.abs(sp.y) + Math.abs(sp.rx) + Math.abs(sp.ry) +
            Math.abs(sp.vx) + Math.abs(sp.vy) > 0.04
          ) {
            moving = true;
            el.style.transform =
              "translate3d(" + sp.x.toFixed(2) + "px," + sp.y.toFixed(2) + "px,0) " +
              "rotateX(" + sp.rx.toFixed(2) + "deg) rotateY(" + sp.ry.toFixed(2) + "deg)";
          } else if (el.style.transform) {
            sp.x = sp.y = sp.rx = sp.ry = 0;
            el.style.transform = "";
          }
        }

        if (pointer.active || moving) {
          magRaf = requestAnimationFrame(tickMagnetic);
        }
      }

      function wakeMag() {
        if (!magRaf && inView && !document.hidden) {
          magRaf = requestAnimationFrame(tickMagnetic);
        }
      }

      root.addEventListener(
        "pointermove",
        function (e) {
          pointer.active = true;
          pointer.x = e.clientX;
          pointer.y = e.clientY;
          var rr = root.getBoundingClientRect();
          root.style.setProperty("--field-x", (((e.clientX - rr.left) / Math.max(1, rr.width)) * 100).toFixed(1) + "%");
          root.style.setProperty("--field-y", (((e.clientY - rr.top) / Math.max(1, rr.height)) * 100).toFixed(1) + "%");
          wakeMag();
        },
        { passive: true }
      );

      root.addEventListener("pointerleave", function () {
        pointer.active = false;
        wakeMag();
      });

      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) {
          inView = Boolean(en[0] && en[0].isIntersecting);
          if (!inView) {
            pointer.active = false;
          }
        }).observe(root);
      }
    }

    var initTab = root.querySelector(".an-mt-tab.is-active") || tabs[0];
    requestAnimationFrame(function () {
      moveGlider(initTab);
    });
    window.addEventListener(
      "resize",
      function () {
        var cur = root.querySelector(".an-mt-tab.is-active") || tabs[0];
        moveGlider(cur);
      },
      { passive: true }
    );
  })();

  /* ========================================================================
     6. INTERACTIVE PERSONAL CARE CONCIERGE + ANIMATEDWEBS PRO RIBBON FIELD WEBGL
     ======================================================================== */
  (function initCarePlanner() {
    var root = document.querySelector("[data-planner-root]");
    var dataEl = document.getElementById("plannerData");
    if (!root || !dataEl) return;

    var cfg = null;
    try {
      cfg = JSON.parse(dataEl.textContent || "null");
    } catch (_e) {
      return;
    }
    if (!cfg || !cfg.areas) return;

    var areaBtns = Array.from(root.querySelectorAll("[data-plan-area]"));
    var branchDock = root.querySelector("[data-plan-branch-dock]");
    var branchGlider = root.querySelector("[data-plan-branch-glider]");
    var branchBtns = Array.from(root.querySelectorAll("[data-plan-branch]"));

    var imgA = root.querySelector("[data-plan-img-a]");
    var imgB = root.querySelector("[data-plan-img-b]");
    var cardBody = root.querySelector("[data-plan-body]");
    var outKicker = root.querySelector("[data-plan-kicker]");
    var outMetaShort = root.querySelector("[data-plan-meta-short]");
    var outTitle = root.querySelector("[data-plan-title]");
    var outDesc = root.querySelector("[data-plan-desc]");
    var outMeta = root.querySelector("[data-plan-meta]");
    var outTags = root.querySelector("[data-plan-tags]");
    var outSpecs = root.querySelector("[data-plan-specs]");
    var outWa = root.querySelector("[data-plan-wa]");
    var outMore = root.querySelector("[data-plan-more]");

    var state = {
      area: areaBtns[0] ? areaBtns[0].getAttribute("data-plan-area") : "bireysel",
      branch: branchBtns[0] ? branchBtns[0].getAttribute("data-plan-branch") : "bostanci",
    };

    var branchLabels = {
      bostanci: "Kadıköy / Bostancı Şubesi (Yüz Yüze)",
      atasehir: "Ataşehir Şubesi (Yüz Yüze)",
      online: "Online Danışmanlık (Görüntülü · TR / EN)",
    };

    var slotA = true;
    var lastImg = "";
    var renderedOnce = false;

    /* AnimatedWebs Pro Ribbon Field WebGL Background (re-paletted in luxury warm copper/gold/sage) */
    var targetPal = [
      [0.78, 0.42, 0.25],
      [0.92, 0.72, 0.52],
      [0.46, 0.28, 0.2],
    ];
    var curPal = [
      [0.78, 0.42, 0.25],
      [0.92, 0.72, 0.52],
      [0.46, 0.28, 0.2],
    ];

    (function initRibbonField() {
      var canvas = document.getElementById("an-plan-ribbon-canvas");
      if (!canvas || prefersReduced) return;
      var gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false });
      if (!gl) return;

      var vSrc = "attribute vec2 position; void main(){ gl_Position = vec4(position, 0.0, 1.0); }";
      var fSrc = [
        "precision highp float;",
        "uniform vec2 resolution;",
        "uniform float time;",
        "uniform vec2 pointer;",
        "uniform vec3 colA;",
        "uniform vec3 colB;",
        "uniform vec3 colC;",
        "float ribbon(vec2 uv, float offset, float width, float phase) {",
        "  float y = 0.52 + 0.19 * sin((uv.x * 2.15) + phase) + 0.045 * sin((uv.x * 6.4) - phase * 0.65);",
        "  float d = abs(uv.y - y - offset);",
        "  return exp(-(d * d) / width);",
        "}",
        "void main() {",
        "  vec2 uv = gl_FragCoord.xy / resolution.xy;",
        "  float t = time * 0.24;",
        "  float drift = (pointer.x - 0.5) * 0.08;",
        "  float vDrift = (pointer.y - 0.5) * 0.04;",
        "  float r1 = ribbon(vec2(uv.x + drift, uv.y + vDrift), 0.04, 0.0085, t + 0.8);",
        "  float r2 = ribbon(vec2(uv.x - drift * 0.7, uv.y - vDrift * 0.6), -0.22, 0.011, t + 3.1);",
        "  float r3 = ribbon(vec2(uv.x + drift * 0.4, uv.y), 0.24, 0.018, t + 1.9);",
        "  vec3 col = vec3(0.0);",
        "  col += colA * r1 * 0.85;",
        "  col += colB * r2 * 0.62;",
        "  col += colC * r3 * 0.72;",
        "  float bloom = exp(-pow(distance(uv, vec2(0.24 + drift * 0.5, 0.44 + 0.04 * sin(t))), 2.0) / 0.16);",
        "  col += colA * bloom * 0.28;",
        "  float alpha = clamp((r1 * 0.7 + r2 * 0.55 + r3 * 0.4 + bloom * 0.3), 0.0, 0.88);",
        "  gl_FragColor = vec4(col, alpha);",
        "}",
      ].join("\n");

      function compile(type, src) {
        var sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
        return sh;
      }

      var vs = compile(gl.VERTEX_SHADER, vSrc);
      var fs = compile(gl.FRAGMENT_SHADER, fSrc);
      if (!vs || !fs) return;
      var prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);

      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      var posLoc = gl.getAttribLocation(prog, "position");
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      var uRes = gl.getUniformLocation(prog, "resolution");
      var uTime = gl.getUniformLocation(prog, "time");
      var uPtr = gl.getUniformLocation(prog, "pointer");
      var uColA = gl.getUniformLocation(prog, "colA");
      var uColB = gl.getUniformLocation(prog, "colB");
      var uColC = gl.getUniformLocation(prog, "colC");

      var ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
      var visible = true;
      var raf = 0;
      var start = performance.now();

      function resizeCanvas() {
        var r = root.getBoundingClientRect();
        var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.max(1, Math.round(r.width * dpr));
        canvas.height = Math.max(1, Math.round(r.height * dpr));
        gl.viewport(0, 0, canvas.width, canvas.height);
      }

      function tick(now) {
        raf = 0;
        if (!visible || document.hidden) return;
        ptr.x += (ptr.tx - ptr.x) * 0.045;
        ptr.y += (ptr.ty - ptr.y) * 0.045;
        for (var i = 0; i < 3; i++) {
          for (var c = 0; c < 3; c++) {
            curPal[i][c] += (targetPal[i][c] - curPal[i][c]) * 0.05;
          }
        }
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, (now - start) / 1000);
        gl.uniform2f(uPtr, ptr.x, ptr.y);
        gl.uniform3fv(uColA, curPal[0]);
        gl.uniform3fv(uColB, curPal[1]);
        gl.uniform3fv(uColC, curPal[2]);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        raf = requestAnimationFrame(tick);
      }

      function startLoop() {
        if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick);
      }

      if (!isCoarse) {
        root.addEventListener(
          "pointermove",
          function (e) {
            var r = root.getBoundingClientRect();
            ptr.tx = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
            ptr.ty = clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1);
          },
          { passive: true }
        );
      }

      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) {
          visible = Boolean(en[0] && en[0].isIntersecting);
          if (visible) startLoop();
        }).observe(root);
      }

      window.addEventListener("resize", resizeCanvas, { passive: true });
      resizeCanvas();
      startLoop();
    })();

    function moveBranchGlider() {
      if (!branchDock || !branchGlider) return;
      var activeBtn = branchDock.querySelector(".an-plan-branch-btn.is-active") || branchBtns[0];
      if (!activeBtn) return;
      branchGlider.style.width = activeBtn.offsetWidth + "px";
      branchGlider.style.transform = "translate3d(" + activeBtn.offsetLeft + "px, 0, 0)";
    }

    function render(animateSwap) {
      var a = cfg.areas[state.area];
      if (!a) return;

      areaBtns.forEach(function (b) {
        var on = b.getAttribute("data-plan-area") === state.area;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      branchBtns.forEach(function (b) {
        var on = b.getAttribute("data-plan-branch") === state.branch;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      moveBranchGlider();

      if (Array.isArray(a.palette) && a.palette.length === 3) {
        targetPal = a.palette;
      }

      var bLabel = branchLabels[state.branch] || branchLabels.bostanci;
      if (outKicker) outKicker.textContent = a.kicker + " · " + (state.branch === "online" ? "TR / EN ONLİNE" : "YÜZ YÜZE");
      if (outMetaShort) outMetaShort.textContent = a.duration;
      if (outTitle) outTitle.textContent = a.title;
      if (outDesc) outDesc.textContent = a.desc;
      if (outMeta) outMeta.textContent = bLabel + " · " + a.duration;

      if (imgA && imgB && a.img && a.img !== lastImg) {
        lastImg = a.img;
        var incoming = slotA ? imgB : imgA;
        var outgoing = slotA ? imgA : imgB;
        slotA = !slotA;
        incoming.src = a.img;
        incoming.alt = a.title;
        incoming.style.objectPosition = a.imgPos || "50% 18%";
        incoming.classList.add("is-visible");
        outgoing.classList.remove("is-visible");
      }

      if (animateSwap && renderedOnce && cardBody && !prefersReduced) {
        cardBody.classList.remove("is-swapping");
        void cardBody.offsetWidth;
        cardBody.classList.add("is-swapping");
      }
      renderedOnce = true;

      if (outTags) {
        outTags.innerHTML = a.methods
          .map(function (m) {
            return "<span>" + m + "</span>";
          })
          .join("");
      }

      if (outSpecs && Array.isArray(a.specs)) {
        outSpecs.innerHTML = a.specs
          .map(function (s) {
            return (
              '<button type="button" class="an-plan-spec-chip" data-plan-open-spec="' +
              s.idx +
              '">' +
              '<img src="' +
              s.image +
              '" alt="' +
              s.name +
              '" style="object-position:' +
              (s.crop || "50% 16%") +
              '" width="38" height="38" loading="lazy" />' +
              '<span class="an-plan-spec-info"><b>' +
              s.name +
              "</b><small>" +
              s.role +
              '</small></span><span class="an-plan-spec-plus" aria-hidden="true">+</span>' +
              "</button>"
            );
          })
          .join("");

        outSpecs.querySelectorAll("[data-plan-open-spec]").forEach(function (chip) {
          chip.addEventListener("click", function () {
            var idx = parseInt(chip.getAttribute("data-plan-open-spec") || "0", 10);
            if (typeof window.__anezOpenSpecDrawer === "function") {
              window.__anezOpenSpecDrawer(idx);
            }
          });
        });
      }

      if (outWa) {
        var msg =
          "Merhaba, ANEZ Psikoloji " +
          bLabel +
          " kapsamında '" +
          a.title +
          "' için uzman eşleştirmesi ve ilk seans randevusu almak istiyorum.";
        outWa.setAttribute(
          "href",
          "https://api.whatsapp.com/send?phone=905456189221&text=" + encodeURIComponent(msg)
        );
      }

      if (outMore) {
        outMore.setAttribute("href", a.href);
      }
    }

    /* Prism Spotlight on Visual Domain Tiles */
    if (!isCoarse) {
      areaBtns.forEach(function (tile) {
        var tRaf = 0;
        tile.addEventListener(
          "pointermove",
          function (e) {
            if (tRaf) return;
            tRaf = requestAnimationFrame(function () {
              tRaf = 0;
              var r = tile.getBoundingClientRect();
              tile.style.setProperty("--mx", (((e.clientX - r.left) / Math.max(1, r.width)) * 100).toFixed(1) + "%");
              tile.style.setProperty("--my", (((e.clientY - r.top) / Math.max(1, r.height)) * 100).toFixed(1) + "%");
              tile.style.setProperty("--o", "1");
            });
          },
          { passive: true }
        );
        tile.addEventListener("pointerleave", function () {
          tile.style.setProperty("--o", "0");
        });
      });
    }

    areaBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        state.area = b.getAttribute("data-plan-area") || "bireysel";
        render(true);
      });
    });

    branchBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        state.branch = b.getAttribute("data-plan-branch") || "bostanci";
        render(true);
      });
    });

    window.addEventListener("resize", moveBranchGlider, { passive: true });
    render(false);
    requestAnimationFrame(moveBranchGlider);
  })();

  /* ========================================================================
     7. ANIMATEDWEBS PRO SWIPE STACK CLIENT STORIES + SYNCED 35MM PHOTO WINDOW
     ======================================================================== */
  (function initStoriesShowcase() {
    var root = document.querySelector("[data-stories-root]");
    var dataEl = document.getElementById("storiesData");
    if (!root || !dataEl) return;

    var stories = [];
    try {
      stories = JSON.parse(dataEl.textContent || "[]");
    } catch (_e) {
      return;
    }
    if (!stories.length) return;

    var deck = root.querySelector("[data-st-deck]");
    var cards = Array.from(root.querySelectorAll("[data-st-card]"));
    var pips = Array.from(root.querySelectorAll("[data-st-pip]"));
    var prevBtn = root.querySelector("[data-stories-prev]");
    var nextBtn = root.querySelector("[data-stories-next]");
    var counter = root.querySelector("[data-stories-read]");
    var imgA = root.querySelector("[data-st-img-a]");
    var imgB = root.querySelector("[data-st-img-b]");
    var capBranch = root.querySelector("[data-st-photo-branch]");
    var capText = root.querySelector("[data-st-photo-cap]");
    var statsWrap = root.querySelector("[data-st-stats]");
    if (!deck || !cards.length) return;

    var total = cards.length;
    var cur = 0;
    var busy = false;
    var slotA = true;
    var lastImg = stories[0].img;
    var onScreen = false;
    var paused = false;

    function layoutStack() {
      cards.forEach(function (card, i) {
        var offset = (i - cur + total) % total;
        card.classList.remove("is-dragging", "is-flinging");
        card.style.transform = "";
        card.style.opacity = "";
        if (offset < 4) {
          card.setAttribute("data-stack-pos", String(offset));
          card.setAttribute("aria-hidden", offset === 0 ? "false" : "true");
        } else {
          card.removeAttribute("data-stack-pos");
          card.setAttribute("aria-hidden", "true");
        }
      });

      pips.forEach(function (pip, i) {
        var on = i === cur;
        pip.classList.toggle("is-active", on);
        pip.setAttribute("aria-pressed", on ? "true" : "false");
      });

      if (counter) {
        counter.textContent = String(cur + 1).padStart(2, "0") + " / " + String(total).padStart(2, "0");
      }

      var item = stories[cur];
      if (item) {
        if (capBranch) capBranch.textContent = item.branch;
        if (capText) capText.textContent = item.cap;
        if (imgA && imgB && item.img !== lastImg) {
          lastImg = item.img;
          var incoming = slotA ? imgB : imgA;
          var outgoing = slotA ? imgA : imgB;
          slotA = !slotA;
          incoming.src = item.img;
          incoming.alt = item.cap;
          incoming.classList.add("is-visible");
          outgoing.classList.remove("is-visible");
        }
      }
    }

    function fling(dir) {
      if (busy) return;
      var topCard = cards[cur];
      if (!topCard || prefersReduced) {
        cur = (cur + dir + total) % total;
        layoutStack();
        return;
      }
      busy = true;
      topCard.classList.add("is-flinging");
      var flyX = dir > 0 ? -540 : 540;
      var flyRot = dir > 0 ? -24 : 24;
      topCard.style.transform = "translate3d(" + flyX + "px, 28px, 0) rotate(" + flyRot + "deg)";
      topCard.style.opacity = "0";

      window.setTimeout(function () {
        cur = (cur + dir + total) % total;
        layoutStack();
        busy = false;
      }, 310);
    }

    /* Tactile Pointer Drag & Fling Physics on Active Top Card */
    var drag = { active: false, startX: 0, startT: 0, dx: 0, card: null };

    deck.addEventListener("pointerdown", function (e) {
      if (busy || prefersReduced || (e.button && e.button !== 0)) return;
      var topCard = cards[cur];
      if (!topCard || !topCard.contains(e.target)) return;
      drag.active = true;
      drag.startX = e.clientX;
      drag.startT = performance.now();
      drag.dx = 0;
      drag.card = topCard;
      topCard.classList.add("is-dragging");
      resetAuto();
    });

    window.addEventListener(
      "pointermove",
      function (e) {
        if (!drag.active || !drag.card) return;
        drag.dx = e.clientX - drag.startX;
        var rot = drag.dx / 18;
        drag.card.style.transform =
          "translate3d(" + drag.dx.toFixed(1) + "px, " + (Math.abs(drag.dx) * 0.08).toFixed(1) + "px, 0) rotate(" + rot.toFixed(2) + "deg)";
      },
      { passive: true }
    );

    function finishDrag() {
      if (!drag.active || !drag.card) return;
      var card = drag.card;
      var dx = drag.dx;
      var dt = Math.max(16, performance.now() - drag.startT);
      var velocity = Math.abs(dx) / (dt / 1000);
      drag.active = false;
      drag.card = null;
      card.classList.remove("is-dragging");

      if (Math.abs(dx) > 105 || (Math.abs(dx) > 42 && velocity > 480)) {
        fling(dx < 0 ? 1 : -1);
      } else {
        card.style.transform = "";
      }
    }

    window.addEventListener("pointerup", finishDrag);
    window.addEventListener("pointercancel", finishDrag);

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        resetAuto();
        fling(-1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        resetAuto();
        fling(1);
      });
    }

    pips.forEach(function (pip, i) {
      pip.addEventListener("click", function () {
        if (busy || i === cur) return;
        resetAuto();
        cur = i;
        layoutStack();
      });
    });

    deck.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") {
        resetAuto();
        fling(1);
      } else if (e.key === "ArrowLeft") {
        resetAuto();
        fling(-1);
      }
    });

    deck.addEventListener("pointerenter", function () { paused = true; });
    deck.addEventListener("pointerleave", function () { paused = false; });

    /* Gentle Auto-Deal Every 5.4s When Visible */
    var autoTimer = 0;
    function resetAuto() {
      if (autoTimer) window.clearInterval(autoTimer);
      if (prefersReduced) return;
      autoTimer = window.setInterval(function () {
        if (onScreen && !document.hidden && !paused && !drag.active && !busy) {
          fling(1);
        }
      }, 5400);
    }

    /* Count-Up Stats Animation on First View */
    if (statsWrap && !prefersReduced && "IntersectionObserver" in window) {
      var statEls = Array.from(statsWrap.querySelectorAll("[data-st-count]"));
      new IntersectionObserver(
        function (en, obs) {
          if (!en[0] || !en[0].isIntersecting) return;
          obs.disconnect();
          var t0 = performance.now();
          var dur = 1100;
          function stepStats(now) {
            var p = clamp((now - t0) / dur, 0, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            statEls.forEach(function (el) {
              var target = parseFloat(el.getAttribute("data-st-count") || "0");
              var pref = el.getAttribute("data-st-prefix") || "";
              var suff = el.getAttribute("data-st-suffix") || "";
              var isFloat = String(target).indexOf(".") !== -1;
              var val = isFloat ? (target * eased).toFixed(1) : String(Math.round(target * eased));
              el.textContent = pref + val + suff;
            });
            if (p < 1) requestAnimationFrame(stepStats);
          }
          requestAnimationFrame(stepStats);
        },
        { threshold: 0.35 }
      ).observe(statsWrap);
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (en) {
          onScreen = Boolean(en[0] && en[0].isIntersecting);
        },
        { threshold: 0.2 }
      ).observe(root);
    } else {
      onScreen = true;
    }

    layoutStack();
    resetAuto();
  })();

  /* ========================================================================
     7B. EDITORIAL MONOGRAPH ATELIER (SECTION 06B: HINGED BOOK + LIVE PREVIEW)
     ======================================================================== */
  (function initJournalAtelier() {
    var root = document.querySelector("[data-journal-root]");
    var dataEl = document.getElementById("journalData");
    if (!root || !dataEl) return;

    var posts = [];
    try {
      posts = JSON.parse(dataEl.textContent || "[]");
    } catch (e) {
      return;
    }
    if (!posts.length) return;

    var dock = root.querySelector("[data-jr-dock]");
    var glider = root.querySelector("[data-jr-glider]");
    var tabs = Array.from(root.querySelectorAll("[data-jr-filter]"));
    var items = Array.from(root.querySelectorAll("[data-jr-item]"));
    var prevBtn = root.querySelector("[data-jr-prev]");
    var nextBtn = root.querySelector("[data-jr-next]");
    var counterEl = root.querySelector("[data-jr-counter]");
    var stage = root.querySelector("[data-jr-stage]");
    var bodyEl = root.querySelector("[data-jr-body]");

    var imgA = root.querySelector("[data-jr-img-a]");
    var imgB = root.querySelector("[data-jr-img-b]");
    var pillEl = root.querySelector("[data-jr-pill]");
    var timeEl = root.querySelector("[data-jr-time]");
    var bookBtn = root.querySelector("[data-jr-book]");
    var bookImg = root.querySelector("[data-jr-book-img]");
    var bookNum = root.querySelector("[data-jr-book-num]");
    var bookInNum = root.querySelector("[data-jr-book-in-num]");
    var bookQuote = root.querySelector("[data-jr-book-quote]");
    var bookAuthor = root.querySelector("[data-jr-book-author]");

    var modeBtns = Array.from(root.querySelectorAll("[data-jr-mode]"));
    var titleLink = root.querySelector("[data-jr-title-link]");
    var excerptEl = root.querySelector("[data-jr-excerpt]");
    var previewEl = root.querySelector("[data-jr-preview]");
    var p1El = root.querySelector("[data-jr-p1]");
    var p2El = root.querySelector("[data-jr-p2]");
    var tagsEl = root.querySelector("[data-jr-tags]");
    var authorLink = root.querySelector("[data-jr-author-link]");
    var authorImg = root.querySelector("[data-jr-author-img]");
    var authorName = root.querySelector("[data-jr-author-name]");
    var authorRole = root.querySelector("[data-jr-author-role]");
    var readLink = root.querySelector("[data-jr-read-link]");
    var progBar = root.querySelector("[data-jr-progress]");

    var activeFilter = "all";
    var visibleIndices = posts.map(function (_, i) { return i; });
    var cur = 0;
    var activeBuf = 0;
    var mode = "excerpt";
    var hoverTimer = 0;
    var onScreen = false;
    var paused = false;
    var CYCLE_MS = 6500;
    var progStart = performance.now();
    var progRaf = 0;

    function pad2(n) {
      return n < 10 ? "0" + n : String(n);
    }

    function positionGlider(btn) {
      if (!glider || !dock || !btn) return;
      var left = btn.offsetLeft - 5;
      glider.style.width = btn.offsetWidth + "px";
      glider.style.transform = "translate3d(" + left + "px, 0, 0)";
    }

    function setMode(nextMode) {
      mode = nextMode === "preview" ? "preview" : "excerpt";
      modeBtns.forEach(function (b) {
        var isAct = b.getAttribute("data-jr-mode") === mode;
        b.classList.toggle("is-active", isAct);
        b.setAttribute("aria-selected", isAct ? "true" : "false");
      });
      if (excerptEl) excerptEl.hidden = mode === "preview";
      if (previewEl) previewEl.hidden = mode !== "preview";
      if (bookBtn) {
        bookBtn.classList.toggle("is-open", mode === "preview");
        bookBtn.setAttribute("aria-pressed", mode === "preview" ? "true" : "false");
      }
      if (mode === "preview") paused = true;
    }

    function swapHeroImage(src, alt, pos) {
      if (!imgA || !imgB) return;
      var nextEl = activeBuf === 0 ? imgB : imgA;
      var curEl = activeBuf === 0 ? imgA : imgB;
      if (curEl.getAttribute("src") === src) return;
      nextEl.src = src;
      nextEl.alt = alt || "";
      nextEl.style.objectPosition = pos || "50% 35%";
      nextEl.classList.add("is-visible");
      curEl.classList.remove("is-visible");
      activeBuf = 1 - activeBuf;
    }

    function selectPost(idx, instant) {
      var post = posts[idx];
      if (!post) return;
      cur = idx;
      progStart = performance.now();

      items.forEach(function (item) {
        var iVal = parseInt(item.getAttribute("data-jr-item") || "-1", 10);
        var isAct = iVal === idx;
        item.classList.toggle("is-active", isAct);
        if (isAct) item.setAttribute("aria-current", "true");
        else item.removeAttribute("aria-current");
      });

      var posInVis = visibleIndices.indexOf(idx);
      if (counterEl) {
        var shownIdx = posInVis >= 0 ? posInVis + 1 : idx + 1;
        counterEl.textContent = pad2(shownIdx) + " / " + pad2(visibleIndices.length);
      }

      swapHeroImage(post.img, post.title, post.imgPos);

      if (bookBtn && !instant) {
        bookBtn.classList.add("is-swapping");
        window.setTimeout(function () {
          bookBtn.classList.remove("is-swapping");
        }, 220);
      }
      if (bookImg) {
        bookImg.src = post.img;
        bookImg.style.objectPosition = post.imgPos || "50% 35%";
      }
      if (bookNum) bookNum.textContent = post.issue;
      if (bookInNum) bookInNum.textContent = post.issue;
      if (bookQuote) bookQuote.textContent = post.colophon;
      if (bookAuthor) bookAuthor.textContent = post.authorShort;

      function applyText() {
        if (pillEl) pillEl.textContent = "SAYI " + post.issue + " · " + post.category;
        if (timeEl) timeEl.textContent = post.readTime + " · " + post.date;
        if (titleLink) {
          titleLink.textContent = post.title;
          titleLink.href = post.href;
        }
        if (excerptEl) excerptEl.textContent = post.excerpt;
        if (p1El) p1El.textContent = post.firstPara || post.excerpt;
        if (p2El) p2El.textContent = post.secondPara || "";
        if (tagsEl) {
          tagsEl.innerHTML = (post.tags || [])
            .map(function (t) {
              return "<span>" + t.replace(/</g, "&lt;") + "</span>";
            })
            .join("");
        }
        if (authorLink) authorLink.href = post.authorHref;
        if (authorImg) {
          authorImg.src = post.authorImg;
          authorImg.alt = post.authorName;
        }
        if (authorName) authorName.textContent = post.authorName;
        if (authorRole) authorRole.textContent = post.authorRole;
        if (readLink) readLink.href = post.href;
      }

      if (instant || !bodyEl || prefersReduced) {
        applyText();
      } else {
        bodyEl.classList.add("is-fading");
        window.setTimeout(function () {
          applyText();
          bodyEl.classList.remove("is-fading");
        }, 120);
      }
    }

    function applyFilter(cat, btn) {
      activeFilter = cat;
      tabs.forEach(function (t) {
        var isAct = t.getAttribute("data-jr-filter") === cat;
        t.classList.toggle("is-active", isAct);
        t.setAttribute("aria-selected", isAct ? "true" : "false");
      });
      positionGlider(btn);

      visibleIndices = [];
      items.forEach(function (item) {
        var idx = parseInt(item.getAttribute("data-jr-item") || "0", 10);
        var itemCat = item.getAttribute("data-jr-cat") || "";
        var match = cat === "all" || itemCat === cat;
        item.classList.toggle("is-hidden", !match);
        if (match) visibleIndices.push(idx);
      });

      if (visibleIndices.length && visibleIndices.indexOf(cur) === -1) {
        selectPost(visibleIndices[0], false);
      } else if (visibleIndices.length) {
        selectPost(cur, true);
      }
    }

    function stepIssue(dir) {
      if (visibleIndices.length <= 1) return;
      var pos = visibleIndices.indexOf(cur);
      var nextPos = (pos + dir + visibleIndices.length) % visibleIndices.length;
      selectPost(visibleIndices[nextPos], false);
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        applyFilter(tab.getAttribute("data-jr-filter") || "all", tab);
      });
    });

    items.forEach(function (item) {
      var selBtn = item.querySelector("[data-jr-select]");
      var idx = parseInt(item.getAttribute("data-jr-item") || "0", 10);
      if (selBtn) {
        selBtn.addEventListener("click", function () {
          selectPost(idx, false);
        });
      }
      if (!isCoarse) {
        item.addEventListener("mouseenter", function () {
          window.clearTimeout(hoverTimer);
          hoverTimer = window.setTimeout(function () {
            if (idx !== cur) selectPost(idx, false);
          }, 95);
        });
        item.addEventListener("mouseleave", function () {
          window.clearTimeout(hoverTimer);
        });
      }
    });

    if (prevBtn) prevBtn.addEventListener("click", function () { stepIssue(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { stepIssue(1); });

    modeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setMode(btn.getAttribute("data-jr-mode") || "excerpt");
      });
    });

    if (bookBtn) {
      bookBtn.addEventListener("click", function () {
        setMode(mode === "preview" ? "excerpt" : "preview");
      });
    }

    root.addEventListener("pointerenter", function () { paused = true; });
    root.addEventListener("pointerleave", function () {
      if (mode !== "preview") {
        paused = false;
        progStart = performance.now();
      }
    });
    root.addEventListener("focusin", function () { paused = true; });
    root.addEventListener("focusout", function () {
      if (mode !== "preview") {
        paused = false;
        progStart = performance.now();
      }
    });

    function tickProgress(now) {
      progRaf = requestAnimationFrame(tickProgress);
      if (!onScreen || document.hidden || paused || prefersReduced || visibleIndices.length <= 1) {
        progStart = now;
        if (progBar) progBar.style.transform = "scaleX(0)";
        return;
      }
      var pct = clamp((now - progStart) / CYCLE_MS, 0, 1);
      if (progBar) progBar.style.transform = "scaleX(" + pct.toFixed(4) + ")";
      if (pct >= 1) {
        stepIssue(1);
      }
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (en) {
          onScreen = Boolean(en[0] && en[0].isIntersecting);
          if (onScreen) progStart = performance.now();
        },
        { threshold: 0.18 }
      ).observe(root);
    } else {
      onScreen = true;
    }

    var actTab = dock ? dock.querySelector(".an-jr-tab.is-active") : null;
    if (actTab) {
      requestAnimationFrame(function () { positionGlider(actTab); });
      window.addEventListener("resize", function () {
        var curTab = dock.querySelector(".an-jr-tab.is-active");
        if (curTab) positionGlider(curTab);
      }, { passive: true });
    }

    selectPost(0, true);
    if (!prefersReduced) progRaf = requestAnimationFrame(tickProgress);
  })();

  /* ========================================================================
     8. SUBTLE DARK ORBITAL CLOSING CANVAS (FUNCTION HEALTH CLOSING SANCTUARY)
     ======================================================================== */
  (function initClosingOrbit() {
    var canvas = document.getElementById("aw-orbit-canvas");
    var sec = canvas ? canvas.closest("section") : null;
    if (!canvas || !sec || prefersReduced) return;

    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var w = 1;
    var h = 1;
    var dpr = 1;
    var visible = false;
    var motes = [];
    for (var i = 0; i < 34; i++) {
      motes.push({
        a: Math.random() * Math.PI * 2,
        r: 0.18 + Math.random() * 0.42,
        sp: (0.04 + Math.random() * 0.08) * (i % 2 === 0 ? 1 : -1),
        sz: 0.9 + Math.random() * 1.5,
        al: 0.14 + Math.random() * 0.34,
      });
    }

    function resize() {
      var rect = sec.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          visible = entries[0] ? entries[0].isIntersecting : false;
        },
        { rootMargin: "140px 0px" }
      );
      io.observe(sec);
    } else {
      visible = true;
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });

    var startT = performance.now();
    function tick(now) {
      requestAnimationFrame(tick);
      if (!visible) return;
      var t = (now - startT) * 0.001;
      ctx.clearRect(0, 0, w, h);

      var cx = w * 0.5;
      var cy = h * 0.52;
      var baseR = Math.min(w, h) * 0.62;

      /* Three serene hairline warm orbital ellipses */
      var rings = [
        { rx: baseR * 0.66, ry: baseR * 0.46, rot: 0.08 + t * 0.015, alpha: 0.10 },
        { rx: baseR * 0.94, ry: baseR * 0.64, rot: -0.14 - t * 0.011, alpha: 0.08 },
        { rx: baseR * 1.24, ry: baseR * 0.82, rot: 0.22 + t * 0.008, alpha: 0.05 },
      ];
      for (var r = 0; r < rings.length; r++) {
        var rg = rings[r];
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rg.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, rg.rx, rg.ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(226, 174, 134, " + rg.alpha + ")";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      /* Delicate sunlit dust motes orbiting slowly */
      for (var m = 0; m < motes.length; m++) {
        var p = motes[m];
        var ang = p.a + t * p.sp;
        var px = cx + Math.cos(ang) * baseR * p.r * 1.55;
        var py = cy + Math.sin(ang) * baseR * p.r * 0.92;
        ctx.beginPath();
        ctx.arc(px, py, p.sz, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(232, 186, 148, " + p.al.toFixed(3) + ")";
        ctx.fill();
      }
    }
    requestAnimationFrame(tick);
  })();
})();
