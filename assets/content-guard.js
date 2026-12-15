/**
 * © 2026 María Esther Espinoza Juárez · EpartnerLAB. Todos los derechos reservados.
 * Protección disuasoria de propiedad intelectual, contenido y código fuente.
 * Queda prohibida la reproducción, copia, extracción o uso comercial sin autorización escrita.
 */
(function () {
  'use strict';

  const LEGAL_NOTICE = '© 2026 María Esther Espinoza Juárez · EpartnerLAB — Todos los derechos reservados. Contenido y código protegidos.';

  // 1. CSS selectivo: protege contenido e imágenes, permite escribir en formularios
  const style = document.createElement('style');
  style.textContent = [
    'body { -webkit-user-select: none; -moz-user-select: none; user-select: none; -webkit-touch-callout: none; }',
    'input, textarea, select, [contenteditable="true"], .allow-select { -webkit-user-select: text; -moz-user-select: text; user-select: text; }',
    'img { -webkit-user-drag: none; user-drag: none; }'
  ].join('\n');
  (document.head || document.documentElement).appendChild(style);

  function isEditableTarget(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (el.isContentEditable) return true;
    return Boolean(el.closest && el.closest('input, textarea, select, [contenteditable="true"], .allow-select'));
  }

  // 2. Notificación visual flotante (sin alert(), debounce 1800 ms)
  let noticeTimer = null;
  let lastShownAt = 0;

  function showLegalNotice() {
    const now = Date.now();
    if (now - lastShownAt < 1800) return;
    lastShownAt = now;

    if (!document.body) return;
    let el = document.getElementById('epCopyrightNotice');
    if (!el) {
      el = document.createElement('div');
      el.id = 'epCopyrightNotice';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.style.cssText = [
        'position:fixed',
        'bottom:20px',
        'left:20px',
        'z-index:9999',
        'max-width:360px',
        'background:#1F3D3A',
        'color:#FFFFFF',
        'border:1px solid #E6A23C',
        'border-radius:14px',
        'padding:11px 15px',
        'font-family:"Plus Jakarta Sans",system-ui,-apple-system,sans-serif',
        'font-size:12px',
        'font-weight:600',
        'line-height:1.45',
        'box-shadow:0 12px 30px rgba(31,61,58,0.28)',
        'pointer-events:none',
        'opacity:0',
        'transform:translateY(8px)',
        'transition:opacity 0.2s ease, transform 0.2s ease'
      ].join(';');
      el.textContent = LEGAL_NOTICE;
      document.body.appendChild(el);
    }

    requestAnimationFrame(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    });

    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
    }, 2600);
  }

  // 3. Bloqueo de menú contextual (clic derecho) fuera de campos editables
  document.addEventListener('contextmenu', function (e) {
    if (isEditableTarget(e.target)) return;
    e.preventDefault();
    showLegalNotice();
  });

  // 4. Bloqueo de atajos de inspección, guardado y copiado fuera de campos editables
  document.addEventListener('keydown', function (e) {
    const key = String(e.key || '').toLowerCase();
    const ctrlOrMeta = e.ctrlKey || e.metaKey;

    if (
      key === 'f12' ||
      (ctrlOrMeta && e.shiftKey && (key === 'i' || key === 'j' || key === 'c' || key === 'k')) ||
      (ctrlOrMeta && (key === 'u' || key === 's'))
    ) {
      e.preventDefault();
      showLegalNotice();
      return;
    }

    if (ctrlOrMeta && (key === 'c' || key === 'x' || key === 'a')) {
      if (!isEditableTarget(e.target) && !window.__EP_ALLOW_COPY__) {
        e.preventDefault();
        showLegalNotice();
      }
    }
  });

  // 5. Bloqueo de eventos copy / cut cuando no son autorizados por botones internos
  ['copy', 'cut'].forEach(function (evtName) {
    document.addEventListener(evtName, function (e) {
      if (window.__EP_ALLOW_COPY__ || isEditableTarget(e.target)) return;
      e.preventDefault();
      showLegalNotice();
    });
  });

  // 6. Bloqueo de arrastre de imágenes y contenido protegido
  document.addEventListener('dragstart', function (e) {
    if (e.target && (e.target.tagName === 'IMG' || !isEditableTarget(e.target))) {
      e.preventDefault();
    }
  });

  // 7. Aviso en consola de desarrollador
  try {
    console.log(
      '%c© 2026 María Esther Espinoza Juárez · EpartnerLAB',
      'color:#E6A23C;background:#1F3D3A;font-size:13px;font-weight:700;padding:6px 12px;border-radius:6px;'
    );
    console.log(
      '%cTodos los derechos reservados. El código, arquitectura, textos, diseños y marcos propios (Consola DSC · Socio Digital · EpartnerLAB) están protegidos. Prohibida su copia o extracción sin autorización escrita.',
      'color:#1F3D3A;font-size:11px;font-weight:600;'
    );
  } catch (err) {}
})();
