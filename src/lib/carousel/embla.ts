/**
 * Embla Carousel – Testimonials
 *
 * Usage: call initTestimonialsCarousel() from a client-side <script>.
 * Requires a wrapper with [data-embla="viewport"] inside #home-testimonials.
 */
import EmblaCarousel, { type EmblaOptionsType } from "embla-carousel";
import Autoplay from "embla-carousel-autoplay";

export function initTestimonialsCarousel() {
  const root = document.querySelector<HTMLElement>("#home-testimonials");
  if (!root) return;

  const viewport = root.querySelector<HTMLElement>('[data-embla="viewport"]');
  if (!viewport) return;

  const options: EmblaOptionsType = {
    loop: true,
    align: "start",
    slidesToScroll: 1,
    containScroll: "trimSnaps",
  };

  const autoplayPlugin = Autoplay({
    delay: 4000,
    stopOnInteraction: false,
    stopOnMouseEnter: true,   // pause on hover
  });

  const embla = EmblaCarousel(viewport, options, [autoplayPlugin]);

  // Optional: wire prev/next buttons if they exist
  const prevBtn = root.querySelector<HTMLElement>('[data-embla="prev"]');
  const nextBtn = root.querySelector<HTMLElement>('[data-embla="next"]');

  prevBtn?.addEventListener("click", () => embla.scrollPrev());
  nextBtn?.addEventListener("click", () => embla.scrollNext());

  // Optional: dot indicators
  const dotsContainer = root.querySelector<HTMLElement>('[data-embla="dots"]');
  if (dotsContainer) {
    const renderDots = () => {
      const slides = embla.scrollSnapList();
      const selected = embla.selectedScrollSnap();
      dotsContainer.innerHTML = slides
        .map(
          (_, i) =>
            `<button class="w-2.5 h-2.5 rounded-full transition-colors ${
              i === selected ? "bg-primary" : "bg-gray-300"
            }" data-embla-dot="${i}" aria-label="Ir a slide ${i + 1}"></button>`
        )
        .join("");

      dotsContainer
        .querySelectorAll<HTMLElement>("[data-embla-dot]")
        .forEach((dot) => {
          dot.addEventListener("click", () => {
            embla.scrollTo(Number(dot.dataset.emblaDot));
          });
        });
    };

    embla.on("init", renderDots);
    embla.on("select", renderDots);
  }

  return embla;
}
