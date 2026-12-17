import React, { useEffect, useRef, useState } from 'react';

// Antes de señalar un ícono dentro de una fila que normalmente está
// colapsada, hay que desplegarla primero (tocando el elemento indicado),
// igual que haría un usuario real.
const VERSE_OPEN = { check: '#verse-1 .verse-actions', click: '#verse-1 .expand-btn' };
const COMMENTARY_OPEN = { check: '#verse-1 .commentary-tabs', click: '#verse-1 [data-tour="verse-commentary"]' };

const STEPS = [
  { selector: null, title: '🎯 Recorrido guiado', text: 'Te muestro dónde está cada función, señalando directamente en la pantalla. Tocá "Siguiente" para arrancar.' },
  { selector: '.header-streak-btn', title: 'Tu racha de lectura', text: 'Acá ves cuántos días seguidos entraste a leer la Biblia.' },
  { selector: '.theme-btn', title: 'Modo claro / oscuro', text: 'Tocá acá para cambiar el tema de la app.' },
  { selector: '.bible-menu-trigger', title: 'Menú Biblia', text: 'Desde acá accedés a Comentarios Teológicos, Mapa Bíblico, Feed Bíblico y Gen (tu asistente con IA).' },
  { selector: '.avatar-btn', title: 'Tu perfil', text: 'Tocá tu foto para abrir tu perfil. Te muestro qué hay adentro.' },
  { selector: '.menu-avatar-wrapper', title: 'Tu foto y tu nombre', inMenu: true, text: 'Acá podés cambiar tu foto de perfil y editar tu nombre con el lápiz ✏️.' },
  { selector: '.menu-tabs-wrapper', title: 'Tus guardados', inMenu: true, text: 'Recorré tus versículos favoritos, subrayados y notas desde estas pestañas.' },
  { selector: '.menu-share-web-btn', title: 'Compartir la app', inMenu: true, text: 'Mandale el link de la app a quien quieras desde acá.' },
  { selector: '[data-tour="menu-tutorial-slides"]', title: 'Tutorial de bienvenida', inMenu: true, text: 'Podés volver a ver el tutorial de bienvenida completo cuando quieras.' },
  { selector: '[data-tour="menu-logout"]', title: 'Cerrar sesión', inMenu: true, text: 'Y por acá salís de tu cuenta.' },
  { selector: '[data-tour="book-select"]', title: 'Elegí el libro', text: 'Tocá acá para cambiar de libro de la Biblia.' },
  { selector: '[data-tour="chapter-select"]', title: 'Elegí el capítulo', text: 'Y acá para saltar directamente a otro capítulo.' },
  { selector: '.translation-select', title: 'Versión de la Biblia', text: 'Elegí entre RVR 1909, NTV, LBLA o NVI.' },
  { selector: '#verse-1 .expand-btn', title: 'Opciones de cada versículo', text: 'Tocá esta flechita en cualquier versículo para ver todas sus herramientas. Te las muestro una por una.' },
  { selector: '#verse-1 [data-tour="verse-highlight"]', title: 'Subrayar', ensureOpen: VERSE_OPEN, text: 'Elegí un color para resaltar el versículo.' },
  { selector: '#verse-1 [data-tour="verse-ask-ai"]', title: 'Preguntar a la IA', ensureOpen: VERSE_OPEN, text: 'Hacele una pregunta a Gen específicamente sobre este versículo.' },
  { selector: '#verse-1 [data-tour="verse-note"]', title: 'Agregar una nota', ensureOpen: VERSE_OPEN, text: 'Escribí tus propias reflexiones sobre el versículo.' },
  { selector: '#verse-1 [data-tour="verse-bookmark"]', title: 'Guardar como favorito', ensureOpen: VERSE_OPEN, text: 'Después lo encontrás en tu perfil, en "Guardados".' },
  { selector: '#verse-1 [data-tour="verse-reference"]', title: 'Referencias cruzadas', ensureOpen: VERSE_OPEN, text: 'Mirá otros versículos relacionados con este.' },
  { selector: '#verse-1 [data-tour="verse-share"]', title: 'Compartir', ensureOpen: VERSE_OPEN, text: 'Copiá el versículo para mandarlo por donde quieras.' },
  { selector: '#verse-1 [data-tour="verse-commentary"]', title: 'Comentario bíblico', ensureOpen: VERSE_OPEN, text: 'Si el versículo tiene comentarios adicionales, acá los vas a encontrar. No todos los versículos lo tienen.' },
  { selector: '#verse-1 .commentary-tabs', title: 'Tipos de comentario', ensureOpen: COMMENTARY_OPEN, text: 'Cada pestaña es un tipo distinto: histórico, lingüístico, científico, arqueológico, costumbres, tipología o citas de comentaristas clásicos. Varían según el versículo.' },
  { selector: '#verse-1 [data-tour="verse-comments"]', title: 'Comentarios públicos', ensureOpen: VERSE_OPEN, text: 'Dejá un comentario que otros usuarios puedan ver.' },
  { selector: '#verse-1 [data-tour="verse-feed"]', title: 'Publicar en el Feed', ensureOpen: VERSE_OPEN, text: 'Compartilo en el Feed Bíblico para que lo vean quienes te siguen.' },
  { selector: '.chapter-read-btn', title: 'Marcar capítulo como leído', text: 'Al terminar de leer un capítulo, tocá acá abajo para registrar tu progreso.' },
  { selector: null, title: '¡Listo! 🙏', text: 'Ya conocés las funciones principales de la app. Podés repetir este recorrido cuando quieras desde el menú de tu perfil.' },
];

function getRect(selector) {
  if (!selector) return null;
  const el = document.querySelector(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return null;
  return r;
}

export default function FeatureTour({ darkMode, onFinish, onOpenMenu, onCloseMenu }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState(null);
  const skippedMissing = useRef(new Set());

  const step = STEPS[stepIndex];

  // Algunos pasos viven dentro del menú de perfil: lo abrimos o cerramos
  // según corresponda antes de buscar el elemento a resaltar.
  useEffect(() => {
    if (step.inMenu) onOpenMenu?.();
    else onCloseMenu?.();
  }, [step.inMenu, onOpenMenu, onCloseMenu]);

  useEffect(() => {
    let cancelled = false;
    const { selector } = step;

    if (!selector) {
      setRect(null);
      return;
    }

    setRect(null);

    // Esperamos un toque antes de buscar el elemento: si el paso requiere
    // abrir el menú de perfil, ese cambio de estado todavía no se renderizó
    // en el momento en que corre este efecto.
    const findAndShow = () => {
      if (cancelled) return;
      const el = document.querySelector(selector);
      if (!el) {
        // El elemento no está disponible en esta pantalla (p.ej. hay una
        // búsqueda activa): saltamos este paso en vez de trabar el tour.
        if (!skippedMissing.current.has(stepIndex)) {
          skippedMissing.current.add(stepIndex);
          setStepIndex(i => Math.min(STEPS.length - 1, i + 1));
        }
        return;
      }
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setRect(getRect(selector));
    };

    const checkAndStart = () => {
      if (cancelled) return;
      const { ensureOpen } = step;
      if (ensureOpen && !document.querySelector(ensureOpen.check)) {
        document.querySelector(ensureOpen.click)?.click();
        setTimeout(findAndShow, 150);
        return;
      }
      findAndShow();
    };

    const update = () => { if (!cancelled) setRect(getRect(selector)); };
    const t = setTimeout(checkAndStart, 320);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    const poll = setInterval(update, 300);

    return () => {
      cancelled = true;
      clearTimeout(t);
      clearInterval(poll);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [stepIndex, step]);

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;

  function finish() {
    onCloseMenu?.();
    onFinish();
  }
  function goNext() {
    if (isLast) finish();
    else setStepIndex(i => Math.min(STEPS.length - 1, i + 1));
  }
  function goBack() {
    setStepIndex(i => Math.max(0, i - 1));
  }

  // Sin elemento objetivo: tarjeta centrada (igual que el tutorial de bienvenida).
  if (!step.selector || !rect) {
    return (
      <div className={`tour-overlay tour-overlay-full ${darkMode ? 'dark' : ''}`}>
        <div className="tour-card tour-card-center">
          <button className="onboarding-skip" onClick={finish}>Saltar</button>
          <h2 className="onboarding-title">{step.title}</h2>
          <p className="onboarding-text">{step.text}</p>
          <div className="onboarding-nav">
            <button className="onboarding-btn onboarding-btn-secondary" onClick={goBack} disabled={isFirst}>← Atrás</button>
            <button className="onboarding-btn onboarding-btn-primary" onClick={goNext}>{isLast ? 'Terminar' : 'Siguiente →'}</button>
          </div>
        </div>
      </div>
    );
  }

  const pad = 8;
  const top = rect.top - pad;
  const left = rect.left - pad;
  const width = rect.width + pad * 2;
  const height = rect.height + pad * 2;

  const spaceBelow = window.innerHeight - rect.bottom;
  const placeAbove = spaceBelow < 180 && rect.top > 180;
  const tooltipTop = placeAbove ? Math.max(12, rect.top - 190) : Math.min(window.innerHeight - 200, rect.bottom + 14);
  const tooltipLeft = Math.min(Math.max(12, rect.left + rect.width / 2 - 140), window.innerWidth - 292);

  return (
    <div className={`tour-overlay ${darkMode ? 'dark' : ''}`}>
      {/* Cuatro rectángulos oscuros alrededor del elemento resaltado */}
      <div className="tour-shade" style={{ top: 0, left: 0, right: 0, height: Math.max(0, top) }} />
      <div className="tour-shade" style={{ top, left: 0, width: Math.max(0, left), height }} />
      <div className="tour-shade" style={{ top, left: left + width, right: 0, height }} />
      <div className="tour-shade" style={{ top: top + height, left: 0, right: 0, bottom: 0 }} />

      <div className="tour-highlight" style={{ top, left, width, height }} />

      <div className="tour-tooltip" style={{ top: tooltipTop, left: tooltipLeft }}>
        <button className="onboarding-skip" onClick={finish}>Saltar</button>
        <div className="tour-tooltip-step">{stepIndex} / {STEPS.length - 2}</div>
        <h3 className="tour-tooltip-title">{step.title}</h3>
        <p className="tour-tooltip-text">{step.text}</p>
        <div className="onboarding-nav">
          <button className="onboarding-btn onboarding-btn-secondary" onClick={goBack} disabled={isFirst}>← Atrás</button>
          <button className="onboarding-btn onboarding-btn-primary" onClick={goNext}>{isLast ? 'Terminar' : 'Siguiente →'}</button>
        </div>
      </div>
    </div>
  );
}
