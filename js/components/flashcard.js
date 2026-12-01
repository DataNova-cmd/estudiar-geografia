// Tarjeta giratoria 3D con prefers-reduced-motion y botones condicionales

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * renderFlashcard: pinta una tarjeta con giro 3D y devuelve un nodo.
 * Cuando el usuario la gira, se muestra el panel de respuesta
 * con los botones "Lo sabía" / "No lo sabía".
 */
export function renderFlashcard(card, container, onAnswer) {
  const wrap = document.createElement('div');
  wrap.className = 'flashcard';

  const inner = document.createElement('div');
  inner.className = 'flashcard-inner';

  const front = document.createElement('div');
  front.className = 'flashcard-face flashcard-front';
  const labelFront = document.createElement('p');
  labelFront.textContent = card.anverso;
  front.append(labelFront);

  const back = document.createElement('div');
  back.className = 'flashcard-face flashcard-back';
  const labelBack = document.createElement('p');
  labelBack.textContent = card.reverso;
  back.append(labelBack);

  inner.append(front, back);

  // La tarjeta completa es clicable/activable con teclado
  const btn = document.createElement('button');
  btn.className = 'flashcard-btn';
  btn.style.cssText = 'all:unset;display:block;width:100%;cursor:pointer';
  btn.setAttribute('aria-label', 'Tarjeta: pulsa para ver la respuesta (anverso)');
  btn.append(inner);

  let flipped = false;
  const state = { get flipped() { return flipped; } };

  // Gira la tarjeta (instantáneo con movimiento reducido)
  function flip() {
    flipped = !flipped;
    if (flipped) {
      if (!reduceMotion()) wrap.classList.add('flipped');
      else back.style.transform = 'none', front.style.display = 'none';
      btn.setAttribute('aria-label', 'Reverso visible: pulsa para volver al anverso');
    } else {
      if (reduceMotion()) { back.style.transform = ''; front.style.display = ''; }
      wrap.classList.remove('flipped');
      btn.setAttribute('aria-label', 'Tarjeta: pulsa para ver la respuesta (anverso)');
    }
    // Mostrar los botones solo cuando se ha girado
    actions.hidden = !flipped;
    if (!flipped) {
      btnKnew.setAttribute('aria-disabled', 'true');
      btnDont.setAttribute('aria-disabled', 'true');
    } else {
      btnKnew.removeAttribute('aria-disabled');
      btnDont.removeAttribute('aria-disabled');
    }
  }

  // El botón nativo ya responde a Enter/Espacio generando click,
  // por lo que solo hace falta el listener de click
  btn.addEventListener('click', flip);

  // Botones de respuesta (ocultos hasta girar)
  const actions = document.createElement('div');
  actions.style.cssText = 'display:grid;gap:8px;grid-template-columns:1fr 1fr;max-width:560px;margin:0 auto';
  actions.hidden = true;

  const btnKnew = document.createElement('button');
  btnKnew.className = 'btn btn-correct';
  btnKnew.textContent = '✓ Lo sabía';
  btnKnew.addEventListener('click', () => onAnswer && onAnswer(card, true, state));

  const btnDont = document.createElement('button');
  btnDont.className = 'btn btn-error';
  btnDont.textContent = '✗ No lo sabía';
  btnDont.addEventListener('click', () => onAnswer && onAnswer(card, false, state));

  actions.append(btnKnew, btnDont);
  wrap.append(btn);
  container.append(wrap, actions);

  return { node: wrap, flip, actions };
}
