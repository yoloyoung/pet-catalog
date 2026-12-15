// Перевірка підключення скрипта
console.log('js/app.js підключено');

// Дані каталогу тварин (Варіант №12: name, species, ageYears)
const pets = [
  { name: 'Барсік (Мейн-кун)', species: 'Кіт', ageYears: 2.5 },
  { name: 'Рекс (Вельш-коргі)', species: 'Собака', ageYears: 1 },
  { name: 'Неон блакитний', species: 'Акваріумна риба', ageYears: 0.5 },
  { name: 'Півник (Бійцівська рибка)', species: 'Акваріумна риба', ageYears: 1.5 }
];

// Переводить вік тварини з років у місяці
const ageInMonths = years => Math.round(years * 12);

// Класифікує тварину за віком («молода» або «доросла»)
const classifyAge = ageYears => (ageYears < 1.5 ? 'молода' : 'доросла');

// Виводить у консоль тварин певного виду та підсумок по каталогу
function printPetsBySpecies(petsList, targetSpecies) {
  let matchedCount = 0;

  console.log(`--- Тварини виду: "${targetSpecies}" ---`);

  for (const pet of petsList) {
    if (pet.species === targetSpecies) {
      matchedCount++;
      const ageLabel = classifyAge(pet.ageYears);
      const months = ageInMonths(pet.ageYears);

      console.log(
        `${matchedCount}. ${pet.name} — вік: ${pet.ageYears} р. (${months} міс.), категорія: ${ageLabel}`
      );
    }
  }

  console.log(`Знайдено тварин виду "${targetSpecies}": ${matchedCount} із ${petsList.length}`);
}

// Виводить повний список тварин із віковою класифікацією
function printAllPetsSummary(petsList) {
  console.log('--- Увесь каталог тварин ---');

  for (const pet of petsList) {
    let ageCategory;
    if (pet.ageYears < 1.5) {
      ageCategory = 'молода';
    } else {
      ageCategory = 'доросла';
    }

    console.log(
      `${pet.name} (${pet.species}) — ${ageCategory}, вік у місяцях: ${ageInMonths(pet.ageYears)}`
    );
  }
}

// Запуск функцій та перевірка роботи на реальних даних
printPetsBySpecies(pets, 'Акваріумна риба');
printAllPetsSummary(pets);
console.log('Перевірка стрілкової функції ageInMonths(2.5):', ageInMonths(2.5), 'міс.');