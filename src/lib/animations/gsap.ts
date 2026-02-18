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

/* ── Constantes configurables ── */
const BUBBLE_SCALE_ACTIVE = 1.03;   // scale cuando es el mensaje activo
const BUBBLE_SCALE_DEFOCUS = 0.98;  // scale al perder foco
const BUBBLE_SCALE_FAR = 0.95;      // scale cuando ya quedó atrás
const BUBBLE_OP_DEFOCUS = 0.8;      // opacity al perder foco (1er paso)
const BUBBLE_OP_FAR = 0.55;         // opacity cuando ya quedó atrás
const B3_INITIAL_OP = 0.55;         // opacity inicial bubble 3
const B3_INITIAL_BLUR = 3;          // blur inicial bubble 3 (px)
const B3_INITIAL_Y = 12;            // translateY inicial bubble 3
const STACK_SHIFT_1 = -30;          // cuánto sube el stack en fase 2
const STACK_SHIFT_2 = -60;          // cuánto sube el stack en fase 3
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
   3. How it works – Static composition with overlapping elements
   Selector: #home-how-works  [data-entrance="left|right|up"]
   ───────────────────────────────────────────── */
export function initHowItWorksStatic() {
  const section = document.querySelector<HTMLElement>("#home-how-works");
  if (!section) return;

  const items = section.querySelectorAll<HTMLElement>("[data-entrance]");
  if (!items.length) return;

  /* ── Accesibilidad: sin movimiento ── */
  if (prefersReducedMotion()) {
    items.forEach((el) => gsap.set(el, { opacity: 1, x: 0, y: 0 }));
    return;
  }

  /* ── Entradas desde direcciones ── */
  const dirMap: Record<string, { x: number; y: number }> = {
    left: { x: -40, y: 0 },
    right: { x: 40, y: 0 },
    up: { x: 0, y: 40 },
  };

  items.forEach((el, i) => {
    const dir = el.dataset.entrance ?? "up";
    const offset = dirMap[dir] ?? dirMap.up;

    gsap.set(el, { opacity: 0, ...offset });

    gsap.to(el, {
      opacity: 1,
      x: 0,
      y: 0,
      duration: 0.8,
      delay: i * 0.15,
      ease: "power3.out",
      scrollTrigger: {
        trigger: section,
        start: "top 70%",
        toggleActions: "play none none none",
      },
    });
  });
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

  const dirMap: Record<string, { x: number; y: number }> = {
    left: { x: -60, y: 0 },
    right: { x: 60, y: 0 },
  };

  cards.forEach((card) => {
    const dir = card.dataset.entrance ?? "left";
    const offset = dirMap[dir] ?? { x: 0, y: 40 };

    gsap.set(card, { opacity: 0, ...offset });

    gsap.to(card, {
      opacity: 1,
      x: 0,
      y: 0,
      duration: 0.8,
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
