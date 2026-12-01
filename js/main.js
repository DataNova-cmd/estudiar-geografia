// Punto de entrada: inicializa progreso, preferencias y router

import { initRouter } from './router.js';
import { loadProgress } from './progress.js';

// Importación de los 9 módulos de página
import inicio from './modules/inicio.js';
import apuntes from './modules/apuntes.js';
import cronologia from './modules/cronologia.js';
import flashcards from './modules/flashcards.js';
import test from './modules/test.js';
import comparador from './modules/comparador.js';
import glosario from './modules/glosario.js';
import examen from './modules/examen.js';
import ajustes from './modules/ajustes.js';

// Mapa de rutas del hash-router
const routes = {
  '#inicio': inicio,
  '#apuntes': apuntes,
  '#cronologia': cronologia,
  '#flashcards': flashcards,
  '#test': test,
  '#comparador': comparador,
  '#glosario': glosario,
  '#examen': examen,
  '#ajustes': ajustes
};

// Aplica tema y tamaño de letra ANTES del primer render visible
function applyPreferences(progress) {
  const html = document.documentElement;
  html.setAttribute('data-theme', progress.modoOscuro ? 'dark' : 'light');
  const scales = { pequeno: 1, mediano: 1.125, grande: 1.25 };
  html.style.setProperty('--font-scale', String(scales[progress.tamanoLetra] || 1.125));
}

// Arranque
function boot() {
  const progress = loadProgress();
  applyPreferences(progress);
  initRouter(routes);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
