// Módulo INICIO: dashboard con progreso global y tarjetas de módulos

import { el } from '../utils.js';
import { loadProgress } from '../progress.js';
import { fetchJSON } from '../utils.js';

// Caché del total de flashcards para calcular el progreso
let totalFlashcards = 0;
let cachedTemas = null;

// Carga (y cachea) los temas; devuelve [] si falla
async function getTemas() {
  if (cachedTemas) return cachedTemas;
  try {
    cachedTemas = await fetchJSON('data/temas.json');
    return cachedTemas;
  } catch (err) {
    console.warn(err);
    return [];
  }
}

/**
 * Calcula el progreso global:
 * temas estudiados 40 % + flashcards dominadas 40 % + test completado 20 %
 */
export function calcularProgresoGlobal(progress, totalFC) {
  const pctTemas = (progress.temasEstudiados.length / 8) * 40;
  const dominadas = Object.values(progress.leitner || {}).filter(c => c === 3).length;
  const pctFC = totalFC ? (dominadas / totalFC) * 40 : 0;
  const pctTest = (progress.testHistorico?.length || 0) >= 1 ? 20 : 0;
  return Math.round(pctTemas + pctFC + pctTest);
}

// Render principal del dashboard
export function render(container) {
  const progress = loadProgress();
  const temas = cachedTemas || [];

  const h1 = el('h1', {}, 'La Revolución Industrial y sus consecuencias');
  const desc = el('p', { style: 'max-width:60ch' },
    'Aplicación de estudio del tema: la máquina de vapor, la industria, el capitalismo, la sociedad de clases, el movimiento obrero y la Segunda Revolución Industrial.');

  // Barra de progreso global
  const pct = calcularProgresoGlobal(progress, totalFlashcards);
  const barraWrap = el('div', { class: 'progress-wrap', style: 'margin:16px 0' });
  barraWrap.innerHTML = `
    <p><strong>Progreso global: ${pct}%</strong></p>
    <div class="progress-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progreso global de estudio">
      <div style="width:${pct}%"></div>
    </div>`;

  // Botón Continuar / Empezar
  let temaDestino = progress.temaActual;
  if (temaDestino && temas.length && !temas.some(t => t.id === temaDestino)) {
    temaDestino = 't1'; // el tema guardado no existe: volver al 1
  }
  const cta = el('a', {
    class: 'btn btn-primary',
    href: '#apuntes',
    style: 'margin:8px 0 16px'
  }, temaDestino ? 'Continuar donde lo dejé' : 'Empezar por el Tema 1');

  // Tarjetas de los 7 módulos de estudio con el color de su bloque
  const modulos = [
    { hash: '#apuntes', emoji: '📚', titulo: 'Apuntes', bloque: 'primera-ri' },
    { hash: '#cronologia', emoji: '🕰️', titulo: 'Cronología', bloque: 'primera-ri' },
    { hash: '#flashcards', emoji: '🃏', titulo: 'Flashcards', bloque: 'economia' },
    { hash: '#test', emoji: '📝', titulo: 'Test', bloque: 'segunda-ri' },
    { hash: '#comparador', emoji: '⚖️', titulo: 'Comparador', bloque: 'ideologias' },
    { hash: '#glosario', emoji: '📖', titulo: 'Glosario', bloque: 'sociedad' },
    { hash: '#examen', emoji: '🎓', titulo: 'Modo Examen', bloque: 'obrero' }
  ];
  const grid = el('div', { class: 'grid-modulos' });
  for (const m of modulos) {
    const card = el('a', { class: 'mod-card', href: m.hash, style: `border-color:var(--c-${m.bloque})` },
      el('span', { class: 'emoji', 'aria-hidden': 'true' }, m.emoji),
      el('span', {}, m.titulo));
    grid.append(card);
  }

  container.append(h1, desc, barraWrap, cta, grid);

  // Precargar temas y flashcards para tener totales en próximas visitas
  (async () => {
    const t = await getTemas();
    if (t.length && !cachedTemas) cachedTemas = t;
    try {
      const fc = await fetchJSON('data/flashcards.json');
      totalFlashcards = Array.isArray(fc) ? fc.length : 0;
    } catch { totalFlashcards = 0; }
  })();
}

export default { render };
