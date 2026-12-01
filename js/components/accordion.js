// Acordeón accesible: role="button", aria-expanded, apertura única, teclado

/**
 * renderAccordion: genera un acordeón donde como máximo un panel
 * permanece abierto a la vez.
 * items: [{ id, titulo, contenido (nodo o string HTML), bloque }]
 */
export function renderAccordion(items, container, { onToggle } = {}) {
  const root = document.createElement('div');
  root.className = 'accordion';

  const panels = new Map(); // id → { trigger, panel }

  for (const item of items) {
    const wrap = document.createElement('div');
    wrap.className = 'accordion-item';
    if (item.bloque) wrap.dataset.bloque = item.bloque;

    // Botón-encabezado con ARIA completo
    const trigger = document.createElement('button');
    trigger.className = 'accordion-trigger';
    trigger.setAttribute('role', 'button');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', `panel-${item.id}`);
    trigger.id = `trigger-${item.id}`;

    const title = document.createElement('span');
    title.className = 'acc-title';
    if (item.titulo instanceof Node) title.append(item.titulo);
    else title.innerHTML = item.titulo;
    const chev = document.createElement('span');
    chev.className = 'chev';
    chev.setAttribute('aria-hidden', 'true');
    chev.textContent = '▶';
    trigger.append(title, chev);

    // Panel de contenido
    const panel = document.createElement('div');
    panel.className = 'accordion-panel';
    panel.id = `panel-${item.id}`;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', `trigger-${item.id}`);
    panel.hidden = true;
    if (item.contenido instanceof Node) panel.append(item.contenido);
    else panel.innerHTML = item.contenido;

    // Interacción: clic, Enter o Espacio (los button nativos ya responden
    // a Enter/Espacio, se registra el listener de click)
    trigger.addEventListener('click', () => {
      const abierto = trigger.getAttribute('aria-expanded') === 'true';
      if (abierto) {
        trigger.setAttribute('aria-expanded', 'false');
        panel.hidden = true;
      } else {
        // Apertura única: cerrar el resto
        for (const { trigger: t, panel: p } of panels.values()) {
          if (t !== trigger) {
            t.setAttribute('aria-expanded', 'false');
            p.hidden = true;
          }
        }
        trigger.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
      }
      if (onToggle) onToggle(item, trigger.getAttribute('aria-expanded') === 'true');
    });

    wrap.append(trigger, panel);
    root.append(wrap);
    panels.set(item.id, { trigger, panel });
  }

  container.append(root);

  // API pública para abrir programáticamente un elemento
  return {
    open(id) {
      const e = panels.get(id);
      if (e && e.trigger.getAttribute('aria-expanded') !== 'true') e.trigger.click();
    },
    getPanels: () => panels
  };
}
