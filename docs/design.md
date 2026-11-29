# Portafolio de Carlos Aguilar — diseño

**Por qué:** una página pública (Vercel) para que los reclutadores de trabajos remotos vean
quién es, qué ha hecho y qué sabe hacer, en su propio idioma.

**Objetivos**
- El mismo diseño "plano técnico" del artifact (cianotipo, líneas blancas, Chakra Petch /
  IBM Plex), como app Angular 22 (standalone, signals, zoneless).
- Idioma automático: español si la primera preferencia de `navigator.languages` es `es*`;
  si no, inglés. Botón ES/EN en la barra; la elección se guarda en `localStorage` y gana
  sobre la detección. `<html lang>` y `<title>` siguen al idioma.
- Habilidades con evidencia: cada tecnología dice dónde y para qué se usó (datos del CV),
  con filtro por área (Todas, Backend, Frontend, Datos, DevOps y calidad, Otras).
  Más habilidades blandas y certificaciones.
- Experiencia completa: cada trabajo con todos sus logros del CV.
- Lista para Vercel: build estático (`dist/portafolio/browser`), `vercel.json`.

**No-objetivos:** barras o porcentajes de habilidad, años por tecnología (el CV no los da),
teléfono, i18n oficial de Angular con builds por idioma, desplegar desde aquí.

**Anti-objetivos:** cualquier cifra, proyecto o logro que no esté en el CV.

**Enfoques:** traducción en tiempo de ejecución con un diccionario tipado por idioma y una
señal `lang` (elegido); `@angular/localize` con un build por idioma (descartado: dos URLs y
redirección, sin beneficio para una página).

**Piezas**
- `src/app/i18n/content.ts`: `Lang`, `Content` y `CONTENT: Record<Lang, Content>`.
- `src/app/i18n/language.ts`: `detectLang(languages, stored): Lang` (pura) y
  `LanguageService` (`lang`, `content`, `setLang`).
- `src/app/skills.ts`: `Area`, `filterSkills(skills, area)`.
- `src/app/app.*`: la página; el filtro de habilidades es una señal.
- Tests (Vitest vía `ng test`): detección, filtro, paridad de contenido ES/EN y render.
