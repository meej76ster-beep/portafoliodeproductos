# Portafolio Interactivo · María Esther Espinoza Juárez (EpartnerLAB)

Portafolio web optimizado y diseñado para **GitHub Pages**, construido como una galería interactiva con **Estudio Interactivo en vivo** (vista Escritorio, Tablet y Móvil), buscador instantáneo, clasificación visual en 6 categorías y **61 muestras reales** de arquitectura LMS, dashboards, aplicaciones IA, juegos educativos, videocasts y certificación digital.

- **Repositorio:** https://github.com/meej76ster-beep/portafoliodeproductos
- **URL prevista en GitHub Pages:** `https://meej76ster-beep.github.io/portafoliodeproductos/`

---

## Clasificación del Portafolio (61 Muestras Reales)

| Categoría | Cantidad | Contenido destacado |
|---|---:|---|
| **Pantallas de Navegación y Aulas Moodle** | 13 | Tableros PACIE, rutas accesibles DUA/WCAG, Genially, Articulate 360 y casos LMS (IDAAN, E-Partner Class) |
| **Dashboards Interactivos y Webinars** | 9 | Consolas de ponente, póster científico DAI, Conservatorio Grassi, Planeta FATLA y guías ChatGPT/RAG |
| **Apps, Simuladores y Ecosistemas IA** | 14 | Agente Orquestador Moodle, Ecosistema Socio Digital, Simulador Ciclo del Agua, Diario Emocional y módulos interactivos |
| **Juegos Interactivos y Retos** | 9 | MATH OBBY 6°, El Mapa de Hannah, Exam Prep tipo Duolingo, Reto 7 Días y juegos Genially |
| **Videos Educativos y Videocasts** | 11 | Agentes Autónomos, Auditoría de IA, Alquimia Interior y serie VideoClases Gmail |
| **Certificación, Evaluación y Cierre** | 5 | Emisor de Certificados A4 en vivo, Tu Voz Ilumina, Galería de Graduados y Evaluación Comunitaria PACIE |

---

## Cómo activar GitHub Pages

1. Sube este repositorio a `https://github.com/meej76ster-beep/portafoliodeproductos` (rama `main`).
2. En GitHub, entra a **Settings → Pages**.
3. En **Build and deployment → Source**, elige **Deploy from a branch**.
4. Selecciona la rama **`main`** y la carpeta **`/ (root)`**, luego haz clic en **Save**.
5. En ~1–2 minutos el sitio estará activo en `https://meej76ster-beep.github.io/portafoliodeproductos/`.

---

## Nota sobre los 2 videos mayores a 100 MB

GitHub rechaza archivos individuales mayores a **100 MB**. Por ese motivo, 9 videos están incluidos directamente en `videos/` (entre 17 MB y 70 MB) y los 2 videos que superan ese límite se excluyeron de `videos/` para no bloquear tu `git push`:

1. `Higiene Digital.mp4` (164.5 MB) → ruta esperada: `videos/higiene-digital.mp4`
2. `Transformando un correo Malo en un correo Rey.mp4` (138.5 MB) → ruta esperada: `videos/correo-malo-a-rey.mp4`

En local, el reproductor utiliza automáticamente su copia de respaldo desde la carpeta original. Para que también funcionen online en GitHub Pages, puedes elegir cualquiera de estas dos opciones:
- **Opción A (Recomendada):** Comprimir ambos MP4 debajo de 90 MB (por ejemplo con HandBrake o Microsoft Clipchamp en 1080p web) y guardarlos en `videos/higiene-digital.mp4` y `videos/correo-malo-a-rey.mp4`.
- **Opción B:** Subirlos a YouTube (Oculto/Público) o Vimeo y actualizar su `videoSrc` / `externalUrl` en `index.html`.
