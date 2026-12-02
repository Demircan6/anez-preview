/*!
 * ANEZ Psikolojik Danışmanlık Merkezi — Quiet Architectural Sanctuary Interactions
 * Clean, lightweight, zero-dependency vanilla JavaScript.
 */
(function () {
  "use strict";

  var prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Sticky Header Elevation & Back-to-Top */
  var header = document.getElementById("ky-header");
  var backTop = document.querySelector("[data-back-top]");
  function onScrollFrame() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (backTop) backTop.classList.toggle("is-visible", y > 520);
  }
  window.addEventListener("scroll", onScrollFrame, { passive: true });
  onScrollFrame();
  if (backTop) {
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  /* 2. Istanbul Live Open Status Clock */
  (function initLiveClock() {
    var statusNodes = document.querySelectorAll("[data-live-status]");
    var dotNodes = document.querySelectorAll("[data-live-dot]");
    if (!statusNodes.length && !dotNodes.length) return;
    function updateClock() {
      try {
        var now = new Date();
        var trStr = now.toLocaleString("en-US", { timeZone: "Europe/Istanbul" });
        var trDate = new Date(trStr);
        var day = trDate.getDay();
        var mins = trDate.getHours() * 60 + trDate.getMinutes();
        var isSun = day === 0;
        var openMin = isSun ? 600 : 540;
        var closeMin = isSun ? 1140 : 1260;
        var isOpen = mins >= openMin && mins < closeMin;
        var label = isOpen
          ? isSun
            ? "Şu an açık · Pazar 19:00'a kadar"
            : "Şu an açık · Bugün 21:00'e kadar"
          : "Randevu hattı aktif · 09:00'da açılır";
        statusNodes.forEach(function (el) { el.textContent = label; });
        dotNodes.forEach(function (d) {
          d.style.background = isOpen ? "#5b8e58" : "#c79a63";
        });
      } catch (_e) {}
    }
    updateClock();
    setInterval(updateClock, 60000);
  })();

  /* 3. Desktop Dropdowns & Mobile Drawer */
  var navItems = document.querySelectorAll(".ky-nav-item[data-has-dropdown]");
  navItems.forEach(function (item) {
    var btn = item.querySelector("[data-dropdown-toggle]");
    if (!btn) return;
    btn.addEventListener("click", function (e) {
      if (btn.tagName === "BUTTON") {
        e.preventDefault();
        var wasOpen = item.classList.contains("is-open");
        navItems.forEach(function (n) { n.classList.remove("is-open"); });
        if (!wasOpen) item.classList.add("is-open");
      }
    });
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".ky-nav-item")) {
      navItems.forEach(function (n) { n.classList.remove("is-open"); });
    }
  });

  var drawer = document.getElementById("ky-drawer");
  var drawerBackdrop = document.getElementById("ky-drawer-backdrop");
  function setDrawer(open) {
    if (!drawer || !drawerBackdrop) return;
    drawer.classList.toggle("is-open", open);
    drawerBackdrop.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.style.overflow = open ? "hidden" : "";
  }
  document.querySelectorAll("[data-drawer-open]").forEach(function (b) {
    b.addEventListener("click", function () { setDrawer(true); });
  });
  document.querySelectorAll("[data-drawer-close]").forEach(function (b) {
    b.addEventListener("click", function () { setDrawer(false); });
  });
  document.querySelectorAll(".ky-drawer-tog").forEach(function (tog) {
    tog.addEventListener("click", function () {
      var li = tog.closest("li");
      var sub = li ? li.querySelector(".ky-drawer-sub") : null;
      if (!sub) return;
      var open = sub.classList.toggle("is-open");
      tog.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* 4. Gentle Scroll Reveals (Zero Blank-Section Trap on Fast Jump / Anchor Click) */
  var reveals = Array.from(document.querySelectorAll(".ky-reveal"));
  function revealInView() {
    var vh = window.innerHeight || 900;
    for (var i = 0; i < reveals.length; i++) {
      var el = reveals[i];
      if (el.classList.contains("is-visible")) continue;
      var r = el.getBoundingClientRect();
      if (r.top < vh + 260 && r.bottom > -260) {
        el.classList.add("is-visible");
      }
    }
  }
  if (reveals.length) {
    if ("IntersectionObserver" in window && !prefersReduced) {
      var rio = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              en.target.classList.add("is-visible");
              rio.unobserve(en.target);
            }
          });
        },
        { threshold: 0, rootMargin: "280px 0px 280px 0px" }
      );
      reveals.forEach(function (el) { rio.observe(el); });
      window.addEventListener("scroll", revealInView, { passive: true });
      window.addEventListener("hashchange", revealInView);
      revealInView();
    } else {
      reveals.forEach(function (el) { el.classList.add("is-visible"); });
    }
  }

  /* 5. Section 01: Guided Pathway Explorer */
  (function initPathwayExplorer() {
    var root = document.querySelector("[data-pathway-root]");
    var dataEl = document.getElementById("pathwayData");
    if (!root || !dataEl) return;
    var items = [];
    try { items = JSON.parse(dataEl.textContent || "[]"); } catch (_e) { return; }
    if (!items.length) return;

    var tabs = Array.from(root.querySelectorAll("[data-pathway-idx]"));
    var pwImgs = Array.from(root.querySelectorAll("[data-pw-img]"));
    var kicker = root.querySelector("[data-pw-kicker]");
    var title = root.querySelector("[data-pw-title]");
    var desc = root.querySelector("[data-pw-desc]");
    var chips = root.querySelector("[data-pw-chips]");
    var avatars = root.querySelector("[data-pw-avatars]");
    var specTitle = root.querySelector("[data-pw-spec-title]");
    var specSub = root.querySelector("[data-pw-spec-sub]");
    var primaryBtn = root.querySelector("[data-pw-primary]");
    var primaryLbl = root.querySelector("[data-pw-primary-lbl]");
    var secondaryLink = root.querySelector("[data-pw-secondary]");

    function selectPathway(idx) {
      var item = items[idx];
      if (!item) return;
      tabs.forEach(function (t, i) {
        var on = i === idx;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });
      pwImgs.forEach(function (im, i) {
        im.classList.toggle("is-active", i === idx);
      });
      if (kicker) kicker.textContent = item.kicker;
      if (title) title.textContent = item.title;
      if (desc) desc.textContent = item.desc;
      if (chips) {
        chips.innerHTML = item.chips.map(function (c) { return "<span>" + c + "</span>"; }).join("");
      }
      if (avatars) {
        avatars.innerHTML = item.avatars
          .map(function (a) {
            return '<img src="' + a.src + '" alt="' + a.name + '" width="40" height="40" loading="lazy" />';
          })
          .join("");
      }
      if (specTitle) specTitle.textContent = item.spec_title;
      if (specSub) specSub.textContent = item.spec_sub;
      if (primaryBtn) primaryBtn.setAttribute("href", item.primary_href);
      if (primaryLbl) primaryLbl.textContent = item.primary_label;
      if (secondaryLink) secondaryLink.setAttribute("href", item.secondary_href);
    }

    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        selectPathway(parseInt(t.getAttribute("data-pathway-idx") || "0", 10));
      });
    });
  })();

  /* 6. Universal Category Filters (Services Directory, Team Grid, Gallery, FAQ) */
  document.querySelectorAll("[data-filter-bar]").forEach(function (bar) {
    var targetSel = bar.getAttribute("data-filter-bar");
    var grid = targetSel ? document.querySelector(targetSel) : null;
    if (!grid) return;
    var btns = bar.querySelectorAll("[data-filter]");
    var items = grid.querySelectorAll("[data-groups]");
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-filter") || "all";
        btns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        items.forEach(function (it) {
          var groups = (it.getAttribute("data-groups") || "").split(/\s+/);
          var match = filter === "all" || groups.indexOf(filter) !== -1;
          it.hidden = !match;
        });
      });
    });
  });

  /* 7. Section 03: Specialist Quick Dossier Side Drawer */
  (function initSpecDrawer() {
    var drawerEl = document.getElementById("spec-drawer");
    var backdropEl = document.getElementById("spec-drawer-backdrop");
    var dataEl = document.getElementById("specialistsData");
    if (!drawerEl || !backdropEl || !dataEl) return;
    /* Guarantee root body stacking context so no parent section isolation can ever trap the drawer behind content */
    if (backdropEl.parentNode !== document.body) document.body.appendChild(backdropEl);
    if (drawerEl.parentNode !== document.body) document.body.appendChild(drawerEl);
    var list = [];
    try { list = JSON.parse(dataEl.textContent || "[]"); } catch (_e) { return; }

    var img = drawerEl.querySelector("[data-sd-img]");
    var badge = drawerEl.querySelector("[data-sd-badge]");
    var name = drawerEl.querySelector("[data-sd-name]");
    var role = drawerEl.querySelector("[data-sd-role]");
    var edu = drawerEl.querySelector("[data-sd-edu]");
    var bio = drawerEl.querySelector("[data-sd-bio]");
    var mods = drawerEl.querySelector("[data-sd-mods]");
    var profileA = drawerEl.querySelector("[data-sd-profile]");
    var waA = drawerEl.querySelector("[data-sd-wa]");

    function closeSpecDrawer() {
      drawerEl.classList.remove("is-open");
      backdropEl.classList.remove("is-open");
      drawerEl.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    function openSpecDrawer(idx) {
      var s = list[idx];
      if (!s) return;
      if (img) { img.src = s.image; img.alt = s.name; }
      if (badge) badge.textContent = s.badge;
      if (name) name.textContent = s.name;
      if (role) role.textContent = s.title;
      if (edu) edu.textContent = s.education;
      if (bio) bio.textContent = s.short_bio;
      if (mods) {
        mods.innerHTML = s.modalities.map(function (m) { return "<span>" + m + "</span>"; }).join("");
      }
      if (profileA) profileA.setAttribute("href", s.url);
      if (waA) waA.setAttribute("href", s.wa);
      drawerEl.scrollTop = 0;
      drawerEl.classList.add("is-open");
      backdropEl.classList.add("is-open");
      drawerEl.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    window.__anezOpenSpecDrawer = openSpecDrawer;

    document.querySelectorAll("[data-spec-quick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openSpecDrawer(parseInt(btn.getAttribute("data-spec-quick") || "0", 10));
      });
    });
    document.querySelectorAll("[data-spec-drawer-close]").forEach(function (btn) {
      btn.addEventListener("click", closeSpecDrawer);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        setDrawer(false);
        closeSpecDrawer();
      }
    });
  })();

  /* 8. Section 04: Sticky Architectural Scroll Chapters */
  (function initPillarsSplit() {
    var root = document.querySelector("[data-pillars-split]");
    if (!root) return;
    var rows = Array.from(root.querySelectorAll("[data-pillar-idx]"));
    var imgs = Array.from(root.querySelectorAll("[data-pillar-img]"));
    var counter = root.querySelector("[data-pillar-counter]");
    var capLabel = root.querySelector("[data-pillar-caption]");
    if (!rows.length) return;

    function activate(idx) {
      rows.forEach(function (r, i) { r.classList.toggle("is-active", i === idx); });
      imgs.forEach(function (im, i) { im.classList.toggle("is-active", i === idx); });
      var activeRow = rows[idx];
      if (counter) counter.textContent = String(idx + 1).padStart(2, "0") + " / " + String(rows.length).padStart(2, "0");
      if (capLabel && activeRow) capLabel.textContent = activeRow.getAttribute("data-pillar-label") || "";
    }

    rows.forEach(function (row, idx) {
      row.addEventListener("click", function () { activate(idx); });
      row.addEventListener("mouseenter", function () {
        if (window.innerWidth > 960) activate(idx);
      });
    });

    if ("IntersectionObserver" in window) {
      var pio = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              var i = parseInt(en.target.getAttribute("data-pillar-idx") || "0", 10);
              activate(i);
            }
          });
        },
        { rootMargin: "-38% 0px -44% 0px", threshold: 0.1 }
      );
      rows.forEach(function (r) { pio.observe(r); });
    }
  })();

  /* 9. Section 06: Editorial Voices Pagination (3 cards per view) */
  (function initVoicesPager() {
    var root = document.querySelector("[data-voices-root]");
    if (!root) return;
    var cards = Array.from(root.querySelectorAll(".voice-card"));
    var prev = root.querySelector("[data-voices-prev]");
    var next = root.querySelector("[data-voices-next]");
    var read = root.querySelector("[data-voices-read]");
    if (!cards.length) return;
    var perPage = 3;
    var pages = Math.max(1, Math.ceil(cards.length / perPage));
    var cur = 0;

    function render() {
      var start = cur * perPage;
      var end = start + perPage;
      cards.forEach(function (c, i) { c.hidden = !(i >= start && i < end); });
      if (read) read.textContent = String(cur + 1).padStart(2, "0") + " / " + String(pages).padStart(2, "0");
    }
    if (prev) prev.addEventListener("click", function () { cur = (cur - 1 + pages) % pages; render(); });
    if (next) next.addEventListener("click", function () { cur = (cur + 1) % pages; render(); });
    render();
  })();

  /* 10. FAQ Accordions */
  document.querySelectorAll("[data-faq-list]").forEach(function (list) {
    list.querySelectorAll(".ky-faq-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.closest(".ky-faq-item");
        if (!item) return;
        var wasOpen = item.classList.contains("is-open");
        list.querySelectorAll(".ky-faq-item").forEach(function (other) {
          other.classList.remove("is-open");
          var ob = other.querySelector(".ky-faq-btn");
          if (ob) ob.setAttribute("aria-expanded", "false");
        });
        if (!wasOpen) {
          item.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  });

  /* 11. Branch Map Switcher (iletisim.html) */
  document.querySelectorAll("[data-map-switcher]").forEach(function (sw) {
    var tabs = sw.querySelectorAll("[data-map-embed]");
    var iframe = sw.querySelector("iframe");
    var outAddr = sw.querySelector("[data-out-address]");
    var outTransit = sw.querySelector("[data-out-transit]");
    var outRoute = sw.querySelector("[data-out-route]");
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        tabs.forEach(function (x) { x.classList.remove("is-active"); });
        t.classList.add("is-active");
        if (iframe) iframe.setAttribute("src", t.getAttribute("data-map-embed") || "");
        if (outAddr) outAddr.textContent = t.getAttribute("data-address") || "";
        if (outTransit) outTransit.textContent = t.getAttribute("data-transit") || "";
        if (outRoute) outRoute.setAttribute("href", t.getAttribute("data-route") || "#");
      });
    });
  });

  /* 12. WhatsApp Appointment Form & Newsletter */
  document.querySelectorAll("[data-wa-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      var lines = [
        "Merhaba, ANEZ Psikoloji üzerinden randevu talep ediyorum.",
        "Ad Soyad: " + (fd.get("adsoyad") || ""),
        "Telefon: " + (fd.get("telefon") || ""),
        "E-Posta: " + (fd.get("eposta") || "-"),
        "Şube / Tercih: " + (fd.get("sube") || ""),
        "Alan: " + (fd.get("hizmet") || ""),
        "Uzman: " + (fd.get("uzman") || ""),
        "Not: " + (fd.get("mesaj") || "-"),
      ];
      var url = "https://api.whatsapp.com/send?phone=905456189221&text=" + encodeURIComponent(lines.join("\n"));
      window.open(url, "_blank", "noopener");
    });
  });

  document.querySelectorAll("[data-newsletter-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = form.parentElement ? form.parentElement.querySelector("[data-newsletter-msg]") : null;
      if (msg) {
        msg.textContent = "Bülten kaydınız alındı. Yeni yazılar ve atölye duyurularında sizinle paylaşacağız.";
        msg.hidden = false;
      }
      form.reset();
    });
  });

  /* 13. Share Bar */
  document.querySelectorAll("[data-share]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var kind = btn.getAttribute("data-share");
      var url = window.location.href;
      var title = document.title;
      if (kind === "whatsapp") {
        window.open("https://api.whatsapp.com/send?text=" + encodeURIComponent(title + " " + url), "_blank", "noopener");
      } else if (kind === "twitter") {
        window.open("https://twitter.com/intent/tweet?text=" + encodeURIComponent(title) + "&url=" + encodeURIComponent(url), "_blank", "noopener");
      } else if (kind === "linkedin") {
        window.open("https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(url), "_blank", "noopener");
      } else if (kind === "copy" && navigator.clipboard) {
        navigator.clipboard.writeText(url).then(function () {
          var orig = btn.textContent;
          btn.textContent = "Kopyalandı";
          setTimeout(function () { btn.textContent = orig; }, 1800);
        });
      }
    });
  });

  /* 14. Lightbox */
  var lb = document.getElementById("ky-lightbox");
  if (lb) {
    var lbImg = lb.querySelector("img");
    var lbCap = lb.querySelector("[data-lightbox-caption]");
    document.querySelectorAll("[data-lightbox-src]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        e.preventDefault();
        if (lbImg) {
          lbImg.src = el.getAttribute("data-lightbox-src") || "";
          lbImg.alt = el.getAttribute("data-lightbox-alt") || "";
        }
        if (lbCap) lbCap.textContent = el.getAttribute("data-lightbox-alt") || "";
        if (typeof lb.showModal === "function") lb.showModal();
      });
    });
    lb.querySelectorAll("[data-lightbox-close]").forEach(function (c) {
      c.addEventListener("click", function () { lb.close(); });
    });
    lb.addEventListener("click", function (e) {
      if (e.target === lb) lb.close();
    });
  }

  /* 15. Cookie Notice */
  var cookieEl = document.getElementById("ky-cookie");
  if (cookieEl) {
    try {
      if (!localStorage.getItem("anez_cookie_v2")) {
        setTimeout(function () { cookieEl.classList.add("is-visible"); }, 1400);
      }
    } catch (_e) {}
    cookieEl.querySelectorAll("[data-cookie-choice]").forEach(function (b) {
      b.addEventListener("click", function () {
        try { localStorage.setItem("anez_cookie_v2", b.getAttribute("data-cookie-choice") || "ok"); } catch (_e) {}
        cookieEl.classList.remove("is-visible");
      });
    });
  }
  /* 16. Reliable Editorial Cubic-Ease Smooth Anchor Scroll (Floating Command Dock Offset) */
  (function initSmoothAnchors() {
    var animRaf = 0;
    function cancelScrollAnim() {
      if (animRaf) {
        cancelAnimationFrame(animRaf);
        animRaf = 0;
      }
    }
    window.addEventListener("wheel", cancelScrollAnim, { passive: true });
    window.addEventListener("touchstart", cancelScrollAnim, { passive: true });

    document.addEventListener("click", function (e) {
      var link = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!link) return;
      var href = link.getAttribute("href");
      if (!href || href.length < 2) return;
      var target;
      try { target = document.querySelector(href); } catch (_err) { return; }
      if (!target) return;
      e.preventDefault();
      cancelScrollAnim();

      var startY = window.scrollY || document.documentElement.scrollTop || 0;
      var destY = Math.max(0, Math.round(target.getBoundingClientRect().top + startY - 84));
      if (target.classList.contains("ky-reveal")) target.classList.add("is-visible");

      if (prefersReduced || Math.abs(destY - startY) < 4) {
        window.scrollTo(0, destY);
        try { window.history.replaceState(null, "", href); } catch (_err) {}
        return;
      }

      var duration = Math.min(820, Math.max(420, Math.abs(destY - startY) * 0.12));
      var startTime = performance.now();
      function step(now) {
        var t = Math.min(1, (now - startTime) / duration);
        var ease = 1 - Math.pow(1 - t, 4);
        window.scrollTo(0, Math.round(startY + (destY - startY) * ease));
        if (t < 1) {
          animRaf = requestAnimationFrame(step);
        } else {
          animRaf = 0;
          try { window.history.replaceState(null, "", href); } catch (_err) {}
        }
      }
      animRaf = requestAnimationFrame(step);
    });
  })();

  /* 17. Luxury WhatsApp Concierge Cycling Message Bubbles + 2-Branch Directions Picker Sheet */
  (function initConciergeDock() {
    var bubble = document.querySelector("[data-wa-bubble]");
    var bubbleText = document.querySelector("[data-wa-bubble-text]");
    var bubbleClose = document.querySelector("[data-wa-bubble-close]");

    var messages = [
      "Size nasıl yardımcı olabiliriz?",
      "Bostancı & Ataşehir seans randevu hattı aktif.",
      "Uzman eşleştirmesi için hemen yazın.",
      "Yüz yüze veya TR / EN online randevu."
    ];
    var msgIdx = 0;
    var msgTimer = 0;
    var dismissed = false;

    try {
      dismissed = sessionStorage.getItem("anez_wa_bubble_closed") === "1";
    } catch (_e) {}

    if (bubble && !dismissed) {
      var hasHero = !!document.querySelector(".an-hero");
      var ready = false;
      function syncBubbleVis() {
        if (dismissed || !ready) return;
        var hideOnMobHero = hasHero && window.innerWidth <= 768 && (window.scrollY || 0) < 220;
        bubble.classList.toggle("is-visible", !hideOnMobHero);
      }
      window.setTimeout(function () {
        ready = true;
        syncBubbleVis();
      }, 900);
      window.addEventListener("scroll", syncBubbleVis, { passive: true });
      window.addEventListener("resize", syncBubbleVis, { passive: true });

      if (bubbleText && !prefersReduced) {
        msgTimer = window.setInterval(function () {
          if (dismissed || document.hidden) return;
          msgIdx = (msgIdx + 1) % messages.length;
          bubbleText.classList.add("is-swapping");
          window.setTimeout(function () {
            bubbleText.textContent = messages[msgIdx];
            bubbleText.classList.remove("is-swapping");
          }, 260);
        }, 5200);
      }
    }

    if (bubbleClose && bubble) {
      bubbleClose.addEventListener("click", function () {
        dismissed = true;
        if (msgTimer) window.clearInterval(msgTimer);
        bubble.classList.remove("is-visible");
        bubble.classList.add("is-dismissed");
        try { sessionStorage.setItem("anez_wa_bubble_closed", "1"); } catch (_e) {}
      });
    }

    var sheet = document.getElementById("an-dir-sheet");
    var backdrop = document.getElementById("an-dir-backdrop");
    var openBtns = Array.from(document.querySelectorAll("[data-dir-open]"));
    var closeBtns = Array.from(document.querySelectorAll("[data-dir-close]"));

    if (!sheet || !backdrop) return;

    function setDirSheet(open) {
      sheet.classList.toggle("is-open", open);
      backdrop.classList.toggle("is-open", open);
      sheet.setAttribute("aria-hidden", open ? "false" : "true");
      openBtns.forEach(function (b) {
        b.setAttribute("aria-expanded", open ? "true" : "false");
      });
      document.body.style.overflow = open ? "hidden" : "";
    }

    openBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        setDirSheet(true);
      });
    });

    closeBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        setDirSheet(false);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && sheet.classList.contains("is-open")) {
        setDirSheet(false);
      }
    });
  })();
})();
