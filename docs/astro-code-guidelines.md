# Astro (AstroJS) — Guía de buenas prácticas de código (para agentes de IA)

> **Objetivo:** estandarizar cómo crear y mantener una landing page con Astro, priorizando **HTML-first**, **rendimiento**, **SEO**, **accesibilidad** y **mínimo JavaScript**.
>
> **Regla de oro:** en Astro, **todo es estático por defecto**; agrega interactividad **solo** donde aporte valor.

---

## 1) Principios y mentalidad Astro

### 1.1 HTML-first (cero runtime por defecto)
- Los componentes `.astro` **se renderizan a HTML** (en build o bajo demanda) y **no tienen runtime en el cliente**.
- El JavaScript dentro del *frontmatter* (`---`) se ejecuta **en el servidor/build**, no en el navegador.

**Implicación:** si algo requiere interacción en el navegador, se implementa como:
1) `<script>` estándar (Vanilla JS / Web Components), o
2) un componente de un framework (React/Vue/Svelte/etc.) hidratado como “isla” (*island*) con `client:*`.

### 1.2 Arquitectura de “islas” (islands)
- Mantén el **contenido principal** como HTML/CSS estático.
- Hidrata solo widgets interactivos (menú móvil avanzado, carrusel, modal, formulario con validación rica, etc.).

**Heurística rápida**
- Si se puede hacer con HTML/CSS (o un `<details>`), **no uses JS**.
- Si necesitas JS, intenta primero con **Vanilla JS / Web Component**.
- Usa frameworks solo cuando el costo/beneficio lo justifique.

### 1.3 Output y renderizado (landing = estático)
- Para landing pages típicas, mantén `output: 'static'` (default).
- Activa SSR solo si de verdad necesitas renderizado por request (personalización, sesiones, datos altamente dinámicos, etc.) y entonces instala un **adapter**.

---

## 2) Estructura del proyecto y organización

### 2.1 Estructura recomendada
Usa la estructura estándar de Astro y evita inventar convenciones raras:

- `src/pages/` → páginas (rutas) y endpoints
- `src/components/` → componentes reutilizables
- `src/layouts/` → layouts (HTML común: `<head>`, header/footer, etc.)
- `src/styles/` → CSS global y utilidades
- `src/assets/` o `src/images/` → imágenes que quieras **optimizar/procesar**
- `public/` → assets **sin procesar** (favicons, fuentes, archivos estáticos, scripts externos)

**Regla:**
- “Quiero que Astro lo procese / optimize / bundle” → va en `src/`
- “Quiero que se copie tal cual” → va en `public/`

### 2.2 Convenciones de nombres
- Componentes `.astro`: `PascalCase.astro` (ej. `HeroSection.astro`)
- Layouts: `BaseLayout.astro`, `LandingLayout.astro`
- Carpetas: `kebab-case` o `camelCase` (elige una convención y sé consistente)
- Rutas en `src/pages`: `kebab-case.astro` (ej. `privacy-policy.astro`)
  - `index.astro` para la raíz de un directorio.

---

## 3) Componentes `.astro`: reglas de implementación

### 3.1 Estructura (script + template)
- **Frontmatter** entre `---`:
  - imports
  - fetch de datos
  - funciones helper
  - tipado TypeScript
  - `Astro.props`, `Astro.params`

- **Template** (HTML + expresiones):
  - prioriza HTML semántico
  - evita lógica compleja en el template; muévela al script

### 3.2 Props: tipa siempre lo que sea “público”
En componentes reutilizables, define `Props`:

```astro
---
export interface Props {
  title: string;
  subtitle?: string;
}
const { title, subtitle } = Astro.props;
---

<section>
  <h1>{title}</h1>
  {subtitle && <p>{subtitle}</p>}
</section>
```

### 3.3 Slots para composición (reutilización real)
- Usa `<slot />` para contenido variable.
- Usa **named slots** para áreas específicas (`head`, `footer`, etc.).

Ejemplo de layout:

```astro
---
export interface Props {
  title: string;
  description?: string;
}
const { title, description } = Astro.props;
---

<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
    {description && <meta name="description" content={description} />}
    <slot name="head" />
  </head>
  <body>
    <slot />
  </body>
</html>
```

Uso:

```astro
---
import BaseLayout from "../layouts/BaseLayout.astro";
---

<BaseLayout title="Landing" description="Mi landing con Astro">
  <Fragment slot="head">
    <!-- Ej: OpenGraph, preload, etc. -->
  </Fragment>

  <main>
    <h1>Hola</h1>
  </main>
</BaseLayout>
```

---

## 4) Páginas y routing (file-based)

### 4.1 `src/pages/` define tus rutas
- Cada archivo en `src/pages/` se convierte en una ruta.
- Usa layouts para no repetir `<html>`, `<head>`, `<body>`.

### 4.2 Links internos: siempre rutas del sitio
- Enlaza con `<a href="/ruta/">` (ruta desde la raíz del dominio).
- Evita paths relativos tipo `../pages/...` en `href`.

### 4.3 Rutas dinámicas: úsalo solo si hace falta
- En build estático, una ruta dinámica requiere `getStaticPaths()` para enumerar páginas generadas.

Ejemplo:

```astro
---
// src/pages/blog/[slug].astro
export async function getStaticPaths() {
  return [
    { params: { slug: "hola" } },
    { params: { slug: "bienvenido" } },
  ];
}

const { slug } = Astro.params;
---

<h1>Post: {slug}</h1>
```

### 4.4 SSR selectivo: `export const prerender = false`
- Puedes marcar una página/endpoint para renderizado bajo demanda.
- **Requiere adapter** si usas SSR.

```astro
---
export const prerender = false;
---

<h1>SSR bajo demanda</h1>
```

---

## 5) Interactividad (JS) sin arruinar performance

### 5.1 Preferir `<script>` estándar + `addEventListener`
Astro sigue HTML estándar: evita sintaxis tipo `onClick={...}` en `.astro`.

Patrón recomendado (múltiples instancias):

```astro
<button class="js-alert">Click</button>

<script>
  const buttons = document.querySelectorAll(".js-alert");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => alert("Hola!"));
  });
</script>
```

### 5.2 Evitar `is:inline` salvo necesidad real
- `is:inline` evita el procesamiento/bundling y puede duplicar el script por instancia si está en un componente reutilizable.

**Usa `is:inline` cuando:**
- el script está en `public/` o un CDN y quieres cargarlo tal cual
- necesitas incluir un snippet que no debe ser tocado

Ejemplo:

```astro
<script is:inline src="/vendor/analytics.js"></script>
```

### 5.3 Framework components como “islas” (client directives)
Usa React/Vue/Svelte solo para widgets realmente interactivos y elige una estrategia de hidratación:

- `client:load` → apenas carga la página
- `client:idle` → cuando el navegador está ocioso
- `client:visible` → cuando entra en el viewport
- `client:media={QUERY}` → según media query
- `client:only={FRAMEWORK}` → solo cliente (sin SSR)

Ejemplo:

```astro
---
import Counter from "../components/Counter.jsx";
---

<Counter client:visible />
```

**Reglas**
- Mantén el número de islas al mínimo.
- Preferí `client:visible`/`client:idle` en landing pages.
- Props a componentes hidratados deben ser **serializables** (no pases funciones).

---

## 6) Estilos con Tailwind CSS (estándar del proyecto)

> **Decisión del proyecto:** este repositorio usa **Tailwind CSS** como sistema principal de estilos.
> Astro no impone cómo hacer CSS, pero para mantener consistencia y velocidad de entrega, **evita CSS “pelado”** salvo excepciones.

### 6.1 Instalación recomendada (Tailwind v4 + Vite plugin)
- La integración `@astrojs/tailwind` está **deprecada**; el camino recomendado es el **plugin de Vite** de Tailwind.

Pasos (según la guía oficial de Tailwind para Astro):
1) Instala dependencias:
```bash
npm install tailwindcss @tailwindcss/vite
```

2) Configura el plugin en `astro.config.mjs`:
```js
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },
});
```

3) Crea `src/styles/global.css` con:
```css
@import "tailwindcss";
```

4) Importa el CSS global en tu layout o en las páginas (ideal: en el layout base):
```astro
---
import "../styles/global.css";
---
```

### 6.2 Reglas de estilo (para agentes)
- **Primero Tailwind utilities**, después CSS custom:
  - ✅ `class="grid gap-6 md:grid-cols-3"`
  - ❌ crear un `.features-grid` solo para evitar clases, si no hay buena razón.
- Si una combinación de clases se repite mucho:
  1) **Extrae un componente** (`<Button/>`, `<Card/>`) y encapsula estilos ahí.
  2) Si sigue siendo repetitivo, usa `@layer components` + `@apply` **con moderación** (no conviertas Tailwind en CSS-BEM).
- Usa variantes responsive de Tailwind:
  - `sm:`, `md:`, `lg:`, `xl:` / etc. (mobile-first)
- Evita estilos “mágicos” inline con `style=""` salvo casos puntuales (calcular `background-image`, etc.)

### 6.3 CSS scoped en `.astro`: cuándo sí usarlo
Aunque Tailwind sea el estándar, el `<style>` scoped del componente es útil para:
- keyframes/animaciones complejas
- estilos con selectores avanzados difíciles en utilities
- overrides de CSS de terceros
- hacks puntuales que no merecen entrar en tu sistema de clases

**Regla:** si agregas CSS scoped, documenta el “por qué” en un comentario arriba.

### 6.4 `class:list` sigue siendo el patrón para condicionales
Con Tailwind, `class:list` es ideal para toggles simples:

```astro
---
const { primary } = Astro.props;
---

<button class:list={[
  "px-4 py-2 rounded-xl font-semibold",
  primary ? "bg-black text-white" : "bg-white text-black border"
]}>
  <slot />
</button>
```

### 6.5 Pasar `class` a componentes hijos (no se pasa automáticamente)
En Astro, `class` y otros atributos **no atraviesan** automáticamente; implementa passthrough:

```astro
---
// src/components/Box.astro
const { class: className, ...attrs } = Astro.props;
---

<div class={className} {...attrs}>
  <slot />
</div>
```

Uso:

```astro
<Box class="p-6 rounded-2xl shadow">Contenido</Box>
```


## 7) Imágenes y assets (crítico en landing pages)

### 7.1 Usa `astro:assets` para imágenes locales optimizadas
- Para imágenes locales en `src/`, usa `<Image />` o `<Picture />` para optimización y responsive.

Ejemplo:

```astro
---
import { Image } from "astro:assets";
import heroImg from "../images/hero.jpg";
---

<Image src={heroImg} alt="Hero" width={1200} />
```

### 7.2 `public/` para cosas “tal cual”
- Favicons, robots.txt, fuentes, PDFs.
- Se referencian por ruta URL: `/images/foo.png`.

### 7.3 Imágenes remotas
- Si procesas imágenes remotas con los componentes/helpers de Astro, autoriza dominios en config (seguridad).

---

## 8) Datos, contenido y endpoints

### 8.1 Fetch en frontmatter (server/build)
- Puedes hacer `await fetch(...)` en el frontmatter.
- Maneja errores y timeouts; para landing suele ser mejor evitar dependencias runtime.

### 8.2 Endpoints (`.js` / `.ts` en `src/pages`)
- Úsalos para APIs simples, webhooks, o contenido dinámico.
- Si no necesitas SSR, mantenlo todo prerender (static) para máxima simplicidad.

---

## 9) Configuración (astro.config) y deployment

### 9.1 Output recomendado para landing
- `output: 'static'` por defecto.
- Usa `output: 'server'` solo si la mayoría de tu sitio requiere SSR.

### 9.2 SSR requiere adapter
- Para SSR (on-demand rendering), instala el adapter (Netlify/Vercel/Node/Cloudflare, etc.).
- En sitios totalmente estáticos, normalmente no necesitas adapter.

### 9.3 Comandos de calidad
- `astro dev` → desarrollo con HMR
- `astro build` → build (genera `dist/`)
- `astro preview` → previsualizar build local
- `astro check` → diagnóstico y type-checking de `.astro` (ideal CI)

---

## 10) Variables de entorno (env) y seguridad

### 10.1 Acceso
- Se accede con `import.meta.env`.
- **Solo** variables con prefijo `PUBLIC_` deben estar disponibles en código cliente (seguridad).

### 10.2 No uses `.env` directamente en `astro.config.mjs`
- Astro evalúa la config antes de cargar `.env`.
  En config, usa `process.env` o carga manual con utilidades de Vite.

---

## 11) Checklist “antes de merge” (para CI/PR)

- [ ] `astro check` sin errores
- [ ] `astro build` exitoso
- [ ] Sin JS innecesario (islas mínimas, hydration adecuada)
- [ ] Imágenes optimizadas (locales con `<Image/>` cuando corresponda)
- [ ] `alt` en todas las imágenes
- [ ] `<title>` + `<meta name="description">` presentes
- [ ] Links internos con rutas `href="/..."` (no file paths)
- [ ] No se filtran secretos al cliente (`PUBLIC_` vs server-only)

---

## 12) Plantilla mínima de landing (referencia)

```astro
---
// src/pages/index.astro
import BaseLayout from "../layouts/BaseLayout.astro";
import Hero from "../components/Hero.astro";
---

<BaseLayout title="Mi Landing" description="Landing rápida con Astro">
  <main>
    <Hero />
    <section>
      <h2>Beneficios</h2>
      <ul>
        <li>Rápida</li>
        <li>SEO friendly</li>
        <li>Mínimo JS</li>
      </ul>
    </section>
  </main>
</BaseLayout>
```

---

## 13) “Anti-patrones” (evitar)

- ❌ Convertir toda la landing a React/Vue “porque sí”.
- ❌ `client:load` en todo; preferí `client:visible` o `client:idle`.
- ❌ Estilos globales masivos cuando el scope resuelve el 90%.
- ❌ Scripts `is:inline` dentro de componentes repetidos (duplica).
- ❌ Pasar funciones como props a componentes hidratados.
- ❌ Guardar imágenes pesadas en `public/` cuando necesitas optimización.

---

## Fuentes recomendadas (oficial)
- docs.astro.build (Basics: Project structure, Components, Pages, Routing)
- docs.astro.build (Guides: Styling, Client-side scripts, Images, Environment variables)
- docs.astro.build (Reference: Directives, Configuration, CLI)