# Games

Эта папка содержит игровые спецификации для текущего Electron registry. Полный источник правды по каталогу: `src/frontend/data/games.ts`.

## Readiness rule

| Группа | Правило |
|---|---|
| `ready` | `resolvedStabilityStatus === "publish"` |
| `development` | всё кроме `publish`: `needs-check`, `prefixed`, `archived`, скрытые или спорные игры |

Сводка по последнему readiness-аудиту: 136 игр, 136 игр, 0 игр. Все registry-игры имеют `docs/games/<id>.md`.

## Форматы документов

- Ручные legacy/spec документы сохраняют исторические разделы вроде `Unity source`, `Core mechanic`, `Polished` и `QA checklist`.
- Новые недостающие документы созданы как `Registry-backed spec`: они фиксируют факты из registry, readiness-аудита и Electron CDP, а продуктовые детали должны расширяться вручную при доработке игры.

## Registry games

### Основы взгляда

| Игра | ID | Документ | Status | Stability | Group |
|---|---|---|---|---|---|
| Что хочет пони? | `pony-wants` | [pony-wants.md](pony-wants.md) | `therapy-ready` | `publish` | `ready` |
| Повтори за пони | `repeat-pony` | [repeat-pony.md](repeat-pony.md) | `therapy-ready` | `publish` | `ready` |
| Примеры в столбик | `column-math` | [column-math.md](column-math.md) | `therapy-ready` | `publish` | `ready` |
| Танцы пони | `pony-dance` | [pony-dance.md](pony-dance.md) | `therapy-ready` | `publish` | `ready` |
| Чистим зубы | `brush-teeth` | [brush-teeth.md](brush-teeth.md) | `therapy-ready` | `publish` | `ready` |
| Покорми пони | `feed-pony` | [feed-pony.md](feed-pony.md) | `therapy-ready` | `publish` | `ready` |
| Аквариум | `aquarium` | [aquarium.md](aquarium.md) | `polished` | `publish` | `ready` |
| Шарики | `balloons` | [balloons.md](balloons.md) | `polished` | `publish` | `ready` |
| Колокольчики | `bells` | [bells.md](bells.md) | `polished` | `publish` | `ready` |
| Дышащий цветок | `breathing-flower` | [breathing-flower.md](breathing-flower.md) | `polished` | `publish` | `ready` |
| Разбуди сову | `wake-owl` | [wake-owl.md](wake-owl.md) | `polished` | `publish` | `ready` |
| Облака | `clouds` | [clouds.md](clouds.md) | `polished` | `publish` | `ready` |
| Листья на ветру | `leaves-wind` | [leaves-wind.md](leaves-wind.md) | `therapy-ready` | `publish` | `ready` |
| Воздушный змей | `kite` | [kite.md](kite.md) | `polished` | `publish` | `ready` |
| Светлячковая поляна | `firefly-meadow` | [firefly-meadow.md](firefly-meadow.md) | `polished` | `publish` | `ready` |
| Поймай свет | `catch-light` | [catch-light.md](catch-light.md) | `polished` | `publish` | `ready` |
| Звёздное небо | `starry-sky` | [starry-sky.md](starry-sky.md) | `polished` | `publish` | `ready` |
| Волшебная пыль | `magic-dust` | [magic-dust.md](magic-dust.md) | `polished` | `publish` | `ready` |
| Галерея света | `light-gallery` | [light-gallery.md](light-gallery.md) | `polished` | `publish` | `ready` |
| Мыльные круги | `soap-circles` | [soap-circles.md](soap-circles.md) | `polished` | `publish` | `ready` |
| Северное сияние | `northern-lights` | [northern-lights.md](northern-lights.md) | `polished` | `publish` | `ready` |
| Солнце и лучи | `sun-rays` | [sun-rays.md](sun-rays.md) | `polished` | `publish` | `ready` |
| Снежинки | `snowflakes` | [snowflakes.md](snowflakes.md) | `polished` | `publish` | `ready` |
| Лунная дорожка | `moon-path` | [moon-path.md](moon-path.md) | `polished` | `publish` | `ready` |
| Маяк | `lighthouse` | [lighthouse.md](lighthouse.md) | `polished` | `publish` | `ready` |
| Песочный сад | `sand-garden` | [sand-garden.md](sand-garden.md) | `polished` | `publish` | `ready` |
| Морские ракушки | `sea-shells` | [sea-shells.md](sea-shells.md) | `polished` | `publish` | `ready` |
| Бумажные фонарики | `paper-lanterns` | [paper-lanterns.md](paper-lanterns.md) | `polished` | `publish` | `ready` |
| Открой дверцу | `open-door` | [open-door.md](open-door.md) | `polished` | `publish` | `ready` |
| Домик | `warm-window` | [warm-window.md](warm-window.md) | `polished` | `publish` | `ready` |
| Костёр | `warm-fire` | [warm-fire.md](warm-fire.md) | `polished` | `publish` | `ready` |
| Большие карточки | `big-cards` | [big-cards.md](big-cards.md) | `therapy-ready` | `publish` | `ready` |
| Цветной круг | `color-circle` | [color-circle.md](color-circle.md) | `therapy-ready` | `publish` | `ready` |
| Покорми зверька | `feed-animal` | [feed-animal.md](feed-animal.md) | `therapy-ready` | `publish` | `ready` |
| Бабочки | `butterfly` | [butterfly.md](butterfly.md) | `polished` | `publish` | `ready` |
| Цветы | `flowers` | [flowers.md](flowers.md) | `therapy-ready` | `publish` | `ready` |
| Пузыри | `bubble-pop` | [bubble-pop.md](bubble-pop.md) | `therapy-ready` | `publish` | `ready` |
| Утки | `ducks` | [ducks.md](ducks.md) | `therapy-ready` | `publish` | `ready` |
| Рыбки | `fishes` | [fishes.md](fishes.md) | `therapy-ready` | `publish` | `ready` |
| Медузы | `jellyfish` | [jellyfish.md](jellyfish.md) | `therapy-ready` | `publish` | `ready` |
| Жаба | `frog` | [frog.md](frog.md) | `polished` | `publish` | `ready` |

### Поиск и внимание

| Игра | ID | Документ | Status | Stability | Group |
|---|---|---|---|---|---|
| Прятки | `hide-and-seek` | [hide-and-seek.md](hide-and-seek.md) | `polished` | `publish` | `ready` |
| Кто спрятался? | `who-hiding` | [who-hiding.md](who-hiding.md) | `therapy-ready` | `publish` | `ready` |
| Найди цвет | `find-color` | [find-color.md](find-color.md) | `polished` | `publish` | `ready` |
| Найди форму | `find-shape` | [find-shape.md](find-shape.md) | `therapy-ready` | `publish` | `ready` |
| Где такой же? | `match-same` | [match-same.md](match-same.md) | `polished` | `publish` | `ready` |
| Что пропало? | `what-missing` | [what-missing.md](what-missing.md) | `therapy-ready` | `publish` | `ready` |
| Следуй за подсказкой | `follow-cue` | [follow-cue.md](follow-cue.md) | `therapy-ready` | `publish` | `ready` |
| Найди букву | `find-letter` | [find-letter.md](find-letter.md) | `therapy-ready` | `publish` | `ready` |
| Тень и предмет | `shadow-match` | [shadow-match.md](shadow-match.md) | `therapy-ready` | `publish` | `ready` |
| Где звук? | `sound-source` | [sound-source.md](sound-source.md) | `therapy-ready` | `publish` | `ready` |
| Что лишнее? | `odd-one-out` | [odd-one-out.md](odd-one-out.md) | `therapy-ready` | `publish` | `ready` |
| Найди эмоцию | `find-emotion` | [find-emotion.md](find-emotion.md) | `therapy-ready` | `publish` | `ready` |
| Охота на буквы | `letter-hunt` | [letter-hunt.md](letter-hunt.md) | `therapy-ready` | `publish` | `ready` |
| Найди животное | `find-animal` | [find-animal.md](find-animal.md) | `therapy-ready` | `publish` | `ready` |
| Пары | `memory-cards` | [memory-cards.md](memory-cards.md) | `therapy-ready` | `publish` | `ready` |
| Лабиринт взгляда-указателя | `gaze-maze` | [gaze-maze.md](gaze-maze.md) | `therapy-ready` | `publish` | `ready` |

### Последовательности

| Игра | ID | Документ | Status | Stability | Group |
|---|---|---|---|---|---|
| Собери робота | `build-robot` | [build-robot.md](build-robot.md) | `therapy-ready` | `publish` | `ready` |
| Пирамидка | `pyramid` | [pyramid.md](pyramid.md) | `polished` | `publish` | `ready` |
| Одень персонажа | `dress-character` | [dress-character.md](dress-character.md) | `therapy-ready` | `publish` | `ready` |
| Поезд | `train-sequence` | [train-sequence.md](train-sequence.md) | `polished` | `publish` | `ready` |
| Бутерброд | `sandwich` | [sandwich.md](sandwich.md) | `therapy-ready` | `publish` | `ready` |
| Паттерны | `patterns` | [patterns.md](patterns.md) | `polished` | `publish` | `ready` |
| Цветовой узор | `color-pattern` | [color-pattern.md](color-pattern.md) | `therapy-ready` | `publish` | `ready` |
| Утро-день-вечер | `day-routine` | [day-routine.md](day-routine.md) | `therapy-ready` | `publish` | `ready` |
| История из 3 кадров | `three-frame-story` | [three-frame-story.md](three-frame-story.md) | `therapy-ready` | `publish` | `ready` |
| Сначала-потом | `first-then` | [first-then.md](first-then.md) | `therapy-ready` | `publish` | `ready` |
| Музыкальная дорожка | `musical-path` | [musical-path.md](musical-path.md) | `therapy-ready` | `publish` | `ready` |
| Мозаика | `mosaic` | [mosaic.md](mosaic.md) | `therapy-ready` | `publish` | `ready` |
| Танец фигур | `shape-dance` | [shape-dance.md](shape-dance.md) | `therapy-ready` | `publish` | `ready` |
| Рецепт супа | `soup-recipe` | [soup-recipe.md](soup-recipe.md) | `therapy-ready` | `publish` | `ready` |
| Комикс | `comic-strip` | [comic-strip.md](comic-strip.md) | `therapy-ready` | `publish` | `ready` |
| Расписание | `schedule` | [schedule.md](schedule.md) | `therapy-ready` | `publish` | `ready` |
| Строим мост | `build-bridge` | [build-bridge.md](build-bridge.md) | `therapy-ready` | `publish` | `ready` |
| Сортировка по полкам | `shelf-sorting` | [shelf-sorting.md](shelf-sorting.md) | `therapy-ready` | `publish` | `ready` |
| Оркестр | `orchestra` | [orchestra.md](orchestra.md) | `therapy-ready` | `needs-check` | `development` |

### Слова и AAC

| Игра | ID | Документ | Status | Stability | Group |
|---|---|---|---|---|---|
| Выбери эмоцию | `choose-emotion` | [choose-emotion.md](choose-emotion.md) | `therapy-ready` | `publish` | `ready` |
| Выбери картинку | `choose-picture` | [choose-picture.md](choose-picture.md) | `polished` | `publish` | `ready` |
| Съедобное | `eat-or-not-eat` | [eat-or-not-eat.md](eat-or-not-eat.md) | `polished` | `publish` | `ready` |
| Категории слов | `word-categories` | [word-categories.md](word-categories.md) | `therapy-ready` | `publish` | `ready` |
| Да / нет | `yes-no` | [yes-no.md](yes-no.md) | `polished` | `publish` | `ready` |
| Я хочу... | `i-want` | [i-want.md](i-want.md) | `therapy-ready` | `publish` | `ready` |
| Хочу / не хочу | `want-dont-want` | [want-dont-want.md](want-dont-want.md) | `therapy-ready` | `publish` | `ready` |
| Предмет + действие | `object-action` | [object-action.md](object-action.md) | `therapy-ready` | `publish` | `ready` |
| Где предмет? | `where-object` | [where-object.md](where-object.md) | `therapy-ready` | `publish` | `ready` |
| Большой / маленький | `big-small` | [big-small.md](big-small.md) | `therapy-ready` | `publish` | `ready` |
| Один / много | `one-many` | [one-many.md](one-many.md) | `therapy-ready` | `publish` | `ready` |
| Кто это? | `who-is-this` | [who-is-this.md](who-is-this.md) | `therapy-ready` | `publish` | `ready` |
| Противоположности | `opposites` | [opposites.md](opposites.md) | `therapy-ready` | `publish` | `ready` |
| Что сначала? | `what-first` | [what-first.md](what-first.md) | `therapy-ready` | `publish` | `ready` |
| Мини-диалог | `mini-dialog` | [mini-dialog.md](mini-dialog.md) | `therapy-ready` | `publish` | `ready` |
| Социальные фразы | `social-phrases` | [social-phrases.md](social-phrases.md) | `therapy-ready` | `publish` | `ready` |
| Печать слов | `type-word` | [type-word.md](type-word.md) | `polished` | `publish` | `ready` |

### Счёт и математика

| Игра | ID | Документ | Status | Stability | Group |
|---|---|---|---|---|---|
| Найди цифру | `find-digit` | [find-digit.md](find-digit.md) | `therapy-ready` | `publish` | `ready` |
| Логические пары | `logic-pairs` | [logic-pairs.md](logic-pairs.md) | `therapy-ready` | `publish` | `ready` |
| Часы | `clock` | [clock.md](clock.md) | `therapy-ready` | `publish` | `ready` |
| Календарь | `calendar` | [calendar.md](calendar.md) | `therapy-ready` | `publish` | `ready` |
| Счёт | `count-items` | [count-items.md](count-items.md) | `polished` | `publish` | `ready` |
| Сложи монетки | `coin-counting` | [coin-counting.md](coin-counting.md) | `therapy-ready` | `publish` | `ready` |
| Доли пиццы | `pizza-fractions` | [pizza-fractions.md](pizza-fractions.md) | `therapy-ready` | `publish` | `ready` |
| Больше / меньше | `greater-less` | [greater-less.md](greater-less.md) | `polished` | `publish` | `ready` |
| Весы | `scales` | [scales.md](scales.md) | `therapy-ready` | `publish` | `ready` |
| Числовая дорожка | `number-line` | [number-line.md](number-line.md) | `therapy-ready` | `publish` | `ready` |
| Сортировка чисел | `number-sorting` | [number-sorting.md](number-sorting.md) | `therapy-ready` | `publish` | `ready` |
| Судоку 2x2 | `sudoku-2x2` | [sudoku-2x2.md](sudoku-2x2.md) | `therapy-ready` | `publish` | `ready` |
| Линии и углы | `lines-angles` | [lines-angles.md](lines-angles.md) | `therapy-ready` | `publish` | `ready` |
| Простые графики | `simple-graphs` | [simple-graphs.md](simple-graphs.md) | `therapy-ready` | `publish` | `ready` |
| Состав числа | `number-bonds` | [number-bonds.md](number-bonds.md) | `therapy-ready` | `publish` | `ready` |
| Магазин | `shop` | [shop.md](shop.md) | `therapy-ready` | `publish` | `ready` |
| Координаты | `coordinates` | [coordinates.md](coordinates.md) | `therapy-ready` | `publish` | `ready` |
| Формы | `shapes` | [shapes.md](shapes.md) | `polished` | `publish` | `ready` |
| Цвет + форма | `color-shape` | [color-shape.md](color-shape.md) | `therapy-ready` | `publish` | `ready` |
| Математика. Операции | `math-actions` | [math-actions.md](math-actions.md) | `polished` | `publish` | `ready` |

### Головоломки

| Игра | ID | Документ | Status | Stability | Group |
|---|---|---|---|---|---|
| Сапёр | `minesweeper-safe` | [minesweeper-safe.md](minesweeper-safe.md) | `therapy-ready` | `publish` | `ready` |
| Домино | `domino-matching` | [domino-matching.md](domino-matching.md) | `therapy-ready` | `publish` | `ready` |
| 2048 | `number-2048` | [number-2048.md](number-2048.md) | `therapy-ready` | `publish` | `ready` |
| Пятнашки 3×3 | `sliding-puzzle` | [sliding-puzzle.md](sliding-puzzle.md) | `therapy-ready` | `publish` | `ready` |
| Уно-подобное | `uno-like` | [uno-like.md](uno-like.md) | `therapy-ready` | `publish` | `ready` |
| Тетрис | `step-tetris` | [step-tetris.md](step-tetris.md) | `therapy-ready` | `publish` | `ready` |
| Сокобан крупный | `sokoban-large` | [sokoban-large.md](sokoban-large.md) | `therapy-ready` | `publish` | `ready` |
| Крестики-нолики | `tic-tac-toe` | [tic-tac-toe.md](tic-tac-toe.md) | `polished` | `publish` | `ready` |
| 4 в ряд | `connect-four` | [connect-four.md](connect-four.md) | `polished` | `publish` | `ready` |
| Реверси light | `reversi-light` | [reversi-light.md](reversi-light.md) | `therapy-ready` | `publish` | `ready` |
| Lines 5 | `lines-five` | [lines-five.md](lines-five.md) | `therapy-ready` | `publish` | `ready` |
| Шашки light | `checkers-light` | [checkers-light.md](checkers-light.md) | `therapy-ready` | `publish` | `ready` |
| Chess mini | `chess-mini` | [chess-mini.md](chess-mini.md) | `therapy-ready` | `publish` | `ready` |
| Морской бой light | `battleship-light` | [battleship-light.md](battleship-light.md) | `therapy-ready` | `publish` | `ready` |
| Понг пошаговый | `step-pong` | [step-pong.md](step-pong.md) | `therapy-ready` | `publish` | `ready` |
| Змейка | `route-snake` | [route-snake.md](route-snake.md) | `therapy-ready` | `publish` | `ready` |

### Непрерывное управление

| Игра | ID | Документ | Status | Stability | Group |
|---|---|---|---|---|---|
| Курсор-магнит | `cursor-magnet` | [cursor-magnet.md](cursor-magnet.md) | `therapy-ready` | `publish` | `ready` |
| Лодочка | `boat` | [boat.md](boat.md) | `therapy-ready` | `publish` | `ready` |
| Змейка gaze-follow | `gaze-follow-snake` | [gaze-follow-snake.md](gaze-follow-snake.md) | `therapy-ready` | `publish` | `ready` |
| Теннис | `table-tennis` | [table-tennis.md](table-tennis.md) | `polished` | `publish` | `ready` |
| Машинка на дороге | `road-car` | [road-car.md](road-car.md) | `therapy-ready` | `publish` | `ready` |
| Планер | `glider` | [glider.md](glider.md) | `therapy-ready` | `publish` | `ready` |
| Рисование линией | `line-drawing` | [line-drawing.md](line-drawing.md) | `therapy-ready` | `publish` | `ready` |
| Рельсы | `rails` | [rails.md](rails.md) | `therapy-ready` | `publish` | `ready` |
| Балансир | `balancer` | [balancer.md](balancer.md) | `therapy-ready` | `publish` | `ready` |
| Снежная тропа | `snow-trail` | [snow-trail.md](snow-trail.md) | `therapy-ready` | `publish` | `ready` |
| Робот-пылесос | `robot-vacuum` | [robot-vacuum.md](robot-vacuum.md) | `therapy-ready` | `publish` | `ready` |
| Садовая лейка | `garden-watering` | [garden-watering.md](garden-watering.md) | `therapy-ready` | `publish` | `ready` |
| Космическая орбита | `space-orbit` | [space-orbit.md](space-orbit.md) | `therapy-ready` | `publish` | `ready` |

## Legacy / excluded docs

- [bubbles.md](bubbles.md) — legacy-документ для исключённой игры `Бульк`; игра не входит в текущий registry.

## Проверки

Обновить coverage после изменений registry:

```bash
npm run audit:readiness -- --output=docs/tests/2026-06-16/readiness-audit.json
```

Визуальный Electron CDP/PNG protocol описан в `docs/tests/2026-06-16/visual-audit-protocol.md`.
