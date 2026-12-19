// Практична робота №14 (Варіант №12): локальний сервер на Node.js + Express.
// Роздає статичні файли фронтенду та надає локальний REST API для каталогу тварин.

const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Локальні дані каталогу тварин (5+ записів у знайомій структурі)
const petsData = [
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
  },
  {
    id: 5,
    name: 'Золота рибка (Комета)',
    species: 'Акваріумна риба',
    speciesCode: 'fish',
    size: 'medium',
    sizeLabel: 'Середній',
    ageYears: 1.2,
    image: 'assets/img/fish-placeholder.jpg',
    alt: 'Акваріумна золота рибка Комета',
    description: 'Рухлива декоративна рибка, любить просторі акваріуми від 50 л.'
  },
  {
    id: 6,
    name: 'Британський короткошерстий (Луна)',
    species: 'Кіт',
    speciesCode: 'cat',
    size: 'medium',
    sizeLabel: 'Середній',
    ageYears: 2,
    image: 'assets/img/cat-placeholder.jpg',
    alt: 'Британська короткошерста кішка',
    description: 'Спокійна та незалежна кішка з густою плюшевою шерстю.'
  }
];

// Роздача статичних файлів застосунку з кореня проєкту (один origin із API)
app.use(express.static(path.join(__dirname)));

// 1. GET /api/pets — повний список тварин
app.get('/api/pets', (req, res) => {
  res.json(petsData);
});

// 2. GET /api/pets/random — випадкова тварина зі списку (заміна Dog CEO API)
// Важливо: цей маршрут стоїть ВИЩЕ за /api/pets/:id
app.get('/api/pets/random', (req, res) => {
  const randomIndex = Math.floor(Math.random() * petsData.length);
  res.json(petsData[randomIndex]);
});

// 3. GET /api/pets/:id — одна тварина за id або 404
app.get('/api/pets/:id', (req, res) => {
  const pet = petsData.find(item => String(item.id) === req.params.id);
  if (!pet) {
    return res.status(404).json({ error: 'Тварину з таким id не знайдено' });
  }
  res.json(pet);
});

// Обробка невідомих API-маршрутів (404 у форматі JSON)
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API-маршрут не знайдено' });
});

app.listen(PORT, () => {
  console.log(`Сервер запущено на http://localhost:${PORT}`);
});