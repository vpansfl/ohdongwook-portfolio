/* 오동욱 포트폴리오 — interactions (no dependencies) */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js-reveal");
  var THEME_KEY = "odu-portfolio-theme";

  /* ---------- theme ---------- */
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    var btn = document.querySelector(".theme-toggle");
    if (btn) {
      btn.setAttribute("aria-label", theme === "dark" ? "라이트 모드로 보기" : "다크 모드로 보기");
      btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    }
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) { /* storage blocked */ }
    if (saved !== "light" && saved !== "dark") {
      var mq = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)");
      saved = mq && mq.matches ? "light" : "dark";
    }
    applyTheme(saved);
  }

  initTheme();

  document.addEventListener("click", function (e) {
    var toggle = e.target.closest && e.target.closest(".theme-toggle");
    if (!toggle) return;
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (err) { /* ignore */ }
  });

  /* ---------- sticky header border ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("is-stuck", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- category tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var sections = Array.prototype.slice.call(document.querySelectorAll(".section[data-cat]"));

  function activate(filter, opts) {
    var options = opts || {};
    var found = false;

    tabs.forEach(function (tab) {
      var on = tab.getAttribute("data-filter") === filter;
      tab.setAttribute("aria-pressed", on ? "true" : "false");
      tab.setAttribute("tabindex", on ? "0" : "-1");
      if (on) found = true;
    });
    if (!found) {
      filter = "all";
      tabs.forEach(function (tab) {
        var on = tab.getAttribute("data-filter") === "all";
        tab.setAttribute("aria-pressed", on ? "true" : "false");
        tab.setAttribute("tabindex", on ? "0" : "-1");
      });
    }

    sections.forEach(function (sec) {
      sec.hidden = filter !== "all" && sec.getAttribute("data-cat") !== filter;
    });

    var active = document.querySelector('.tab[data-filter="' + filter + '"]');
    if (active && active.scrollIntoView) {
      active.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    }

    if (options.scroll !== false) {
      var target = filter === "all"
        ? document.getElementById("work")
        : document.getElementById("cat-" + filter);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    if (history.replaceState) {
      var hash = filter === "all" ? "" : "#" + filter;
      history.replaceState(null, "", window.location.pathname + window.location.search + hash);
    }

  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      activate(tab.getAttribute("data-filter"));
    });
    tab.addEventListener("keydown", function (e) {
      var i = tabs.indexOf(tab);
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        var next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        activate(next.getAttribute("data-filter"));
      }
    });
  });

  var initial = window.location.hash.replace("#", "");
  var validFilters = tabs.map(function (t) { return t.getAttribute("data-filter"); });
  if (initial && validFilters.indexOf(initial) > -1) {
    activate(initial, { scroll: false });
  }

  /* ---------- modal ---------- */
  var modal = document.getElementById("modal");
  var modalBody = document.getElementById("modal-body");
  var modalCat = document.getElementById("modal-cat");
  var lastTrigger = null;
  var openModalId = null;

  function openModal(id, trigger) {
    var tpl = document.getElementById("modal-" + id);
    if (!tpl || !modal) return;
    modalBody.innerHTML = "";
    modalBody.appendChild(tpl.content.cloneNode(true));
    var card = document.querySelector('[data-modal="' + id + '"]');
    var label = card ? (card.getAttribute("data-cat-label") || "") : "";
    if (modalCat) modalCat.textContent = label;
    lastTrigger = trigger || card || null;
    openModalId = id;
    if (typeof modal.showModal === "function") {
      if (!modal.open) modal.showModal();
    } else {
      modal.setAttribute("open", "");
    }
    modal.querySelector(".modal-scroll").scrollTop = 0;
    document.body.style.overflow = "hidden";
    if (history.replaceState) {
      history.replaceState(null, "", window.location.pathname + window.location.search + "#" + id);
    }
    var closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeModal() {
    if (!modal) return;
    if (typeof modal.close === "function" && modal.open) {
      modal.close();
    } else {
      modal.removeAttribute("open");
    }
  }

  document.addEventListener("click", function (e) {
    var card = e.target.closest && e.target.closest("[data-modal]");
    if (card) {
      e.preventDefault();
      openModal(card.getAttribute("data-modal"), card);
      return;
    }
    if (e.target.closest && e.target.closest(".modal-close")) {
      closeModal();
    }
  });

  if (modal) {
    modal.addEventListener("close", function () {
      document.body.style.overflow = "";
      openModalId = null;
      if (history.replaceState) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus({ preventScroll: true });
    });
    /* click on backdrop closes */
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
  }

  /* ---------- lightbox for gallery images ---------- */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");

  document.addEventListener("click", function (e) {
    var fig = e.target.closest && e.target.closest(".gallery figure");
    if (fig && lightbox && lightboxImg) {
      var img = fig.querySelector("img");
      if (!img) return;
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt || "";
      if (typeof lightbox.showModal === "function") lightbox.showModal();
    }
    if (e.target.closest && e.target.closest(".lightbox-close")) {
      if (lightbox && lightbox.open) lightbox.close();
    }
  });
  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) lightbox.close();
    });
  }

  /* ---------- deep link to an open case ---------- */
  if (initial && !validFilters.indexOf && initial.indexOf("-") > -1) {
    /* no-op guard */
  }
  if (initial && document.getElementById("modal-" + initial)) {
    setTimeout(function () { openModal(initial, null); }, 120);
  }

  /* ---------- year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
