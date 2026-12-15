// Перевірка підключення скрипта
console.log('js/app.js підключено (Практична робота №9)');

// URL публічного API для отримання випадкового фото собаки (Варіант №12)
const DOG_API_URL = 'https://dog.ceo/api/breeds/image/random';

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

// Елементи DOM для віджета Dog CEO API
const apiLoadingEl = document.querySelector('#api-loading');
const apiErrorEl = document.querySelector('#api-error');
const dogApiCardEl = document.querySelector('#dog-api-card');
const refreshDogBtn = document.querySelector('#refresh-dog-btn');
const addApiDogBtn = document.querySelector('#add-api-dog-btn');

// Зберігає останній завантажений об'єкт собаки з API
let currentApiDog = null;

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

    const isYoung = pet.ageYears < 1.5;
    card.classList.add(isYoung ? 'young' : 'adult');

    const media = document.createElement('div');
    media.classList.add('pet-media');

    const img = document.createElement('img');
    img.classList.add('pet-avatar');
    img.src = pet.image;
    img.alt = pet.alt;
    media.append(img);

    const meta = document.createElement('div');
    meta.classList.add('card-meta');

    const speciesText = document.createElement('p');
    speciesText.classList.add('pet-species');
    speciesText.textContent = pet.species;

    const badge = document.createElement('span');
    badge.classList.add('badge', `badge--${pet.size}`);
    badge.textContent = pet.sizeLabel;

    meta.append(speciesText, badge);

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

// Відображає або приховує стан завантаження під час запиту до API
function setApiLoading(isLoading) {
  apiLoadingEl.hidden = !isLoading;
  refreshDogBtn.disabled = isLoading;
  if (isLoading) {
    addApiDogBtn.disabled = true;
  }
}

// Виводить зрозуміле повідомлення про помилку користувачу
function showApiError(message) {
  apiErrorEl.textContent = message;
  apiErrorEl.hidden = false;
}

// Приховує повідомлення про помилку перед новим запитом
function clearApiError() {
  apiErrorEl.textContent = '';
  apiErrorEl.hidden = true;
}

// Витягує читабельну назву породи з URL зображення Dog CEO (наприклад, .../breeds/hound-afghan/...)
function extractBreedFromUrl(imageUrl) {
  try {
    const parts = new URL(imageUrl).pathname.split('/');
    const breedsIndex = parts.indexOf('breeds');
    if (breedsIndex !== -1 && parts[breedsIndex + 1]) {
      return parts[breedsIndex + 1]
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    }
  } catch {
    // Ігноруємо помилку розбору URL і повертаємо стандартну назву
  }
  return 'Випадковий собака';
}

// Відображає прев'ю отриманого собаки в бічній панелі
function renderApiDogPreview(dogData) {
  dogApiCardEl.innerHTML = '';

  const media = document.createElement('div');
  media.classList.add('pet-media');

  const img = document.createElement('img');
  img.classList.add('pet-avatar');
  img.src = dogData.image;
  img.alt = dogData.alt;
  media.append(img);

  const caption = document.createElement('p');
  caption.classList.add('api-caption');
  caption.textContent = `Порода: ${dogData.breed}`;

  dogApiCardEl.append(media, caption);
}

// Завантажує випадкове фото собаки з публічного API https://dog.ceo/api/breeds/image/random
async function loadRandomDog() {
  setApiLoading(true);
  clearApiError();

  try {
    const response = await fetch(DOG_API_URL);

    if (!response.ok) {
      throw new Error(`HTTP помилка: ${response.status}`);
    }

    const data = await response.json();
    console.log('Відповідь Dog CEO API:', data);

    // Специфічна перевірка для Dog CEO API (може повернути 200 зі status: 'error')
    if (data.status !== 'success' || typeof data.message !== 'string') {
      throw new Error(`API повернув некоректний статус: ${data.status}`);
    }

    const breed = extractBreedFromUrl(data.message);
    currentApiDog = {
      breed,
      name: `${breed} (Гість із API)`,
      species: SPECIES_LABELS.dog,
      speciesCode: 'dog',
      size: 'medium',
      sizeLabel: SIZE_LABELS.medium,
      ageYears: 1.2,
      image: data.message,
      alt: `Собака породи ${breed}`,
      description: 'Знайдений через зовнішній сервіс Dog CEO API.'
    };

    renderApiDogPreview(currentApiDog);
    addApiDogBtn.disabled = false;
  } catch (error) {
    currentApiDog = null;
    dogApiCardEl.innerHTML = '';
    showApiError('Не вдалося завантажити фото собаки. Перевірте підключення до інтернету та натисніть «Оновити».');
    console.error('Помилка під час запиту до Dog CEO API:', error);
  } finally {
    setApiLoading(false);
  }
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

// Повторне завантаження даних із Dog CEO API без перезавантаження сторінки
refreshDogBtn.addEventListener('click', () => {
  loadRandomDog();
});

// Додавання завантаженого з API собаки до загального каталогу з перерендером
addApiDogBtn.addEventListener('click', () => {
  if (!currentApiDog) return;

  pets.push({ ...currentApiDog });
  applyFilters();
  addApiDogBtn.disabled = true;
});

// Подія change на селекті виду тварини: миттєво фільтрує список за видом
speciesFilterSelect.addEventListener('change', () => {
  applyFilters();
});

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

// Первинний рендер локального списку та запит до Dog CEO API при старті
renderPets(pets);
loadRandomDog();