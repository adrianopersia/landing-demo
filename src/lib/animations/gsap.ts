/**
 * GSAP + ScrollTrigger animation helpers.
 *
 * Every function targets a specific page block by its #id.
 * Call each init from a client-side <script> after the DOM is ready.
 *
 * If the user prefers reduced motion, scroll-driven effects (pin, scrub)
 * are skipped — elements stay in their natural position.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "./utils";

gsap.registerPlugin(ScrollTrigger);

/* ─────────────────────────────────────────────
   1. Hero – Chat bubble sequential scroll reveal
   Selector: #home-hero
     [data-chat-stack]         → el stack que se mueve hacia arriba
     [data-bubble="1|2|3"]     → burbujas individuales
   ───────────────────────────────────────────── */

/* ── Constantes compartidas burbujas ── */
const BUBBLE_SCALE_ACTIVE = 1.03;   // scale cuando es el mensaje activo
const BUBBLE_SCALE_FAR = 0.95;      // scale cuando ya quedó atrás
const BUBBLE_OP_FAR = 0.55;         // opacity cuando ya quedó atrás

/* ── Constantes Hero ── */
const B3_INITIAL_OP = 0.2;         // opacity inicial bubble 3
const B3_INITIAL_BLUR = 1;          // blur inicial bubble 3 (px)
const B3_INITIAL_Y = 6;            // translateY inicial bubble 3
const STACK_SHIFT_1 = -10;          // cuánto sube el stack en fase 2
const STACK_SHIFT_2 = -20;          // cuánto sube el stack en fase 3
const SCROLL_END = 1500;            // distancia de scroll total (px)

export function initHeroChatScroll() {
  const section = document.querySelector<HTMLElement>("#home-hero");
  if (!section) return;

  const chatStack = section.querySelector<HTMLElement>("[data-chat-stack]");
  const b1 = section.querySelector<HTMLElement>('[data-bubble="1"]');
  const b2 = section.querySelector<HTMLElement>('[data-bubble="2"]');
  const b3 = section.querySelector<HTMLElement>('[data-bubble="3"]');

  if (!chatStack || !b1 || !b2 || !b3) return;

  /* ── Accesibilidad: sin movimiento ── */
  if (prefersReducedMotion()) {
    gsap.set(b1, { opacity: 1, y: 0, scale: 1, filter: "none" });
    gsap.set(b2, { opacity: 1, y: 0, scale: 1, filter: "none" });
    gsap.set(b3, { opacity: B3_INITIAL_OP, y: B3_INITIAL_Y, scale: 1, filter: `blur(${B3_INITIAL_BLUR}px)` });
    return;
  }

  /* ── Estado inicial: b1 y b2 visibles, b3 con blur ── */
  gsap.set(b1, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" });
  gsap.set(b2, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" });
  gsap.set(b3, { opacity: B3_INITIAL_OP, y: B3_INITIAL_Y, scale: 1, filter: `blur(${B3_INITIAL_BLUR}px)` });

  /* ── Timeline con ScrollTrigger ── */
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: `+=${SCROLL_END}`,
      scrub: true,
      pin: true,
      anticipatePin: 1,
    },
  });

  /*
   * Primera mitad (0 → 0.5):
   * - Bubble 1 pierde foco y sale hacia arriba
   * - Bubble 2 gana scale activo
   * - Bubble 3 empieza a acercarse
   * - chatStack sube
   */
  tl.to(b1, {
    opacity: 0,
    y: -120,
    scale: BUBBLE_SCALE_FAR,
    filter: `blur(${B3_INITIAL_BLUR}px)`,
    ease: "power2.in",
    duration: 0.5,
  }, 0);

  tl.to(b2, {
    scale: BUBBLE_SCALE_ACTIVE,
    ease: "power2.out",
    duration: 0.5,
  }, 0);

  tl.to(b3, {
    opacity: 0.75,
    y: B3_INITIAL_Y * 0.5,
    filter: `blur(${B3_INITIAL_BLUR * 0.5}px)`,
    ease: "power1.out",
    duration: 0.5,
  }, 0);

  tl.to(chatStack, {
    y: STACK_SHIFT_1,
    ease: "none",
    duration: 0.5,
  }, 0);

  /*
   * Segunda mitad (0.5 → 1):
   * - Bubble 2 pierde foco y sale hacia arriba
   * - Bubble 3 se vuelve nítida y gana scale activo
   * - chatStack sigue subiendo
   */
  tl.to(b2, {
    opacity: 0,
    y: -120,
    scale: BUBBLE_SCALE_FAR,
    filter: `blur(${B3_INITIAL_BLUR}px)`,
    ease: "power2.in",
    duration: 0.5,
  }, 0.5);

  tl.to(b3, {
    opacity: 1,
    y: 0,
    scale: BUBBLE_SCALE_ACTIVE,
    filter: "blur(0px)",
    ease: "power2.out",
    duration: 0.5,
  }, 0.5);

  tl.to(chatStack, {
    y: STACK_SHIFT_2,
    ease: "none",
    duration: 0.5,
  }, 0.5);
}

/* ─────────────────────────────────────────────
   2. "¿Qué es Dr Call?" – Mosaico card entrances
   Selector: #home-what-is  [data-entrance="left|right|up"]
   (Chat animado por initAboutChat / layoutAboutChatBubbles)
   ───────────────────────────────────────────── */
export function initBlock2Entrances() {
  const section = document.querySelector<HTMLElement>("#home-what-is");
  if (!section) return;

  const cards = section.querySelectorAll<HTMLElement>("[data-entrance]");

  if (prefersReducedMotion()) {
    cards.forEach((el) => gsap.set(el, { opacity: 1, x: 0, y: 0 }));
    return;
  }

  const dirMap: Record<string, { x: number; y: number }> = {
    left:  { x: -60, y:  0 },
    right: { x:  60, y:  0 },
    up:    { x:   0, y: 60 },
  };

  cards.forEach((el, i) => {
    const dir    = el.dataset.entrance ?? "up";
    const offset = dirMap[dir] ?? dirMap.up;

    gsap.set(el, { opacity: 0, ...offset });

    gsap.to(el, {
      opacity: 1,
      x: 0,
      y: 0,
      duration: 1.0,
      delay: i * 0.2,
      ease: "power3.out",
      scrollTrigger: {
        trigger: section,
        start: "top 75%",
        toggleActions: "play none none none",
        once: true,
      },
    });
  });
}

/* ─────────────────────────────────────────────
   3. How it works – Infinite autoplay carousel
   Structure: .howStage > .howTrack > .howCard × 5
   (clone-last, slide1, slide2, slide3, clone-first)
   ───────────────────────────────────────────── */

export function initHowCarousel() {
  const stage = document.querySelector<HTMLElement>(".howStage");
  const track = document.querySelector<HTMLElement>(".howTrack");
  const cards = gsap.utils.toArray<HTMLElement>(".howCard");

  /* Need 7 elements: clone2, clone3, real1, real2, real3, clone1, clone2 */
  if (!stage || !track || cards.length !== 7) return;

  /* ── Reduced motion: show slide 1 static ── */
  if (prefersReducedMotion()) {
    cards.forEach((c, i) => {
      if (i === 2) c.classList.add("is-active");
    });
    return;
  }

  const REAL_START = 2; // index 2 is real slide1
  const REAL_LAST = 4;  // index 4 is real slide3
  let currentIndex = REAL_START;
  let isAnimating = false;
  let autoplayId = 0;

  /* ── Compute track x so that cards[index] is centered in the stage ── */
  function getCenterX(index: number): number {
    const card = cards[index];
    if (!card) return 0;
    // We use offsetWidth/offsetLeft because they are unaffected by GSAP's scale transforms,
    // guaranteeing perfectly stable distances.
    const stageW = stage!.offsetWidth;
    const cardW = card.offsetWidth;
    return -card.offsetLeft + (stageW - cardW) / 2;
  }

  /* ── Position track (instant or animated) ── */
  function setTrackX(index: number, animate: boolean): Promise<void> {
    const x = getCenterX(index);
    if (!animate) {
      gsap.set(track, { x });
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      gsap.to(track, {
        x,
        duration: 0.85,
        ease: "power3.inOut",
        onComplete: resolve,
      });
    });
  }

  /* ── Apply visual classes ── */
  function applyClasses(index: number) {
    cards.forEach((card, i) => {
      card.classList.remove("is-active", "is-side");
      if (i === index) card.classList.add("is-active");
      else if (i === index - 1 || i === index + 1) card.classList.add("is-side");
    });
  }

  /* ── Advance smoothly to target, wrapping securely around clones ── */
  async function goTarget(next: number) {
    if (isAnimating) return;
    isAnimating = true;

    applyClasses(next);
    await setTrackX(next, true);

    if (next === REAL_LAST + 1) {
      stage!.classList.add("no-transition");
      currentIndex = REAL_START;
      gsap.set(track, { x: getCenterX(currentIndex) });
      applyClasses(currentIndex);
      void stage!.offsetHeight;
      stage!.classList.remove("no-transition");
    } else if (next === REAL_START - 1) {
      stage!.classList.add("no-transition");
      currentIndex = REAL_LAST;
      gsap.set(track, { x: getCenterX(currentIndex) });
      applyClasses(currentIndex);
      void stage!.offsetHeight;
      stage!.classList.remove("no-transition");
    } else {
      currentIndex = next;
    }

    isAnimating = false;
  }

  function goNext() {
    goTarget(currentIndex + 1);
  }

  function goPrev() {
    goTarget(currentIndex - 1);
  }

  /* ── Autoplay ── */
  function startAutoplay() {
    stopAutoplay();
    autoplayId = window.setInterval(goNext, 3000);
  }

  function stopAutoplay() {
    if (autoplayId) {
      clearInterval(autoplayId);
      autoplayId = 0;
    }
  }

  /* ── Init ── */
  stage.classList.add("no-transition");
  setTrackX(currentIndex, false);
  applyClasses(currentIndex);
  void stage.offsetHeight;
  stage.classList.remove("no-transition");

  startAutoplay();

  /* ── Drag & Swipe ── */
  let startX = 0;
  let isDragging = false;
  let trackStartX = 0;

  stage.addEventListener("pointerdown", (e) => {
    if (isAnimating) return;
    isDragging = true;
    startX = e.clientX;
    trackStartX = getCenterX(currentIndex);
    stopAutoplay();
    stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener("pointermove", (e) => {
    if (!isDragging || isAnimating) return;
    const diff = e.clientX - startX;
    gsap.set(track, { x: trackStartX + diff });
  });

  function handleDragEnd(e: PointerEvent) {
    if (!isDragging) return;
    isDragging = false;
    stage.releasePointerCapture(e.pointerId);
    startAutoplay();

    if (isAnimating) return;

    const diff = e.clientX - startX;
    const threshold = 50; // pixels to count as a swipe

    if (diff < -threshold) {
      goNext();
    } else if (diff > threshold) {
      goPrev();
    } else {
      setTrackX(currentIndex, true);
    }
  }

  stage.addEventListener("pointerup", handleDragEnd);
  stage.addEventListener("pointercancel", handleDragEnd);

  /* ── Desktop Hover ── */
  stage.addEventListener("mouseenter", stopAutoplay);
  stage.addEventListener("mouseleave", () => {
    if (!isDragging) startAutoplay();
  });

  /* ── Visibilidad ── */
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAutoplay();
    else if (!isDragging) startAutoplay();
  });

  /* ── Resize ── */
  let raf = 0;
  window.addEventListener(
    "resize",
    () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setTrackX(currentIndex, false));
    },
    { passive: true },
  );
}

/* ─────────────────────────────────────────────
   4. Cards reveal (Pro / Paciente)
   Selector: #home-cards  [data-card="pro|pac"] [data-entrance="left|right"]
   ───────────────────────────────────────────── */
export function initCardsReveal() {
  const section = document.querySelector<HTMLElement>("#home-cards");
  if (!section) return;

  const cards = section.querySelectorAll<HTMLElement>("[data-card]");
  if (!cards.length) return;

  if (prefersReducedMotion()) {
    cards.forEach((c) => gsap.set(c, { opacity: 1, x: 0, y: 0 }));
    return;
  }

  cards.forEach((card) => {
    const dir = card.dataset.entrance ?? "left";
    const xOffset = dir === "left" ? -60 : dir === "right" ? 60 : 0;

    gsap.set(card, { opacity: 0, x: xOffset, y: 30 });

    /* Cada card se anima con scrub acoplado al scroll */
    gsap.to(card, {
      opacity: 1,
      x: 0,
      y: 0,
      duration: 1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: card,
        start: "top 90%",
        end: "top 40%",
        scrub: 1.5,
      },
    });

    /* Stagger de elementos internos (título, subtítulo, párrafo, lista, CTA) */
    const children = card.querySelectorAll<HTMLElement>("h3, p, ul, a");
    gsap.set(children, { opacity: 0, y: 20 });

    gsap.to(children, {
      opacity: 1,
      y: 0,
      duration: 1.2,
      stagger: 0.18,
      ease: "power2.out",
      scrollTrigger: {
        trigger: card,
        start: "top 75%",
        end: "top 35%",
        scrub: 1.5,
      },
    });
  });
}

/* ─────────────────────────────────────────────
   5. Hero – Chat loop autónomo (loop infinito, pause en off-viewport)
   Selector: #hero-chat-loop
     [data-loop-bubble="1|2|3"] → burbujas individuales
   ───────────────────────────────────────────── */

/* ── Constantes loop ── */
const LOOP_TRANS    = 1.1;  // duración de cada transición (s)
const LOOP_HOLD     = 2.8;  // tiempo que cada burbuja es "activa" (s)
const LOOP_Y_ACTIVE =   0;  // Y burbuja en foco (px)
const LOOP_Y_PEEK   =  80;  // Y preview difuminado — dentro del viewport expandido
const LOOP_Y_ENTRY  = 285;  // Y fuera del viewport por abajo (reset/entry)
const LOOP_Y_EXIT   = -170; // Y fuera del viewport por arriba (salida)
/*
 * ORDEN estricto durante cualquier transición:
 *   b_saliente (0 → -170) < b_entrante (145 → 0) < b_nuevo_peek (285 → 145)
 * → nunca se cruzan, sin superposición visual.
 */

export function initHeroChatLoop() {
  const section = document.querySelector<HTMLElement>("#hero-chat-loop");
  if (!section) return;

  const b1 = section.querySelector<HTMLElement>('[data-loop-bubble="1"]');
  const b2 = section.querySelector<HTMLElement>('[data-loop-bubble="2"]');
  const b3 = section.querySelector<HTMLElement>('[data-loop-bubble="3"]');
  if (!b1 || !b2 || !b3) return;

  /* ── Reduced motion: CSS se encarga del layout estático ── */
  if (prefersReducedMotion()) return;

  /* ── Estado inicial: b1 activa, b2 en peek, b3 oculta ── */
  gsap.set(b1, { y: LOOP_Y_ACTIVE, opacity: 1,    scale: 1.02, filter: "blur(0px)" });
  gsap.set(b2, { y: LOOP_Y_PEEK,   opacity: 0.5,  scale: 0.95, filter: "blur(3px)" });
  gsap.set(b3, { y: LOOP_Y_ENTRY,  opacity: 0,    scale: 0.90, filter: "blur(4px)" });

  const ease = "power2.inOut";
  const tl = gsap.timeline({ repeat: -1, paused: true, defaults: { ease } });

  /* ── HOLD A: b1 activa + b2 peek ── */
  tl.to({}, { duration: LOOP_HOLD });

  /* ── TRANSICIÓN A → B ──
   *  b1 (0 → -170): sale por arriba
   *  b2 (145 → 0): sube a activa
   *  b3 (285 → 145): entra como nuevo peek
   */
  tl.to(b1, { y: LOOP_Y_EXIT,   opacity: 0,   scale: 0.90, filter: "blur(4px)", duration: LOOP_TRANS })
    .to(b2, { y: LOOP_Y_ACTIVE, opacity: 1,   scale: 1.02, filter: "blur(0px)", duration: LOOP_TRANS }, "<")
    .to(b3, { y: LOOP_Y_PEEK,   opacity: 0.5, scale: 0.95, filter: "blur(3px)", duration: LOOP_TRANS }, "<");
  tl.set(b1, { y: LOOP_Y_ENTRY, opacity: 0, scale: 0.90 }); // reset invisible

  /* ── HOLD B: b2 activa + b3 peek ── */
  tl.to({}, { duration: LOOP_HOLD });

  /* ── TRANSICIÓN B → C ── */
  tl.to(b2, { y: LOOP_Y_EXIT,   opacity: 0,   scale: 0.90, filter: "blur(4px)", duration: LOOP_TRANS })
    .to(b3, { y: LOOP_Y_ACTIVE, opacity: 1,   scale: 1.02, filter: "blur(0px)", duration: LOOP_TRANS }, "<")
    .to(b1, { y: LOOP_Y_PEEK,   opacity: 0.5, scale: 0.95, filter: "blur(3px)", duration: LOOP_TRANS }, "<");
  tl.set(b2, { y: LOOP_Y_ENTRY, opacity: 0, scale: 0.90 }); // reset invisible

  /* ── HOLD C: b3 activa + b1 peek ── */
  tl.to({}, { duration: LOOP_HOLD });

  /* ── TRANSICIÓN C → A ── */
  tl.to(b3, { y: LOOP_Y_EXIT,   opacity: 0,   scale: 0.90, filter: "blur(4px)", duration: LOOP_TRANS })
    .to(b1, { y: LOOP_Y_ACTIVE, opacity: 1,   scale: 1.02, filter: "blur(0px)", duration: LOOP_TRANS }, "<")
    .to(b2, { y: LOOP_Y_PEEK,   opacity: 0.5, scale: 0.95, filter: "blur(3px)", duration: LOOP_TRANS }, "<");
  tl.set(b3, { y: LOOP_Y_ENTRY, opacity: 0, scale: 0.90 }); // reset para el loop

  /* ── IntersectionObserver: pausa cuando el hero sale del viewport ── */
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          tl.resume();
        } else {
          tl.pause();
        }
      });
    },
    { threshold: 0.1 }
  );
  observer.observe(section);
  /* La timeline empieza paused=true; el observer la reanuda si es visible */
}

/* ─────────────────────────────────────────────
   6 + 7. Chat layout + crossfade scrub — helpers compartidos
   Usados por Hero (.heroChat / .heroChatBubble) y
   About (.aboutChat / .aboutChatBubble).
   ───────────────────────────────────────────── */

/**
 * Calcula `style.top` acumulado para cada burbuja (evita solapamiento).
 * desktopBaseOffset: empuja todas las bubbles hacia abajo solo en desktop.
 */
function layoutChatBubbles(
  stageSelector: string,
  bubbleSelector: string,
  desktopBaseOffset = 0,
  gapOverride?: number
) {
  const stage   = document.querySelector<HTMLElement>(stageSelector);
  const bubbles = Array.from(document.querySelectorAll<HTMLElement>(bubbleSelector));

  if (!stage || !bubbles.length) return;

  const st: HTMLElement  = stage;
  const bs: HTMLElement[] = bubbles;

  /* GAP mirrors CSS clamp(18px, 3vw, 28px) */
  const gap = () => gapOverride ?? Math.min(28, Math.max(18, window.innerWidth * 0.03));

  function applyLayout() {
    const g    = gap();
    const base = window.innerWidth >= 1024 ? desktopBaseOffset : 0;
    let cursor = base;

    bs.forEach((b) => {
      b.style.top = cursor + "px";
      cursor += b.offsetHeight + g; /* offsetHeight ignores GSAP transforms */
    });

    st.style.height = cursor - g + "px"; /* top_last + h_last */
    ScrollTrigger.refresh();
  }

  const imgs = Array.from(st.querySelectorAll<HTMLImageElement>("img"));

  Promise.all(
    imgs.map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise<void>((res) =>
            img.addEventListener("load", () => res(), { once: true }),
          ),
    ),
  ).then(() => {
    applyLayout();

    let raf = 0;
    window.addEventListener(
      "resize",
      () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(applyLayout); },
      { passive: true },
    );
  });
}

/** Hero: 20px base offset on desktop so b0 reads "above center" */
export function layoutHeroChatBubbles() {
  layoutChatBubbles(".heroChat", ".heroChatBubble", 20);
}

/** About: sin offset adicional */
export function layoutAboutChatBubbles() {
  layoutChatBubbles(".aboutChat", ".aboutChatBubble");
}

/**
 * Crossfade scrub para N burbujas (2 ó 3) con el mismo patrón visual.
 *   Paso A (siempre): b0 → past,  b1 → focus  [+ b2 → preview si existe]
 *   Paso B (solo ≥3): b1 → past,  b2 → focus
 * triggerSelector: el section que ancla el scroll (progress=0 al entrar).
 */
function initChatCrossfade(
  stageSelector: string,
  bubbleSelector: string,
  triggerSelector: string,
  scrollDistance: number,
) {
  const container = document.querySelector<HTMLElement>(stageSelector);
  const bubbles   = Array.from(document.querySelectorAll<HTMLElement>(bubbleSelector));

  if (!container || bubbles.length < 2) return;

  if (prefersReducedMotion()) {
    gsap.set(bubbles[0], { opacity: 1, y: 0, scale: 1 });
    gsap.set(bubbles.slice(1), { opacity: 0 });
    return;
  }

  /* Estado inicial */
  gsap.set(bubbles[0], { opacity: 1,    y:  0, scale: 1    }); // activa
  gsap.set(bubbles[1], { opacity: 0.25, y: 18, scale: 0.98 }); // preview siguiente
  if (bubbles[2]) gsap.set(bubbles[2], { opacity: 0, y: 26, scale: 0.98 }); // oculta

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: triggerSelector,
      start: "top top",   /* progress=0 cuando el section toca el top del viewport */
      end: `+=${scrollDistance}`,
      scrub: 0.8,
    },
  });

  /* Paso A: b0 → past, b1 → focus */
  tl.to(bubbles[0], { opacity: 0.35, y: -18, scale: 0.98, ease: "none", duration: 1 }, 0)
    .to(bubbles[1], { opacity: 1,    y:   0, scale: 1,    ease: "none", duration: 1 }, 0);

  if (bubbles[2]) {
    /* Durante Paso A, b2 sube a preview */
    tl.to(bubbles[2], { opacity: 0.25, y: 18,  scale: 0.98, ease: "none", duration: 1 }, 0);
    /* Paso B: b1 → past, b2 → focus */
    tl.to(bubbles[1], { opacity: 0.35, y: -18, scale: 0.98, ease: "none", duration: 1 }, 1)
      .to(bubbles[2], { opacity: 1,    y:   0, scale: 1,    ease: "none", duration: 1 }, 1);
  }
}

/** Hero (3 burbujas, 400px scroll) */
export function initHeroChatSkew() {
  initChatCrossfade(".heroChat", ".heroChatBubble", "#home-hero", 400);
}

/** About (2 burbujas, 250px scroll) */
export function initAboutChat() {
  initChatCrossfade(".aboutChat", ".aboutChatBubble", "#home-what-is", 250);
}

export function initProAboutChat() {
  initChatCrossfade("#pro-about-chat", ".proAboutChatBubble", "#home-what-is", 250);
}

export function layoutProAboutChatBubbles() {
  layoutChatBubbles("#pro-about-chat", ".proAboutChatBubble", 50, 10);
}

/** Hero Profesionales (2 burbujas, 250px scroll) */
export function initProHeroChatSkew() {
  initChatCrossfade("#pro-hero .heroChat", "#pro-hero .heroChatBubble", "#pro-hero", 450);
}

export function layoutProHeroChatBubbles() {
  layoutChatBubbles("#pro-hero .heroChat", "#pro-hero .heroChatBubble", 20);
}

/* ─────────────────────────────────────────────
   8. Animaciones exclusivas de Pacientes
   ───────────────────────────────────────────── */

export function initPacAboutChat() {
  initChatCrossfade("#pac-about-chat", ".pacAboutChatBubble", "#pac-what-is", 250);
}

export function layoutPacAboutChatBubbles() {
  layoutChatBubbles("#pac-about-chat", ".pacAboutChatBubble", 50, 10);
}

/** Hero Pacientes (2 burbujas, 250px scroll) */
export function initPacHeroChatSkew() {
  initChatCrossfade("#pac-hero .pacHeroChat", "#pac-hero .pacHeroChatBubble", "#pac-hero", 450);
}

export function layoutPacHeroChatBubbles() {
  layoutChatBubbles("#pac-hero .pacHeroChat", "#pac-hero .pacHeroChatBubble", 20);
}

/** Entrantes alternados para las Cards de Beneficios en Pacientes */
export function initPacBeneficiosEntrances() {
  const cards = gsap.utils.toArray<HTMLElement>(".pac-benef-card");
  if (!cards.length) return;

  cards.forEach((card) => {
    const dir = parseFloat(card.getAttribute("data-direction") || "-1");
    
    gsap.fromTo(
      card,
      { opacity: 0, x: 50 * dir },
      {
        opacity: 1,
        x: 0,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: card,
          start: "top 85%",
          toggleActions: "play none none reverse",
        }
      }
    );
  });
}

/** Animación simple de entrada para el celular izquierdo en Beneficios pac */
export function initPacMockupsAnimation() {
  const container = document.querySelector("#pac-beneficios");
  const mainMockup = document.querySelector(".pac-mockup-principal");

  if (!container || !mainMockup) return;

  gsap.fromTo(
    mainMockup,
    { y: 100, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: container,
        start: "top 75%",
        toggleActions: "play none none reverse",
      },
    }
  );
}

/* ─────────────────────────────────────────────
   8. Animaciones exclusivas de Profesionales
   ───────────────────────────────────────────── */

/** Entrantes alternados para las Cards de Beneficios */
export function initProBeneficiosEntrances() {
  const cards = gsap.utils.toArray<HTMLElement>(".benef-card");
  if (!cards.length) return;

  cards.forEach((card) => {
    // data-direction = "-1" (izquierda) o "1" (derecha)
    const dir = parseFloat(card.getAttribute("data-direction") || "-1");
    
    gsap.fromTo(
      card,
      { opacity: 0, x: 50 * dir },
      {
        opacity: 1,
        x: 0,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: card,
          start: "top 85%",
          toggleActions: "play none none reverse",
        }
      }
    );
  });
}

/** Despliegue en abanico de los mockups de celular */
export function initProMockupsAnimation() {
  const container = document.querySelector("#pro-beneficios");
  const leftMockup = document.querySelector(".pro-mockup:nth-child(1)");
  const rightMockup = document.querySelector(".pro-mockup:nth-child(2)");
  const centerMockup = document.querySelector(".pro-mockup-center");

  if (!container || !leftMockup || !rightMockup || !centerMockup) return;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: centerMockup,
      start: "top 90%",
      toggleActions: "play none none reverse",
    },
  });

  // El mockup central sube derecho
  tl.fromTo(
    centerMockup,
    { y: 150, opacity: 0 },
    { y: 32, opacity: 1, duration: 0.8, ease: "back.out(1.2)" },
    0
  );

  // Los laterales suben y se abren un poco
  tl.fromTo(
    leftMockup,
    { y: 100, x: 50, opacity: 0, rotation: 5 },
    { y: 0, x: 0, opacity: 1, rotation: 0, duration: 0.8, ease: "power2.out" },
    0.2
  );

  tl.fromTo(
    rightMockup,
    { y: 100, x: -50, opacity: 0, rotation: -5 },
    { y: 0, x: 0, opacity: 1, rotation: 0, duration: 0.8, ease: "power2.out" },
    0.2
  );
}

/* ─────────────────────────────────────────────
   Kill all ScrollTrigger instances (useful for SPA navigation / cleanup)
   ───────────────────────────────────────────── */
export function killAllAnimations() {
  ScrollTrigger.getAll().forEach((t) => t.kill());
}
