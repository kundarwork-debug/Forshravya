/* ==========================================================================
   For Shravya — Interactive Keepsake Logic
   Live timepiece, scroll reveals, wax-seal letter, promise card, petals & modals
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Live Relationship Timepiece
        First Meet: 20 April 2022 | Married: 30 April 2023
     ------------------------------------------------------------------------ */
  const FIRST_MEET = new Date(2022, 3, 20, 0, 0, 0); // Months are 0-indexed (3 = April)
  const WEDDING_DAY = new Date(2023, 3, 30, 0, 0, 0);

  const metDaysEl = document.getElementById("metDays");
  const metDetailEl = document.getElementById("metDetail");
  const marriedPrimaryEl = document.getElementById("marriedPrimary");
  const marriedDetailEl = document.getElementById("marriedDetail");
  const annivLabelEl = document.getElementById("annivLabel");
  const annivDaysEl = document.getElementById("annivDays");
  const annivDetailEl = document.getElementById("annivDetail");

  function calendarDiff(start, end) {
    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonthEnd = new Date(end.getFullYear(), end.getMonth(), 0);
      days += prevMonthEnd.getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    return { years, months, days };
  }

  function updateTimepiece() {
    const now = new Date();
    const msPerDay = 86400000;

    // Since First Meet
    const totalMetDays = Math.max(0, Math.floor((now - FIRST_MEET) / msPerDay));
    const metCal = calendarDiff(FIRST_MEET, now);
    if (metDaysEl) {
      metDaysEl.textContent = `${totalMetDays.toLocaleString()} Days`;
    }
    if (metDetailEl) {
      metDetailEl.textContent = `${metCal.years} yrs · ${metCal.months} mos since 20 April 2022`;
    }

    // Time Married (live ticking)
    const marCal = calendarDiff(WEDDING_DAY, now);
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");
    if (marriedPrimaryEl) {
      marriedPrimaryEl.textContent = `${marCal.years}y · ${marCal.months}m · ${marCal.days}d`;
    }
    if (marriedDetailEl) {
      marriedDetailEl.textContent = `${hh}:${mm}:${ss} · since 30 April 2023`;
    }

    // Next Anniversary Countdown (April 30)
    const isAnnivToday = now.getMonth() === 3 && now.getDate() === 30;
    if (isAnnivToday) {
      const yearsToday = now.getFullYear() - WEDDING_DAY.getFullYear();
      if (annivLabelEl) annivLabelEl.textContent = "Celebrating Today";
      if (annivDaysEl) annivDaysEl.textContent = `${yearsToday} Years`;
      if (annivDetailEl) annivDetailEl.textContent = "Happy Anniversary, Shravya";
    } else {
      let nextYear = now.getFullYear();
      let nextAnniv = new Date(nextYear, 3, 30, 0, 0, 0);
      if (nextAnniv <= now) {
        nextYear += 1;
        nextAnniv = new Date(nextYear, 3, 30, 0, 0, 0);
      }
      const daysUntil = Math.ceil((nextAnniv - now) / msPerDay);
      const upcomingNumber = nextYear - WEDDING_DAY.getFullYear();
      if (annivLabelEl) annivLabelEl.textContent = "Next Anniversary";
      if (annivDaysEl) annivDaysEl.textContent = `${daysUntil} ${daysUntil === 1 ? "Day" : "Days"}`;
      if (annivDetailEl) annivDetailEl.textContent = `${ordinal(upcomingNumber)} · 30 April ${nextYear}`;
    }
  }

  function ordinal(n) {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  updateTimepiece();
  setInterval(updateTimepiece, 1000);

  /* ------------------------------------------------------------------------
     2. Header Scroll State & Active Section Links
     ------------------------------------------------------------------------ */
  const header = document.getElementById("siteHeader");
  const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 40);
  }

  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = "#" + entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === id);
            });
          }
        });
      },
      { rootMargin: "-42% 0px -48% 0px", threshold: 0 }
    );
    sections.forEach((s) => navObserver.observe(s));
  }

  /* Mobile navigation drawer */
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Gentle Scroll Reveals
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-in"));
  }

  /* ------------------------------------------------------------------------
     4. Delicate Vector Rose Petals (subtle ambient drift + celebratory bursts)
     ------------------------------------------------------------------------ */
  const petalsLayer = document.getElementById("petalsLayer");
  const petalToggle = document.getElementById("petalToggle");
  let petalsEnabled = !prefersReducedMotion;

  const petalPalette = [
    { fill: "#ebd1d4", stroke: "#d9b4b9" }, // blush silk
    { fill: "#f4eae0", stroke: "#e2d2c3" }, // jasmine cream
    { fill: "#d5a6ae", stroke: "#bf8892" }, // muted rosewood
    { fill: "#dec59b", stroke: "#c9ab77" }  // champagne leaf
  ];

  const petalPaths = [
    "M12 2C6 4 2 11 4 18c2 5 7 5 11 1 5-5 7-13 3-17-2-2-4-1-6 0Z",
    "M10 1C4 5 1 13 6 19c4 4 11 2 13-5 2-6-2-13-9-13Z",
    "M11 2C5 3 2 10 5 17c3 6 10 6 13-1 3-6 0-15-7-14Z"
  ];

  function spawnPetal(options = {}) {
    if (!petalsLayer || !petalsEnabled || prefersReducedMotion) return;

    const petal = document.createElement("div");
    petal.className = "petal";

    const size = options.size ?? 11 + Math.random() * 11;
    const left = options.left ?? Math.random() * 100;
    const duration = options.duration ?? 9 + Math.random() * 6;
    const driftX = (Math.random() - 0.5) * 140;
    const opacity = options.opacity ?? 0.52 + Math.random() * 0.25;
    const palette = petalPalette[Math.floor(Math.random() * petalPalette.length)];
    const path = petalPaths[Math.floor(Math.random() * petalPaths.length)];

    petal.style.width = `${size}px`;
    petal.style.height = `${size}px`;
    petal.style.left = `${left}vw`;
    petal.style.animationDuration = `${duration}s`;
    petal.style.setProperty("--drift-x", `${driftX}px`);
    petal.style.setProperty("--petal-opacity", String(opacity));

    petal.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}" fill="${palette.fill}" stroke="${palette.stroke}" stroke-width="0.4" opacity="0.92"/></svg>`;

    petalsLayer.appendChild(petal);

    setTimeout(() => {
      petal.remove();
    }, duration * 1000 + 200);
  }

  function petalBurst(count = 16) {
    if (!petalsEnabled || prefersReducedMotion) return;
    for (let i = 0; i < count; i += 1) {
      setTimeout(() => {
        spawnPetal({
          left: 10 + Math.random() * 80,
          duration: 6 + Math.random() * 4.5,
          opacity: 0.65 + Math.random() * 0.22
        });
      }, i * 85);
    }
  }

  let ambientTimer = null;
  function startAmbientPetals() {
    if (ambientTimer || prefersReducedMotion) return;
    ambientTimer = setInterval(() => {
      if (petalsEnabled && document.visibilityState === "visible") {
        spawnPetal();
      }
    }, 2600);
  }

  if (petalsEnabled) {
    // Soft opening trio of petals
    setTimeout(() => spawnPetal({ left: 72, duration: 11 }), 600);
    setTimeout(() => spawnPetal({ left: 86, duration: 13 }), 1500);
    startAmbientPetals();
  }

  if (petalToggle) {
    petalToggle.setAttribute("aria-pressed", String(petalsEnabled));
    petalToggle.addEventListener("click", () => {
      petalsEnabled = !petalsEnabled;
      petalToggle.setAttribute("aria-pressed", String(petalsEnabled));
      if (!petalsEnabled && petalsLayer) {
        petalsLayer.innerHTML = "";
      } else {
        startAmbientPetals();
        spawnPetal({ left: 50 + Math.random() * 35, duration: 9 });
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Wax-Seal Love Letter Interaction
     ------------------------------------------------------------------------ */
  const stationery = document.getElementById("letterStationery");
  const openLetterBtn = document.getElementById("openLetterBtn");
  const letterBody = document.getElementById("letterBody");
  const resealLetterBtn = document.getElementById("resealLetterBtn");

  function setLetterOpen(isOpen) {
    if (!stationery || !openLetterBtn || !letterBody) return;
    stationery.setAttribute("data-state", isOpen ? "open" : "sealed");
    openLetterBtn.setAttribute("aria-expanded", String(isOpen));
    letterBody.setAttribute("aria-hidden", String(!isOpen));

    if (isOpen) {
      petalBurst(14);
      setTimeout(() => {
        stationery.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "nearest" });
      }, 180);
    }
  }

  if (openLetterBtn) {
    openLetterBtn.addEventListener("click", () => setLetterOpen(true));
  }

  if (resealLetterBtn) {
    resealLetterBtn.addEventListener("click", () => {
      setLetterOpen(false);
      document.getElementById("letter")?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start"
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. "A Little Promise" Reveal
     ------------------------------------------------------------------------ */
  const revealPromiseBtn = document.getElementById("revealPromiseBtn");
  const promiseCard = document.getElementById("promiseCard");

  if (revealPromiseBtn && promiseCard) {
    revealPromiseBtn.addEventListener("click", () => {
      const isOpen = promiseCard.classList.toggle("is-open");
      revealPromiseBtn.setAttribute("aria-expanded", String(isOpen));
      promiseCard.setAttribute("aria-hidden", String(!isOpen));
      revealPromiseBtn.textContent = isOpen ? "Hold Close" : "Open Message";
      if (isOpen) {
        petalBurst(18);
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. "One Last Note" Keepsake Modal
     ------------------------------------------------------------------------ */
  const wifeModal = document.getElementById("wifeModal");
  const openNoteBtn = document.getElementById("openNoteBtn");
  const closeNoteBtn = document.getElementById("closeNoteBtn");
  let lastFocused = null;

  function openModal(modal, focusTarget) {
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.hidden = false;
    requestAnimationFrame(() => {
      modal.classList.add("is-visible");
    });
    document.body.style.overflow = "hidden";
    if (focusTarget) {
      setTimeout(() => focusTarget.focus(), 120);
    }
  }

  function closeModal(modal) {
    if (!modal || modal.hidden) return;
    modal.classList.remove("is-visible");
    document.body.style.overflow = "";
    setTimeout(() => {
      modal.hidden = true;
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }, 320);
  }

  if (openNoteBtn && wifeModal) {
    openNoteBtn.addEventListener("click", () => {
      petalBurst(22);
      openModal(wifeModal, closeNoteBtn);
    });
  }

  if (closeNoteBtn && wifeModal) {
    closeNoteBtn.addEventListener("click", () => closeModal(wifeModal));
  }

  if (wifeModal) {
    wifeModal.addEventListener("click", (e) => {
      if (e.target === wifeModal) closeModal(wifeModal);
    });
  }

  /* ------------------------------------------------------------------------
     8. Photo Lightbox
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxDate = document.getElementById("lightboxDate");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxText = document.getElementById("lightboxText");
  const lightboxClose = document.getElementById("lightboxClose");

  document.querySelectorAll("[data-lightbox-src]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = btn.dataset.lightboxSrc;
      lightboxImg.alt = btn.querySelector("img")?.alt || btn.dataset.lightboxTitle || "";
      if (lightboxDate) lightboxDate.textContent = btn.dataset.lightboxDate || "";
      if (lightboxTitle) lightboxTitle.textContent = btn.dataset.lightboxTitle || "";
      if (lightboxText) lightboxText.textContent = btn.dataset.lightboxCaption || "";
      openModal(lightbox, lightboxClose);
    });
  });

  if (lightboxClose && lightbox) {
    lightboxClose.addEventListener("click", () => closeModal(lightbox));
  }

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeModal(lightbox);
    });
  }

  /* Global Escape key handler */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (lightbox && !lightbox.hidden) closeModal(lightbox);
      if (wifeModal && !wifeModal.hidden) closeModal(wifeModal);
    }
  });
})();
