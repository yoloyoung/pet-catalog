// Практична робота №11 (Варіант №12): локальні сховища даних (localStorage + IndexedDB).
// Зберігає тварин (id, name, species, photoUrl/image, notes/description тощо) між
// перезавантаженнями сторінки та виконує одноразову міграцію з localStorage в IndexedDB.

const DOG_API_URL = 'https://dog.ceo/api/breeds/image/random';

// Налаштування localStorage та IndexedDB
const LS_PETS_KEY = 'petCatalogItems';
const LS_MIGRATED_KEY = 'petCatalogMigrated';
const DB_NAME = 'PetCatalogDB';
const DB_VERSION = 1;
const STORE_NAME = 'pets';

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

// Початкові дані каталогу на випадок першого чистого запуску
const DEFAULT_PETS = [
  {
    id: 1,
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
    id: 2,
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
    id: 3,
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
    id: 4,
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

// --- Робота з localStorage (синхронно, з JSON.stringify/parse та try/catch) ---

// Зберігає масив тварин у localStorage у вигляді JSON-рядка
function saveToLocalStorage(items) {
  try {
    localStorage.setItem(LS_PETS_KEY, JSON.stringify(items));
  } catch (error) {
    console.error('Не вдалося зберегти дані в localStorage:', error);
  }
}

// Зчитує масив тварин із localStorage з безпечним розбором JSON
function loadFromLocalStorage() {
  try {
    const raw = localStorage.getItem(LS_PETS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Пошкоджені дані в localStorage:', error);
    return [];
  }
}

// --- Робота з IndexedDB (асинхронно, Promise + async/await) ---

// Відкриває базу даних PetCatalogDB та створює object store "pets" із keyPath: "id"
function openDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('Ваш браузер не підтримує IndexedDB.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = event => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Додає або оновлює запис про тварину у сховищі "pets" (метод put)
async function addItemToDB(pet) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(pet);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

// Повертає всі записи про тварин зі сховища "pets"
async function getAllItemsFromDB() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => {
      db.close();
      resolve(request.result);
    };
    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

// Видаляє запис про тварину зі сховища "pets" за її id
async function deleteItemFromDB(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

// Компонент картки тварини (Варіант №12): props, локальне «Обране» та кнопка «Видалити»
const PetCard = {
  props: {
    id: { type: Number, required: true },
    name: { type: String, required: true },
    species: { type: String, required: true },
    speciesCode: { type: String, required: true },
    ageYears: { type: Number, required: true },
    size: { type: String, default: 'medium' },
    sizeLabel: { type: String, default: 'Середній' },
    image: { type: String, required: true },
    alt: { type: String, required: true },
    description: { type: String, default: '' }
  },
  emits: ['delete'],
  data() {
    return {
      isFavorite: false
    };
  },
  computed: {
    ageInMonths() {
      return Math.round(this.ageYears * 12);
    },
    ageCategory() {
      return this.ageYears < 1.5 ? 'молода' : 'доросла';
    },
    isYoung() {
      return this.ageYears < 1.5;
    }
  },
  methods: {
    toggleFavorite() {
      this.isFavorite = !this.isFavorite;
    },
    onDelete() {
      this.$emit('delete', this.id);
    }
  },
  template: `
    <article
      class="card"
      :class="[isYoung ? 'young' : 'adult', { 'is-favorite': isFavorite }]"
      :data-species="speciesCode"
      :data-size="size"
      @click="toggleFavorite"
      title="Натисніть, щоб додати в обране або прибрати"
    >
      <div class="pet-media">
        <img class="pet-avatar" :src="image" :alt="alt">
      </div>
      <div class="card-meta">
        <p class="pet-species">{{ species }}</p>
        <span class="badge" :class="'badge--' + size">{{ sizeLabel }}</span>
      </div>
      <p class="favorite-tag" :class="{ 'favorite-tag--active': isFavorite }">
        {{ isFavorite ? '★ В обраному' : '☆ Додати в обране' }}
      </p>
      <h3>{{ name }}</h3>
      <p class="pet-desc">
        {{ description }} Вік: {{ ageYears }} р. ({{ ageInMonths }} міс., {{ ageCategory }}).
      </p>
      <div class="card-actions">
        <button type="button" class="btn-delete" @click.stop="onDelete">
          Видалити
        </button>
      </div>
    </article>
  `
};

// Кореневий застосунок Vue 3
const { createApp } = Vue;

createApp({
  components: {
    PetCard
  },
  data() {
    return {
      pets: [],
      storageError: '',
      newPetForm: {
        name: '',
        speciesCode: '',
        ageYears: '',
        size: 'medium',
        photoUrl: '',
        description: ''
      },
      filters: {
        search: '',
        species: 'all',
        size: 'all'
      },
      apiLoading: false,
      apiError: '',
      currentApiDog: null,
      apiDogAdded: false
    };
  },
  computed: {
    filteredPets() {
      const searchQuery = this.filters.search.toLowerCase();

      return this.pets.filter(pet => {
        const matchesSpecies =
          this.filters.species === 'all' || pet.speciesCode === this.filters.species;
        const matchesSize =
          this.filters.size === 'all' || pet.size === this.filters.size;
        const matchesSearch =
          searchQuery === '' ||
          pet.name.toLowerCase().includes(searchQuery) ||
          pet.description.toLowerCase().includes(searchQuery);

        return matchesSpecies && matchesSize && matchesSearch;
      });
    }
  },
  methods: {
    // Ініціалізує дані: виконує одноразову міграцію з localStorage в IndexedDB
    // або завантажує початкові дані, якщо обидва сховища порожні.
    async initStorage() {
      try {
        let items = await getAllItemsFromDB();
        const isMigrated = localStorage.getItem(LS_MIGRATED_KEY) === 'true';

        if (items.length === 0 && !isMigrated) {
          const lsItems = loadFromLocalStorage();
          const seedItems = lsItems.length > 0 ? lsItems : DEFAULT_PETS;

          for (const item of seedItems) {
            await addItemToDB(item);
          }

          localStorage.setItem(LS_MIGRATED_KEY, 'true');
          items = await getAllItemsFromDB();
        }

        this.pets = items;
        saveToLocalStorage(this.pets);
      } catch (error) {
        console.error('Помилка роботи з IndexedDB:', error);
        this.storageError =
          'Локальна база даних IndexedDB недоступна. Використовується резервне збереження в localStorage.';
        const lsItems = loadFromLocalStorage();
        this.pets = lsItems.length > 0 ? lsItems : [...DEFAULT_PETS];
      }
    },

    validateAgeInput(event) {
      const input = event.target;
      if (input.value === '') {
        input.setCustomValidity('');
        return;
      }

      const ageValue = Number(input.value);
      if (Number.isNaN(ageValue) || ageValue < 0) {
        input.setCustomValidity('Вік тварини не може бути від’ємним.');
      } else if (ageValue > 50) {
        input.setCustomValidity('Вкажіть реалістичний вік тварини (не більше 50 років).');
      } else {
        input.setCustomValidity('');
      }
    },

    // Додавання нової тварини з форми у сховище IndexedDB та localStorage
    async addPet() {
      const speciesCode = this.newPetForm.speciesCode;
      const size = this.newPetForm.size;
      const newPet = {
        id: Date.now(),
        name: this.newPetForm.name,
        species: SPECIES_LABELS[speciesCode],
        speciesCode,
        size,
        sizeLabel: SIZE_LABELS[size],
        ageYears: Number(this.newPetForm.ageYears),
        image: this.newPetForm.photoUrl || `assets/img/${speciesCode}-placeholder.jpg`,
        alt: `${SPECIES_LABELS[speciesCode]} — ${this.newPetForm.name}`,
        description: this.newPetForm.description || 'Новий улюбленець у каталозі.'
      };

      try {
        await addItemToDB(newPet);
        this.pets = await getAllItemsFromDB();
      } catch (error) {
        console.error('Помилка додавання в IndexedDB:', error);
        this.pets.push(newPet);
      }

      saveToLocalStorage(this.pets);

      this.newPetForm = {
        name: '',
        speciesCode: '',
        ageYears: '',
        size: 'medium',
        photoUrl: '',
        description: ''
      };
    },

    // Видалення тварини за id з IndexedDB, localStorage та інтерфейсу
    async deletePet(id) {
      try {
        await deleteItemFromDB(id);
        this.pets = await getAllItemsFromDB();
      } catch (error) {
        console.error('Помилка видалення з IndexedDB:', error);
        this.pets = this.pets.filter(pet => pet.id !== id);
      }

      saveToLocalStorage(this.pets);
    },

    resetFilters() {
      this.filters = {
        search: '',
        species: 'all',
        size: 'all'
      };
    },

    extractBreedFromUrl(imageUrl) {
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
        // Ігноруємо помилку розбору URL
      }
      return 'Випадковий собака';
    },

    async loadRandomDog() {
      this.apiLoading = true;
      this.apiError = '';
      this.apiDogAdded = false;

      try {
        const response = await fetch(DOG_API_URL);
        if (!response.ok) {
          throw new Error(`HTTP помилка: ${response.status}`);
        }

        const data = await response.json();
        if (data.status !== 'success' || typeof data.message !== 'string') {
          throw new Error(`API повернув некоректний статус: ${data.status}`);
        }

        const breed = this.extractBreedFromUrl(data.message);
        const randomAge = Number((Math.random() * 6 + 0.5).toFixed(1));
        const sizeOptions = ['small', 'medium', 'large'];
        const randomSize = sizeOptions[Math.floor(Math.random() * sizeOptions.length)];

        this.currentApiDog = {
          breed,
          name: `${breed} (Гість із API)`,
          species: SPECIES_LABELS.dog,
          speciesCode: 'dog',
          size: randomSize,
          sizeLabel: SIZE_LABELS[randomSize],
          ageYears: randomAge,
          image: data.message,
          alt: `Собака породи ${breed}`,
          description: 'Знайдений через зовнішній сервіс Dog CEO API.'
        };
      } catch (error) {
        this.currentApiDog = null;
        this.apiError =
          'Не вдалося завантажити фото собаки. Перевірте підключення до інтернету та натисніть «Оновити».';
        console.error('Помилка під час запиту до Dog CEO API:', error);
      } finally {
        this.apiLoading = false;
      }
    },

    // Додавання собаки з Dog CEO API у каталог із збереженням в IndexedDB
    async addApiDogToCatalog() {
      if (!this.currentApiDog || this.apiDogAdded) return;

      const petFromApi = {
        id: Date.now(),
        ...this.currentApiDog
      };

      try {
        await addItemToDB(petFromApi);
        this.pets = await getAllItemsFromDB();
      } catch (error) {
        console.error('Помилка додавання собаки з API в IndexedDB:', error);
        this.pets.push(petFromApi);
      }

      saveToLocalStorage(this.pets);
      this.apiDogAdded = true;
    }
  },
  async mounted() {
    await this.initStorage();
    this.loadRandomDog();
  }
}).mount('#app');