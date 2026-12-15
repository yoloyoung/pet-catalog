// Практична робота №10 (Варіант №12): обрано фреймворк Vue 3 (CDN без збірки),
// оскільки він дозволяє підключити реактивність одним скриптом без компіляції JSX
// у браузері та лаконічно описує списки через v-for і обчислювані властивості computed.

const DOG_API_URL = 'https://dog.ceo/api/breeds/image/random';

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

// Компонент картки тварини (Варіант №12): отримує дані через props
// і керує локальним реактивним прапорцем isFavorite при кліку по картці.
// Ручний DOM-рендер renderPets() із практикуму 7 замінено цим декларативним компонентом.
const PetCard = {
  props: {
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
      nextId: 5,
      pets: [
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
      ],
      newPetForm: {
        name: '',
        speciesCode: '',
        ageYears: '',
        size: 'medium',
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
    // Похідний відфільтрований масив тварин (перераховується автоматично)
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
    // Клієнтська валідація віку тварини (0..50 років) при введенні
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

    // Додавання нової тварини з форми в реактивний масив pets
    addPet() {
      const speciesCode = this.newPetForm.speciesCode;
      const size = this.newPetForm.size;

      this.pets.push({
        id: this.nextId++,
        name: this.newPetForm.name,
        species: SPECIES_LABELS[speciesCode],
        speciesCode,
        size,
        sizeLabel: SIZE_LABELS[size],
        ageYears: Number(this.newPetForm.ageYears),
        image: `assets/img/${speciesCode}-placeholder.jpg`,
        alt: `${SPECIES_LABELS[speciesCode]} — ${this.newPetForm.name}`,
        description: this.newPetForm.description || 'Новий улюбленець у каталозі.'
      });

      this.newPetForm = {
        name: '',
        speciesCode: '',
        ageYears: '',
        size: 'medium',
        description: ''
      };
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

    // Асинхронний запит до Dog CEO API (https://dog.ceo/api/breeds/image/random)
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

    addApiDogToCatalog() {
      if (!this.currentApiDog || this.apiDogAdded) return;

      this.pets.push({
        id: this.nextId++,
        ...this.currentApiDog
      });
      this.apiDogAdded = true;
    }
  },
  mounted() {
    this.loadRandomDog();
  }
}).mount('#app');