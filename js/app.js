// Практична робота №13 (Варіант №12): SPA та клієнтська маршрутизація (hash-based).
// Зберігає всі можливості ПР 6–12 (Vue 3, Dog CEO API, localStorage/IndexedDB, Canvas-анімація).

const LOCAL_RANDOM_PET_URL = '/api/pets/random';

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

// Захист від XSS та небезпечних схем у photoUrl (Практична робота №15, Варіант №12)
function isSafeImageUrl(url) {
  if (!url) return false;
  const trimmed = String(url).trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/')
  );
}

// Екранування HTML (для випадків ручного формування рядків поза Vue)
function escapeHtml(str) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(str).replace(/[&<>"']/g, ch => map[ch]);
}

// Локальна SVG-заглушка замість відсутніх .jpg файлів (прибирає 404 у консолі)
function getPlaceholderImage(speciesCode) {
  const config = {
    cat: { bg: '#fef3c7', label: 'Кіт' },
    dog: { bg: '#dbeafe', label: 'Собака' },
    fish: { bg: '#cffafe', label: 'Рибка' }
  };
  const { bg, label } = config[speciesCode] || { bg: '#e5e7eb', label: 'Тварина' };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="100%" height="100%" fill="${bg}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" fill="#1f2937">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Таблиця маршрутів SPA (Варіант №12): /, /pets/:id, /species/:species
const routes = [
  { path: '/', name: 'home' },
  { path: '/pets/:id', name: 'detail' },
  { path: '/species/:species', name: 'species' }
];

// Зіставляє поточний шлях із таблицею маршрутів та витягує параметри (:id, :species)
function matchRoute(path) {
  const pathParts = path.split('/').filter(Boolean);

  for (const route of routes) {
    const routeParts = route.path.split('/').filter(Boolean);
    if (routeParts.length !== pathParts.length) continue;

    const params = {};
    const isMatch = routeParts.every((part, i) => {
      if (part.startsWith(':')) {
        params[part.slice(1)] = decodeURIComponent(pathParts[i]);
        return true;
      }
      return part === pathParts[i];
    });

    if (isMatch) {
      return { name: route.name, params };
    }
  }

  return null; // маршрут не знайдено (404)
}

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
    image: getPlaceholderImage('cat'),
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
    image: getPlaceholderImage('dog'),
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
    image: getPlaceholderImage('fish'),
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

// --- Робота з localStorage ---

function saveToLocalStorage(items) {
  try {
    localStorage.setItem(LS_PETS_KEY, JSON.stringify(items));
  } catch (error) {
    console.error('Не вдалося зберегти дані в localStorage:', error);
  }
}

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

// --- Робота з IndexedDB ---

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

// Компонент картки тварини (Варіант №12) з переходом на маршрут /pets/:id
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
        <a :href="'#/pets/' + id" data-link class="btn-detail" @click.stop>
          Детальніше
        </a>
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
      speciesLabels: SPECIES_LABELS,
      currentRoute: 'home',
      routeParams: {},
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
      apiDogAdded: false,
      isAnimating: true,
      animationFrameId: null,
      fishes: []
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
    },
    selectedPet() {
      if (this.currentRoute !== 'detail') return null;
      const targetId = Number(this.routeParams.id);
      return this.pets.find(pet => pet.id === targetId) || null;
    }
  },
  watch: {
    filteredPets(newList) {
      this.syncFishesCount(newList.length);
    }
  },
  methods: {
    // Обробник клієнтського роутингу (hash-based)
    handleRouteChange() {
      const rawHash = location.hash.slice(1) || '/';
      const matched = matchRoute(rawHash);

      if (!matched) {
        this.currentRoute = 'not-found';
        this.routeParams = {};
        return;
      }

      this.currentRoute = matched.name;
      this.routeParams = matched.params;

      if (matched.name === 'species') {
        this.filters.species = matched.params.species;
      } else if (matched.name === 'home') {
        this.filters.species = 'all';
      }

      this.$nextTick(() => {
        if (this.currentRoute === 'home' || this.currentRoute === 'species') {
          this.syncFishesCount(this.filteredPets.length);
          if (this.isAnimating && this.animationFrameId === null) {
            this.drawAquariumFrame();
          }
        }
      });
    },

    // Програмна навігація без перезавантаження сторінки
    navigate(hashPath) {
      if (location.hash !== hashPath) {
        location.hash = hashPath;
      } else {
        this.handleRouteChange();
      }
    },

    onSpeciesSelectChange() {
      if (this.filters.species === 'all') {
        this.navigate('#/');
      } else {
        this.navigate(`#/species/${this.filters.species}`);
      }
    },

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
        image: isSafeImageUrl(this.newPetForm.photoUrl)
          ? this.newPetForm.photoUrl.trim()
          : getPlaceholderImage(speciesCode),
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

    async deletePet(id, redirectHome = false) {
      try {
        await deleteItemFromDB(id);
        this.pets = await getAllItemsFromDB();
      } catch (error) {
        console.error('Помилка видалення з IndexedDB:', error);
        this.pets = this.pets.filter(pet => pet.id !== id);
      }

      saveToLocalStorage(this.pets);

      if (redirectHome) {
        this.navigate('#/');
      }
    },

    resetFilters() {
      this.filters = {
        search: '',
        species: 'all',
        size: 'all'
      };
      this.navigate('#/');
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
        const response = await fetch(LOCAL_RANDOM_PET_URL);
        if (!response.ok) {
          throw new Error(`HTTP помилка: ${response.status}`);
        }

        const pet = await response.json();
        this.currentApiDog = {
          breed: pet.species,
          name: `${pet.name} (Локальний API)`,
          species: pet.species,
          speciesCode: pet.speciesCode,
          size: pet.size,
          sizeLabel: pet.sizeLabel,
          ageYears: pet.ageYears,
          image: pet.image,
          alt: pet.alt,
          description: pet.description
        };
      } catch (error) {
        this.currentApiDog = null;
        this.apiError =
          'Не вдалося завантажити дані з локального сервера. Переконайтеся, що запущено node server.js.';
        console.error('Помилка запиту до /api/pets/random:', error);
      } finally {
        this.apiLoading = false;
      }
    },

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
    },

    // --- Canvas-анімація акваріума (ПР-12) ---

    createFish(canvasWidth, canvasHeight) {
      const palette = ['#f59e0b', '#38bdf8', '#fb7185', '#34d399', '#a78bfa', '#f97316'];
      const dir = Math.random() > 0.5 ? 1 : -1;
      return {
        x: Math.random() * canvasWidth,
        baseY: 28 + Math.random() * (canvasHeight - 56),
        amplitude: 8 + Math.random() * 14,
        frequency: 0.02 + Math.random() * 0.02,
        speed: (0.9 + Math.random() * 1.4) * dir,
        size: 9 + Math.random() * 7,
        phase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)]
      };
    },

    syncFishesCount(targetCount) {
      const canvas = this.$refs.aquariumCanvas;
      if (!canvas) return;

      while (this.fishes.length < targetCount) {
        this.fishes.push(this.createFish(canvas.width, canvas.height));
      }
      if (this.fishes.length > targetCount) {
        this.fishes.length = targetCount;
      }
    },

    drawAquariumFrame() {
      const canvas = this.$refs.aquariumCanvas;
      if (!canvas) {
        this.animationFrameId = null;
        return;
      }

      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const waterGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      waterGrad.addColorStop(0, '#e0f2fe');
      waterGrad.addColorStop(1, '#bae6fd');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (const fish of this.fishes) {
        fish.x += fish.speed;
        const y = fish.baseY + Math.sin(fish.x * fish.frequency + fish.phase) * fish.amplitude;

        if (fish.speed > 0 && fish.x > canvas.width + 25) fish.x = -25;
        if (fish.speed < 0 && fish.x < -25) fish.x = canvas.width + 25;

        ctx.save();
        ctx.translate(fish.x, y);
        if (fish.speed < 0) ctx.scale(-1, 1);

        ctx.fillStyle = fish.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, fish.size * 1.4, fish.size * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(-fish.size * 1.2, 0);
        ctx.lineTo(-fish.size * 2.1, -fish.size * 0.65);
        ctx.lineTo(-fish.size * 2.1, fish.size * 0.65);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(fish.size * 0.75, -fish.size * 0.15, Math.max(1.8, fish.size * 0.16), 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      if (this.isAnimating) {
        this.animationFrameId = requestAnimationFrame(this.drawAquariumFrame);
      } else {
        this.animationFrameId = null;
      }
    },

    toggleAquariumAnimation() {
      this.isAnimating = !this.isAnimating;
      if (this.isAnimating) {
        this.drawAquariumFrame();
      } else if (this.animationFrameId !== null) {
        cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
      }
    },

    // Перехоплення кліків по посиланнях [data-link] для SPA-навігації
    onDocumentClick(event) {
      const link = event.target.closest('a[data-link]');
      if (!link) return;
      event.preventDefault();
      this.navigate(link.getAttribute('href'));
    }
  },
  async mounted() {
    await this.initStorage();
    window.addEventListener('hashchange', this.handleRouteChange);
    document.addEventListener('click', this.onDocumentClick);
    this.handleRouteChange();
    this.loadRandomDog();
  },
  beforeUnmount() {
    window.removeEventListener('hashchange', this.handleRouteChange);
    document.removeEventListener('click', this.onDocumentClick);
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }
}).mount('#app');