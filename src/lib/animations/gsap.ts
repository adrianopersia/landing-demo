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
   1. Hero – Chat bubble scroll reveal
   Selector: #home-hero
     [data-chat-stack]         → el stack que se mueve hacia arriba
     [data-bubble="1|2|3"]     → burbujas individuales
   ───────────────────────────────────────────── */

/* ── Constantes configurables ── */
const OP2 = 1;       // opacity inicial bubble 2 (nítida como b1)
const OP3 = 0.55;    // opacity inicial bubble 3
const BLUR2 = 0;     // blur inicial bubble 2 (px)
const BLUR3 = 3;     // blur inicial bubble 3 (px)
const Y2 = 12;       // translateY inicial bubble 2
const Y3 = 24;       // translateY inicial bubble 3
const SHIFT_OUT = -120; // cuánto sube una burbuja al "salir"
const SCROLL_END = 1200; // distancia de scroll total (px)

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
    gsap.set(b1, { opacity: 1, y: 0, filter: "none" });
    gsap.set(b2, { opacity: OP2, y: Y2, filter: `blur(${BLUR2}px)` });
    gsap.set(b3, { opacity: OP3, y: Y3, filter: `blur(${BLUR3}px)` });
    return;
  }

  /* ── Estado inicial ── */
  gsap.set(b1, { opacity: 1, y: 0, filter: "blur(0px)" });
  gsap.set(b2, { opacity: OP2, y: Y2, filter: `blur(${BLUR2}px)` });
  gsap.set(b3, { opacity: OP3, y: Y3, filter: `blur(${BLUR3}px)` });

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
   * - chatStack sube progresivamente
   * - bubble1 se desvanece + blur + sube (sale)
   * - bubble2 pasa a nítida (opacity 1, blur 0, y 0)
   */
  tl.to(
    chatStack,
    { y: -60, ease: "none", duration: 0.5 },
    0
  );
  tl.to(
    b1,
    {
      opacity: 0,
      y: SHIFT_OUT,
      filter: `blur(${BLUR3}px)`,
      ease: "power2.in",
      duration: 0.5,
    },
    0
  );
  tl.to(
    b2,
    {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      ease: "power2.out",
      duration: 0.5,
    },
    0
  );
  // bubble3 empieza a acercarse un poco durante la primera mitad
  tl.to(
    b3,
    {
      opacity: 0.4,
      y: Y3 * 0.5,
      filter: `blur(${BLUR3 * 0.6}px)`,
      ease: "power1.out",
      duration: 0.5,
    },
    0
  );

  /*
   * Segunda mitad (0.5 → 1):
   * - chatStack sigue subiendo
   * - bubble2 se desvanece + blur + sube (sale)
   * - bubble3 pasa a nítida (opacity 1, blur 0, y 0)
   */
  tl.to(
    chatStack,
    { y: -120, ease: "none", duration: 0.5 },
    0.5
  );
  tl.to(
    b2,
    {
      opacity: 0,
      y: SHIFT_OUT,
      filter: `blur(${BLUR3}px)`,
      ease: "power2.in",
      duration: 0.5,
    },
    0.5
  );
  tl.to(
    b3,
    {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      ease: "power2.out",
      duration: 0.5,
    },
    0.5
  );
}

/* ─────────────────────────────────────────────
   2. "¿Qué es Dr Call?" – Card entrances + Mini chat scroll
   Selector: #home-what-is
     [data-entrance="left|right|up"]          → 3 cards con entradas direccionales
     [data-what-is-chat-stack]                → mini chat stack
     [data-what-is-bubble="1|2"]              → burbujas del mini chat
   ───────────────────────────────────────────── */

/* ── Constantes mini chat ── */
const WHAT_IS_OP2 = 0.35;      // opacity inicial bubble 2
const WHAT_IS_BLUR2 = 6;       // blur inicial bubble 2 (px)
const WHAT_IS_Y2 = 16;         // translateY inicial bubble 2
const WHAT_IS_SHIFT_OUT = -80; // cuánto sube bubble1 al salir
const WHAT_IS_SCROLL_END = 500; // distancia de scroll del mini chat

export function initBlock2Entrances() {
  const section = document.querySelector<HTMLElement>("#home-what-is");
  if (!section) return;

  const cards = section.querySelectorAll<HTMLElement>("[data-entrance]");
  const chatStack = section.querySelector<HTMLElement>("[data-what-is-chat-stack]");
  const b1 = section.querySelector<HTMLElement>('[data-what-is-bubble="1"]');
  const b2 = section.querySelector<HTMLElement>('[data-what-is-bubble="2"]');

  /* ── Accesibilidad: sin movimiento ── */
  if (prefersReducedMotion()) {
    cards.forEach((el) => gsap.set(el, { opacity: 1, x: 0, y: 0 }));
    if (b1 && b2) {
      gsap.set(b1, { opacity: 1, y: 0, filter: "none" });
      gsap.set(b2, { opacity: WHAT_IS_OP2, y: WHAT_IS_Y2, filter: `blur(${WHAT_IS_BLUR2}px)` });
    }
    return;
  }

  /* ── 1. Animación de entrada de cards (NO scrub, solo once) ── */
  const dirMap: Record<string, { x: number; y: number }> = {
    left: { x: -40, y: 0 },
    right: { x: 40, y: 0 },
    up: { x: 0, y: 40 },
  };

  cards.forEach((el, i) => {
    const dir = el.dataset.entrance ?? "up";
    const offset = dirMap[dir] ?? dirMap.up;

    gsap.set(el, { opacity: 0, ...offset });

    gsap.to(el, {
      opacity: 1,
      x: 0,
      y: 0,
      duration: 0.7,
      delay: i * 0.15,  // stagger entre cards
      ease: "power3.out",
      scrollTrigger: {
        trigger: section,
        start: "top 70%",
        toggleActions: "play none none none",
      },
    });
  });

  /* ── 2. Mini chat con 2 burbujas (scrub local) ── */
  if (!chatStack || !b1 || !b2) return;

  // Estado inicial
  gsap.set(b1, { opacity: 1, y: 0, filter: "blur(0px)" });
  gsap.set(b2, { opacity: WHAT_IS_OP2, y: WHAT_IS_Y2, filter: `blur(${WHAT_IS_BLUR2}px)` });

  const miniChatTl = gsap.timeline({
    scrollTrigger: {
      trigger: chatStack,
      start: "top 80%",
      end: `+=${WHAT_IS_SCROLL_END}`,
      scrub: 0.8,
    },
  });

  // b1 sale hacia arriba + blur
  miniChatTl.to(
    b1,
    {
      opacity: 0,
      y: WHAT_IS_SHIFT_OUT,
      filter: `blur(${WHAT_IS_BLUR2}px)`,
      ease: "power2.in",
      duration: 1,
    },
    0
  );

  // b2 se vuelve nítida
  miniChatTl.to(
    b2,
    {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      ease: "power2.out",
      duration: 1,
    },
    0
  );

  // chatStack sube un poco
  miniChatTl.to(
    chatStack,
    {
      y: -40,
      ease: "none",
      duration: 1,
    },
    0
  );
}

/* ─────────────────────────────────────────────
   3. How it works – Horizontal scroll (steps)
   Selector: #home-how-works  [data-step="1|2|3"]
   ───────────────────────────────────────────── */
export function initHowItWorksHorizontalScroll() {
  const section = document.querySelector<HTMLElement>("#home-how-works");
  if (!section) return;

  const track = section.querySelector<HTMLElement>("[data-scroll-track]");
  if (!track) return;

  const steps = track.querySelectorAll<HTMLElement>("[data-step]");
  if (!steps.length) return;

  if (prefersReducedMotion()) {
    steps.forEach((s) => gsap.set(s, { opacity: 1 }));
    return;
  }

  // Fade-in each step as it enters viewport
  steps.forEach((step) =>
    gsap.set(step, { opacity: 0, scale: 0.92 })
  );

  const scrollDistance = track.scrollWidth - section.offsetWidth;

  gsap.to(track, {
    x: -scrollDistance,
    ease: "none",
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: () => `+=${scrollDistance}`,
      scrub: 0.5,
      pin: true,
      anticipatePin: 1,
      onUpdate: (self) => {
        // Reveal steps as they scroll into view
        steps.forEach((step) => {
          const rect = step.getBoundingClientRect();
          const inView = rect.left < window.innerWidth * 0.8 && rect.right > 0;
          if (inView) {
            gsap.to(step, {
              opacity: 1,
              scale: 1,
              duration: 0.4,
              overwrite: "auto",
            });
          }
        });
      },
    },
  });
}

/* ─────────────────────────────────────────────
   4. Cards reveal (Pro / Paciente)
   Selector: #home-cards  [data-card="pro|pac"]
   ───────────────────────────────────────────── */
export function initCardsReveal() {
  const section = document.querySelector<HTMLElement>("#home-cards");
  if (!section) return;

  const cards = section.querySelectorAll<HTMLElement>("[data-card]");
  if (!cards.length) return;

  if (prefersReducedMotion()) {
    cards.forEach((c) => gsap.set(c, { opacity: 1, y: 0 }));
    return;
  }

  cards.forEach((card, i) => {
    gsap.set(card, { opacity: 0, y: 60 });

    gsap.to(card, {
      opacity: 1,
      y: 0,
      duration: 0.7,
      delay: i * 0.15,
      ease: "power3.out",
      scrollTrigger: {
        trigger: card,
        start: "top 85%",
        toggleActions: "play none none none",
      },
    });
  });
}

/* ─────────────────────────────────────────────
   Kill all ScrollTrigger instances (useful for SPA navigation / cleanup)
   ───────────────────────────────────────────── */
export function killAllAnimations() {
  ScrollTrigger.getAll().forEach((t) => t.kill());
}
