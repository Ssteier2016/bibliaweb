import React, { useEffect, useRef, useState } from 'react';

const STEPS = [
  { selector: null, title: '🎯 Recorrido guiado', text: 'Te muestro dónde está cada función, señalando directamente en la pantalla. Tocá "Siguiente" para arrancar.' },
  { selector: '.header-streak-btn', title: 'Tu racha de lectura', text: 'Acá ves cuántos días seguidos entraste a leer la Biblia.' },
  { selector: '.theme-btn', title: 'Modo claro / oscuro', text: 'Tocá acá para cambiar el tema de la app.' },
  { selector: '.bible-menu-trigger', title: 'Menú Biblia', text: 'Desde acá accedés a Comentarios Teológicos, Mapa Bíblico, Feed Bíblico y Gen (tu asistente con IA).' },
  { selector: '.avatar-btn', title: 'Tu perfil', text: 'Entrá a tu plan de lectura anual, tus notas, tus favoritos y la configuración de tu cuenta.' },
  { selector: '[data-tour="book-select"]', title: 'Elegí el libro', text: 'Tocá acá para cambiar de libro de la Biblia.' },
  { selector: '[data-tour="chapter-select"]', title: 'Elegí el capítulo', text: 'Y acá para saltar directamente a otro capítulo.' },
  { selector: '.translation-select', title: 'Versión de la Biblia', text: 'Elegí entre RVR 1909, NTV, LBLA o NVI.' },
  { selector: '#verse-1 .expand-btn', title: 'Opciones de cada versículo', text: 'Tocá esta flechita en cualquier versículo para subrayarlo, anotarlo, compartirlo, marcarlo con ❤️ o preguntarle a la IA sobre él.' },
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

export default function FeatureTour({ darkMode, onFinish }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState(null);
  const skippedMissing = useRef(new Set());

  const step = STEPS[stepIndex];

  useEffect(() => {
    let cancelled = false;
    const { selector } = step;

    if (!selector) {
      setRect(null);
      return;
    }

    const el = document.querySelector(selector);
    if (!el) {
      // El elemento no está disponible en esta pantalla (p.ej. el menú
      // está cerrado): saltamos este paso en vez de trabar el tour.
      if (!skippedMissing.current.has(stepIndex)) {
        skippedMissing.current.add(stepIndex);
        setStepIndex(i => Math.min(STEPS.length - 1, i + 1));
      }
      return;
    }

    el.scrollIntoView({ behavior: 'smooth', block: 'center' });

    const update = () => { if (!cancelled) setRect(getRect(selector)); };
    const t = setTimeout(update, 320);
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

  function goNext() {
    if (isLast) onFinish();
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
          <button className="onboarding-skip" onClick={onFinish}>Saltar</button>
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
        <button className="onboarding-skip" onClick={onFinish}>Saltar</button>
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
