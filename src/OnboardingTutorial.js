import React, { useState } from 'react';

const STEPS = [
  {
    icon: '📖',
    title: '¡Bienvenido a Mi Biblia y pan!',
    text: 'Te mostramos en pocos pasos todo lo que podés hacer en la app. Podés saltearlo cuando quieras y volver a verlo después desde el menú.',
  },
  {
    icon: '📚',
    title: 'Elegí libro, capítulo y versión',
    text: 'Arriba de todo podés cambiar de libro y de capítulo, y elegir entre varias traducciones (RVR 1909, NTV, LBLA, NVI).',
  },
  {
    icon: '👆',
    title: 'Deslizá para cambiar de capítulo',
    text: 'Al llegar al final (o al principio) de un capítulo, seguí deslizando un poco más y pasás automáticamente al siguiente o al anterior.',
  },
  {
    icon: '✍️',
    title: 'Interactuá con cada versículo',
    text: 'Tocá un versículo para subrayarlo, agregarle una nota, guardarlo como favorito, compartirlo o darle ❤️. También podés preguntarle a la IA sobre ese versículo puntual.',
  },
  {
    icon: '✨',
    title: 'Preguntale a Gen, tu asistente con IA',
    text: 'Gen responde dudas sobre historia, idiomas originales, teología y contexto bíblico. Lo encontrás en el menú o tocando "Preguntar a la IA" en cualquier versículo.',
  },
  {
    icon: '✅',
    title: 'Marcá los capítulos que ya leíste',
    text: 'Al final de cada capítulo hay un botón para marcarlo como leído, así llevás un registro de tu avance.',
  },
  {
    icon: '🔥',
    title: 'Sumá racha y coleccionables',
    text: 'Cada día que entrás a leer suma a tu racha (arriba a la izquierda). Cada 10 días seguidos desbloqueás un versículo coleccionable sorpresa.',
  },
  {
    icon: '☰',
    title: 'Explorá más desde el menú',
    text: 'Desde tu perfil accedés al plan de lectura anual, tus notas y favoritos, y desde el ícono de la Biblia a los Comentarios Teológicos, el Mapa Bíblico, el Feed Bíblico y Gen.',
  },
  {
    icon: '🙏',
    title: '¡Listo para empezar!',
    text: 'Ya sabés lo esencial. Podés volver a ver este tutorial cuando quieras desde el menú de tu perfil.',
  },
];

export default function OnboardingTutorial({ darkMode, onFinish }) {
  const [step, setStep] = useState(0);
  const isLast = step === STEPS.length - 1;
  const current = STEPS[step];

  return (
    <div className={`onboarding-overlay ${darkMode ? 'dark' : ''}`}>
      <div className="onboarding-card">
        <button className="onboarding-skip" onClick={onFinish}>Saltar</button>

        <div className="onboarding-icon">{current.icon}</div>
        <h2 className="onboarding-title">{current.title}</h2>
        <p className="onboarding-text">{current.text}</p>

        <div className="onboarding-dots">
          {STEPS.map((_, i) => (
            <span key={i} className={`onboarding-dot ${i === step ? 'active' : ''}`} />
          ))}
        </div>

        <div className="onboarding-nav">
          <button
            className="onboarding-btn onboarding-btn-secondary"
            onClick={() => setStep(s => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            ← Atrás
          </button>
          <button
            className="onboarding-btn onboarding-btn-primary"
            onClick={() => isLast ? onFinish() : setStep(s => Math.min(STEPS.length - 1, s + 1))}
          >
            {isLast ? 'Empezar a leer' : 'Siguiente →'}
          </button>
        </div>
      </div>
    </div>
  );
}
