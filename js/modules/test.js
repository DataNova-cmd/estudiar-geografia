// Módulo TEST: configuración, barajado, cronómetro opcional, corrección
// inmediata, resultados con desglose por tema, repetir falladas e histórico

import { fetchJSON, escapeHTML, el, shuffle, formatTime } from '../utils.js';
import { loadProgress, pushTestResult } from '../progress.js';
import { renderQuestion } from '../components/quiz.js';

let preguntas = [];
let timerInterval = null;

export async function render(container) {
  const h1 = el('h1', {}, 'Test');
  container.append(h1);

  try {
    preguntas = await fetchJSON('data/quiz.json');
  } catch (err) {
    container.append(el('div', { class: 'msg-error' },
      `No se pudieron cargar las preguntas del test (${escapeHTML(err.message)}). Comprueba el archivo data/quiz.json.`));
    return;
  }

  mostrarConfiguracion(container);
}

// Pantalla de configuración: nº de preguntas, tema, cronómetro
function mostrarConfiguracion(container, soloFalladas = null) {
  const zonas = el('div', {});

  if (soloFalladas) {
    // Modo repetir falladas: sin configuración
    iniciarTest(container, soloFalladas, true);
    return;
  }

  const form = el('div', { class: 'buscador', style: 'flex-direction:column;align-items:flex-start' });

  const lblN = el('label', { for: 'test-num' }, 'Número de preguntas:');
  const selN = el('select', { id: 'test-num' });
  selN.append(
    el('option', { value: '10' }, '10'),
    el('option', { value: '20' }, '20'),
    el('option', { value: 'todas' }, `Todas (${preguntas.length})`));

  const lblT = el('label', { for: 'test-tema' }, 'Tema:');
  const selT = el('select', { id: 'test-tema' });
  selT.append(el('option', { value: 'todos' }, 'Todos los temas'));
  for (const t of [...new Set(preguntas.map(p => p.tema))].sort()) {
    const n = preguntas.filter(p => p.tema === t).length;
    selT.append(el('option', { value: t }, `Tema ${t.replace('t', '')} (${n} preguntas)`));
  }

  const lblC = el('label', { for: 'test-cron' }, 'Cronómetro:');
  const chkC = el('input', { type: 'checkbox', id: 'test-cron' });

  const btn = el('button', { class: 'btn btn-primary' }, 'Empezar test');

  form.append(lblN, selN, lblT, selT, lblC, chkC, btn);
  zonas.append(form);
  container.append(zonas);

  btn.addEventListener('click', () => {
    const nPedidas = selN.value === 'todas' ? Infinity : parseInt(selN.value, 10);
    const tema = selT.value;
    let pool = tema === 'todos' ? [...preguntas] : preguntas.filter(p => p.tema === tema);
    let aviso = '';
    // Si el tema tiene menos preguntas de las pedidas, se usan todas
    if (nPedidas !== Infinity && pool.length < nPedidas) {
      aviso = `El tema seleccionado solo tiene ${pool.length} pregunta(s); el test se hará con todas ellas.`;
    }
    const seleccion = shuffle(pool).slice(0, Math.min(nPedidas, pool.length));
    iniciarTest(container, seleccion, chkC.checked, aviso, tema);
  });
}

// Ejecuta el test con las preguntas seleccionadas
function iniciarTest(container, seleccion, usarCrono, aviso = '', temaCfg = 'todos') {
  if (typeof usarCrono !== 'boolean') usarCrono = true; // en "repetir falladas" heredamos el cronómetro
  const cronometroActivo = usarCrono === true;
  container.innerHTML = '';
  container.append(el('h1', {}, 'Test'));

  if (aviso) container.append(el('div', { class: 'msg-info' }, aviso));

  let idx = 0;
  const resultados = []; // { pregunta, elegida, correcta }

  // Cronómetro opcional (aria-live)
  let segundos = 0;
  let cronEl = null;
  if (cronometroActivo) {
    cronEl = el('p', { class: 'cronometro badge', 'aria-live': 'polite', 'aria-label': 'Tiempo transcurrido' }, formatTime(0));
    container.append(cronEl);
    timerInterval = setInterval(() => {
      segundos++;
      cronEl.textContent = formatTime(segundos);
    }, 1000);
  }

  const barra = el('div', { class: 'progress-bar', role: 'progressbar',
    'aria-valuemin': '0', 'aria-valuemax': String(seleccion.length), 'aria-label': 'Progreso del test' });
  const zona = el('div', {});
  container.append(barra, zona);

  function pintarPregunta() {
    zona.innerHTML = '';
    barra.setAttribute('aria-valuenow', String(idx));
    barra.innerHTML = `<div style="width:${(idx / seleccion.length) * 100}%"></div>`;
    if (idx >= seleccion.length) { finalizar(); return; }
    const info = el('p', { style: 'font-weight:600' }, `Pregunta ${idx + 1} de ${seleccion.length}`);
    zona.append(info);
    renderQuestion(seleccion[idx], zona, (p, elegida, correcta) => {
      resultados.push({ pregunta: p, elegida, correcta });
      idx++;
      // Pequeña pausa visual antes de la siguiente
      setTimeout(pintarPregunta, 600);
    });
  }

  function finalizar() {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    zona.innerHTML = '';
    const aciertos = resultados.filter(r => r.correcta).length;
    const fallos = resultados.length - aciertos;
    const nota = Math.round((aciertos / seleccion.length) * 10 * 10) / 10;

    // Desglose de aciertos por tema
    const porTema = {};
    for (const r of resultados) {
      const t = r.pregunta.tema;
      porTema[t] = porTema[t] || { ok: 0, total: 0 };
      porTema[t].total++;
      if (r.correcta) porTema[t].ok++;
    }
    const desglose = Object.entries(porTema)
      .map(([t, d]) => `${d.ok} de ${d.total} en Tema ${t.replace('t', '')}`)
      .join(' · ');

    // Guardar en el histórico (10 más recientes)
    pushTestResult({ nota, total: seleccion.length, aciertos, tema: temaCfg });
    const historico = [...(loadProgress().testHistorico || [])].reverse();

    zona.innerHTML = `
      <div class="msg-info">
        <h2 style="margin-top:0">Resultado</h2>
        <p style="font-size:1.4em;font-family:var(--font-titulo)"><strong>Nota: ${String(nota).replace('.', ',')} / 10</strong></p>
        <p>Aciertos: <strong>${aciertos}</strong> · Fallos: <strong>${fallos}</strong></p>
        <p>${desglose}</p>
        ${cronometroActivo ? `<p>Tiempo: <strong>${formatTime(segundos)}</strong></p>` : ''}
      </div>`;

    // Botón "Repetir solo las falladas"
    const falladas = resultados.filter(r => !r.correcta).map(r => r.pregunta);
    const btnFalladas = el('button', { class: 'btn' },
      falladas.length ? 'Repetir solo las falladas' : 'Sin preguntas falladas');
    if (!falladas.length) btnFalladas.setAttribute('aria-disabled', 'true');
    else btnFalladas.addEventListener('click', () => iniciarTest(container, falladas, cronometroActivo, '', temaCfg));

    // Histórico (cronológico descendente)
    let histHTML = '';
    if (historico.length) {
      histHTML = `<h2>Histórico de tests</h2><ul>` + historico.map(h => {
        const d = new Date(h.fecha);
        const fecha = d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
        const temaTxt = h.tema === 'todos' ? 'Todos los temas' : `Tema ${String(h.tema).replace('t', '')}`;
        return `<li>${fecha}: <strong>${String(h.nota).replace('.', ',')}</strong>/10 · ${h.aciertos ?? '—'} aciertos de ${h.total} · ${escapeHTML(temaTxt)}</li>`;
      }).join('') + '</ul>';
    }

    const btnReiniciar = el('button', { class: 'btn btn-primary' }, 'Volver a la configuración');
    btnReiniciar.addEventListener('click', () => {
      container.innerHTML = '';
      render(container);
    });

    zona.append(btnFalladas, el('div', { style: 'height:8px' }), btnReiniciar, el('div', { innerHTML: histHTML }));
  }

  pintarPregunta();
}

// Limpieza al abandonar el módulo
export function destroy() {
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
}

export default { render, destroy };
