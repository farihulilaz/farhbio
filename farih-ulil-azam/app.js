/* ==========================================================================
   Farih Ulil Azam — Interactive Script
   Integrations: Lenis smooth scroll + GSAP ScrollTrigger + Motion springs
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";
  const hasScrollTrigger = typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";
  const motionLib = window.Motion || null;

  if (hasGSAP && hasScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ------------------------------------------------------------------------
     1. Toast Notification Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     2. Lenis Smooth Scrolling synced with GSAP Ticker & ScrollTrigger
     ------------------------------------------------------------------------ */
  let lenis = null;

  if (hasLenis && !prefersReducedMotion) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    if (hasGSAP && hasScrollTrigger) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  function smoothScrollTo(target) {
    if (lenis) {
      lenis.scrollTo(target, { offset: -72, duration: 1.05 });
    } else if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: prefersReducedMotion ? "auto" : "smooth" });
    } else if (target && target.scrollIntoView) {
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    }
  }

  /* ------------------------------------------------------------------------
     3. Anchor Smooth Links, Mobile Drawer & Header State
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById("siteHeader");
  const progressBar = document.getElementById("scrollProgressBar");
  const navToggle = document.getElementById("navToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const backToTopBtn = document.getElementById("backToTop");
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sections = Array.from(document.querySelectorAll("main section[id]"));

  function closeMobileMenu() {
    if (!mobileDrawer || !navToggle) return;
    mobileDrawer.classList.remove("is-open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("is-open");
      mobileDrawer.setAttribute("aria-hidden", String(!open));
      navToggle.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });

    mobileDrawer.addEventListener("click", (e) => {
      if (e.target === mobileDrawer) closeMobileMenu();
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        closeMobileMenu();
        smoothScrollTo(target);
      }
    });
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => smoothScrollTo(0));
  }

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));

    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollTop > 40);
    }

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    // Highlight active section in navbar
    let currentId = "";
    sections.forEach((sec) => {
      const top = sec.offsetTop - 160;
      if (scrollTop >= top) {
        currentId = sec.id;
      }
    });

    navAnchors.forEach((link) => {
      const href = link.getAttribute("href").slice(1);
      link.classList.toggle("is-active", href === currentId);
    });
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  /* ------------------------------------------------------------------------
     4. Welcome Curtain (Sapaan Pembuka) & Hero Entrance Timeline (GSAP)
     ------------------------------------------------------------------------ */
  const welcomeCurtain = document.getElementById("welcomeCurtain");
  const skipCurtainBtn = document.getElementById("skipCurtainBtn");
  let curtainDismissed = false;

  function playHeroEntrance() {
    if (!hasGSAP || prefersReducedMotion) return;

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".hero-stagger", {
      y: 28,
      opacity: 0,
      duration: 0.8,
      stagger: 0.09,
      clearProps: "transform,opacity",
    })
      .from(
        "#heroArtFrame",
        {
          scale: 0.94,
          opacity: 0,
          duration: 0.95,
          clearProps: "transform,opacity",
        },
        "-=0.65"
      )
      .from(
        ".float-chip",
        {
          y: 20,
          opacity: 0,
          duration: 0.7,
          stagger: 0.14,
          clearProps: "transform,opacity",
        },
        "-=0.5"
      );
  }

  function dismissCurtain() {
    if (curtainDismissed) return;
    curtainDismissed = true;

    if (!welcomeCurtain) {
      playHeroEntrance();
      return;
    }

    if (hasGSAP && !prefersReducedMotion) {
      gsap.to(welcomeCurtain, {
        yPercent: -100,
        duration: 0.85,
        ease: "power4.inOut",
        onComplete: () => {
          welcomeCurtain.classList.add("is-hidden");
        },
      });
      setTimeout(playHeroEntrance, 380);
    } else {
      welcomeCurtain.classList.add("is-hidden");
      playHeroEntrance();
    }
  }

  if (skipCurtainBtn) {
    skipCurtainBtn.addEventListener("click", dismissCurtain);
  }

  if (welcomeCurtain && !prefersReducedMotion) {
    if (hasGSAP) {
      gsap.from(".welcome-curtain__inner > *", {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
      });
    }
    setTimeout(dismissCurtain, 1350);
  } else {
    dismissCurtain();
  }

  /* ------------------------------------------------------------------------
     5. GSAP + ScrollTrigger Scroll Choreography
     ------------------------------------------------------------------------ */
  if (hasGSAP && hasScrollTrigger && !prefersReducedMotion) {
    // Gentle reveal for sections & cards
    gsap.utils.toArray(".reveal-up").forEach((el) => {
      gsap.from(el, {
        y: 30,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          once: true,
        },
      });
    });

    // Subtle hero artwork parallax
    const heroImg = document.querySelector(".hero-art-frame__img");
    if (heroImg) {
      gsap.to(heroImg, {
        yPercent: 9,
        scale: 1.09,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }

    // Floating chips subtle opposite drift
    gsap.to("#floatChipTop", {
      y: -18,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    gsap.to("#floatChipBottom", {
      y: 16,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    // Animated counters in profile section
    document.querySelectorAll("[data-counter]").forEach((counterEl) => {
      const targetVal = Number(counterEl.getAttribute("data-counter"));
      if (Number.isNaN(targetVal)) return;
      const proxy = { val: 0 };

      ScrollTrigger.create({
        trigger: counterEl,
        start: "top 88%",
        once: true,
        onEnter: () => {
          gsap.to(proxy, {
            val: targetVal,
            duration: 1.1,
            ease: "power2.out",
            onUpdate: () => {
              counterEl.textContent = String(Math.round(proxy.val));
            },
          });
        },
      });
    });

    // Breathing botanical emblem rotation
    const emblem = document.querySelector(".botanical-emblem svg circle[r='38']");
    if (emblem) {
      gsap.to(".botanical-emblem svg g", {
        rotation: 45,
        transformOrigin: "55px 55px",
        duration: 18,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Motion Library Spring Micro-Interactions
     ------------------------------------------------------------------------ */
  function motionPulse(el) {
    if (!el || prefersReducedMotion) return;
    if (motionLib && typeof motionLib.animate === "function") {
      motionLib.animate(
        el,
        { opacity: [0.35, 1], y: [10, 0], scale: [0.985, 1] },
        { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
      );
    } else if (hasGSAP) {
      gsap.fromTo(
        el,
        { opacity: 0.35, y: 10 },
        { opacity: 1, y: 0, duration: 0.38, ease: "power3.out", clearProps: "transform,opacity" }
      );
    }
  }

  // Tactile spring press on buttons
  if (motionLib && typeof motionLib.animate === "function" && !prefersReducedMotion) {
    document.querySelectorAll(".btn, .copy-btn").forEach((btn) => {
      btn.addEventListener("pointerdown", () => {
        motionLib.animate(btn, { scale: 0.96 }, { duration: 0.12 });
      });
      ["pointerup", "pointerleave"].forEach((evt) => {
        btn.addEventListener(evt, () => {
          motionLib.animate(btn, { scale: 1 }, { duration: 0.25, ease: [0.22, 1, 0.36, 1] });
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Interactive OSIS Role Switcher
     ------------------------------------------------------------------------ */
  const roleData = {
    desainer: {
      eyebrow: "Peran 01 · Komunikasi Visual",
      title: "Desainer Grafis OSIS",
      desc: "Merancang berbagai materi visual dan publikasi kegiatan sekolah dengan estetika rapi, komunikatif, dan mudah dipahami agar setiap informasi tersampaikan dengan menarik.",
      tags: ["Poster Kegiatan", "Publikasi Digital", "Tata Letak Visual"],
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m12 19 7-7 3 3-7 7-3-3Z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5Z"/><path d="m2 2 7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>`,
    },
    editor: {
      eyebrow: "Peran 02 · Pengolahan Konten",
      title: "Editor Foto & Video OSIS",
      desc: "Menyunting dokumentasi foto maupun video dari beragam agenda sekolah sehingga setiap momen tersaji dengan alur yang estetis, konsisten, dan berkesan.",
      tags: ["Color Grading", "Video Rekap", "Konten Media"],
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 9l5 3-5 3V9z"/></svg>`,
    },
    fotografer: {
      eyebrow: "Peran 03 · Dokumentasi Acara",
      title: "Fotografer Kegiatan OSIS",
      desc: "Mengabadikan momen-momen penting selama program kerja dan kegiatan sekolah sepanjang periode 2024/2025 sebagai arsip visual yang berharga.",
      tags: ["Dokumentasi Event", "Komposisi Foto", "Arsip Sekolah"],
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
    },
  };

  const roleCard = document.getElementById("roleDetailCard");
  const roleIcon = document.getElementById("roleIcon");
  const roleEyebrow = document.getElementById("roleEyebrow");
  const roleTitle = document.getElementById("roleTitle");
  const roleDesc = document.getElementById("roleDesc");
  const roleTags = document.getElementById("roleTags");
  const roleTabs = Array.from(document.querySelectorAll(".role-tab"));
  const roleMinis = Array.from(document.querySelectorAll(".role-mini"));

  function setRole(key) {
    const info = roleData[key];
    if (!info || !roleCard) return;

    roleTabs.forEach((tab) => {
      const active = tab.getAttribute("data-role") === key;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    roleMinis.forEach((mini) => {
      mini.classList.toggle("is-active", mini.getAttribute("data-role-select") === key);
    });

    roleIcon.innerHTML = info.icon;
    roleEyebrow.textContent = info.eyebrow;
    roleTitle.textContent = info.title;
    roleDesc.textContent = info.desc;
    roleTags.innerHTML = info.tags.map((tag) => `<li>${tag}</li>`).join("");
    motionPulse(roleCard);
  }

  roleTabs.forEach((tab) => {
    tab.addEventListener("click", () => setRole(tab.getAttribute("data-role")));
  });

  roleMinis.forEach((mini) => {
    mini.addEventListener("click", () => setRole(mini.getAttribute("data-role-select")));
  });

  /* ------------------------------------------------------------------------
     8. Achievement Filter Pills (Academic stays FIRST in "all" view)
     ------------------------------------------------------------------------ */
  const filterPills = Array.from(document.querySelectorAll(".filter-pill"));
  const categoryBlocks = Array.from(document.querySelectorAll("[data-category-block]"));

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const filter = pill.getAttribute("data-filter");
      filterPills.forEach((p) => p.classList.toggle("is-active", p === pill));

      categoryBlocks.forEach((block) => {
        const blockCat = block.getAttribute("data-category-block");
        const shouldShow = filter === "all" || filter === blockCat;
        block.classList.toggle("is-hidden", !shouldShow);
        if (shouldShow) {
          motionPulse(block);
        }
      });

      if (hasScrollTrigger) {
        ScrollTrigger.refresh();
      }
    });
  });

  /* ------------------------------------------------------------------------
     9. Copy Social Media Handles
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
      } catch {
        const temp = document.createElement("textarea");
        temp.value = value;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }

      const orig = btn.textContent;
      btn.textContent = "Tersalin";
      showToast(`"${value}" berhasil disalin`);
      setTimeout(() => {
        btn.textContent = orig;
      }, 1800);
    });
  });

  /* ------------------------------------------------------------------------
     10. Interactive Comment Section (persisted in localStorage)
     ------------------------------------------------------------------------ */
  const STORAGE_KEY = "farih_ulil_azam_comments_v1";
  const commentForm = document.getElementById("commentForm");
  const commentName = document.getElementById("commentName");
  const commentRole = document.getElementById("commentRole");
  const commentMessage = document.getElementById("commentMessage");
  const commentList = document.getElementById("commentList");
  const commentCounter = document.getElementById("commentCounter");
  const formNote = document.getElementById("formNote");

  const defaultComments = [
    {
      id: "pinned-welcome",
      name: "Farih Ulil Azam",
      role: "Pemilik Halaman",
      message:
        "Assalamu’alaikum! Terima kasih sudah berkunjung ke website saya. Silakan tinggalkan pesan, doa, saran, atau sapaan di kolom komentar ini.",
      date: "Disematkan",
      likes: 0,
      liked: false,
      pinned: true,
    },
  ];

  function loadComments() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultComments.slice();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) return defaultComments.slice();
      return parsed;
    } catch {
      return defaultComments.slice();
    }
  }

  function saveComments(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      /* ignore storage errors */
    }
  }

  let comments = loadComments();

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function getInitial(name) {
    return (name || "T").trim().charAt(0).toUpperCase();
  }

  function formatDateNow() {
    try {
      return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date());
    } catch {
      return "Baru saja";
    }
  }

  function renderComments(animateNewest = false) {
    if (!commentList) return;
    if (commentCounter) {
      commentCounter.textContent = `${comments.length} Pesan`;
    }

    commentList.innerHTML = comments
      .map((item) => {
        const pinnedClass = item.pinned ? "comment-item--pinned" : "";
        const likeClass = item.liked ? "is-liked" : "";
        const deleteBtn = item.pinned
          ? ""
          : `<button type="button" class="comment-action" data-delete="${escapeHTML(item.id)}" aria-label="Hapus komentar dari ${escapeHTML(item.name)}">Hapus</button>`;

        return `
          <article class="comment-item ${pinnedClass}" data-id="${escapeHTML(item.id)}">
            <div class="comment-item__top">
              <div class="comment-author">
                <span class="comment-avatar" aria-hidden="true">${escapeHTML(getInitial(item.name))}</span>
                <div>
                  <strong>${escapeHTML(item.name)}</strong>
                  <span>${escapeHTML(item.role || "Pengunjung")}</span>
                </div>
              </div>
              <time class="comment-date">${escapeHTML(item.date)}</time>
            </div>
            <p class="comment-item__text">${escapeHTML(item.message)}</p>
            <div class="comment-item__actions">
              <button type="button" class="comment-action ${likeClass}" data-like="${escapeHTML(item.id)}" aria-label="Sukai komentar">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="${item.liked ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.9">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
                <span>${item.likes || 0}</span>
              </button>
              ${deleteBtn}
            </div>
          </article>
        `;
      })
      .join("");

    if (animateNewest) {
      const firstAdded = commentList.querySelector(".comment-item:not(.comment-item--pinned)");
      if (firstAdded) motionPulse(firstAdded);
    }
  }

  if (commentList) {
    commentList.addEventListener("click", (e) => {
      const likeBtn = e.target.closest("[data-like]");
      if (likeBtn) {
        const id = likeBtn.getAttribute("data-like");
        const found = comments.find((c) => c.id === id);
        if (found) {
          found.liked = !found.liked;
          found.likes = Math.max(0, (found.likes || 0) + (found.liked ? 1 : -1));
          saveComments(comments);
          renderComments(false);
        }
        return;
      }

      const deleteBtn = e.target.closest("[data-delete]");
      if (deleteBtn) {
        const id = deleteBtn.getAttribute("data-delete");
        comments = comments.filter((c) => c.id !== id);
        saveComments(comments);
        renderComments(false);
        showToast("Komentar dihapus");
      }
    });
  }

  if (commentForm) {
    commentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = commentName.value.trim();
      const role = commentRole.value.trim();
      const message = commentMessage.value.trim();

      if (!name || !message) {
        formNote.textContent = "Mohon isi nama dan pesan terlebih dahulu.";
        formNote.classList.add("is-error");
        return;
      }

      formNote.textContent = "Komentar tersimpan secara lokal di browser Anda.";
      formNote.classList.remove("is-error");

      const newComment = {
        id: `c-${Date.now()}`,
        name,
        role: role || "Pengunjung",
        message,
        date: formatDateNow(),
        likes: 0,
        liked: false,
        pinned: false,
      };

      // Keep pinned welcome note at the top or insert newest right after pinned
      const pinned = comments.filter((c) => c.pinned);
      const others = comments.filter((c) => !c.pinned);
      comments = [...pinned, newComment, ...others];

      saveComments(comments);
      renderComments(true);
      commentForm.reset();
      showToast("Terima kasih! Komentar berhasil ditambahkan.");
    });
  }

  renderComments(false);
})();
