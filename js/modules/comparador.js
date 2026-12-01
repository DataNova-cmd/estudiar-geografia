// Módulo COMPARADOR: tabla marxismo/anarquismo, diagrama del libro (Imagen 6)
// y juego de arrastrar conceptos con fallback de teclado

import { el } from '../utils.js';
import { renderDragGame } from '../components/dragdrop.js';

// Conceptos del libro para el juego (mínimo 8)
const CONCEPTOS = [
  { id: 'k1', texto: 'Propiedad colectiva (marxismo y anarquismo la defienden)', corriente: 'marxismo' },
  { id: 'k2', texto: 'Formación de partidos obreros', corriente: 'marxismo' },
  { id: 'k3', texto: 'Acción política', corriente: 'marxismo' },
  { id: 'k4', texto: 'Revolución obrera', corriente: 'marxismo' },
  { id: 'k5', texto: 'Dictadura del proletariado (Estado obrero)', corriente: 'marxismo' },
  { id: 'k6', texto: 'Rechazo de la autoridad y los partidos políticos', corriente: 'anarquismo' },
  { id: 'k7', texto: 'Libertad individual', corriente: 'anarquismo' },
  { id: 'k8', texto: 'Revolución social espontánea', corriente: 'anarquismo' },
  { id: 'k9', texto: 'Organización sindical', corriente: 'anarquismo' },
  { id: 'k10', texto: 'Extinción del Estado', corriente: 'anarquismo' }
];

export function render(container) {
  container.append(el('h1', {}, 'Comparador: marxismo y anarquismo'));
  container.append(el('p', {},
    'Tanto el marxismo como el anarquismo se oponían al capitalismo (dominio de la burguesía, propiedad privada de los medios de producción y miseria obrera). El diagrama y la tabla reproducen el esquema del libro.'));

  pintarTabla(container);
  pintarDiagrama(container);
  pintarJuego(container);
}

// Tabla comparativa con ARIA (th scope)
function pintarTabla(container) {
  container.append(el('h2', {}, 'Tabla comparativa'));
  const wrap = el('div', { class: 'tabla-wrap' });
  wrap.innerHTML = `
    <table class="cmp">
      <caption class="sr-only" style="position:absolute;left:-9999px">Comparativa entre marxismo y anarquismo</caption>
      <thead>
        <tr>
          <th scope="col">Dimensión</th>
          <th scope="col" style="color:var(--c-ideologias)">Marxismo</th>
          <th scope="col" style="color:var(--c-sociedad)">Anarquismo</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Papel del Estado</th>
          <td>Estado obrero: dictadura del proletariado como fase de transición, con socialización de la propiedad.</td>
          <td>Rechazo de toda autoridad: extinción del Estado.</td>
        </tr>
        <tr>
          <th scope="row">Propiedad</th>
          <td>Propiedad colectiva.</td>
          <td>Propiedad colectiva.</td>
        </tr>
        <tr>
          <th scope="row">Medios de acción</th>
          <td>Acción política: revolución obrera a través de los partidos obreros.</td>
          <td>Revolución social, de forma espontánea o mediante organización sindical.</td>
        </tr>
        <tr>
          <th scope="row">Partido / organización</th>
          <td>Partidario de la formación de partidos obreros.</td>
          <td>Rechazo de los partidos políticos; libertad individual.</td>
        </tr>
        <tr>
          <th scope="row">Sociedad final</th>
          <td>Comunismo: sociedad sin clases y desaparición del Estado.</td>
          <td>Sociedad sin clases y extinción del Estado.</td>
        </tr>
      </tbody>
    </table>`;
  container.append(wrap);
}

// Diagrama fiel al esquema de la Imagen 6: CAPITALISMO arriba,
// MARXISMO (rosa) y ANARQUISMO (morado) con sus caminos
function pintarDiagrama(container) {
  container.append(el('h2', {}, 'Esquema del libro'));
  const d = el('div', { class: 'diagrama', role: 'img',
    'aria-label': 'Diagrama: del capitalismo surgen dos caminos. Marxismo: revolución obrera, dictadura del proletariado y comunismo. Anarquismo: revolución social espontánea o sindical, sociedad sin clases y extinción del Estado.' });

  d.innerHTML = `
    <div class="dg-capitalismo">CAPITALISMO</div>
    <div class="dg-flecha" aria-hidden="true">▼</div>
    <div class="dg-cols">
      <div class="dg-col dg-col-marxismo">
        <div class="dg-header">MARXISMO</div>
        <div class="dg-node">Revolución obrera</div>
        <div class="dg-flecha" aria-hidden="true">▼</div>
        <div class="dg-node">Dictadura del proletariado<small>Estado obrero, socialización de la propiedad</small></div>
        <div class="dg-flecha" aria-hidden="true">▼</div>
        <div class="dg-node">Comunismo<small>sociedad sin clases, desaparición del Estado</small></div>
      </div>
      <div class="dg-col dg-col-anarquismo">
        <div class="dg-header">ANARQUISMO</div>
        <div class="dg-node">Revolución social<small>de forma espontánea o mediante organización sindical</small></div>
        <div class="dg-flecha" aria-hidden="true">▼</div>
        <div class="dg-node">Sociedad sin clases</div>
        <div class="dg-flecha" aria-hidden="true">▼</div>
        <div class="dg-node">Extinción del Estado</div>
      </div>
    </div>`;
  container.append(d);
}

// Juego de conceptos con reinicio y resultado final
function pintarJuego(container) {
  // Eliminar un juego previo si existe (al reiniciar)
  const viejo = container.querySelector('#juego-conceptos');
  if (viejo) viejo.remove();

  const section = el('div', { id: 'juego-conceptos' });
  container.append(section);
  section.append(el('h2', {}, 'Juego: clasifica cada concepto'));

  const zona = el('div', {});
  let msgFinal = null;
  const juego = renderDragGame(CONCEPTOS, zona, (aciertos, total) => {
    msgFinal = el('div', { class: 'msg-info', style: 'margin-top:12px', role: 'status' },
      `¡Juego completado! Has acertado ${aciertos} de ${total} conceptos. Pulsa «Reiniciar juego» para volver a empezar.`);
    zona.append(msgFinal);
  });
  section.append(zona);

  const btnReiniciar = el('button', { class: 'btn', style: 'margin-top:10px' }, 'Reiniciar juego');
  btnReiniciar.addEventListener('click', () => {
    if (msgFinal) { msgFinal.remove(); msgFinal = null; }
    juego.reiniciar();
  });
  section.append(btnReiniciar);
}

export default { render };
