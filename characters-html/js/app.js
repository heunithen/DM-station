const STORAGE_KEY = 'dm-station-characters-html-preview-v1';
const views = ['library', 'builder', 'progress'];
const list = document.querySelector('#character-list');
const form = document.querySelector('#character-form');
const message = document.querySelector('#form-message');

function readCharacters() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeCharacters(characters) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(characters));
}

function showView(name) {
  for (const view of views) {
    document.querySelector('#' + view).classList.toggle('active', view === name);
  }
  document.querySelectorAll('[data-view]').forEach(button => {
    button.classList.toggle('active', button.dataset.view === name);
  });
}

function renderLibrary() {
  const characters = readCharacters();
  list.replaceChildren();
  if (!characters.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'Todavía no hay personajes de prueba. Crea uno para comprobar el guardado local.';
    list.append(empty);
    return;
  }
  for (const character of characters) {
    const card = document.createElement('article');
    card.className = 'character-card';
    const title = document.createElement('h3');
    title.textContent = character.name;
    const details = document.createElement('p');
    details.textContent = [character.species || 'Especie pendiente', character.characterClass || 'Clase pendiente', 'Nivel ' + character.level].join(' · ');
    const concept = document.createElement('p');
    concept.textContent = character.concept || 'Sin concepto registrado.';
    const actions = document.createElement('div');
    actions.className = 'card-actions';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete-button';
    remove.textContent = 'Eliminar borrador';
    remove.addEventListener('click', () => {
      writeCharacters(readCharacters().filter(item => item.id !== character.id));
      renderLibrary();
    });
    actions.append(remove);
    card.append(title, details, concept, actions);
    list.append(card);
  }
}

document.querySelectorAll('[data-view]').forEach(button => {
  button.addEventListener('click', () => showView(button.dataset.view));
});
document.querySelectorAll('[data-go]').forEach(button => {
  button.addEventListener('click', () => showView(button.dataset.go));
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  if (!name) {
    message.textContent = 'Escribe un nombre para el personaje.';
    return;
  }
  const character = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name,
    species: String(data.get('species') || '').trim(),
    characterClass: String(data.get('characterClass') || '').trim(),
    level: Math.max(1, Math.min(20, Number(data.get('level')) || 1)),
    concept: String(data.get('concept') || '').trim(),
    updatedAt: new Date().toISOString()
  };
  const characters = readCharacters();
  characters.push(character);
  writeCharacters(characters);
  form.reset();
  form.elements.level.value = '1';
  message.textContent = 'Borrador guardado en el almacenamiento independiente de HTML.';
  renderLibrary();
  showView('library');
});

renderLibrary();