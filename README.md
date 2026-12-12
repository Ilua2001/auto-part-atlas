# Auto Part Atlas

Исправь две главные проблемы в форме добавления машины:

1. Почини выбор Марки, Модели и Года выпуска:
Сейчас селектор не работает. Сделай удобное модальное окно в 3 шага:

Шаг 1 (Марка): Поиск по списку брендов (добавь популярные: BMW, Mercedes-Benz, Audi, Porsche, Volkswagen, Skoda, Volvo, Land Rover, Lexus, Toyota, Mazda, Honda, Hyundai, Kia, Genesis, Ford, Tesla, Zeekr, Li Auto (Lixiang), Geely, Belgee, Voyah, BYD, Chery, Exeed, Tank, Haval, Hongqi, Avatr, Xiaomi) + кнопка «Выбрать введенное», чтобы вписать любую редкую марку вручную.

Шаг 2 (Модель): Популярные модели выбранного бренда + ручной ввод любой модели.

Шаг 3 (Год): Сетка кнопок с годами от 2026 до 1995 (свежие годы 2020–2026 сверху).
После выбора отображай карточку авто (например, Li Auto L9 • 2024) и сохраняй эти данные в запись.

2. Полностью перерисуй схему кузова (сделай красиво и аккуратно):
Убери текущую кривую картинку. Сделай стильный интерактивный чертеж кроссовера в духе мультимедиа-экрана Li Auto (Lixiang L9 / L7): темный фон, ровные симметричные векторные линии кузова (SVG), узнаваемая светодиодная полоса фар спереди и монофонарь сзади, и яркая неоновая подсветка выбранных деталей.
Разбей схему на 4 крупные вкладки-проекции во всю ширину экрана:

Сбоку: Переключатель «Левый / Правый бок» (зеркалит силуэт). Кликабельные детали: Крыло переднее, Дверь передняя, Дверь задняя, Крыло заднее, Зеркало, Стойка лобового, Порог, Стойки дверей, Под ручками.

Спереди: Бампер передний, Фара левая, Фара правая, Решетка, Капот (вид спереди).

Сверху: Капот целиком, Полоса на капот, Крыша целиком, Полоса на крышу, Панорама/Люк, Крышка багажника.

Сзади: Бампер задний, Крышка багажника, Спойлер, Зона погрузки.

При нажатии на деталь на рисунке она должна ярко подсвечиваться, а снизу должна появляться плашка с её названием. Сохрани работу пресетов (комплектов), чтобы они автоматически подсвечивали нужные детали на этих 4 проекциях.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://auto-part-atlas.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0738414a-1d0b-4621-bd91-1a87fde750b4).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
