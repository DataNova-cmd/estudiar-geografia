// Línea de tiempo con orientación responsive (horizontal ≥768px) y tarjeta de hito

import { escapeHTML } from '../utils.js';

const BLOQUE_CLASS = {
  'primera-ri': 'var(--c-primera-ri)',
  'segunda-ri': 'var(--c-segunda-ri)',
  'economia': 'var(--c-economia)',
  'sociedad': 'var(--c-sociedad)',
  'obrero': 'var(--c-obrero)',
  'ideologias': 'var(--c-ideologias)'
};

/**
 * renderTimeline: pinta los hitos ordenados por año de forma ascendente.
 * Los hitos con año no numérico se colocan al final con indicador de
 * fecha incierta. Solo una tarjeta visible a la vez.
 */
export function renderTimeline(hitos, container) {
  const numeric = [];
  const inciertos = [];
  for (const h of hitos) {
    const y = parseInt(String(h.anio).match(/\d{4}/)?.[0] ?? h.anio, 10);
    if (Number.isFinite(y)) numeric.push({ ...h, y });
    else inciertos.push(h);
  }
  numeric.sort((a, b) => a.y - b.y);
  const ordenados = [...numeric, ...inciertos];

  const root = document.createElement('div');
  root.className = 'timeline';
  let tarjetaAbierta = null;

  for (const h of ordenados) {
    const item = document.createElement('div');
    item.className = 'timeline-item';

    const color = BLOQUE_CLASS[h.bloque] || 'var(--c-text-soft)'; // neutro si no hay bloque
    const dot = document.createElement('div');
    dot.className = 'timeline-dot';
    dot.style.background = color;

    const btn = document.createElement('button');
    btn.setAttribute('aria-pressed', 'false');
    const etiqueta = `${h.anio}${Number.isFinite(parseInt(h.anio, 10)) ? '' : ' (fecha incierta)'}`;
    btn.innerHTML = `<strong>${escapeHTML(String(h.anio))}</strong> — ${escapeHTML(h.titulo)}${inciertos.includes(h) ? ' ⚠️' : ''}`;

    const card = document.createElement('div');
    card.className = 'timeline-card';
    card.style.borderLeft = `4px solid ${color}`;
    card.hidden = true;
    card.innerHTML = `<p><strong>${escapeHTML(String(h.anio))} · ${escapeHTML(h.titulo)}</strong></p><p>${escapeHTML(h.descripcion)}</p>`;

    // Abrir/cerrar la tarjeta del hito (clic o teclado)
    btn.addEventListener('click', () => {
      const abierto = !card.hidden;
      cerrarTarjeta();
      if (!abierto) {
        card.hidden = false;
        btn.setAttribute('aria-pressed', 'true');
        tarjetaAbierta = { card, btn };
      }
    });

    // Cerrar al pulsar fuera
    document.addEventListener('click', (e) => {
      if (tarjetaAbierta && !item.contains(e.target)) cerrarTarjeta();
    });

    item.append(dot, btn, card);
    root.append(item);
  }

  function cerrarTarjeta() {
    if (tarjetaAbierta) {
      tarjetaAbierta.card.hidden = true;
      tarjetaAbierta.btn.setAttribute('aria-pressed', 'false');
      tarjetaAbierta = null;
    }
  }

  container.append(root);
  return { node: root };
}
