# MANUAL DE PROYECTO: DR. CALL - WEB RESTYLING

## 1. ROL DEL AGENTE

Actúa como un Desarrollador Frontend Senior y Diseñador UI experto en UX/UI y conversión. Tu objetivo es realizar el diseño y maquetado de la nueva web institucional para "Dr. Call", asegurando una estética consistente con la aplicación móvil y el manual de marca.

## 2. CONTEXTO DE NEGOCIO

**Dr. Call** es una plataforma de telemedicina que conecta médicos con pacientes.

- **Propuesta de Valor:** Seguridad legal, monetización de consultas para profesionales, y acceso rápido/seguro a médicos de confianza para pacientes.
- **Objetivo de la Web:** Informativa, generación de confianza y conversión (Descarga de App Android/iOS + Registro).

## 3. SISTEMA DE DISEÑO (DESIGN TOKENS)

### 3.1 Paleta de Colores (Fuente: Manual de Marca)

- **Primary Blue (Brand):** `#003B5F` (Usar en fondos principales, headers, textos fuertes, identidad).
- **Accent Green (CTA/Success):** `#53F2C4` (Usar EXCLUSIVAMENTE para acciones principales, botones, iconos de éxito).
- **Neutral Gray:** `#B2B2B2` (Textos secundarios, bordes sutiles, estados deshabilitados).
- **White:** `#FFFFFF` (Fondos de tarjetas, textos sobre azul).
- **Background Gradient:** La app utiliza degradados sutiles de azul. Implementar un degradado suave en los Hero Sections.

### 3.2 Tipografía

- **Familia:** 'Poppins', sans-serif.
- **Pesos:**
  - _Regular (400):_ Párrafos y lectura general.
  - _SemiBold (600):_ Botones y subtítulos.
  - _Bold (700):_ Titulares de alto impacto.

### 3.3 Estilo Visual (Fuente: App Screenshots)

La interfaz web debe reflejar la "calidad de app" nativa:

- **Tarjetas (Cards):** Fondo blanco, bordes muy redondeados (`border-radius: 20px` o `rounded-3xl` en Tailwind).
- **Sombras:** Elevación suave y difusa (`box-shadow: 0 10px 30px rgba(0,0,0,0.05)`).
- **Contenedores:** Estilo "flotante". La UI no debe sentirse rígida o cuadrada.
- **Botones:** Bordes completamente redondeados (`rounded-full`).

## 4. ESTRUCTURA DE CONTENIDOS (SITEMAP DETALLADO)

### 4.1. HOME / LANDING (`/`)

- **Objetivo:** Distribuidor de tráfico (Médico vs Paciente) y presentación de marca.
- **Hero Section:** Propuesta de valor general + Links de descarga rápida.
- **Selector de Perfil:** Accesos directos claros a "Soy Médico" y "Soy Paciente".
- **Social Proof:** Testimonios rotativos o logos de instituciones (si aplica).

### 4.2. PÁGINA: SOY MÉDICO (`/medico/`)

- **Hero:** "Tu consultorio virtual, sin costos fijos". Imagen aspiracional de profesional relajado/tecnológico.
- **Beneficios Clave (Grid de Iconos):**
  1. _Rentabilidad:_ Cobrá consultas que hoy hacés gratis por WhatsApp.
  2. _Privacidad:_ Tu número personal queda oculto; todo pasa por la App.
  3. _Flexibilidad:_ Vos definís tus honorarios y horarios.
  4. _Marco Legal:_ Respaldo ético y seguridad de datos (Ley de Telemedicina).
- **Feature Highlight:** "Historia Clínica Digital" (Mencionar la centralización de datos).
- **CTA:** "Validar mi Matrícula" / "Registrarme como Médico".

### 4.3. PÁGINA: SOY PACIENTE (`/paciente/`)

- **Hero:** "Tu salud, en tu celular".
- **Problem/Solution:**
  - _Antes:_ Salas de espera, traslados, exposición a virus.
  - _Con Dr. Call:_ Atención inmediata desde casa con TU médico de confianza.
- **Paso a Paso (How it works):**
  1. Bajá la App.
  2. Pedile el código a tu médico.
  3. Consultá y recibí tu receta al instante.
- **Funcionalidades:** Video-consulta, Chat seguro, Recetas y Órdenes de estudio digitales.
- **CTA:** Badges de descarga bien grandes (Google Play / App Store).

### 4.4. PÁGINA: PREGUNTAS FRECUENTES (`/faq/`)

- **Estilo:** Acordeón (colapsables) para limpieza visual.
- **Categorías sugeridas:**
  - _General:_ "¿Sirve para emergencias?" (Resaltar que NO es para emergencias de vida o muerte).
  - _Seguridad:_ Encriptación de datos y privacidad.
  - _Pagos:_ Medios de pago aceptados y facturación.
  - _Técnico:_ Solución de problemas de conexión o audio/video.

### 4.5. PÁGINA: CONTACTO (`/contacto/`)

- **Banner de Advertencia:** "Este formulario es solo para soporte técnico o comercial. NO es para consultas médicas".
- **Formulario:**
  - Campos: Nombre, Email, DNI, Perfil (Médico/Paciente), Mensaje.
  - _Validación:_ Feedback visual inmediato (bordes verdes/rojos).
- **Datos de la empresa:** Dirección fiscal, email de soporte directo.

## 5. REGLAS DE IMPLEMENTACIÓN TÉCNICA

- **Responsive:** Mobile-First. En mobile, las tarjetas deben apilarse verticalmente con buen espaciado.
- **Accesibilidad:** Asegurar contraste suficiente. Cuando se use el Verde `#53F2C4` de fondo, el texto sobre él debe ser oscuro (Azul `#003B5F`) para garantizar legibilidad.
