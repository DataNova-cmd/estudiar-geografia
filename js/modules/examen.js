// Módulo MODO EXAMEN: preguntas de desarrollo con guión de respuesta ideal,
// área de texto, autoevaluación por puntos y persistencia

import { el } from '../utils.js';
import { loadProgress, saveProgress } from '../progress.js';

// Banco de preguntas de desarrollo (mínimo 10), basado en el contenido verificado
const PREGUNTAS = [
  {
    id: 'e1',
    enunciado: 'Explica las causas de la Primera Revolución Industrial.',
    guion: [
      'La máquina de vapor de James Watt (1769), más eficaz, con movimiento giratorio, comercializada con Matthew Boulton.',
      'Nuevas formas de energía: sustitución de la hidráulica, eólica y animal por el vapor.',
      'La industria textil como sector pionero de la mecanización: prohibición de las indianas y algodón barato de la India y de las plantaciones esclavistas de EE. UU.',
      'La siderurgia moderna: sustitución del carbón vegetal y aumento de la demanda de hierro.',
      'Los transportes: ferrocarril (Stephenson, Manchester-Liverpool, 1830) y navegación de vapor (Fitch y Fulton).',
      'La consolidación de la economía de mercado y el crecimiento demográfico con la demanda interna.'
    ]
  },
  {
    id: 'e2',
    enunciado: 'Diferencias entre marxismo y anarquismo.',
    guion: [
      'Enemigo común: el capitalismo (dominio de la burguesía, propiedad privada de los medios de producción y miseria obrera).',
      'Marxismo: propiedad colectiva, acción política y formación de partidos obreros.',
      'Camino marxista: revolución obrera → dictadura del proletariado (Estado obrero, socialización de la propiedad) → comunismo (sociedad sin clases, desaparición del Estado).',
      'Anarquismo: libertad individual, propiedad colectiva y rechazo de la autoridad y los partidos políticos.',
      'Camino anarquista: revolución social (espontánea o mediante organización sindical) → sociedad sin clases y extinción del Estado.',
      'Diferencia clave: el marxismo defiende la acción política y los partidos; el anarquismo los rechaza.'
    ]
  },
  {
    id: 'e3',
    enunciado: 'Compara taylorismo y fordismo.',
    guion: [
      'Ambos son nuevos sistemas de producción de finales del siglo XIX basados en la fabricación en serie.',
      'Taylorismo: división del proceso de producción en pequeñas tareas con tiempos y movimientos cronometrados.',
      'El taylorismo elimina movimientos inútiles e incentiva la productividad individual.',
      'Fordismo: implantado por la fábrica de automóviles Ford con la cadena de montaje (cinta transportadora).',
      'Resultado del fordismo: producción estandarizada y masiva, con costes y precios más reducidos.',
      'Consecuencia: Ford ganó clientes de empresas competidoras y de la población con menos ingresos.'
    ]
  },
  {
    id: 'e4',
    enunciado: 'Explica las consecuencias sociales de la industrialización.',
    guion: [
      'Fin de la sociedad estamental e igualdad ante la ley tras las revoluciones burguesas o liberales.',
      'Nueva sociedad de clases: las diferencias se establecen en el ámbito económico.',
      'Burguesía: propietaria del capital productivo (fábricas, tierras, negocios).',
      'Asalariados: solo disponen de su capacidad de trabajo.',
      'Alta burguesía como clase dirigente: palacetes, ópera, casinos, hípica; valores de trabajo, ahorro y puritanismo.',
      'Alianza con la vieja nobleza mediante matrimonios; la nobleza conservó propiedades e influencia.',
      'Papel creciente de la clase media desde finales del siglo XIX: ascenso por el esfuerzo y el estudio.'
    ]
  },
  {
    id: 'e5',
    enunciado: 'Describe el movimiento obrero: del ludismo al cartismo.',
    guion: [
      'Causa: duras condiciones de vida y trabajo y conciencia de la desigualdad respecto a los patrones.',
      'Ludismo: motines y destrucción violenta de máquinas, consideradas culpables del desempleo.',
      'Sociedades de ayuda mutua entre trabajadores del mismo oficio: apoyo en paro o enfermedad y cooperativas de consumo.',
      '1834: nacimiento de los primeros sindicatos (Trade Unions), organizados por oficios.',
      'Reivindicaciones de las Trade Unions: derecho de asociación, mejoras salariales, reducción de jornada y regulación del trabajo infantil.',
      'Cartismo (1838-1848): apoyo a la Carta del Pueblo, con exigencia del sufragio universal masculino y representantes obreros en el Parlamento.'
    ]
  },
  {
    id: 'e6',
    enunciado: 'Explica el liberalismo económico y sus principios.',
    guion: [
      'Contexto: la Revolución Industrial consolidó el capitalismo iniciado con el comercio colonial.',
      'Adam Smith y otros autores teorizaron sus principios.',
      'Libre iniciativa: el beneficio personal es el motor de la economía; los beneficios se reinvierten (capital).',
      'Ley de la oferta y la demanda: un mercado libre equilibra intereses y el precio varía según oferta y demanda.',
      'El Estado no debe intervenir y debe garantizar la libertad de comercio e industria.',
      'Ley de la competencia: estimula la innovación y mejora y abarata la producción.'
    ]
  },
  {
    id: 'e7',
    enunciado: 'Describe la evolución de los sistemas de producción hasta el sistema fabril.',
    guion: [
      'Producción artesanal tradicional bajo el control de los gremios.',
      'Domestic system (siglo XVII): comerciantes entregaban materia prima a los campesinos, que la transformaban en sus hogares por un salario.',
      'Primera Revolución Industrial: concentración de la mano de obra en la fábrica.',
      'Características de la fábrica: mecanización, energía de vapor y mayor control sobre la mano de obra.',
      'División del trabajo: cada obrero solo realiza una parte del proceso.',
      'Resultado: producción en serie, aumento de la productividad y reducción de costes.'
    ]
  },
  {
    id: 'e8',
    enunciado: 'Explica el papel de la electricidad y el petróleo en la Segunda Revolución Industrial.',
    guion: [
      'Nueva fase industrial en las últimas décadas del siglo XIX y primeras del XX.',
      'Electricidad impulsada por la dinamo y el transformador: producción y transporte masivos.',
      'Se abarató y llegó a todos los puntos, promoviendo la industrialización de áreas interiores sin materias primas.',
      'Inventos eléctricos: teléfono, bombilla, motor eléctrico, cinematógrafo (telecomunicaciones, iluminación, ocio, transporte).',
      'Petróleo: extraído en EE. UU. a mediados del siglo XIX; primero usado para iluminación.',
      'El motor de explosión y el diésel multiplicaron su uso como combustible de maquinaria.'
    ]
  },
  {
    id: 'e9',
    enunciado: 'Explica el papel del ferrocarril y la navegación de vapor en la industrialización.',
    guion: [
      'Situación inicial: transporte lento y costoso a principios del siglo XIX.',
      'George Stephenson optimizó los diseños de locomotoras de vapor del transporte minero.',
      '1830: primera línea ferroviaria de pasajeros entre Manchester y Liverpool.',
      'Ventajas del ferrocarril: seguridad, menor precio y tiempo de los trayectos; elemento dinamizador de la industrialización.',
      'John Fitch y Robert Fulton patentaron barcos de vapor y establecieron las primeras líneas regulares por ríos y canales.',
      'Los grandes veleros dominaron las rutas transoceánicas hasta la invención de la hélice.'
    ]
  },
  {
    id: 'e10',
    enunciado: 'Explica la financiación del capitalismo: bancos y sociedades anónimas.',
    guion: [
      'El capitalismo: capital, medios de producción y stocks como propiedad privada de la burguesía.',
      'Los asalariados trabajan a cambio de un salario, sin compartir propiedad o beneficios.',
      'Las empresas familiares iniciales crecieron hasta grandes dimensiones (siderúrgica, naval).',
      'Los nuevos sistemas de producción en cadena, como el del automóvil, requerían mucho capital.',
      'Vía 1: los bancos.',
      'Vía 2: las sociedades anónimas (S.A.), con capital aportado por diferentes personas (accionistas).'
    ]
  }
];

export function render(container) {
  container.append(el('h1', {}, 'Modo Examen'));
  container.append(el('p', {},
    'Escribe tu respuesta, despliega la respuesta ideal y marca los puntos que hayas incluido. El progreso se guarda automáticamente.'));

  const progress = loadProgress();
  const auto = progress.examenAutoevaluacion || {};

  const lista = el('div', { class: 'accordion' });

  for (const p of PREGUNTAS) {
    const item = el('div', { class: 'accordion-item' });
    const estado = auto[p.id] || { puntosIncluidos: [], texto: '' };
    const yaEvaluada = Array.isArray(estado.puntosIncluidos) && estado.puntosIncluidos.length > 0;

    // Encabezado con marca ✓ si ya fue autoevaluada
    const trigger = el('button', { class: 'accordion-trigger', 'aria-expanded': 'false',
      'aria-controls': `expanel-${p.id}`, id: `extrigger-${p.id}` });
    const titulo = el('span', {}, `${yaEvaluada ? '✓ ' : ''}${p.enunciado}`);
    const chev = el('span', { class: 'chev', 'aria-hidden': 'true' }, '▶');
    trigger.append(titulo, chev);

    const panel = el('div', { class: 'accordion-panel', id: `expanel-${p.id}`,
      role: 'region', 'aria-labelledby': `extrigger-${p.id}`, hidden: true });

    // Área de texto libre (máx. 5000 caracteres), restaurada del progreso
    const ta = el('textarea', {
      id: `ex-texto-${p.id}`,
      rows: 6,
      maxlength: '5000',
      style: 'width:100%;min-height:110px;padding:10px;border:1px solid var(--c-border);border-radius:8px;background:var(--c-surface);color:var(--c-text)',
      placeholder: 'Escribe aquí tu respuesta o notas…',
      'aria-label': `Respuesta a: ${p.enunciado}`
    });
    ta.value = estado.texto || '';
    // Persistir el texto con pausa (debounce simple)
    let tId = null;
    ta.addEventListener('input', () => {
      clearTimeout(tId);
      tId = setTimeout(() => guardarEstado(p.id), 500);
    });

    const btnVer = el('button', { class: 'btn', style: 'margin:10px 0' }, 'Ver respuesta ideal');
    const guion = el('ol', { style: 'display:none', class: 'ex-guion' });
    const porcentaje = el('p', { class: 'badge', 'aria-live': 'polite', style: 'display:none' }, '');

    // Desplegar el guión con casillas por punto
    btnVer.addEventListener('click', () => {
      const visible = guion.style.display !== 'none';
      guion.style.display = visible ? 'none' : 'block';
      porcentaje.style.display = visible ? 'none' : 'block';
      btnVer.textContent = visible ? 'Ver respuesta ideal' : 'Ocultar respuesta ideal';
      if (!visible) recalcular();
    });

    // Construir los puntos numerados con casilla
    p.guion.forEach((punto, i) => {
      const li = el('li', { style: 'margin:8px 0' });
      const chk = el('input', { type: 'checkbox', id: `ex-chk-${p.id}-${i}`, style: 'margin-right:8px' });
      chk.checked = (estado.puntosIncluidos || []).includes(i);
      chk.addEventListener('change', () => { guardarEstado(p.id); recalcular(); });
      const lbl = el('label', { for: `ex-chk-${p.id}-${i}` }, punto);
      lbl.style.verticalAlign = 'top';
      li.append(chk, lbl);
      guion.append(li);
    });

    // Recalcula el porcentaje de puntos incluidos en tiempo real
    function recalcular() {
      const marcados = [...guion.querySelectorAll('input[type="checkbox"]')].filter(c => c.checked).length;
      const total = p.guion.length;
      const pct = Math.round((marcados / total) * 100);
      porcentaje.textContent = `Has incluido ${marcados} de ${total} puntos (${pct} %)`;
      if (marcados > 0) titulo.textContent = `✓ ${p.enunciado}`;
      else titulo.textContent = p.enunciado;
    }

    // Persiste los puntos marcados y el texto de esta pregunta
    function guardarEstado(id) {
      const pr = loadProgress();
      const actual = pr.examenAutoevaluacion || {};
      const marcados = [...guion.querySelectorAll('input[type="checkbox"]')]
        .map((c, i) => (c.checked ? i : -1)).filter(i => i >= 0);
      const nuevo = { ...actual, [id]: { puntosIncluidos: marcados, texto: document.getElementById(`ex-texto-${id}`).value } };
      saveProgress({ examenAutoevaluacion: nuevo });
    }
    // Exponer guardarEstado al ámbito del textarea listener (definido antes)
    ta._guardar = guardarEstado;

    panel.append(ta, btnVer, guion, porcentaje);
    item.append(trigger, panel);
    lista.append(item);

    trigger.addEventListener('click', () => {
      const abierto = trigger.getAttribute('aria-expanded') === 'true';
      // Apertura única
      lista.querySelectorAll('.accordion-trigger').forEach(t => {
        t.setAttribute('aria-expanded', 'false');
        document.getElementById(t.getAttribute('aria-controls')).hidden = true;
      });
      if (!abierto) {
        trigger.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
        recalcular();
      }
    });
  }

  container.append(lista);
}

export default { render };
