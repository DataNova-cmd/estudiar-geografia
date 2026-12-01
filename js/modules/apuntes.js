// Módulo APUNTES: acordeones, palabras clave, cajas Recuerda, marcar estudiado,
// navegación anterior/siguiente y buscador global

import { fetchJSON, highlight, normalizeText, escapeHTML, el } from '../utils.js';
import { saveProgress, loadProgress } from '../progress.js';
import { renderAccordion } from '../components/accordion.js';

const BLOQUE_LABEL = {
  'primera-ri': '1ª Revolución Industrial',
  'segunda-ri': '2ª Revolución Industrial',
  'economia': 'Economía',
  'sociedad': 'Sociedad',
  'obrero': 'Movimiento obrero',
  'ideologias': 'Ideologías'
};

let temas = [];
let glosarioTerminos = []; // términos del glosario para resaltar
let acc = null; // API del acordeón
let searchTerm = ''; // término de búsqueda activo para resaltar en el texto completo

// Renderiza el módulo completo
export async function render(container) {
  const head = el('h1', {}, 'Apuntes');

  // Buscador global de apuntes
  const buscador = el('div', { class: 'buscador' });
  const input = el('input', {
    type: 'search',
    id: 'buscador-apuntes',
    placeholder: 'Buscar en los apuntes (mínimo 2 caracteres)…',
    'aria-label': 'Buscar en los apuntes'
  });
  const resultados = el('div', { id: 'resultados-busqueda', 'aria-live': 'polite' });
  buscador.append(input);
  input.addEventListener('input', () => {
    const term = input.value.trim();
    if (term.length < 2) { resultados.innerHTML = ''; return; }
    buscarApuntes(term, resultados);
  });

  // Contenedor de acordeones
  const accWrap = el('div', {});
  const navBotones = el('div', { class: 'no-print', style: 'display:flex;gap:8px;margin:12px 0' });

  container.append(head, buscador, resultados, accWrap, navBotones);

  // Cargar datos: temas (obligatorio) y glosario (opcional, para resaltar)
  try {
    temas = await fetchJSON('data/temas.json');
  } catch (err) {
    container.append(el('div', { class: 'msg-error' },
      `No se pudieron cargar los apuntes (${escapeHTML(err.message)}). Comprueba que el archivo data/temas.json está disponible.`));
    return;
  }
  try {
    const gl = await fetchJSON('data/glosario.json');
    glosarioTerminos = gl.map(g => g.termino);
  } catch { glosarioTerminos = []; }

  // Construir acordeón con resaltado de palabras clave y cajas Recuerda
  const items = temas.map(t => ({
    id: t.id,
    bloque: t.bloque,
    titulo: `<span>${escapeHTML(t.titulo)}</span> <span class="bloque-tag bloque-${t.bloque}">${BLOQUE_LABEL[t.bloque]}</span>`,
    contenido: construirContenido(t)
  }));

  // Botones de navegación y "marcar estudiado" viven fuera (en navBotones +
  // dentro del panel). Añadimos botones anterior/siguiente.
  const prev = el('button', { class: 'btn', id: 'btn-prev' }, '← Tema anterior');
  const next = el('button', { class: 'btn', id: 'btn-next' }, 'Tema siguiente →');
  navBotones.append(prev, next);

  acc = renderAccordion(items, accWrap, { onToggle: onTemaAbierto });

  // Estado inicial: abrir el último tema visitado (o el primero)
  const progress = loadProgress();
  const destino = progress.temaActual && temas.some(t => t.id === progress.temaActual)
    ? progress.temaActual
    : temas[0]?.id;
  if (destino) acc.open(destino);

  prev.addEventListener('click', () => moverTema(-1));
  next.addEventListener('click', () => moverTema(1));
  actualizarNav(destino);
  inyectarBotonEstudiado(destino);

  // El acordeón notifica aperturas: actualizar temaActual y botones
  function onTemaAbierto(item, abierto) {
    if (abierto) {
      saveProgress({ temaActual: item.id });
      actualizarNav(item.id);
      inyectarBotonEstudiado(item.id);
    }
  }

  // Mueve al tema anterior o siguiente según delta
  function moverTema(delta) {
    const actual = loadProgress().temaActual || temas[0].id;
    const idx = temas.findIndex(t => t.id === actual);
    const nuevo = temas[Math.min(temas.length - 1, Math.max(0, idx + delta))];
    if (nuevo && nuevo.id !== actual) {
      acc.open(nuevo.id);
      saveProgress({ temaActual: nuevo.id });
      actualizarNav(nuevo.id);
      inyectarBotonEstudiado(nuevo.id);
    }
  }

  // Habilita/deshabilita anterior/siguiente según posición
  function actualizarNav(temaId) {
    const idx = temas.findIndex(t => t.id === temaId);
    setDisabled(prev, idx <= 0);
    setDisabled(next, idx >= temas.length - 1);
  }
}

function setDisabled(btn, dis) {
  if (dis) btn.setAttribute('aria-disabled', 'true');
  else btn.removeAttribute('aria-disabled');
}

// Construye el HTML interno de un tema: subapartados, palabras clave y Recuerda
function construirContenido(t) {
  let html = '';
  for (const s of t.subapartados) {
    html += `<h3 style="margin:14px 0 6px;font-size:1.1em">${escapeHTML(s.titulo)}</h3>`;
    // Partimos de texto plano escapado y aplicamos marcas sobre él
    let cuerpo = escapeHTML(s.contenido);
    // 1) Palabras clave y términos del glosario: negrita con color de acento
    for (const kw of [...(s.palabrasClave || []), ...glosarioTerminos]) {
      cuerpo = marcarClave(cuerpo, kw);
    }
    // 2) Término de búsqueda activo: resaltado con <mark>
    if (searchTerm) cuerpo = markTerm(cuerpo, searchTerm, '<mark>');
    html += `<p>${cuerpo}</p>`;
    // Caja Recuerda
    if (s.recuerda) {
      html += `<div class="recuerda" style="border-color:var(--c-${t.bloque})">
        <span class="recuerda-label" style="color:var(--c-${t.bloque})">Recuerda</span>
        ${escapeHTML(s.recuerda)}</div>`;
    }
  }
  return html;
}

// Resalta una palabra clave con marca de clase kw (sobre texto ya escapado)
function marcarClave(texto, kw) {
  if (!kw || kw.trim().length < 3) return texto;
  return markTerm(texto, kw, '<mark class="kw">');
}

// Aplica una marca HTML sobre texto YA escapado, insensible a tildes/mayúsculas
function markTerm(texto, term, marcaApertura = '<mark>') {
  const clean = String(term).trim();
  if (clean.length < 1) return texto;
  const ACC = { a: 'aáàäâ', e: 'eéèëê', i: 'iíìïî', o: 'oóòöô', u: 'uúùüû', c: 'cç', n: 'nñ' };
  const partes = [];
  for (const ch of normalizeText(clean)) {
    const lower = ch;
    if (ACC[lower]) partes.push('[' + ACC[lower] + ']');
    else if (/[a-z0-9]/.test(lower)) partes.push(lower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    else if (lower === ' ') partes.push('\\s+');
  }
  if (!partes.length) return texto;
  let re;
  try { re = new RegExp('(' + partes.join('') + ')', 'gi'); } catch { return texto; }
  return texto.replace(re, `${marcaApertura}$1</mark>`);
}

// Busca en todos los temas y muestra fragmentos con el término resaltado
function buscarApuntes(term, out) {
  const re = termRegex(term);
  const resultados = [];
  for (const t of temas) {
    for (const s of t.subapartados) {
      const texto = `${s.titulo} ${s.contenido}`;
      re.lastIndex = 0;
      const m = re.exec(texto);
      if (m) {
        const desde = Math.max(0, m.index - 40);
        const frag = texto.slice(desde, Math.min(texto.length, m.index + m[0].length + 60));
        resultados.push({ tema: t, sub: s, frag: (desde > 0 ? '…' : '') + frag });
      }
    }
  }
  if (!resultados.length) {
    out.innerHTML = `<p class="sin-resultados">Sin resultados para «${escapeHTML(term)}»</p>`;
    return;
  }
  // Resultados: al pulsar se abre el tema con el término resaltado en el texto completo
  out.innerHTML = `<p><strong>${resultados.length} resultado(s):</strong></p>` + resultados.map((r, i) => `
    <p style="margin:6px 0"><a href="#apuntes" data-tema="${r.tema.id}" data-result="${i}" class="btn" style="display:inline-block;margin-right:6px">
      ${escapeHTML(r.tema.titulo)}</a>
      <span>${markTerm(escapeHTML(r.frag), term)}</span></p>`).join('');
  out.querySelectorAll('a[data-tema]').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      searchTerm = term;
      const idx = Number(a.dataset.result);
      const temaId = resultados[idx].tema.id;
      // Re-render con el término activo y abrir el tema correspondiente
      const cont = document.getElementById('app');
      cont.innerHTML = '';
      render(cont).then(() => {
        acc?.open(temaId);
        saveProgress({ temaActual: temaId });
      });
    });
  });
}

// Regex insensible a tildes/mayúsculas para localizar un término en texto plano
function termRegex(term) {
  const ACC = { a: 'aáàäâ', e: 'eéèëê', i: 'iíìïî', o: 'oóòöô', u: 'uúùüû', c: 'cç', n: 'nñ' };
  const partes = [];
  for (const ch of normalizeText(term.trim())) {
    if (ACC[ch]) partes.push('[' + ACC[ch] + ']');
    else if (/[a-z0-9]/.test(ch)) partes.push(ch);
    else if (ch === ' ') partes.push('\\s+');
  }
  return new RegExp('(' + (partes.join('') || '\\u0000') + ')', 'gi');
}

// Inyecta el botón "Marcar como estudiado" en el panel abierto
function inyectarBotonEstudiado(temaId) {
  // Elimina botones anteriores
  document.querySelectorAll('.btn-estudiado').forEach(b => b.remove());
  const panel = document.getElementById(`panel-${temaId}`);
  if (!panel) return;
  const progress = loadProgress();
  const estudiado = progress.temasEstudiados.includes(temaId);
  const btn = el('button', {
    class: 'btn btn-estudiado' + (estudiado ? ' btn-correct' : ''),
    style: 'margin-top:10px'
  }, estudiado ? 'Estudiado ✓' : 'Marcar como estudiado');
  btn.addEventListener('click', () => {
    const p = loadProgress();
    const ya = p.temasEstudiados.includes(temaId);
    const lista = ya ? p.temasEstudiados.filter(x => x !== temaId) : [...p.temasEstudiados, temaId];
    saveProgress({ temasEstudiados: lista });
    btn.textContent = ya ? 'Marcar como estudiado' : 'Estudiado ✓';
    btn.classList.toggle('btn-correct', !ya);
  });
  panel.append(btn);
}

export default { render };
