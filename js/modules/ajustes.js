// Módulo AJUSTES: modo oscuro, tamaño de letra, borrar progreso e imprimir

import { el } from '../utils.js';
import { loadProgress, saveProgress, resetProgress } from '../progress.js';

// Aplica el tema visual de forma instantánea
function aplicarTema(oscuro) {
  document.documentElement.setAttribute('data-theme', oscuro ? 'dark' : 'light');
}

// Aplica el tamaño de letra mediante la variable CSS --font-scale
function aplicarTamano(tam) {
  const escalas = { pequeno: 1, mediano: 1.125, grande: 1.25 };
  document.documentElement.style.setProperty('--font-scale', String(escalas[tam] || 1.125));
}

export function render(container) {
  const progress = loadProgress();

  container.append(el('h1', {}, 'Ajustes'));

  // 1) Modo claro/oscuro
  const secTema = el('section', { style: 'margin-bottom:24px' });
  secTema.append(el('h2', {}, 'Aspecto'));
  const lblTema = el('label', { for: 'chk-oscuro', style: 'display:flex;align-items:center;gap:10px;min-height:44px' },
    'Modo oscuro');
  const chk = el('input', { type: 'checkbox', id: 'chk-oscuro', style: 'width:22px;height:22px' });
  chk.checked = !!progress.modoOscuro;
  chk.addEventListener('change', () => {
    aplicarTema(chk.checked);
    saveProgress({ modoOscuro: chk.checked });
  });
  lblTema.prepend(chk);
  secTema.append(lblTema);
  container.append(secTema);

  // 2) Tamaño de letra
  const secTam = el('section', { style: 'margin-bottom:24px' });
  secTam.append(el('h2', {}, 'Tamaño de letra'));
  const sel = el('select', { id: 'sel-tamano', 'aria-label': 'Tamaño de letra', style: 'min-height:44px;padding:8px' });
  sel.append(
    el('option', { value: 'pequeno' }, 'Pequeño (100 %)'),
    el('option', { value: 'mediano' }, 'Mediano (112,5 %)'),
    el('option', { value: 'grande' }, 'Grande (125 %)'));
  sel.value = progress.tamanoLetra || 'mediano';
  sel.addEventListener('change', () => {
    aplicarTamano(sel.value);
    saveProgress({ tamanoLetra: sel.value });
  });
  secTam.append(sel);
  container.append(secTam);

  // 3) Imprimir / Exportar apuntes a PDF
  const secPrint = el('section', { style: 'margin-bottom:24px' });
  secPrint.append(el('h2', {}, 'Impresión'));
  const btnPrint = el('button', { class: 'btn' }, '🖨️ Imprimir / Exportar apuntes a PDF');
  btnPrint.addEventListener('click', async () => {
    // Navegar a apuntes (expandidos por la hoja print.css) e imprimir
    location.hash = '#apuntes';
    await new Promise(r => setTimeout(r, 800)); // dar tiempo al render
    window.print();
  });
  secPrint.append(btnPrint);
  container.append(secPrint);

  // 4) Borrar progreso con diálogo de confirmación accesible
  const secDatos = el('section', {});
  secDatos.append(el('h2', {}, 'Datos'));
  const btnBorrar = el('button', { class: 'btn btn-danger' }, '🗑️ Borrar progreso');

  const dlg = el('dialog', { role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'dlg-titulo' });
  dlg.innerHTML = `
    <h2 id="dlg-titulo" style="font-family:var(--font-titulo);margin-bottom:10px">Borrar progreso</h2>
    <p style="margin-bottom:18px">¿Borrar todo el progreso? Esta acción no se puede deshacer.</p>
    <div style="display:flex;gap:10px;justify-content:flex-end">
      <button class="btn" id="dlg-cancelar">Cancelar</button>
      <button class="btn btn-danger" id="dlg-confirmar">Confirmar</button>
    </div>`;
  secDatos.append(dlg);
  btnBorrar.addEventListener('click', () => dlg.showModal());
  dlg.querySelector('#dlg-cancelar').addEventListener('click', () => dlg.close());
  dlg.querySelector('#dlg-confirmar').addEventListener('click', () => {
    resetProgress();
    dlg.close();
    // Restablecer la interfaz al estado inicial sin recargar la página
    aplicarTema(false);
    aplicarTamano('mediano');
    if (location.hash === '#ajustes') {
      const cont = document.getElementById('app');
      cont.innerHTML = '';
      render(cont);
    } else {
      location.hash = '#inicio';
    }
  });
  secDatos.append(btnBorrar);
  container.append(secDatos);
}

export default { render };
