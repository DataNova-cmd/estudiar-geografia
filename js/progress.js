// Gestión del progreso del usuario en localStorage (clave rev-industrial-progress-v1)

export const PROGRESS_KEY = 'rev-industrial-progress-v1';

// Estado por defecto del progreso
export const DEFAULT_PROGRESS = {
  version: 1,
  temasEstudiados: [],          // ids de temas marcados como estudiados
  leitner: {},                  // { idFlashcard: 1 | 2 | 3 }
  testHistorico: [],            // últimos 10 tests: { fecha, nota, total, tema }
  temaActual: null,             // id del último tema abierto en apuntes
  examenAutoevaluacion: {},     // { idPregunta: { puntosIncluidos: [], texto: '' } }
  modoOscuro: false,
  tamanoLetra: 'mediano'
};

// Copia profunda del estado por defecto
function defaultCopy() {
  return JSON.parse(JSON.stringify(DEFAULT_PROGRESS));
}

/**
 * loadProgress: lee y valida el progreso desde localStorage.
 * Si el JSON es inválido o la versión no coincide, se descarta,
 * se informa con una notificación no bloqueante y se devuelve el default.
 */
export function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return defaultCopy();
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || parsed.version !== DEFAULT_PROGRESS.version) {
      throw new Error('versión incompatible');
    }
    // Combinar con el default para garantizar todos los campos
    return { ...defaultCopy(), ...parsed };
  } catch {
    notifyCorrupto();
    try { localStorage.removeItem(PROGRESS_KEY); } catch { /* almacenamiento no disponible */ }
    return defaultCopy();
  }
}

// Notificación no bloqueante cuando el progreso no puede recuperarse
function notifyCorrupto() {
  const div = document.createElement('div');
  div.className = 'msg-error';
  div.setAttribute('role', 'status');
  div.style.cssText = 'position:fixed;bottom:70px;left:50%;transform:translateX(-50%);z-index:200;padding:12px 16px;border-radius:8px;max-width:90vw';
  div.textContent = 'No se pudo recuperar el progreso anterior: los datos guardados eran inválidos. Se ha iniciado desde cero.';
  document.body.append(div);
  setTimeout(() => div.remove(), 6000);
}

/**
 * saveProgress: mezcla (merge superficial anidado simple) un parche
 * sobre el estado actual y lo persiste en localStorage.
 */
export function saveProgress(patch) {
  const actual = loadProgressSilent();
  const merged = mergeProgress(actual, patch);
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(merged));
  } catch { /* cuota llena o modo privado: ignoramos silenciosamente */ }
  return merged;
}

// Igual que loadProgress pero sin notificar (uso interno)
function loadProgressSilent() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return defaultCopy();
    const parsed = JSON.parse(raw);
    if (parsed.version !== DEFAULT_PROGRESS.version) return defaultCopy();
    return { ...defaultCopy(), ...parsed };
  } catch {
    return defaultCopy();
  }
}

// Mezcla superficial con sub-objetos combinados (arrays se sustituyen)
function mergeProgress(base, patch) {
  const out = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
      out[k] = { ...out[k], ...v };
    } else {
      out[k] = v;
    }
  }
  return out;
}

/**
 * resetProgress: elimina el progreso guardado y devuelve el estado default.
 */
export function resetProgress() {
  try { localStorage.removeItem(PROGRESS_KEY); } catch { /* ignorar */ }
  return defaultCopy();
}

/**
 * Registra un resultado de test manteniendo solo los 10 más recientes.
 */
export function pushTestResult(resultado) {
  const p = loadProgressSilent();
  const historico = [...(p.testHistorico || []), {
    fecha: new Date().toISOString(),
    nota: resultado.nota,
    total: resultado.total,
    aciertos: resultado.aciertos,
    tema: resultado.tema
  }].slice(-10); // los 10 más recientes
  return saveProgress({ testHistorico: historico });
}
