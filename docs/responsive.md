# Responsive en Astro + Tailwind — guía paso a paso (responsive.md)

> **Idea central:** Astro no “hace responsive” por sí mismo: genera HTML. La responsividad se logra con **CSS** (en este proyecto: **Tailwind**), **imágenes responsivas** y, si hace falta, **un poco de JS**.
>
> **Regla de oro:** mobile-first. Escribí el estilo base para mobile y sumá mejoras con `sm:`, `md:`, `lg:`…

---

## 1) Paso 0 — Checklist base (imprescindible)

### 1.1 Meta viewport (obligatorio)
En tu layout base (`BaseLayout.astro`):

```astro
<meta name="viewport" content="width=device-width, initial-scale=1" />
```

### 1.2 Mobile-first con Tailwind (la forma correcta)
- Escribís clases “base” → aplican a mobile.
- Agregás variantes por breakpoint:
  - `sm:` (móviles grandes)
  - `md:` (tablet)
  - `lg:` (desktop)
  - `xl:` (wide)

Ejemplo:
```html
<div class="px-4 py-6 md:px-8 md:py-16">...</div>
```

---

## 2) Paso 1 — Layout consistente (container + secciones)

### 2.1 Usá un container único (evita que “baile” el ancho)
Patrón recomendado (sin CSS custom):

```astro
<section>
  <div class="mx-auto w-full max-w-screen-xl px-4">
    ...
  </div>
</section>
```

Opcional (si preferís el `container` de Tailwind):
```html
<div class="container mx-auto px-4">...</div>
```

### 2.2 Evitá widths fijos: preferí Grid/Flex + max-width
Ejemplo de 1 columna en mobile y 3 en desktop:

```html
<div class="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
  ...
</div>
```

Ejemplo 2 columnas en desktop:
```html
<div class="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-center">
  ...
</div>
```

---

## 3) Paso 2 — Tipografía y spacing que no rompan en mobile

### 3.1 Usá escalas razonables
En landing pages, muchas veces alcanza con tamaños de Tailwind:
- `text-base`, `text-lg`, `text-xl`, `text-2xl`, `text-4xl`, etc.
- combinados con `leading-*` y `tracking-*`

### 3.2 Tipografía “fluida” con `clamp()` (solo cuando vale la pena)
Tailwind permite valores arbitrarios:

```html
<h1 class="text-[clamp(28px,4vw,52px)] leading-[1.1] font-bold">
  Título
</h1>
<p class="mt-4 text-[clamp(16px,1.6vw,18px)] leading-[1.6]">
  Subtítulo
</p>
```

### 3.3 Evitá alturas fijas
- ❌ `h-[600px]` para un hero
- ✅ `py-*`, `min-h-*`, o layouts con `gap-*`

---

## 4) Paso 3 — Imágenes responsivas (performance + layout)

### 4.1 Reglas rápidas
- Siempre `alt`.
- Evitá deformación: `w-full h-auto`.
- `loading="lazy"` en imágenes fuera del viewport inicial.
- `decoding="async"` suele ayudar.

### 4.2 Imágenes locales optimizadas con Astro (`astro:assets`)
Si la imagen está en `src/`, preferí `<Image />` y estilizá con Tailwind:

```astro
---
import { Image } from "astro:assets";
import heroImg from "../images/hero.jpg";
---

<Image
  src={heroImg}
  alt="Persona usando la app"
  width={1200}
  class="block w-full h-auto rounded-2xl"
/>
```

### 4.3 Si usás `public/` o remotas: `srcset` + `sizes`
Tailwind no reemplaza `srcset`; eso es HTML.

```html
<img
  src="/images/hero-800.jpg"
  srcset="/images/hero-480.jpg 480w, /images/hero-800.jpg 800w, /images/hero-1200.jpg 1200w"
  sizes="(max-width: 768px) 100vw, 50vw"
  alt="Hero"
  loading="lazy"
  decoding="async"
  class="block w-full h-auto rounded-2xl"
/>
```

---

## 5) Paso 4 — Navegación responsiva (header + menú móvil)

### 5.1 Intentá primero sin JS (si el menú es simple)
`<details>` suele ser suficiente y accesible:

```astro
<nav class="mx-auto w-full max-w-screen-xl px-4 py-4 flex items-center justify-between">
  <a class="font-semibold" href="/">Marca</a>

  <details class="md:hidden">
    <summary class="cursor-pointer select-none">Menú</summary>
    <div class="mt-3 grid gap-3">
      <a href="#beneficios">Beneficios</a>
      <a href="#precios">Precios</a>
      <a href="#contacto">Contacto</a>
    </div>
  </details>

  <div class="hidden md:flex gap-6">
    <a href="#beneficios">Beneficios</a>
    <a href="#precios">Precios</a>
    <a href="#contacto">Contacto</a>
  </div>
</nav>
```

### 5.2 Si necesitás overlay + animación
- Usá JS pequeño (vanilla) y mantenelo en ese componente.
- No metas un framework solo por un menú.

---

## 6) Paso 5 — Componentes reutilizables “responsive por diseño”

### 6.1 Passthrough de `class` (clave en Astro)
En Astro, `class` no se pasa automáticamente; hacé passthrough:

```astro
---
// src/components/Section.astro
const { class: className, ...attrs } = Astro.props;
---

<section class={className} {...attrs}>
  <div class="mx-auto w-full max-w-screen-xl px-4">
    <slot />
  </div>
</section>
```

Uso:
```astro
<Section class="py-8 md:py-16" id="beneficios">
  ...
</Section>
```

### 6.2 Condicionales de clases
- Usá `class:list` para toggles simples.
- Si tu proyecto escala mucho, podés sumar `tailwind-merge` para evitar conflictos (opcional).

---

## 7) Paso 6 — Interactividad diferente por tamaño de pantalla

### 7.1 Si usás “islas” con frameworks: `client:media`
Ejemplo: hidratar un carrusel solo en desktop:

```astro
---
import Carousel from "../components/Carousel.jsx";
---

<Carousel client:media="(min-width: 1024px)" />
```

### 7.2 JS nativo con `matchMedia`
Si no querés frameworks:

```html
<script>
  const mq = window.matchMedia("(min-width: 1024px)");
  function handle(e) {
    if (e.matches) {
      // desktop behavior
    } else {
      // mobile behavior
    }
  }
  handle(mq);
  mq.addEventListener("change", handle);
</script>
```

---

## 8) Paso 7 — Accesibilidad responsive (no negociable)

### 8.1 Targets táctiles
- Botones y links con altura/padding suficiente.
- Evitá elementos clicables demasiado juntos.

### 8.2 `prefers-reduced-motion`
Si usás animaciones, respeta esta preferencia:

```css
@media (prefers-reduced-motion: reduce) {
  * { scroll-behavior: auto !important; }
}
```

### 8.3 Focus visible
Asegura navegación por teclado:

```css
:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
```

---

## 9) Paso 8 — Testing (cómo asegurar que TODO es responsive)

### 9.1 Flujo recomendado
1) Mobile (360–430px)
2) Tablet (768px)
3) Desktop (1024px)
4) Wide (1440px)

### 9.2 Chequeos rápidos
- No hay scroll horizontal accidental.
- Imágenes no se deforman.
- Texto no se superpone.
- Menú usable en mobile.
- CTA visible sin hacer zoom.

### 9.3 Snippet anti-overflow (último recurso)
```css
img, svg, video { max-width: 100%; height: auto; }
```

---

## 10) Breakpoints recomendados (no dogma)
Para una landing suelen bastar 3–4:
- `sm` (>= 640)
- `md` (>= 768)
- `lg` (>= 1024)
- `xl` (>= 1280)

---

## 11) Anti-patrones (evitar)
- ❌ “Hacer responsive” al final → ✅ mobile-first desde el día 1.
- ❌ Anchos/altos fijos por todos lados → ✅ `max-w-*`, `grid`, `flex`, `gap`.
- ❌ Imágenes enormes en mobile → ✅ `srcset/sizes` o `<Image/>`.
- ❌ Usar un framework solo para responsive → ✅ responsive es CSS (Tailwind).

---

## 12) Mini-plantilla: sección responsiva lista (Tailwind)

```astro
---
// src/components/FeatureRow.astro
---

<section class="grid items-center gap-4 md:grid-cols-2 md:gap-8">
  <div>
    <h2 class="text-2xl font-semibold">Más rápido</h2>
    <p class="mt-2 leading-relaxed">
      Un texto que explica el beneficio sin ser eterno.
    </p>
  </div>

  <div>
    <img
      src="/images/feature.png"
      alt="Captura del producto"
      loading="lazy"
      decoding="async"
      class="block h-auto w-full rounded-2xl"
    />
  </div>
</section>
```
