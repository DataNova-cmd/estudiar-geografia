# La Revolución Industrial y sus consecuencias — Aplicación de estudio

Aplicación web **estática** (sin frameworks, sin bundler) para estudiar el tema
"La Revolución Industrial y sus consecuencias". Todo el contenido está en
español y se carga desde archivos JSON, separados por completo del código.

## Ejecutar localmente

Los módulos ES requieren servirse por HTTP (no sirve abrir `index.html` con
doble clic). Desde la carpeta raíz del proyecto:

```bash
# Opción A: npx serve (requiere Node.js)
npx serve .

# Opción B: servidor de Python
python -m http.server 8080
```

Abre después `http://localhost:3000` (npx serve) o `http://localhost:8080`
(Python) en tu navegador.

## Estructura

```
index.html          Shell de la SPA (hash-router)
css/                reset, tokens, layout, components, print
js/
  main.js           Arranque: progreso, preferencias y router
  router.js         Hash-router con gestión de foco
  progress.js       Persistencia en localStorage (rev-industrial-progress-v1)
  utils.js          fetchJSON, highlight, normalizeText, formatTime, etc.
  modules/          9 módulos de página (inicio, apuntes, cronología…)
  components/       accordion, flashcard, timeline, quiz, dragdrop
data/               Contenido curricular (JSON)
```

## Editar el contenido (guía de los 5 JSON)

### data/temas.json — 8 temas de apuntes
Array de objetos:
```json
{
  "id": "t1",                       // identificador único (t1…t8)
  "titulo": "La máquina de vapor",
  "bloque": "primera-ri",            // primera-ri | segunda-ri | economia | sociedad | obrero | ideologias
  "subapartados": [
    {
      "id": "t1-s1",
      "titulo": "…",
      "contenido": "…texto fiel al libro…",
      "palabrasClave": ["vapor"],    // se resaltan en los apuntes
      "recuerda": "…idea clave…"     // caja "Recuerda"
    }
  ]
}
```

### data/cronologia.json — hitos
```json
{ "id": "c1", "anio": 1769, "titulo": "Patente de Watt", "descripcion": "…", "bloque": "primera-ri" }
```
El campo `anio` acepta un número (1769) o un periodo ("1838-1848"). Los hitos
se ordenan por año de forma ascendente.

### data/flashcards.json — tarjetas
```json
{ "id": "fc1", "tema": "t1", "anverso": "pregunta", "reverso": "respuesta" }
```
`tema` debe coincidir con un `id` de temas.json. La caja Leitner (1-3) se
guarda automáticamente por `id`.

### data/quiz.json — preguntas de test
```json
{
  "id": "q1", "tema": "t1", "dificultad": 1,
  "enunciado": "…",
  "opciones": ["a", "b", "c", "d"],
  "correcta": 2,
  "explicacion": "…se muestra al responder…"
}
```
`correcta` es el índice (0-3) de la opción correcta.

### data/glosario.json — términos
```json
{ "id": "g1", "termino": "Ludismo", "definicion": "…" }
```
La ordenación alfabética es automática (insensible a tildes y mayúsculas).

## Subir a GitHub y desplegar (paso a paso)

### 1 · Crear el repositorio en GitHub

1. Ve a <https://github.com/new>
2. Ponle un nombre, por ejemplo `revolucion-industrial`.
3. Déjalo **público** (GitHub Pages gratuito requiere repo público).
4. **No** marques "Add a README" ni ".gitignore" (ya los tienes).
5. Pulsa **Create repository**.

### 2 · Conectar tu carpeta local y subir

Abre una terminal en la carpeta del proyecto (`Downloads/geografia`) y ejecuta:

```bash
git remote add origin https://github.com/TU_USUARIO/revolucion-industrial.git
git branch -M main
git push -u origin main
```

> Sustituye `TU_USUARIO` por tu nombre de usuario de GitHub.

### 3 · Activar GitHub Pages con el workflow automático

1. En tu repositorio en GitHub, ve a **Settings → Pages**.
2. En **Source** selecciona **GitHub Actions** (no "Deploy from a branch").
3. Guarda. El workflow en `.github/workflows/deploy.yml` se encargará de
   todo a partir del próximo push.

La URL de tu app será:
```
https://TU_USUARIO.github.io/revolucion-industrial/
```

### 4 · Publicar cambios futuros

Cada vez que edites algo (por ejemplo los JSON de contenido):

```bash
git add data/temas.json          # añade solo el archivo modificado
git commit -m "Actualizar temas"
git push
```

GitHub Actions desplegará la nueva versión automáticamente en ~1 minuto.

---

### Despliegue alternativo en Netlify

1. Entra en <https://app.netlify.com> y abre el panel de sitios.
2. Arrastra la carpeta raíz del proyecto a la zona "Deploy manually".
3. No necesita configuración adicional: es un sitio 100 % estático.

## Preferencias y datos

- El progreso (temas estudiados, cajas Leitner, histórico de tests,
  autoevaluaciones y preferencias) se guarda en `localStorage` bajo la clave
  `rev-industrial-progress-v1`.
- Desde **Ajustes** puedes borrar todo el progreso (con confirmación),
  activar el modo oscuro, cambiar el tamaño de letra e imprimir los apuntes.
- Sin conexión a red (tras la primera carga), la aplicación sigue
  funcionando; solo la tipografía de títulos recurre al sistema.
