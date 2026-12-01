// Juego de arrastrar conceptos (API HTML5) con alternativa accesible por teclado

import { el, shuffle } from '../utils.js';

/**
 * renderDragGame: juego "arrastra cada concepto a su corriente".
 * conceptos: [{ id, texto, corriente: 'marxismo'|'anarquismo' }]
 * Incluye fallback con botones (seleccionar concepto → corriente).
 * onComplete(aciertos, total) se invoca al completar todos.
 */
export function renderDragGame(conceptos, container, onComplete) {
  let aciertos = 0;
  let resueltos = 0;
  const total = conceptos.length;
  let seleccionado = null; // concepto seleccionado vía teclado

  const root = el('div', { class: 'dd-root' });

  // Contador de aciertos visible
  const contador = el('p', { class: 'badge', 'aria-live': 'polite' }, `Aciertos: 0 / ${total}`);

  // Instrucciones
  const ayuda = el('p', { style: 'color:var(--c-text-soft);font-size:0.9em' },
    'Arrastra cada concepto a su corriente (marxismo o anarquismo). Con teclado: pulsa un concepto y después una corriente.');
  root.append(ayuda, contador);

  // Zona de conceptos pendientes
  const pool = el('div', { class: 'dd-zone', 'aria-label': 'Conceptos pendientes de clasificar' });
  pool.style.marginBottom = '12px';

  // Zonas destino: marxismo y anarquismo
  const layout = el('div', { class: 'dd-layout' });
  const zonaMarx = el('div', { class: 'dd-zone', 'aria-label': 'Corriente marxista' });
  const zonaAnarq = el('div', { class: 'dd-zone', 'aria-label': 'Corriente anarquista' });
  const lblM = el('h3', { style: 'margin:0;font-family:var(--font-titulo)' }, 'Marxismo');
  const lblA = el('h3', { style: 'margin:0;font-family:var(--font-titulo)' }, 'Anarquismo');
  zonaMarx.prepend(lblM);
  zonaAnarq.prepend(lblA);
  layout.append(pool, zonaMarx, zonaAnarq);
  root.append(layout);

  // Botón reiniciar (lo gestiona el módulo llamante mediante la API)
  const chips = new Map(); // id → chip

  // Comprueba si el concepto se coloca correctamente y da feedback
  function soltar(concepto, zona, chip) {
    const corrienteZona = zona === zonaMarx ? 'marxismo' : 'anarquismo';
    const ok = corrienteZona === concepto.corriente;
    resueltos++;
    chip.classList.remove('selected');
    chip.classList.add(ok ? 'ok' : 'ko');
    chip.setAttribute('aria-disabled', 'true');
    zona.append(chip);
    if (ok) aciertos++;
    contador.textContent = `Aciertos: ${aciertos} / ${total}`;
    if (resueltos === total && onComplete) onComplete(aciertos, total);
  }

  // Crea el chip de cada concepto
  for (const c of shuffle(conceptos)) {
    const chip = el('button', {
      class: 'dd-chip',
      type: 'button',
      draggable: 'true',
      'aria-label': `Concepto: ${c.texto}. Pulsa para seleccionar y luego elige una corriente, o arrástralo.`
    }, c.texto);

    // Arrastre nativo
    chip.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', c.id);
      e.dataTransfer.effectAllowed = 'move';
    });

    // Fallback teclado: 1ª pulsación selecciona, 2ª en la zona confirma
    chip.addEventListener('click', () => {
      if (chip.hasAttribute('aria-disabled') || chip.parentElement !== pool) return;
      if (seleccionado && seleccionado.chip !== chip) {
        seleccionado.chip.classList.remove('selected');
      }
      if (seleccionado && seleccionado.chip === chip) {
        chip.classList.remove('selected');
        seleccionado = null;
        return;
      }
      chip.classList.add('selected');
      seleccionado = { concepto: c, chip };
    });

    chips.set(c.id, chip);
    pool.append(chip);
  }

  // Configurar cada zona destino
  for (const zona of [zonaMarx, zonaAnarq]) {
    zona.addEventListener('dragover', (e) => {
      e.preventDefault();
      zona.classList.add('dragover');
    });
    zona.addEventListener('dragleave', () => zona.classList.remove('dragover'));
    zona.addEventListener('drop', (e) => {
      e.preventDefault();
      zona.classList.remove('dragover');
      const id = e.dataTransfer.getData('text/plain');
      const chip = chips.get(id);
      if (!chip || chip.hasAttribute('aria-disabled')) return;
      const concepto = conceptos.find(c => c.id === id);
      soltar(concepto, zona, chip);
    });

    // Fallback teclado: pulsar la zona con un chip seleccionado
    const zonaBtn = el('button', { class: 'btn', style: 'min-width:140px;margin-top:8px' },
      zona === zonaMarx ? 'Colocar en Marxismo' : 'Colocar en Anarquismo');
    zonaBtn.addEventListener('click', () => {
      if (!seleccionado) return;
      const { concepto, chip } = seleccionado;
      seleccionado = null;
      soltar(concepto, zona, chip);
    });
    zona.append(zonaBtn);
  }

  container.append(root);

  // API: reiniciar el juego devolviendo todos los conceptos al inicio
  return {
    node: root,
    reiniciar() {
      aciertos = 0; resueltos = 0; seleccionado = null;
      contador.textContent = `Aciertos: 0 / ${total}`;
      for (const chip of chips.values()) {
        chip.classList.remove('ok', 'ko', 'selected');
        chip.removeAttribute('aria-disabled');
        pool.append(chip);
      }
    }
  };
}
