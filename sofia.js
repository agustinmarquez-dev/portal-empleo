'use strict';

// Adaptador de demostración. La pantalla de postulación solo inicia la segunda etapa.
function startSofiaDemo({ name, area, role, onComplete }) {
  const log = document.getElementById('sofia-log');
  const actions = document.getElementById('sofia-actions');
  const availability = {
    text: '¿Qué disponibilidad horaria tenés?',
    choices: ['Jornada completa', 'Media jornada', 'Solo fines de semana'],
    next: choice => choice === 'Solo fines de semana' ? 'weekends' : 'start',
  };
  const steps = {
    availability,
    weekends: {
      text: '¿Podés trabajar tanto sábados como domingos?',
      choices: ['Sí, ambos días', 'Solo uno de los dos'],
      next: () => 'start',
    },
    start: {
      text: '¿Cuándo podrías empezar?',
      choices: ['De inmediato', 'En una o dos semanas', 'En un mes o más'],
      next: () => role === 'Chofer' || area === 'local' || area === 'production' ? 'documents' : 'finish',
    },
    documents: {
      text: role === 'Chofer' ? '¿Tenés licencia de conducir vigente?' : '¿Tenés el curso de manipulación de alimentos vigente?',
      choices: ['Sí, vigente', 'En trámite', 'No lo tengo'],
      next: choice => choice === 'Sí, vigente' ? 'finish' : 'pending',
    },
    pending: {
      text: '¿Podrías presentar la documentación más adelante?',
      choices: ['Sí', 'Necesito más información'],
      next: () => 'finish',
    },
  };

  function message(author, text) {
    const bubble = document.createElement('p');
    bubble.className = author === 'SofIA' ? 'sofia-message' : 'sofia-message reply';
    const speaker = document.createElement('strong');
    speaker.textContent = author;
    bubble.append(speaker, document.createTextNode(text));
    log.append(bubble);
  }

  function show(key, focus = true) {
    actions.replaceChildren();
    const legend = document.createElement('legend');
    legend.className = 'sr-only';
    legend.textContent = key === 'finish' ? 'Finalizar' : 'Elegí una respuesta';
    actions.append(legend);
    const step = steps[key];
    if (key === 'finish') message('SofIA', 'Gracias por responder. Ya podés finalizar esta conversación de prueba.');
    else message('SofIA', step.text);
    for (const choice of step?.choices || ['Finalizar conversación']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = choice;
      button.addEventListener('click', () => {
        if (!step) return onComplete();
        message('Vos', choice);
        show(step.next(choice));
      });
      actions.append(button);
    }
    log.scrollTop = log.scrollHeight;
    if (focus) actions.querySelector('button').focus();
  }

  log.replaceChildren();
  message('SofIA', 'Hola, ' + name + '. Soy SofIA. Te voy a hacer unas preguntas sobre tu postulación para ' + role + '.');
  show('availability', false);
}
