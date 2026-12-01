// Módulo CRONOLOGÍA: carga cronologia.json y delega en timeline.js

import { fetchJSON, escapeHTML, el } from '../utils.js';
import { renderTimeline } from '../components/timeline.js';

export async function render(container) {
  const h1 = el('h1', {}, 'Cronología');
  const intro = el('p', {},
    'Pulsa cada hito para ver su explicación. Los hitos están ordenados por año.');
  container.append(h1, intro);

  let hitos;
  try {
    hitos = await fetchJSON('data/cronologia.json');
  } catch (err) {
    container.append(el('div', { class: 'msg-error' },
      `No se pudo cargar la cronología (${escapeHTML(err.message)}). Comprueba el archivo data/cronologia.json.`));
    return;
  }

  const wrap = el('div', {});
  container.append(wrap);
  renderTimeline(hitos, wrap);
}

export default { render };
