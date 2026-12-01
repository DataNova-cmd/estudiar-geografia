// Módulo FLASHCARDS: sistema Leitner de 3 cajas, filtros, modo aleatorio,
// contador, barra de sesión y pantalla de resumen

import { fetchJSON, escapeHTML, el, shuffle } from '../utils.js';
import { loadProgress, saveProgress } from '../progress.js';
import { renderFlashcard } from '../components/flashcard.js';

let tarjetas = [];
let cola = [];
let indice = 0;
let filtroTema = 'todos';
let modoAleatorio = false;
let resumen = { respondidas: 0, aCaja3: 0, aCaja2: 0, aCaja1: 0 };

export async function render(container) {
  const h1 = el('h1', {}, 'Flashcards');
  container.append(h1);

  try {
    tarjetas = await fetchJSON('data/flashcards.json');
  } catch (err) {
    container.append(el('div', { class: 'msg-error' },
      `No se pudieron cargar las flashcards (${escapeHTML(err.message)}). Comprueba el archivo data/flashcards.json.`));
    return;
  }

  // Panel de filtros: tema + modo aleatorio + info de cajas
  const progress = loadProgress();
  const filtros = el('div', { class: 'buscador' });
  const select = el('select', { id: 'fc-tema', 'aria-label': 'Filtrar por tema' });
  select.append(el('option', { value: 'todos' }, 'Todos los temas'));
  const temasVistos = [...new Set(tarjetas.map(t => t.tema))].sort();
  for (const t of temasVistos) {
    select.append(el('option', { value: t }, `Tema ${t.replace('t', '')}`));
  }
  const btnAleatorio = el('button', { class: 'btn' }, '🎲 Modo aleatorio');
  filtros.append(select, btnAleatorio);
  container.append(filtros);

  // Estado de las cajas (visible)
  const estadoCajas = el('p', { class: 'badge' }, '');
  container.append(estadoCajas);

  const zona = el('div', { id: 'fc-zona' });
  container.append(zona);

  function actualizarEstadoCajas() {
    const p = loadProgress();
    const c1 = tarjetas.filter(t => (p.leitner[t.id] || 1) === 1).length;
    const c2 = tarjetas.filter(t => (p.leitner[t.id]) === 2).length;
    const c3 = tarjetas.filter(t => (p.leitner[t.id]) === 3).length;
    estadoCajas.textContent = `Caja 1: ${c1} · Caja 2: ${c2} · Caja 3 (dominadas): ${c3}`;
  }

  // Construye la cola de la sesión: caja 1 → caja 2 → caja 3 (aleatorio interno)
  function construirCola() {
    const p = loadProgress();
    const pool = tarjetas.filter(t => filtroTema === 'todos' || t.tema === filtroTema);
    if (modoAleatorio) {
      cola = shuffle(pool);
      return;
    }
    const c1 = shuffle(pool.filter(t => (p.leitner[t.id] || 1) === 1));
    const c2 = shuffle(pool.filter(t => p.leitner[t.id] === 2));
    const c3 = shuffle(pool.filter(t => p.leitner[t.id] === 3));
    cola = [...c1, ...c2, ...c3];
  }

  // Muestra la tarjeta actual de la sesión
  function mostrarTarjeta() {
    zona.innerHTML = '';
    if (indice >= cola.length) { mostrarResumen(); return; }
    const card = cola[indice];

    // Contador "Tarjeta X de N" y barra de progreso de sesión
    const contador = el('p', { style: 'text-align:center;font-weight:600' },
      `Tarjeta ${indice + 1} de ${cola.length}`);
    const barra = el('div', { class: 'progress-bar', role: 'progressbar',
      'aria-valuenow': String(indice), 'aria-valuemin': '0', 'aria-valuemax': String(cola.length),
      'aria-label': 'Progreso de la sesión' });
    barra.innerHTML = `<div style="width:${(indice / cola.length) * 100}%"></div>`;
    zona.append(contador, barra);

    const caja = loadProgress().leitner[card.id] || 1;
    const infoCaja = el('p', { style: 'text-align:center' },
      `Caja actual: ${caja}${caja === 3 ? ' (dominada)' : ''} · Tema ${card.tema.replace('t', '')}`);
    zona.append(infoCaja);

    // Render de la tarjeta con respuesta Leitner
    renderFlashcard(card, zona, (c, sabia) => {
      const p = loadProgress();
      const actual = p.leitner[c.id] || 1;
      let nueva;
      if (sabia) nueva = Math.min(3, actual + 1);
      else nueva = 1;
      // Guardar caja actualizada en el progreso
      const leitner = { ...p.leitner, [c.id]: nueva };
      saveProgress({ leitner });
      // Estadísticas para el resumen
      resumen.respondidas++;
      if (nueva === 3 && actual !== 3) resumen.aCaja3++;
      else if (nueva === 2) resumen.aCaja2++;
      else resumen.aCaja1++;
      indice++;
      actualizarEstadoCajas();
      mostrarTarjeta();
    });
  }

  // Pantalla de resumen al terminar la sesión
  function mostrarResumen() {
    zona.innerHTML = `
      <div class="msg-info" style="text-align:center">
        <h2 style="margin-top:0">Sesión completada 🎉</h2>
        <p>Tarjetas respondidas: <strong>${resumen.respondidas}</strong></p>
        <p>Pasaron a caja 3 (dominadas): <strong>${resumen.aCaja3}</strong></p>
        <p>Pasaron a caja 2: <strong>${resumen.aCaja2}</strong></p>
        <p>Volvieron a caja 1: <strong>${resumen.aCaja1}</strong></p>
      </div>`;
    const btnNueva = el('button', { class: 'btn btn-primary', style: 'display:block;margin:16px auto' },
      'Iniciar nueva sesión');
    btnNueva.addEventListener('click', () => {
      indice = 0; resumen = { respondidas: 0, aCaja3: 0, aCaja2: 0, aCaja1: 0 };
      construirCola(); mostrarTarjeta();
    });
    zona.append(btnNueva);
  }

  select.addEventListener('change', () => {
    filtroTema = select.value;
    indice = 0; resumen = { respondidas: 0, aCaja3: 0, aCaja2: 0, aCaja1: 0 };
    construirCola(); mostrarTarjeta();
  });
  btnAleatorio.addEventListener('click', () => {
    modoAleatorio = !modoAleatorio;
    btnAleatorio.textContent = modoAleatorio ? '🎲 Aleatorio ON' : '🎲 Modo aleatorio';
    indice = 0; resumen = { respondidas: 0, aCaja3: 0, aCaja2: 0, aCaja1: 0 };
    construirCola(); mostrarTarjeta();
  });

  actualizarEstadoCajas();
  construirCola();
  mostrarTarjeta();
}

export default { render };
