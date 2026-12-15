// Перевірка підключення скрипта
console.log('js/app.js підключено (Практична робота №8)');

// Словники підписів для видів та розмірів тварин
const SPECIES_LABELS = {
  cat: 'Кіт',
  dog: 'Собака',
  fish: 'Акваріумна риба'
};

const SIZE_LABELS = {
  small: 'Малий',
  medium: 'Середній',
  large: 'Великий'
};

// Дані каталогу тварин (Варіант №12)
const pets = [
  {
    name: 'Мейн-кун (Барсік)',
    species: 'Кіт',
    speciesCode: 'cat',
    size: 'large',
    sizeLabel: 'Великий',
    ageYears: 2.5,
    image: 'assets/img/maine-coon.jpg',
    alt: 'Кіт породи Мейн-кун із пухнастим хвостом',
    description: 'Дружелюбний та спокійний кіт, добре ладнає з дітьми.'
  },
  {
    name: 'Вельш-коргі пемброк (Рекс)',
    species: 'Собака',
    speciesCode: 'dog',
    size: 'medium',
    sizeLabel: 'Середній',
    ageYears: 1,
    image: 'assets/img/corgi.jpg',
    alt: 'Рудий собака породи Вельш-коргі пемброк',
    description: 'Активний та розумний компаньйон, потребує щоденних прогулянок.'
  },
  {
    name: 'Неон блакитний',
    species: 'Акваріумна риба',
    speciesCode: 'fish',
    size: 'small',
    sizeLabel: 'Малий',
    ageYears: 0.5,
    image: 'assets/img/neon-tetra.jpg',
    alt: 'Зграйка акваріумних рибок Неон блакитний',
    description: 'Миролюбна зграйна рибка для прісноводного акваріума (до 4 см).'
  },
  {
    name: 'Бійцівська рибка (Півник)',
    species: 'Акваріумна риба',
    speciesCode: 'fish',
    size: 'small',
    sizeLabel: 'Малий',
    ageYears: 1.5,
    image: 'assets/img/betta.jpg',
    alt: 'Акваріумна рибка Півник синій вуалевий',
    description: 'Яскрава акваріумна рибка (до 6 см), невибаглива до аерації води.'
  }
];

// Елементи DOM для списку, лічильника, форми додавання та фільтрів
const listContainer = document.querySelector('#pets-list');
const petsCountEl = document.querySelector('#pets-count');

const addPetForm = document.querySelector('#add-pet-form');
const nameInput = document.querySelector('#pet-name');
const speciesInput = document.querySelector('#pet-species');
const ageInput = document.querySelector('#pet-age');
const sizeInput = document.querySelector('#pet-size');
const descInput = document.querySelector('#pet-desc');

const filterForm = document.querySelector('#filter-form');
const searchFilterInput = document.querySelector('#search-pet');
const speciesFilterSelect = document.querySelector('#species-select');
const sizeFilterSelect = document.querySelector('#size-select');

// Програмне видалення статичної картки-заглушки з HTML
const staticPlaceholder = document.querySelector('.static-placeholder');
if (staticPlaceholder) {
  staticPlaceholder.remove();
}

// Переводить вік тварини з років у місяці
const ageInMonths = years => Math.round(years * 12);

// Класифікує тварину за віком («молода» або «доросла»)
const classifyAge = ageYears => (ageYears < 1.5 ? 'молода' : 'доросла');

// Генерує DOM-картки тварин у контейнері #pets-list та оновлює лічильник p#pets-count
function renderPets(petsList) {
  listContainer.innerHTML = '';

  petsList.forEach(pet => {
    const card = document.createElement('article');
    card.classList.add('card');
    card.dataset.species = pet.speciesCode;
    card.dataset.size = pet.size;

    // Умовний клас за віком (young або adult)
    const isYoung = pet.ageYears < 1.5;
    card.classList.add(isYoung ? 'young' : 'adult');

    // Медіа-блок із зображенням та атрибутом img.alt
    const media = document.createElement('div');
    media.classList.add('pet-media');

    const img = document.createElement('img');
    img.classList.add('pet-avatar');
    img.src = pet.image;
    img.alt = pet.alt;
    media.append(img);

    // Рядок метаданих: вид тварини (p) та бейдж розміру
    const meta = document.createElement('div');
    meta.classList.add('card-meta');

    const speciesText = document.createElement('p');
    speciesText.classList.add('pet-species');
    speciesText.textContent = pet.species;

    const badge = document.createElement('span');
    badge.classList.add('badge', `badge--${pet.size}`);
    badge.textContent = pet.sizeLabel;

    meta.append(speciesText, badge);

    // Заголовок картки (h3) та опис
    const title = document.createElement('h3');
    title.textContent = pet.name;

    const desc = document.createElement('p');
    desc.classList.add('pet-desc');
    desc.textContent = `${pet.description} Вік: ${pet.ageYears} р. (${ageInMonths(pet.ageYears)} міс., ${classifyAge(pet.ageYears)}).`;

    card.append(media, meta, title, desc);
    listContainer.append(card);
  });

  if (petsCountEl) {
    petsCountEl.textContent = `Показано тварин: ${petsList.length} із ${pets.length}`;
  }
}

// Фільтрує масив тварин за обраним видом, розміром та пошуковим запитом
function applyFilters() {
  const selectedSpecies = speciesFilterSelect.value;
  const selectedSize = sizeFilterSelect.value;
  const searchQuery = searchFilterInput.value.trim().toLowerCase();

  const filteredPets = pets.filter(pet => {
    const matchesSpecies = selectedSpecies === 'all' || pet.speciesCode === selectedSpecies;
    const matchesSize = selectedSize === 'all' || pet.size === selectedSize;
    const matchesSearch =
      searchQuery === '' ||
      pet.name.toLowerCase().includes(searchQuery) ||
      pet.description.toLowerCase().includes(searchQuery);

    return matchesSpecies && matchesSize && matchesSearch;
  });

  renderPets(filteredPets);
}

// Додаткова клієнтська валідація віку тварини (0..50 років) при введенні
ageInput.addEventListener('input', () => {
  if (ageInput.value === '') {
    ageInput.setCustomValidity('');
    return;
  }

  const ageValue = Number(ageInput.value);
  if (Number.isNaN(ageValue) || ageValue < 0) {
    ageInput.setCustomValidity('Вік тварини не може бути від’ємним.');
  } else if (ageValue > 50) {
    ageInput.setCustomValidity('Вкажіть реалістичний вік тварини (не більше 50 років).');
  } else {
    ageInput.setCustomValidity('');
  }
});

// Обробка надсилання форми додавання нової тварини без перезавантаження сторінки
addPetForm.addEventListener('submit', event => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const speciesCode = speciesInput.value;
  const ageYears = Number(ageInput.value);
  const size = sizeInput.value;
  const customDescription = descInput.value.trim();

  const newPet = {
    name,
    species: SPECIES_LABELS[speciesCode],
    speciesCode,
    size,
    sizeLabel: SIZE_LABELS[size],
    ageYears,
    image: `assets/img/${speciesCode}-placeholder.jpg`,
    alt: `${SPECIES_LABELS[speciesCode]} — ${name}`,
    description: customDescription || 'Новий улюбленець у каталозі.'
  };

  pets.push(newPet);
  applyFilters();
  addPetForm.reset();
});

// Подія change на селекті виду тварини: миттєво фільтрує список за видом
speciesFilterSelect.addEventListener('change', () => {
  applyFilters();
});

// Додаткова фільтрація за розміром, пошуком та сабмітом форми фільтрів без перезавантаження
sizeFilterSelect.addEventListener('change', () => {
  applyFilters();
});

searchFilterInput.addEventListener('input', () => {
  applyFilters();
});

filterForm.addEventListener('submit', event => {
  event.preventDefault();
  applyFilters();
});

// Первинний рендер списку тварин при завантаженні сторінки
renderPets(pets);