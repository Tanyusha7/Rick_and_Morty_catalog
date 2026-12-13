# Notes

## Feature 1

### Prompt

```text
Створи сторінку-каталог з картками персонажів «Рік і Морті».
Дані бери з   Rick and Morty API.
Документація API: Documentation.
Стек: Vite + React, TypeScript і Tailwind CSS.
Готово, коли на сторінці є 20 карток із картинкою і назвою. Поки дані завантажуються, видно індикатор; девсервер запускається і відкривається сторінка з картками.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 1» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.
```

### Plan changes

None

### Plan

#### Rick and Morty character catalog

##### Context

The repo has only `NOTES.md` and one commit. The goal is a single catalog page that loads characters from the public Rick and Morty API and shows them as cards. Done means: 20 cards with an image and a name, a loading indicator while data loads, and the dev server starts and serves the page.

Answers to my questions:
- API: `GET https://rickandmortyapi.com/api/character` (page 1 = 20 characters). Docs: https://rickandmortyapi.com/documentation.
- App lives in the repo root, next to `NOTES.md`.
- Tailwind CSS v4 via `@tailwindcss/vite`.
- UI text in English.

##### Steps

###### 1. NOTES.md first
Add a section `## Feature 1` with subsections `### Prompt` (the prompt, unchanged), `### Plan changes` (in Ukrainian, or `None`) and `### Plan` (this approved plan, every heading moved three levels down: `#` → `####`, `##` → `#####`, `###` → `######`).

###### 2. Scaffold Vite + React + TypeScript in the repo root
- The root is not empty, so run `npm create vite@latest` with the `react-ts` template into a temp folder in the scratchpad, then copy its files into the root. `NOTES.md` and `.git` stay untouched. I will check the create-vite flags for the installed version before running it.
- `npm install`.
- Remove template demo content: `src/App.css`, `src/assets/react.svg`, the counter code in `App.tsx`, the default styles in `src/index.css`.
- `index.html`: title `Rick and Morty Characters`.

###### 3. Add Tailwind CSS v4
- `npm install -D tailwindcss @tailwindcss/vite` (named in the request).
- `vite.config.ts`: add the `tailwindcss()` plugin.
- `src/index.css`: only `@import "tailwindcss";`.

###### 4. App code
- `src/types.ts`: `Character` (`id`, `name`, `image`, plus the fields the card uses) and `CharactersResponse` (`info`, `results`).
- `src/api.ts`: `fetchCharacters(signal)` calls the API URL, throws on non-OK status, returns `results`.
- `src/components/CharacterCard.tsx`: `<article>` with `<img src alt={name} width=300 height=300 loading="lazy">` and the name in a heading.
- `src/components/Loader.tsx`: spinner (Tailwind `animate-spin`) with `role="status"` and text `Loading…`.
- `src/App.tsx`: `useEffect` with `AbortController` (safe under StrictMode double run); state `loading | error | success`. Loading → `Loader`; error → message `Failed to load characters.`; success → page heading `Rick and Morty Characters` and a responsive grid (1–5 columns) of `CharacterCard`.
- No new runtime dependencies (plain `fetch`, no router, no data library).

##### Verification
1. `npm run build` (runs `tsc -b` and `vite build`) and `npm run lint` must pass.
2. Start `npm run dev` in the background.
3. In Chrome (Claude in Chrome), open `http://localhost:5173`:
   - screenshot of the page;
   - with JS, count `article` elements (expect 20), check each has a non-empty name and an `img` with `naturalWidth > 0`;
   - read console messages and list any errors or warnings;
   - try to catch the loading indicator with a screenshot right after reload. The API is fast, so I may not see it; then I will say so and report that it was checked only in code.
4. Stop the dev server I started (by its task id).
5. Report what I checked, what I saw, and what I did not check.

No commit: I will commit only when you ask.

### Code review

1. Перший запуск /code-review. Знахідка (important): `src/api.ts:11` — якщо API повертає 200 без масиву `results`, `fetchCharacters` повертає `undefined`, `App.tsx:41` викликає `undefined.map`, і замість повідомлення про помилку з'являється порожня сторінка. Рішення: виправити й додати тест. Виправлено перевіркою `Array.isArray(data?.results)` у `src/api.ts`. Новий тест у `test/App.test.tsx` падав без виправлення і проходить із ним.
2. Другий запуск /code-review. Знахідка (important): `src/components/CharacterCard.tsx:10` — у `<img>` немає `onError`, тому картка не переходить на `/placeholder.svg`, і тест заглушки падає. Причина: заглушку випадково видалили з файлу. Рішення: повернути заглушку. Обробник `onError` повернуто з новим форматуванням файлу (подвійні лапки, крапки з комою). Усі 7 тестів проходять.

### After review

- Виправити перевірку відповіді API в `src/api.ts` і додати тест.
- Перевірити це виправлення в браузері.
- Повернути сіру заглушку для картинок, яку випадково видалили.

### Browser check

- Відкрив `http://localhost:5173` і зробив скриншот — заголовок «Rick and Morty Characters» і картки з картинками та іменами; індикатора завантаження вже не було.
- Запустив JS-перевірку, яка чекала на всі картинки — скрипт завис, таймаут 45 с.
- Запустив JS-підрахунок карток без очікування — 20 карток, у всіх є ім'я і картинка з адресою API; 10 картинок уже завантажено; індикатора й помилки немає.
- Прокрутив сторінку донизу через JS і зробив скриншот — усі 20 картинок завантажено, зламаних немає; у «Antenna Rick» сіра картинка-заглушка, яку віддає сам API.
- Прочитав консоль — лише `[vite] connecting...` і `[vite] connected.`, помилок немає.
- Перезавантажив сторінку через JS — «Failed to load characters.», у консолі `TypeError: Failed to fetch` у `src/api.ts:3`.
- Відкрив сторінку ще раз — 20 карток, помилки немає.
- Замінив через JS адресу першої картинки на неіснуючу і зробив скриншот — картка «Rick Sanchez» показала сіру заглушку (`src` = `/placeholder.svg`); помилок у консолі немає.
- Відкрив сторінку для перевірки виправлення `src/api.ts` — сторінка не завантажилась, бо девсервер ще не був готовий.
- Відкрив сторінку повторно — 20 карток, помилки немає.
- Спроба 1: підмінив `fetch` на відповідь 200 з `{}` і змонтував другу копію `App` — помилка скрипта `client.createRoot is not a function`; на скриншоті порожній екран, бо скрипт сховав `#root`.
- Спроба 2 — сторінка перезавантажилась між скриптами; помилка `Target container is not a DOM element`; на скриншоті знову 20 карток.
- Спроба 3 — сторінка перезавантажилась під час скрипта; на скриншоті «Failed to load characters.» через справжню помилку мережі (`TypeError: Failed to fetch`), а не через підмінену відповідь. Виправлення `src/api.ts` у браузері не перевірено.
