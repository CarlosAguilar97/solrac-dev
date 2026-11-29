# Portafolio de Carlos Aguilar

Página personal en Angular 22. Se muestra en español si el navegador está en español y en
inglés en cualquier otro caso; el botón ES/EN de la barra cambia el idioma y lo recuerda.

Todo el texto está en `src/app/i18n/content.ts` (un bloque `es` y otro `en`).

```
npm install
npm start          # http://localhost:4200
npm test -- --no-watch
npm run build      # dist/portafolio/browser
```

## Publicar en Vercel

Opción A (recomendada): sube este repo a tu GitHub, entra a vercel.com, "Add New Project",
elige el repo y pulsa Deploy. `vercel.json` ya indica el build y la carpeta de salida.
Cada push a `main` vuelve a publicar.

Opción B: `npx vercel` en esta carpeta (te pide iniciar sesión) y luego `npx vercel --prod`.
