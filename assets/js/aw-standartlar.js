/*!
 * ANEZ Psikoloji — Section 04 Interactive Open Monograph & Optical Brass Loupe
 * Built on AnimatedWebs Pro Sketchbook (@animatedwebs/sketchbook, Ref CFK181DC-181e9ffc)
 * 18-strip curved 3D paper-turning physics, spring solver, cursor tilt, zoom & 2.3x optical loupe.
 */
(function () {
  "use strict";

  const rootSec = document.getElementById("standartlarimiz");
  const wrap = document.getElementById("sbWrap");
  const stage = document.getElementById("sbStage");
  const sb3d = document.getElementById("sb3d");
  const book = document.getElementById("sbBook");
  const capBox = document.getElementById("sbCaptions");
  const hint = document.getElementById("sbHint");
  if (!rootSec || !wrap || !stage || !sb3d || !book) return;

  const dataNode = document.getElementById("sbPagesData");
  let PAGES = [];
  try {
    PAGES = JSON.parse(dataNode ? dataNode.textContent : "[]");
  } catch (_) {
    PAGES = [];
  }
  if (!PAGES.length) return;

  const M = PAGES.length;
  const Q = new URLSearchParams(window.location.search);
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------ the turning leaf (AnimatedWebs Pro Sketchbook) */
  const N = 18;            /* strips — smooth cylindrical paper curve */
  const SPAN = 0.4123;     /* gutter (0.500) -> top-sheet outer edge (0.0877 / 0.9123) */
  const BETA = 0.60;       /* peak curl of the arc, radians */
  const PG_Y0 = 0.070;     /* top edge of paper inside 2200x1460 canvas */
  const PG_Y1 = 0.930;     /* bottom edge of paper inside 2200x1460 canvas */

  let idx = 0;
  let turn = null;         /* turn = {dir, from, to, t} */
  let strips = [];         /* strip chain for per-frame diffuse/specular lighting */
  let inViewport = false;

  function el(t, c) {
    const e = document.createElement(t);
    if (c) e.className = c;
    return e;
  }

  function imgEl(i, side) {
    const im = new Image();
    im.className = "sb-half-img " + side;
    im.draggable = false;
    im.alt = "";
    im.decoding = "async";
    im.src = PAGES[i].url;
    return im;
  }

  function halfEl(pos, i) {
    const d = el("div", "sb-half " + pos);
    d.appendChild(imgEl(i, pos));
    d.appendChild(el("div", "gutter-shade " + pos));
    return d;
  }

  function buildCurl(dir, from, to) {
    strips = [];
    const c = el("div", "curl " + dir);
    c.style.setProperty("--n", N);
    c.style.setProperty("--span", SPAN);
    let host = c;
    for (let i = 0; i < N; i++) {
      const s = el("div", "strip");
      s.style.setProperty("--i", i);
      const gut = "calc(var(--bw) * 0.5)";
      const sw = "calc(var(--bw) * " + SPAN + " / " + N + ")";
      const A = "calc(-1 * (" + gut + " + " + i + " * " + sw + "))";
      const B = "calc(" + (i + 1) + " * " + sw + " - " + gut + ")";
      const f = el("div", "face front");
      const b = el("div", "face back");
      const dress = (node, url, px) => {
        node.style.backgroundImage = 'url("' + url + '")';
        node.style.backgroundPositionX = px;
      };
      dress(f, PAGES[from].url, dir === "next" ? A : B);
      dress(b, PAGES[to].url, dir === "next" ? B : A);
      f.appendChild(el("div", "sh"));
      f.appendChild(el("div", "gl"));
      b.appendChild(el("div", "sh"));
      b.appendChild(el("div", "gl"));
      s.appendChild(f);
      s.appendChild(b);
      if (i === N - 1) s.classList.add("edge");
      host.appendChild(s);
      host = s;
      strips.push(s);
    }
    return c;
  }

  function applyTurn(t) {
    const th = Math.PI * t;
    const beta = BETA * Math.sin(Math.PI * t);
    const D = 180 / Math.PI;
    const tt = th + beta;
    const td = (2 * beta) / N;
    sb3d.style.setProperty("--tt", (tt * D).toFixed(2) + "deg");
    sb3d.style.setProperty("--td", (td * D).toFixed(3) + "deg");
    sb3d.style.setProperty("--shade", Math.sin(Math.PI * t).toFixed(3));
    fadeCaption(t);
    for (let i = 0; i < strips.length; i++) {
      const l1 = Math.abs(Math.cos(tt - i * td));
      const l2 = Math.abs(Math.cos(tt - (i + 1) * td));
      const st = strips[i].style;
      st.setProperty("--lit", l1.toFixed(3));
      st.setProperty("--a1", ((1 - l1) * 0.62).toFixed(3));
      st.setProperty("--a2", ((1 - l2) * 0.62).toFixed(3));
    }
  }

  let capOut = null;
  let capIn = null;

  function fadeCaption(t) {
    if (!capOut || !capIn) return;
    const out = 1 - Math.max(0, Math.min(1, (t - 0.1) / 0.28));
    const inn = Math.max(0, Math.min(1, (t - 0.56) / 0.3));
    capOut.style.opacity = out.toFixed(3);
    capIn.style.opacity = inn.toFixed(3);
  }

  function caption() {
    if (!capBox) return;
    capBox.textContent = "";
    capOut = capIn = null;
    if (turn) {
      capOut = el("p", "sb-caption live");
      capOut.textContent = PAGES[turn.from].num + " · " + PAGES[turn.from].title;
      capBox.appendChild(capOut);
      capIn = el("p", "sb-caption live");
      capIn.textContent = PAGES[turn.to].num + " · " + PAGES[turn.to].title;
      capBox.appendChild(capIn);
      fadeCaption(turn.t);
    } else {
      const p = el("p", "sb-caption");
      p.textContent = PAGES[idx].num + " · " + PAGES[idx].title;
      capBox.appendChild(p);
    }
  }

  function layout() {
    const w = book.clientWidth;
    if (w > 0) sb3d.style.setProperty("--bw", w + "px");
  }

  /* Live Editorial Ledger & Plate Index Synchronization */
  const plateButtons = Array.from(rootSec.querySelectorAll("[data-sb-plate]"));
  const liveNum = rootSec.querySelector("[data-sb-live-num]");
  const liveKicker = rootSec.querySelector("[data-sb-live-kicker]");
  const liveTitle = rootSec.querySelector("[data-sb-live-title]");
  const liveDesc = rootSec.querySelector("[data-sb-live-desc]");
  const liveCta = rootSec.querySelector("[data-sb-live-cta]");
  const liveCtaLbl = rootSec.querySelector("[data-sb-live-cta-label]");
  const countRead = document.getElementById("sbCountRead");

  function marks() {
    const cur = turn ? turn.to : idx;
    const item = PAGES[cur];
    plateButtons.forEach((b, i) => {
      const active = i === cur;
      b.setAttribute("aria-current", active ? "true" : "false");
      b.classList.toggle("is-active", active);
    });
    if (countRead) {
      countRead.textContent = String(cur + 1).padStart(2, "0") + " / " + String(M).padStart(2, "0");
    }
    if (item) {
      if (liveNum) liveNum.textContent = item.num;
      if (liveKicker) liveKicker.textContent = item.kicker;
      if (liveTitle) liveTitle.textContent = item.title;
      if (liveDesc) liveDesc.textContent = item.desc;
      if (liveCta && item.href) liveCta.setAttribute("href", item.href);
      if (liveCtaLbl && item.cta) liveCtaLbl.textContent = item.cta;
    }
  }

  function paint() {
    book.textContent = "";
    if (!turn) {
      const f = el("div", "sb-full");
      const im = new Image();
      im.src = PAGES[idx].url;
      im.alt = PAGES[idx].title;
      im.draggable = false;
      im.decoding = "async";
      f.appendChild(im);
      book.appendChild(f);
      sb3d.style.setProperty("--shade", "0");
    } else {
      const next = turn.dir === "next";
      book.appendChild(halfEl("left", next ? turn.from : turn.to));
      book.appendChild(halfEl("right", next ? turn.to : turn.from));
      book.appendChild(buildCurl(turn.dir, turn.from, turn.to));
      applyTurn(turn.t);
    }
    const a = el("button", "sb-zone sb-prev");
    const b = el("button", "sb-zone sb-next");
    a.type = "button";
    b.type = "button";
    a.setAttribute("aria-label", "Önceki ilke sayfası");
    b.setAttribute("aria-label", "Sonraki ilke sayfası");
    book.appendChild(a);
    book.appendChild(b);
    layout();
    caption();
    marks();
    syncZoomLayer();
    placeLoupe();
  }

  window.addEventListener("resize", () => {
    layout();
    lx = null;
    restLoupe();
  });

  /* ------------------------------------------------------ spring loop */
  let spring = null;
  let raf = null;
  let last = 0;

  function kick() {
    if (raf === null) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }

  function animateTo(target, onDone, stiff, damp) {
    spring = { kind: "spring", v: 0, target: target, done: onDone, k: stiff || 150, c: damp || 22 };
    kick();
  }

  function tweenTo(target, dur, onDone) {
    spring = { kind: "tween", from: turn ? turn.t : 0, target: target, dur: dur, e: 0, done: onDone };
    kick();
  }

  function tick(now) {
    raf = null;
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    if (spring && turn) {
      const s = spring;
      if (s.kind === "tween") {
        s.e += dt;
        const k = Math.min(1, s.e / s.dur);
        turn.t = s.from + (s.target - s.from) * k;
        applyTurn(turn.t);
        if (k >= 1) {
          spring = null;
          const d = s.done;
          if (d) d();
        }
      } else {
        const x = turn.t - s.target;
        s.v += (-s.k * x - s.c * s.v) * dt;
        turn.t += s.v * dt;
        if (Math.abs(turn.t - s.target) < 0.002 && Math.abs(s.v) < 0.02) {
          turn.t = s.target;
          spring = null;
          applyTurn(turn.t);
          const d = s.done;
          if (d) d();
        } else {
          applyTurn(turn.t);
        }
      }
    }
    viewSpring();
    const lmoved = loupeEase();
    if ((spring || viewActive || lmoved) && raf === null) {
      raf = requestAnimationFrame(tick);
    }
  }

  /* ------------------------------------------- 3D tilt + zoom of the book */
  const TILT_X = 4.2;
  const TILT_Y = 6.5;
  const ZOOM_MIN = 0.9;
  const ZOOM_MAX = 1.48;
  const view = { rx: 0, ry: 0, z: 1, trx: 0, try_: 0, tz: 1 };
  let viewActive = false;
  let lastZ = 1;

  function applyView() {
    sb3d.style.setProperty("--rx", view.rx.toFixed(2) + "deg");
    sb3d.style.setProperty("--ry", view.ry.toFixed(2) + "deg");
    sb3d.style.setProperty("--zoom", view.z.toFixed(3));
    if (view.z !== lastZ) {
      lastZ = view.z;
      placeLoupe();
    }
  }

  function viewSpring() {
    const e = 0.14;
    let moved = false;
    for (const [k, t] of [["rx", "trx"], ["ry", "try_"], ["z", "tz"]]) {
      const d = view[t] - view[k];
      if (Math.abs(d) > 0.0006) {
        view[k] += d * e;
        moved = true;
      } else {
        view[k] = view[t];
      }
    }
    if (moved) applyView();
    viewActive = moved;
    return moved;
  }

  function setView(rx, ry, z) {
    view.trx = Math.max(-TILT_X, Math.min(TILT_X, rx));
    view.try_ = Math.max(-TILT_Y, Math.min(TILT_Y, ry));
    view.tz = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z));
    viewActive = true;
    kick();
    syncZoom();
  }

  let drag = null;
  let introOn = false;

  function tiltTo(cx, cy) {
    if (drag || REDUCED) return;
    const r = book.getBoundingClientRect();
    if (!r.width) return;
    const nx = Math.max(-1, Math.min(1, (cx - (r.left + r.width / 2)) / (r.width * 0.62)));
    const ny = Math.max(-1, Math.min(1, (cy - (r.top + r.height / 2)) / (r.height * 0.9)));
    setView(-ny * TILT_X, nx * TILT_Y, view.tz);
  }

  rootSec.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      tiltTo(e.clientX, e.clientY);
    },
    { passive: true }
  );
  rootSec.addEventListener("pointerleave", () => setView(0, 0, view.tz));
  stage.addEventListener("dblclick", () => setView(view.trx, view.try_, 1));

  /* ------------------------------------------------------- pointer drag turn */
  function hideHint() {
    if (hint) hint.classList.add("gone");
  }

  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    const onBook = e.target.closest(".sb-zone");
    if (!onBook) return;
    e.preventDefault();
    if (introOn) endIntro();
    stage.setPointerCapture(e.pointerId);
    hideHint();
    const r = book.getBoundingClientRect();
    if (!r.width) return;
    const dir = (e.clientX - r.left) / r.width > 0.5 ? "next" : "prev";
    startTurn(dir, 0);
    drag = { dir: dir, x0: e.clientX, w: r.width, moved: 0, vel: 0, tPrev: performance.now() };
  });

  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x0;
    drag.moved = Math.max(drag.moved, Math.abs(dx));
    const raw = (drag.dir === "next" ? -dx : dx) / (drag.w * 0.62);
    const t = Math.max(0, Math.min(1, raw));
    const now = performance.now();
    drag.vel = (t - (turn ? turn.t : 0)) / Math.max(0.001, (now - drag.tPrev) / 1000);
    drag.tPrev = now;
    if (turn) {
      turn.t = t;
      applyTurn(t);
    }
  });

  function endDrag() {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!turn) return;
    if (d.moved < 6) {
      commit();
      return;
    }
    const go = turn.t > 0.38 || d.vel > 1.05;
    if (go) commit();
    else cancel();
  }

  stage.addEventListener("dragstart", (e) => e.preventDefault());
  stage.addEventListener("selectstart", (e) => e.preventDefault());
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  /* ------------------------------------------------------ turn control */
  function startTurn(dir, t, targetOverride) {
    spring = null;
    if (turn) {
      idx = turn.to;
      turn = null;
    }
    shoveLoupe(dir);
    const from = idx;
    const to = typeof targetOverride === "number"
      ? targetOverride
      : dir === "next"
      ? (from + 1) % M
      : (from - 1 + M) % M;
    turn = { dir: dir, from: from, to: to, t: t || 0 };
    paint();
  }

  function commit() {
    if (!turn) return;
    if (REDUCED) {
      idx = turn.to;
      turn = null;
      paint();
      return;
    }
    animateTo(
      1,
      () => {
        idx = turn.to;
        turn = null;
        paint();
      },
      170,
      26
    );
    kick();
  }

  function cancel() {
    if (!turn) return;
    animateTo(
      0,
      () => {
        turn = null;
        paint();
      },
      150,
      24
    );
    kick();
  }

  function step(dir) {
    if (introOn) endIntro();
    if (turn) {
      idx = turn.to;
      turn = null;
    }
    startTurn(dir, 0);
    commit();
  }

  function goTo(targetIdx) {
    if (introOn) endIntro();
    if (targetIdx < 0 || targetIdx >= M) return;
    if (turn) {
      idx = turn.to;
      turn = null;
    }
    if (targetIdx === idx) return;
    const dir = targetIdx > idx ? "next" : "prev";
    if (REDUCED) {
      idx = targetIdx;
      paint();
      return;
    }
    startTurn(dir, 0, targetIdx);
    commit();
  }

  const leftBtn = document.getElementById("sbLeft");
  const rightBtn = document.getElementById("sbRight");
  if (leftBtn) leftBtn.addEventListener("click", () => { hideHint(); step("prev"); });
  if (rightBtn) rightBtn.addEventListener("click", () => { hideHint(); step("next"); });

  plateButtons.forEach((btn, i) => {
    btn.addEventListener("click", () => {
      hideHint();
      goTo(i);
    });
  });

  window.addEventListener("keydown", (e) => {
    if (!inViewport) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    /* Avoid hijacking when focus is inside another carousel */
    if (t && t.closest && (t.closest("[data-filmstrip]") || t.closest("[data-coverflow]"))) return;
    hideHint();
    step(e.key === "ArrowRight" ? "next" : "prev");
  });

  /* --------------------------------------------------- Brass & Optical Glass 2.3x Loupe */
  const loupe = document.getElementById("loupe");
  const zoomWrap = document.getElementById("zoomWrap");
  const zoomInner = document.getElementById("zoomInner");
  const zRead = document.getElementById("zRead");
  const loupeBtn = document.getElementById("loupeBtn");
  const zInBtn = document.getElementById("zIn");
  const zOutBtn = document.getElementById("zOut");

  const MAG = 2.25;
  let loupeOn = true;
  let lx = null;
  let ly = null;
  let lgrab = null;
  let lTarget = null;

  function loupeSize() {
    return Math.round(Math.max(156, Math.min(248, book.clientWidth * 0.225)));
  }

  function bookBox() {
    return { x: 0, y: 0, w: book.clientWidth, h: book.clientHeight };
  }

  function restLoupe() {
    const b = bookBox();
    if (!b.w) return;
    lx = b.x + b.w * 0.855;
    ly = b.y + b.h * 0.81;
    placeLoupe();
  }

  function syncZoomLayer() {
    if (!zoomInner) return;
    zoomInner.textContent = "";
    for (const c of book.children) {
      if (c.classList.contains("sb-zone")) continue;
      zoomInner.appendChild(c.cloneNode(true));
    }
  }

  function placeLoupe() {
    if (!loupe || !zoomWrap || !zoomInner || lx === null) return;
    const B = bookBox();
    const bw = B.w;
    const bh = B.h;
    if (!bw || !bh) return;
    const R = loupeSize() / 2;
    const bez = R * 2 * 0.058;
    loupe.style.setProperty("--lr", R * 2 + "px");
    loupe.style.transform = "translate3d(" + (lx - R).toFixed(1) + "px," + (ly - R).toFixed(1) + "px,0)";
    if (loupeOn) loupe.classList.add("on");

    const z = view.z;
    const cx = bw / 2;
    const cy = bh / 2;
    const x0 = cx + (bw * (0.5 - SPAN) - cx) * z;
    const x1 = cx + (bw * (0.5 + SPAN) - cx) * z;
    const y0 = cy + (bh * PG_Y0 - cy) * z;
    const y1 = cy + (bh * PG_Y1 - cy) * z;

    const nx = Math.max(x0, Math.min(lx, x1));
    const ny = Math.max(y0, Math.min(ly, y1));
    const inside =
      lx > x0 && lx < x1 && ly > y0 && ly < y1
        ? Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly)
        : -Math.hypot(lx - nx, ly - ny);
    const k = Math.max(0, Math.min(1, (inside + R * 0.3) / (R * 0.55)));

    zoomWrap.style.opacity = (loupeOn ? k : 0).toFixed(3);
    if (k <= 0.002) return;
    const r = (R - bez).toFixed(1);
    const mask =
      "radial-gradient(circle " +
      r +
      "px at " +
      lx.toFixed(1) +
      "px " +
      ly.toFixed(1) +
      "px,#000 calc(100% - 1px),transparent 100%)";
    zoomWrap.style.webkitMaskImage = mask;
    zoomWrap.style.maskImage = mask;

    const px = cx + (lx - cx) / z;
    const py = cy + (ly - cy) / z;
    const s = MAG * z;
    zoomInner.style.transform =
      "translate(" +
      (lx - px * s).toFixed(1) +
      "px," +
      (ly - py * s).toFixed(1) +
      "px) scale(" +
      s.toFixed(4) +
      ")";
  }

  function shoveLoupe(dir) {
    if (!loupeOn || lx === null || lgrab) return;
    const b = bookBox();
    if (!b.w) return;
    const nx = (b.w / 2 + (lx - b.x - b.w / 2) / view.z) / b.w;
    const ny = (b.h / 2 + (ly - b.y - b.h / 2) / view.z) / b.h;
    if (nx < 0.02 || nx > 0.98 || ny < PG_Y0 - 0.04 || ny > PG_Y1 + 0.04) return;
    lTarget = { x: b.x + b.w * (dir === "next" ? 0.14 : 0.86), y: b.y + b.h * 0.82 };
    kick();
  }

  function loupeEase() {
    if (!lTarget) return false;
    if (lgrab) {
      lTarget = null;
      return false;
    }
    const dx = lTarget.x - lx;
    const dy = lTarget.y - ly;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
      lx = lTarget.x;
      ly = lTarget.y;
      lTarget = null;
      placeLoupe();
      return false;
    }
    lx += dx * 0.17;
    ly += dy * 0.17;
    placeLoupe();
    return true;
  }

  if (loupe) {
    loupe.addEventListener("pointerdown", (e) => {
      if (!loupeOn || e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      if (introOn) endIntro();
      lTarget = null;
      lgrab = { cx: e.clientX, cy: e.clientY, lx0: lx, ly0: ly };
      loupe.classList.add("held");
      loupe.setPointerCapture(e.pointerId);
      hideHint();
    });
    loupe.addEventListener("pointermove", (e) => {
      if (!lgrab) return;
      const b = bookBox();
      const R = loupeSize() / 2;
      lx = Math.max(b.x - R * 0.55, Math.min(b.x + b.w + R * 0.55, lgrab.lx0 + (e.clientX - lgrab.cx)));
      ly = Math.max(b.y - R * 0.55, Math.min(b.y + b.h + R * 0.75, lgrab.ly0 + (e.clientY - lgrab.cy)));
      placeLoupe();
    });
    const dropLoupe = () => {
      lgrab = null;
      loupe.classList.remove("held");
    };
    loupe.addEventListener("pointerup", dropLoupe);
    loupe.addEventListener("pointercancel", dropLoupe);
  }

  if (loupeBtn) {
    loupeBtn.addEventListener("click", () => {
      loupeOn = !loupeOn;
      loupeBtn.setAttribute("aria-pressed", String(loupeOn));
      if (loupe) loupe.classList.toggle("on", loupeOn);
      if (loupeOn && lx === null) restLoupe();
      placeLoupe();
    });
  }

  function syncZoom() {
    if (zRead) zRead.textContent = Math.round(view.tz * 100) + "%";
    if (zOutBtn) zOutBtn.disabled = view.tz <= ZOOM_MIN + 0.001;
    if (zInBtn) zInBtn.disabled = view.tz >= ZOOM_MAX - 0.001;
  }

  if (zInBtn) {
    zInBtn.addEventListener("click", () => {
      setView(view.trx, view.try_, view.tz * 1.15);
      hideHint();
    });
  }
  if (zOutBtn) {
    zOutBtn.addEventListener("click", () => {
      setView(view.trx, view.try_, view.tz / 1.15);
      hideHint();
    });
  }

  /* ---------------------------------------------------------- viewport riffle */
  let riffle = null;
  let riffleAt = 0;
  let introPlayed = false;

  function endIntro() {
    introOn = false;
    wrap.classList.remove("intro", "b2");
  }

  function riffleStep() {
    if (!introOn || !riffle || riffleAt >= riffle.length) {
      endIntro();
      paint();
      return;
    }
    const s = riffle[riffleAt];
    wrap.classList.toggle("b2", s.bell > 0.55);
    startTurn("next", 0);
    tweenTo(1, s.dur, () => {
      idx = turn.to;
      turn = null;
      riffleAt++;
      if (introOn && riffleAt < riffle.length) {
        paint();
        riffleStep();
      } else {
        endIntro();
        paint();
      }
    });
  }

  function startIntro() {
    if (introPlayed) return;
    introPlayed = true;
    const coarse = window.matchMedia("(max-width: 640px), (pointer: coarse)").matches;
    if (coarse || REDUCED || Q.has("nointro")) {
      idx = 0;
      paint();
      return;
    }
    /* Start 3 spreads back so a gentle 3-leaf riffle lands cleanly on 01 */
    idx = (M - 3 + M) % M;
    const steps = 3;
    riffle = [];
    for (let r = 0; r < steps; r++) {
      const bell = Math.sin(Math.PI * ((r + 0.5) / steps));
      riffle.push({ bell: bell, dur: 0.28 - 0.08 * bell });
    }
    riffleAt = 0;
    introOn = true;
    wrap.classList.add("intro");
    riffleStep();
  }

  /* ------------------------------------------------------------- boot */
  (async function boot() {
    idx = 0;
    paint();
    applyView();
    syncZoom();
    restLoupe();

    await Promise.all(
      PAGES.map((p) => {
        const im = new Image();
        im.src = p.url;
        return im.decode
          ? im.decode().catch(() => {})
          : new Promise((r) => {
              im.onload = im.onerror = r;
            });
      })
    );
    restLoupe();
    wrap.dataset.ready = "1";

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            inViewport = entry.isIntersecting;
            if (entry.isIntersecting && !introPlayed) {
              setTimeout(startIntro, 140);
            }
          });
        },
        { threshold: 0.22 }
      );
      io.observe(rootSec);
    }
  })();
})();
