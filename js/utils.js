// Utilidades compartidas: fetch con timeout, resaltado, normalización y formato de tiempo

/** Normaliza un texto: minúsculas y sin tildes (insensible a acentos). */
export function normalizeText(str) {
  return String(str ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/** Escapa HTML para inserción segura en el DOM. */
export function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * fetchJSON: obtiene y valida un JSON con timeout de 10 segundos.
 * Lanza Error con mensaje en español identificando el archivo.
 */
export async function fetchJSON(path) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(path, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`No se pudo cargar el archivo ${path} (HTTP ${res.status}).`);
    }
    const data = await res.json();
    if (data === null || typeof data !== 'object') {
      throw new Error(`El archivo ${path} no contiene un JSON válido.`);
    }
    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error(`Tiempo de espera agotado al cargar ${path}.`);
    }
    if (err instanceof SyntaxError) {
      throw new Error(`El archivo ${path} está malformado (JSON inválido).`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Devuelve un patrón regex que coincide con `term` ignorando
 * mayúsculas y tildes: cada vocal se amplía con sus variantes acentuadas.
 */
function buildAccentPattern(term) {
  const ACCENTS = { a: 'aáàäâ', e: 'eéèëê', i: 'iíìïî', o: 'oóòöô', u: 'uúùüû', c: 'cç', n: 'nñ' };
  const parts = [];
  for (const raw of term) {
    const ch = raw.toLowerCase();
    if (ACCENTS[ch]) {
      parts.push('[' + ACCENTS[ch] + ']');
    } else if (/[a-z0-9]/.test(ch) || raw === 'ñ') {
      parts.push(raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    } else if (raw === ' ') {
      parts.push('\\s+');
    }
  }
  return parts.join('');
}

/**
 * highlight: resalta en <mark> todas las apariciones de `term` en `text`,
 * de forma insensible a mayúsculas y tildes. Devuelve HTML seguro.
 */
export function highlight(text, term) {
  const safe = escapeHTML(text);
  const clean = (term || '').trim();
  if (clean.length < 1) return safe;
  let re;
  try {
    re = new RegExp('(' + buildAccentPattern(normalizeText(clean)) + ')', 'gi');
  } catch {
    return safe;
  }
  return safe.replace(re, '<mark>$1</mark>');
}

/** formatTime: convierte segundos a "mm:ss". */
export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

/** Mezcla aleatoria (Fisher-Yates) sin mutar el original. */
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Crea un elemento con propiedades y hijos. */
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    node.append(c.nodeType ? c : document.createTextNode(c));
  }
  return node;
}
