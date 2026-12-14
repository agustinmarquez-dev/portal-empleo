'use strict';

const areas = {
  local: { title: 'Trabajá en nuestros locales', description: 'Postulate para trabajar en Sabores Express, Hamburguesas Extremas o Empanada Manía.', roles: ['Polivalente', 'Encargado', 'Gerente'] },
  production: { title: 'Fábricas y producción', roles: ['Producción', 'Depósito'] },
  maintenance: { title: 'Mantenimiento', roles: ['Mantenimiento general', 'Electricidad', 'Refrigeración'] },
  logistics: { title: 'Logística y choferes', roles: ['Chofer', 'Distribución', 'Depósito y logística'] },
};

const byId = id => document.getElementById(id);
const application = byId('application');
const heading = byId('step-title');
const views = ['application', 'receipt', 'email-preview', 'followup', 'complete'];
const rolesRequiringExperience = new Set(['Encargado', 'Gerente']);
const experienceCopy = 'Requiere experiencia comprobable en gastronomía o fast food.';
const progress = [...document.querySelectorAll('.progress li')];
const locationPicker = createLocationPicker();
let currentArea = 'local';
let candidate;

const value = id => byId(id).value.trim();

function radio(labelText, name, option) {
  const label = document.createElement('label');
  label.className = 'role';
  const input = document.createElement('input');
  Object.assign(input, { type: 'radio', name, value: option, required: true });
  label.append(input, document.createTextNode(labelText));
  return label;
}

function showView(view, title, moveFocus = true) {
  for (const id of views) byId(id).hidden = id !== view;
  const applying = view === 'application';
  byId('other-areas').hidden = !applying;
  byId('local').hidden = !applying || currentArea === 'local';
  const activeStep = view === 'followup' || view === 'complete' ? 1 : 0;
  progress.forEach((item, index) => {
    if (index === activeStep) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  heading.textContent = title;
  if (moveFocus) heading.focus();
}

const areaRegions = [document.querySelector('.intro-copy'), document.querySelector('.positions')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function chooseArea(key, focus = true) {
  const changing = focus && !application.hidden && key !== currentArea;
  const animate = changing && !reducedMotion.matches;
  const heights = animate ? areaRegions.map(region => region.getBoundingClientRect().height) : [];
  for (const region of areaRegions) {
    region.getAnimations().forEach(animation => animation.cancel());
  }
  currentArea = key;
  const area = areas[key];
  byId('page-title').textContent = area.title;
  byId('intro-description').textContent = area.description || 'Elegí un puesto y dejanos tus datos de contacto.';
  byId('roles').replaceChildren(...area.roles.map(role => {
    const option = radio(role, 'role', role);
    if (key === 'local' && rolesRequiringExperience.has(role)) {
      const requirement = document.createElement('small');
      requirement.id = 'requirement-' + role.toLowerCase();
      requirement.textContent = experienceCopy;
      option.querySelector('input').setAttribute('aria-describedby', requirement.id);
      const description = document.createElement('span');
      description.append(option.lastChild, requirement);
      option.append(description);
      requirement.setAttribute('aria-hidden', 'true');
    }
    return option;
  }));
  updateExperience();
  byId('other-areas').open = false;
  showView('application', '¿Qué puesto te interesa?', false);
  if (!focus) return;

  if (animate) {
    areaRegions.forEach((region, index) => {
      const height = region.getBoundingClientRect().height;
      region.animate([
        { height: heights[index] + 'px', opacity: 0.78 },
        { height: height + 'px', opacity: 1 },
      ], { duration: 240, easing: 'ease-out' });
    });
  }

  heading.focus({ preventScroll: true });
  const bounds = heading.getBoundingClientRect();
  if (bounds.top < 0 || bounds.bottom > document.documentElement.clientHeight) {
    heading.scrollIntoView({
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
      block: 'start',
    });
  }
}

function updateExperience() {
  const role = application.querySelector('input[name=role]:checked');
  const needsExperience = currentArea === 'local' && rolesRequiringExperience.has(role?.value);
  const field = byId('experience');
  field.checked = false;
  field.required = needsExperience;
  field.disabled = !needsExperience;
  byId('experience-field').hidden = !needsExperience;
}

byId('roles').addEventListener('change', updateExperience);

for (const id of ['first-name', 'last-name', 'phone']) {
  byId(id).addEventListener('input', event => event.target.setCustomValidity(''));
}

application.addEventListener('submit', event => {
  event.preventDefault();
  const location = locationPicker.read();
  if (!location) return;
  for (const id of ['first-name', 'last-name', 'phone']) {
    if (!value(id)) {
      byId(id).setCustomValidity('Completá este campo.');
      byId(id).reportValidity();
      return;
    }
  }
  if (value('phone').replace(/\D/g, '').length < 8) {
    byId('phone').setCustomValidity('Ingresá un teléfono con código de área.');
    byId('phone').reportValidity();
    return;
  }
  candidate = {
    name: value('first-name'),
    lastName: value('last-name'),
    phone: value('phone'),
    email: value('email'),
    location,
    role: application.querySelector('input[name=role]:checked').value,
    area: currentArea,
    experienceDeclared: byId('experience').disabled ? null : byId('experience').checked,
  };
  byId('recipient').textContent = candidate.email;
  showView('receipt', 'Postulación de prueba completada');
});

byId('show-email').addEventListener('click', () => {
  byId('email-to').textContent = candidate.email;
  byId('email-greeting').textContent = 'Hola, ' + candidate.name + '. Gracias por postularte para ' + candidate.role + '.';
  showView('email-preview', 'Continuá tu postulación');
});
byId('resume').addEventListener('click', () => {
  const { district, locality, neighborhood } = candidate.location;
  byId('selection').textContent = [candidate.role, district, locality, neighborhood].filter(Boolean).join(' · ');
  showView('followup', 'Conversá con SofIA');
  startSofiaDemo({
    name: candidate.name,
    area: candidate.area,
    role: candidate.role,
    onComplete: () => showView('complete', 'Conversación de prueba completada'),
  });
});
byId('restart').addEventListener('click', () => {
  application.reset();
  locationPicker.reset();
  byId('sofia-log').replaceChildren();
  byId('sofia-actions').replaceChildren();
  candidate = undefined;
  chooseArea('local');
});
document.querySelectorAll('[data-area]').forEach(button => {
  button.addEventListener('click', () => {
    if (button.dataset.area !== currentArea) chooseArea(button.dataset.area);
    else {
      byId('other-areas').open = false;
      byId('other-areas').querySelector('summary').focus({ preventScroll: true });
    }
  });
});
byId('local').addEventListener('click', () => chooseArea('local'));
chooseArea('local', false);
