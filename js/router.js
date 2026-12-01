// Hash-router mínimo: mapa de rutas, render en <main> y gestión de foco

const app = () => document.getElementById('app');
let routes = {};
let currentModule = null;

/**
 * initRouter: registra el mapa de rutas { '#hash': { render, destroy? } }
 * y arranca la escucha de hashchange.
 */
export function initRouter(routeMap) {
  routes = routeMap;
  window.addEventListener('hashchange', handleRoute);
  handleRoute(); // navegación inicial
}

/** navigate: cambia el hash (y por tanto la ruta activa). */
export function navigate(hash) {
  if (location.hash === hash) {
    handleRoute(); // recargar la misma ruta
  } else {
    location.hash = hash;
  }
}

// Resuelve y renderiza la ruta actual
function handleRoute() {
  const hash = location.hash || '#inicio';
  const mod = routes[hash] || routes['#inicio'];

  // Destruir el módulo anterior si expone destroy()
  if (currentModule && typeof currentModule.destroy === 'function') {
    try { currentModule.destroy(); } catch { /* sin consecuencias */ }
  }

  const main = app();
  main.innerHTML = '';
  // Actualizar el enlace activo del menú
  document.querySelectorAll('#main-nav .nav-link').forEach(a => {
    if (a.getAttribute('href') === hash) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  currentModule = mod;
  try {
    mod.render(main);
  } catch (err) {
    console.error(err);
    main.innerHTML = `<div class="msg-error">Se produjo un error al cargar esta sección. Recarga la página e inténtalo de nuevo.</div>`;
  }

  // Gestión de foco: moverlo al contenido principal tras cada navegación
  main.setAttribute('tabindex', '-1');
  main.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'auto' });
}
