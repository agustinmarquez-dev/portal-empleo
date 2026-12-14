'use strict';

const legacyLocations = {
  CABA: [
    'Agronomía', 'Almagro', 'Balvanera', 'Barracas', 'Belgrano', 'Boedo',
    'Caballito', 'Chacarita', 'Coghlan', 'Colegiales', 'Constitución', 'Flores',
    'Floresta', 'La Boca', 'La Paternal', 'Liniers', 'Mataderos', 'Monte Castro',
    'Montserrat', 'Nueva Pompeya', 'Núñez', 'Palermo', 'Parque Avellaneda',
    'Parque Chacabuco', 'Parque Chas', 'Parque Patricios', 'Puerto Madero',
    'Recoleta', 'Retiro', 'Saavedra', 'San Cristóbal', 'San Nicolás', 'San Telmo',
    'Versalles', 'Villa Crespo', 'Villa Devoto', 'Villa General Mitre',
    'Villa Lugano', 'Villa Luro', 'Villa Ortúzar', 'Villa Pueyrredón', 'Villa Real',
    'Villa Riachuelo', 'Villa Santa Rita', 'Villa Soldati', 'Villa Urquiza',
    'Villa del Parque', 'Vélez Sarsfield'
  ],
  Norte: [
    'Acassuso', 'Beccar', 'Bellavista', 'Benavídez', 'Boulogne', 'Campana', 'Carapachay',
    'Caseros', 'Del Viso', 'Don Torcuato', 'El Talar', 'Escobar',
    'Florida', 'Florida Oeste', 'Garín', 'General Pacheco', 'Grand Bourg',
    'Ingeniero Maschwitz', 'José C. Paz', 'José León Suárez', 'La Lucila',
    'La Lonja', 'Los Polvorines', 'Los Troncos del Talar', 'Malvinas Argentinas',
    'Martínez', 'Matheu', 'Maquinista Savio', 'Munro', 'Muñiz', 'Olivos', 'Pilar',
    'Presidente Derqui', 'Ricardo Rojas', 'Rincón de Milberg', 'San Andrés',
    'San Fernando', 'San Isidro', 'San Martín', 'San Miguel', 'Sourdeaux', 'Tigre',
    'Tortuguitas', 'Vicente López', 'Victoria', 'Villa Adelina', 'Villa Ballester',
    'Villa Lynch', 'Villa Maipú', 'Villa Martelli', 'Villa Rosa', 'Zelaya'
  ],
  Sur: [
    'Adrogué', 'Almirante Brown', 'Avellaneda', 'Banfield', 'Bernal',
    'Berazategui', 'Bosques', 'Burzaco', 'Canning', 'Claypole',
    'Don Bosco', 'Don Orione', 'El Jagüel', 'Ezeiza', 'Ezpeleta',
    'Florencio Varela', 'Glew', 'Guernica', 'Hudson', 'Ingeniero Allan',
    'Lanús', 'Llavallol', 'Lomas de Zamora', 'Luis Guillón', 'Ministro Rivadavia',
    'Monte Chingolo', 'Monte Grande', 'Pereyra', 'Presidente Perón',
    'Quilmes', 'Remedios de Escalada', 'San José', 'San Vicente', 'Sarandí',
    'Solano', 'Temperley', 'Tristán Suárez', 'Turdera', 'Varela',
    'Villa Centenario', 'Villa Domínico', 'Wilde'
  ],
  Oeste: [
    'Castelar', 'Ciudadela', 'El Palomar', 'Francisco Álvarez', 'Haedo',
    'Hurlingham', 'Isidro Casanova', 'Ituzaingó', 'La Reja', 'Laferrere',
    'Libertad', 'Lomas del Mirador', 'Marcos Paz', 'Mariano Acosta',
    'Merlo', 'Morón', 'Paso del Rey', 'Rafael Castillo', 'Ramos Mejía',
    'San Justo', 'Tapiales', 'Villa Luzuriaga', 'Villa Madero',
    'William Morris'
  ]
};

const districts = [
  { name: 'CABA', neighborhoods: legacyLocations.CABA },
  { name: 'Gran Buenos Aires · Norte', localities: legacyLocations.Norte },
  { name: 'Gran Buenos Aires · Sur', localities: legacyLocations.Sur },
  { name: 'Gran Buenos Aires · Oeste', localities: legacyLocations.Oeste },
  { name: 'Buenos Aires · Interior', localities: ['Zárate', 'Luján', 'La Plata', 'Junín', 'Bahía Blanca'] },
  { name: 'Buenos Aires · Costa', localities: ['Mar del Plata', 'Pinamar', 'Villa Gesell', 'Santa Teresita', 'San Clemente del Tuyú'] },
  { name: 'Santa Fe', localities: ['Rosario', 'Santa Fe'] },
  { name: 'Entre Ríos', localities: ['Paraná', 'Concordia'] },
  { name: 'Córdoba', localities: ['Córdoba', 'Río Cuarto', 'Villa Carlos Paz'] },
  { name: 'Otro distrito' },
];

// Catálogo inicial. Para las zonas sin catálogo, se admite texto libre.
const neighborhoodsByLocality = {
  Rosario: ['Centro', 'Abasto', 'Echesortu', 'Pichincha', 'Fisherton'],
  Paraná: ['Centro', 'San Agustín', 'Puerto Viejo'],
  Córdoba: ['Centro', 'Nueva Córdoba', 'Alberdi', 'General Paz', 'Güemes'],
  'Mar del Plata': ['Centro', 'La Perla', 'Güemes', 'Puerto'],
};

function createLocationPicker() {
  const district = document.getElementById('district');
  const locality = document.getElementById('locality');
  const neighborhood = document.getElementById('neighborhood');
  const custom = document.getElementById('custom-place');
  const customLabel = document.getElementById('custom-place-label');
  const other = '__other__';

  function toggle(input, visible, required = visible) {
    input.closest('label').hidden = !visible;
    input.disabled = !visible;
    input.required = required;
    if (!visible) input.value = '';
  }

  function options(select, items, customText, optional = false) {
    const fallback = customText ? [new Option(customText, other)] : [];
    select.replaceChildren(
      new Option(optional ? 'Sin preferencia' : 'Seleccioná', ''),
      ...items.map(item => new Option(item)),
      ...fallback,
    );
  }

  function showCustom(label) {
    custom.value = '';
    custom.setCustomValidity('');
    customLabel.textContent = label || '';
    toggle(custom, Boolean(label));
  }

  function updateLocality() {
    const items = neighborhoodsByLocality[locality.value] || [];
    options(neighborhood, items, 'Otro barrio', true);
    toggle(neighborhood, items.length > 0, false);
    showCustom(locality.value === other ? 'Escribí tu localidad' : '');
  }

  function updateDistrict() {
    const selected = districts.find(item => item.name === district.value);
    options(locality, selected?.localities || [], 'Otra localidad');
    toggle(locality, Boolean(selected?.localities));
    options(neighborhood, selected?.neighborhoods || [], 'Otro barrio');
    toggle(neighborhood, Boolean(selected?.neighborhoods));
    showCustom(selected && !selected.neighborhoods && !selected.localities ? 'Escribí tu distrito y localidad' : '');
  }

  options(district, districts.map(item => item.name));
  district.addEventListener('change', updateDistrict);
  locality.addEventListener('change', updateLocality);
  neighborhood.addEventListener('change', () => showCustom(neighborhood.value === other ? 'Escribí tu barrio' : ''));
  custom.addEventListener('input', () => custom.setCustomValidity(''));
  updateDistrict();

  return {
    reset() {
      district.value = '';
      updateDistrict();
    },
    read() {
      const place = custom.disabled ? '' : custom.value.trim();
      if (!custom.disabled && !place) {
        custom.setCustomValidity('Completá este campo.');
        custom.reportValidity();
        return null;
      }
      return {
        district: district.value,
        locality: locality.value === other || district.value === 'Otro distrito' ? place : locality.value,
        neighborhood: neighborhood.value === other ? place : neighborhood.value,
      };
    },
  };
}
