// Motor de pregunta tipo test: feedback inmediato, bloqueo de opciones y explicación

import { escapeHTML, el } from '../utils.js';

/**
 * renderQuestion: pinta una pregunta de test y bloquea la interacción
 * tras responder. onAnswer(pregunta, selectedIndex) se invoca una sola vez.
 */
export function renderQuestion(pregunta, container, onAnswer) {
  let respondida = false;

  const art = el('article', { class: 'quiz-question', 'data-tema': pregunta.tema });

  const enunciado = el('h3', { style: 'margin-bottom:8px;font-size:1.05em' });
  enunciado.textContent = pregunta.enunciado;
  art.append(enunciado);

  if (pregunta.dificultad) {
    const dif = el('span', { class: 'badge' }, `Dificultad: ${'★'.repeat(pregunta.dificultad)}`);
    art.append(dif);
  }

  const botones = [];

  for (let i = 0; i < pregunta.opciones.length; i++) {
    const btn = el('button', { class: 'quiz-opcion', type: 'button', 'data-idx': String(i) });
    const letra = el('span', { 'aria-hidden': 'true', style: 'font-weight:700' }, 'abcd'[i] + ') ');
    const texto = el('span');
    texto.textContent = pregunta.opciones[i];
    btn.append(letra, texto);

    // Selección de respuesta: feedback inmediato
    btn.addEventListener('click', () => {
      if (respondida) return;
      respondida = true;

      const correcta = i === pregunta.correcta;
      // Marcar la opción correcta y la elegida si falló
      botones.forEach((b, idx) => {
        b.disabled = true; // deshabilitar el resto de opciones
        if (idx === pregunta.correcta) b.classList.add('correcta');
        else if (idx === i) b.classList.add('incorrecta');
      });

      // Mostrar explicación
      const exp = el('div', { class: 'quiz-explicacion', role: 'status' });
      exp.innerHTML = `<strong>${correcta ? '✔ Correcta.' : '✘ Incorrecta.'}</strong> ${escapeHTML(pregunta.explicacion)}`;
      art.append(exp);

      if (onAnswer) onAnswer(pregunta, i, correcta);
    });

    botones.push(btn);
    art.append(btn);
  }

  container.append(art);
  return { node: art };
}
