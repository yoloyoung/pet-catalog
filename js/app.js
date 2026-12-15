// Перевірка підключення скрипта
console.log('js/app.js підключено (Практична робота №7)');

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

// Вибір контейнера списку та підсумкового елемента поза списком
const listContainer = document.querySelector('#pets-list');
const petsCountEl = document.querySelector('#pets-count');

// Крок 2: програмне видалення статичної картки-заглушки з HTML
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

    // Умовний клас за віком (young або adult) згідно з варіантом 12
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

  // Оновлення вмісту вже наявного підсумкового елемента поза списком
  if (petsCountEl) {
    petsCountEl.textContent = `Усього тварин у каталозі: ${petsList.length}`;
  }
}

// Первинний рендер списку тварин при завантаженні сторінки
renderPets(pets);