// Módulo GLOSARIO: lista alfabética agrupada por letra con buscador

import { fetchJSON, escapeHTML, el, normalizeText } from '../utils.js';

// Marca un término en texto plano (insensible a tildes/mayúsculas)
function markTerm(texto, term, apertura = '<mark>') {
  const clean = String(term || '').trim();
  if (!clean) return texto;
  const ACC = { a: 'aáàäâ', e: 'eéèëê', i: 'iíìïî', o: 'oóòöô', u: 'uúùüû', c: 'cç', n: 'nñ' };
  const partes = [];
  for (const ch of normalizeText(clean)) {
    if (ACC[ch]) partes.push('[' + ACC[ch] + ']');
    else if (/[a-z0-9]/.test(ch)) partes.push(ch);
    else if (ch === ' ') partes.push('\\s+');
  }
  if (!partes.length) return texto;
  const re = new RegExp('(' + partes.join('') + ')', 'gi');
  return texto.replace(re, `${apertura}$1</mark>`);
}

export async function render(container) {
  const h1 = el('h1', {}, 'Glosario');
  container.append(h1);

  let terminos;
  try {
    terminos = await fetchJSON('data/glosario.json');
  } catch (err) {
    container.append(el('div', { class: 'msg-error' },
      `No se pudo cargar el glosario (${escapeHTML(err.message)}). Comprueba el archivo data/glosario.json.`));
    return;
  }

  // Ordenar alfabéticamente de forma insensible a tildes y mayúsculas
  const ordenados = [...terminos].sort((a, b) =>
    normalizeText(a.termino).localeCompare(normalizeText(b.termino), 'es'));

  // Buscador
  const buscador = el('div', { class: 'buscador' });
  const input = el('input', {
    type: 'search',
    placeholder: 'Buscar término o definición…',
    'aria-label': 'Buscar en el glosario'
  });
  const contador = el('p', { class: 'badge', 'aria-live': 'polite' }, `${ordenados.length} términos`);
  buscador.append(input);
  container.append(buscador, contador);

  const lista = el('div', { id: 'glos-lista' });
  container.append(lista);

  // Pinta el glosario (todos o filtrados) agrupado por letra inicial
  function pintar(filtro = '') {
    const nf = normalizeText(filtro).trim();
    const filtrados = nf
      ? ordenados.filter(g =>
          normalizeText(g.termino).includes(nf) || normalizeText(g.definicion).includes(nf))
      : ordenados;

    contador.textContent = `${filtrados.length} resultado${filtrados.length === 1 ? '' : 's'}`;

    if (!filtrados.length) {
      lista.innerHTML = `<p class="sin-resultados">Sin resultados para «${escapeHTML(filtro)}»</p>`;
      return;
    }

    // Agrupar por letra inicial (normalizada)
    const grupos = new Map();
    for (const g of filtrados) {
      const letra = (normalizeText(g.termino)[0] || '#').toUpperCase();
      if (!grupos.has(letra)) grupos.set(letra, []);
      grupos.get(letra).push(g);
    }

    let html = '';
    for (const [letra, items] of [...grupos.entries()].sort((a, b) => a[0].localeCompare(b[0], 'es'))) {
      html += `<div><h3 class="glos-letra">${escapeHTML(letra)}</h3>`;
      for (const g of items) {
        const term = nf ? markTerm(escapeHTML(g.termino), filtro) : escapeHTML(g.termino);
        const def = nf ? markTerm(escapeHTML(g.definicion), filtro) : escapeHTML(g.definicion);
        html += `<div class="glos-item"><p style="font-weight:700">${term}</p><p style="color:var(--c-text-soft)">${def}</p></div>`;
      }
      html += `</div>`;
    }
    lista.innerHTML = html;
  }

  input.addEventListener('input', () => pintar(input.value));
  pintar();
}

export default { render };
