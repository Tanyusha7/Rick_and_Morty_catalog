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

## Feature 2

### Prompt

```text
Додай над каталогом поле пошуку за ім’ям.
Якщо пошук іде через API, використай наявну функцію запиту з api.ts.
Коли нічого не знайдено, сторінка показує повідомлення про це.
Готово, коли після вибору персонажа в списку лишається тільки конкретний персонаж, персонаж не знайдено сторінка повертає повідомлення «No character with that name was found».
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 2» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.
```

### Plan changes

None

### Plan

#### Search characters by name

##### Context

The catalog shows the first 20 characters from the Rick and Morty API. The user wants a name search field above the catalog. Done means: picking a character in the suggestion list leaves only that character's card; a name with no match shows «No character with that name was found».

Answers to my questions:
- Search goes through the API (`GET /api/character/?name=<text>`, partial, case-insensitive match over all characters). The API returns at most the first 20 matches (page 1). For no match it returns **404** `{"error":"There is nothing here"}`.
- A suggestion dropdown appears under the field while typing. Typing alone filters the catalog by partial name. Clicking a suggestion shows only that one card.
- Search runs live, 300 ms after the user stops typing. An empty field shows the full catalog again.

##### Steps

###### 1. NOTES.md first
Add a section `## Feature 2` after Feature 1, with subsections `### Prompt` (the prompt, unchanged), `### Plan changes` (in Ukrainian, or `None`) and `### Plan` (this approved plan, every heading moved three levels down: `#` → `####`, `##` → `#####`, `###` → `######`).

###### 2. `src/api.ts`: extend the existing `fetchCharacters`
- New signature: `fetchCharacters(signal?: AbortSignal, name?: string)`. The existing call in `App.tsx` keeps working.
- Trimmed `name` empty → URL stays `API_URL` (exactly as now; an existing test checks it).
- Otherwise URL `${API_URL}/?name=${encodeURIComponent(name)}`.
- `404` with a name → return `[]` (no match, not an error). Other non-OK statuses still throw.

###### 3. `src/components/SearchBox.tsx` (new): combobox
- Props: `value`, `onChange(text)`, `suggestions: Character[]`, `onSelect(character)`.
- `<label>` «Search by name» (visually hidden) + `<input type="search">` with `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-autocomplete="list"`, placeholder `Search by name…`.
- Under it, `<ul role="listbox">` with `<li role="option">` per suggestion: small avatar + name. Shown when the input has focus, the text is not empty and there are suggestions.
- Mouse: `onMouseDown` + `preventDefault` on an option so the input blur does not close the list before the click.
- Keyboard: ArrowDown/ArrowUp move the active option (`aria-activedescendant`), Enter selects it, Escape closes the list.
- Tailwind styles matching the cards (white, rounded, shadow).

###### 4. `src/App.tsx`
- New state: `query` (input text), `selectedId: number | null`.
- Debounce: the fetch effect depends on `query`; it waits 300 ms (`setTimeout`), then calls `fetchCharacters(controller.signal, query)`. Cleanup clears the timer and aborts the request, so stale responses are dropped. The first load (empty query) runs without the delay.
- Typing clears `selectedId`.
- `onSelect(character)`: set `selectedId = character.id` and `query = character.name`, close the list, and skip the refetch for that change (a flag/ref), so the selected card stays even when several characters share the name (for example, many «Rick Sanchez»). Selection is by `id`, not by name.
- Shown cards: `selectedId` set → only that character; otherwise all results.
- Results empty after a successful search → `<p>` with `No character with that name was found` instead of the grid.
- Loading → `Loader`; error → existing `Failed to load characters.`.
- `SearchBox` sits between the `<h1>` and the catalog. Suggestions = current results.

###### 5. Tests (`test/App.test.tsx`, existing tools only: Vitest, Testing Library `fireEvent`; no new dependencies)
- Typing a name calls `fetch` with `…/character/?name=<encoded>` after the debounce.
- `404` for a name → «No character with that name was found», no cards, no error alert.
- Typing → suggestions appear → clicking one leaves exactly one card with that name.
- Clearing the field → full catalog again.
- Existing tests stay unchanged and pass.

##### Verification
1. `npm test`, `npm run build`, `npm run lint` must pass.
2. Start `npm run dev` in the background.
3. In Chrome (Claude in Chrome), open `http://localhost:5173`:
   - screenshot of the start page with the search field above 20 cards;
   - type `rick` → screenshot: suggestion list and filtered cards; count `article` elements with JS;
   - click the suggestion «Rick Sanchez» → screenshot; check with JS that exactly 1 `article` remains;
   - type `zzzz` → screenshot; check the text «No character with that name was found»;
   - clear the field → check 20 cards again;
   - read console messages and list any errors or warnings. Note: Chrome may log the API 404 as a failed network request; I will report it if it appears.
4. Stop the dev server I started (by its task id).
5. Report what I checked, what I saw, and what I did not check (for example, keyboard navigation if I test only the mouse).

No commit: I will commit only when you ask.

### Code review

1. Перший запуск /code-review, знахідка (important): `src/components/SearchBox.tsx:46` — коли жодна підказка не підсвічена, перше натискання ↑ підсвічує передостанню підказку замість останньої. Рішення: виправити. Виправлено: перше ↑ підсвічує останню підказку; новий тест падав без виправлення і проходить із ним.
2. Перший запуск /code-review, знахідка (important): `src/components/SearchBox.tsx:34` — поле має `type="search"`, тому Escape у Chrome може не лише закрити список, а й очистити пошук. Рішення: виправити. Виправлено: поки список відкритий, Escape лише закриває його (`preventDefault()`); коли список закритий, Escape очищає поле, як звичайно. Новий тест падав без виправлення і проходить із ним.
3. Перший запуск /code-review, знахідка (important): `src/App.tsx:30` — кожен пошук ставить стан `loading`, сітка перемонтовується, і картинки запитуються знову. Я пояснив, що вже завантажені картинки беруться з кешу браузера, а повторно запитуються лише ті, що не завантажились. Рішення: сітку не чіпати.
4. Другий запуск /code-review, знахідка (important): `src/hooks/useImageRetry.ts:19` — картинки, що не завантажились в одній пачці, повторюють запит одночасно через 10 с і можуть знову впертися в ліміт API. Рішення: замість фіксованих 10 с додати випадкову затримку від 10 до 15 с. Виправлено; 2 нові тести падали з фіксованою затримкою і проходять із випадковою.
5. Другий запуск /code-review, знахідка (important): `src/App.tsx:33` — під час кожного пошуку сітка змінюється на індикатор завантаження, а список підказок на мить закривається. Я порадив не змінювати через ваше рішення щодо сітки. Ви попросили виправити лише знахідку 4; ця не змінювалась.
6. Другий запуск /code-review, знахідка (important): `src/App.tsx:57` — після вибору підказки список не відкривається знову для цього тексту. Я пояснив, що це рішення, назване в першому звіті: у пам'яті лише результати для `rick`, а не для `Rick Sanchez`. Ви попросили виправити лише знахідку 4; ця не змінювалась.

### After review

- Перевірити мережеві запити.
- З'ясувати причину `ERR_BLOCKED_BY_ORB` для аватарок.
- Додати повтор завантаження картинки через 10 секунд.
- Виправити ArrowUp і Escape, сітку не чіпати.
- Додати випадкову затримку від 10 до 15 секунд замість фіксованих 10 секунд.

### Browser check

- Відкрив `http://localhost:5173` і зробив скриншот — над 20 картками є поле «Search by name…».
- Клікнув у поле і ввів `rick` — список із 20 підказок (Rick Sanchez, Adjudicator Rick, …) і 20 карток із «Rick» в імені.
- Клікнув підказку «Rick Sanchez» — лишилась 1 картка «Rick Sanchez» з `avatar/1.jpeg`, у полі «Rick Sanchez», список закрився.
- Виділив текст потрійним кліком і ввів `zzzz` — 0 карток, текст «No character with that name was found».
- Клікнув × у полі — поле порожнє, знову 20 карток.
- Клікнув у поле, ввів `morty` і натиснув ↓ ↓ Enter — лишилась 1 картка «Alien Morty».
- Прочитав консоль — лише `[vite] connecting...` і `[vite] connected.`, помилок немає.
- Відкрив сторінку, ввів `rick` і прочитав журнал мережі — запитів немає, бо запис почався лише з першого читання журналу.
- Перезавантажив сторінку, ввів `rick`, клікнув «Rick Sanchez», ввів `zzzz` — запити `/api/character` 200, `?name=rick` 200, `?name=zzzz` 404; після вибору підказки нового запиту не було; на сторінці «No character with that name was found».
- У журналі мережі того ж прогону — 29 запитів аватарок із `net::ERR_BLOCKED_BY_ORB`.
- Прочитав консоль — лише `[vite] connecting...` і `[vite] connected.`, помилок немає.
- Знову ввів `rick` і перевірив картинки через JS — 40 картинок (20 у картках, 20 у підказках) завантажено, зламаних і заглушок немає.
- Перезавантажив сторінку і ввів `alien` — 9 з 12 карток із сірою заглушкою, у підказках значки зламаних картинок; у журналі `ERR_BLOCKED_BY_ORB` для 9 аватарок пошуку і 3 аватарок першого завантаження (9, 16, 18).
- Запитав через JS `fetch` аватарки 23, 158 і 1 — усі `200 image/jpeg`.
- Надіслав через JS 25 паралельних `fetch` аватарок 400–424 — усі 200, відповіді 429 у браузері не побачив.
- Викликав через JS подію `error` на картинці «Rick Sanchez» — через 3 мс сіра заглушка, через 10 026 мс знову `avatar/1.jpeg`, картинка завантажилась.
- Прочитав консоль — лише `[vite] connecting...` і `[vite] connected.`, помилок немає.
- Ввів `morty` і натиснув ↑ — підсвічена 20-та, остання підказка «Glasses Morty».
- Натиснув Escape — список закрився, у полі `morty`, 20 карток Морті.
- Натиснув Escape ще раз — поле очистилось, знову повний каталог з «Rick Sanchez».
- Прочитав консоль — лише `[vite] connecting...` і `[vite] connected.`, помилок немає.
- Викликав через JS подію `error` на 5 перших картках одночасно — заглушки через 5 мс, повтори на 10 596, 10 765, 11 147, 13 377 і 14 528 мс, усі 5 картинок завантажились.
- Прочитав консоль — лише `[vite] connecting...` і `[vite] connected.`, помилок немає.

## Feature 3

### Prompt

```text
Додай перемикач світлої і темної теми.
Вибрана тема зберігається після перезавантаження сторінки.
Готово, коли при натисканні на перемикач теми змінюється фон сторінки, підсвітка картинок, колір тексту та стан кнопки перемикача а самі картинки не спотворилися. Після перезавантаження завантажується остання збереженна тема.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 3» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.
```

### Plan changes

None

### Plan

#### Light/dark theme toggle

##### Context

The catalog has only a light look (`bg-gray-100` page, white cards, gray shadows). The user wants a light/dark theme switch. The choice must survive a page reload. Done means: clicking the switch changes the page background, the card glow around images, the text color and the switch state; the images themselves are not changed (no filter, opacity or blend). After a reload the last saved theme loads.

Answers to my questions:
- «Підсвітка картинок» = card shadow/glow. Light: gray shadow as now. Dark: soft green glow, stronger on hover. Image pixels are untouched.
- First visit (nothing saved): follow the OS setting (`prefers-color-scheme`). After a click, the saved choice wins.
- Toggle: a sliding switch with sun/moon icons, top right of the page header.

##### Steps

###### 1. NOTES.md first
Add a section `## Feature 3` after Feature 2, with subsections `### Prompt` (the prompt, unchanged), `### Plan changes` (in Ukrainian, or `None`) and `### Plan` (this approved plan, every heading moved three levels down: `#` → `####`, `##` → `#####`, `###` → `######`).

###### 2. Tailwind dark variant by class — `src/index.css`
- Add `@custom-variant dark (&:where(.dark, .dark *));` (Tailwind v4 way to drive `dark:` from a class instead of the media query).
- Add `:root { color-scheme: light; } :root.dark { color-scheme: dark; }` so native parts (search field ×, scrollbars) follow the theme.

###### 3. Apply the theme before first paint — `index.html`
Small inline `<script>` in `<head>`: read `localStorage.theme` (`'light' | 'dark'`); if missing or invalid, use `matchMedia('(prefers-color-scheme: dark)')`; toggle class `dark` on `<html>`. Wrapped in `try/catch` (storage may be blocked). This avoids a light flash on reload in dark mode.

###### 4. `src/hooks/useTheme.ts` (new)
- `type Theme = 'light' | 'dark'`, `THEME_STORAGE_KEY = 'theme'`.
- Initial state: `document.documentElement.classList.contains('dark')` (set by the script in step 3, so React and the page agree).
- Effect on change: set/remove class `dark` on `<html>`.
- `toggleTheme()`: flips the theme and writes it to `localStorage` (in `try/catch`). Only a user click saves, so a first-time visitor keeps following the OS until they choose.

###### 5. `src/components/ThemeToggle.tsx` (new)
- `<button type="button" role="switch" aria-checked={theme === 'dark'} aria-label="Dark theme">`.
- Track + sliding knob (Tailwind `translate-x`, `transition`), sun icon on the light side, moon on the dark side (inline SVG, `aria-hidden`). Track color differs per state (gray vs green), so the state is visible.
- Visible focus ring.

###### 6. Dark styles (`dark:` classes only, no other changes)
- `src/App.tsx`: header row becomes `relative` with the `<h1>` centered and `ThemeToggle` absolutely placed top right; `<main>` `dark:bg-gray-950`; `<h1>` `dark:text-gray-100`; messages `dark:text-gray-400`, error `dark:text-red-400`.
- `src/components/CharacterCard.tsx`: `dark:bg-gray-800`, `dark:shadow-green-500/20` glow, `dark:hover:shadow-green-400/40`; name `dark:text-gray-100`. No classes on `<img>` change.
- `src/components/SearchBox.tsx`: input `dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 dark:placeholder-gray-400`, focus ring `dark:focus:ring-gray-600`; listbox `dark:bg-gray-800`; options `dark:text-gray-100`, active `dark:bg-gray-700`.
- `src/components/Loader.tsx`: `dark:text-gray-400 dark:border-gray-700`.

###### 7. Tests (`test/ThemeToggle.test.tsx`, existing tools only; no new dependencies)
- Before each test: clear `localStorage`, remove class `dark` from `<html>`.
- Starts light when `<html>` has no `dark`: switch `aria-checked="false"`.
- Click → `<html>` has `dark`, `aria-checked="true"`, `localStorage.theme === 'dark'`; click again → light, saved `'light'`.
- Starts dark when `<html>` already has `dark` (as after the head script reads a saved `'dark'`).
- Existing tests stay unchanged and pass.
- The inline head script is not covered by Vitest; it is checked in the browser (step "reload").

##### Verification
1. `npm test`, `npm run build`, `npm run lint` must pass.
2. Start `npm run dev` in the background.
3. In Chrome (Claude in Chrome), open `http://localhost:5173`:
   - clear `localStorage.theme` with JS, reload, screenshot of the start theme; note the OS preference that `matchMedia` reports;
   - with JS, record computed `background-color` of `<main>`, `color` of `<h1>` and card `<h2>`, card `box-shadow`, switch `aria-checked`, and for the first card `<img>`: `src`, computed `filter`, `opacity`, `mix-blend-mode`, `naturalWidth`, rendered size;
   - click the switch → screenshot; record the same values; expect background, text colors, shadow and `aria-checked` changed, image values unchanged;
   - reload → screenshot; check `localStorage.theme` and that the theme stayed; click back, reload again and check the other theme stays too;
   - type `rick` in dark mode → screenshot of the suggestion list in dark;
   - read console messages and list any errors or warnings.
4. Stop the dev server I started (by its task id).
5. Report what I checked, what I saw, and what I did not check (for example: OS theme switching live, other browsers, the flash-free reload judged only by screenshots).

No commit: I will commit only when you ask.

### Code review

1. Перший запуск /code-review, знахідка (important): `index.html:11` — коли `localStorage` заблоковано, `localStorage.getItem` кидає помилку ще до перевірки `matchMedia`, тому при темній темі в системі сторінка лишається світлою. Рішення: виправити (рішення 1). Виправлено: `localStorage` читається в окремому `try/catch`, а перевірка `prefers-color-scheme` завжди виконується, коли тему не збережено. Тест у проєкт не додано; скрипт перевірено разово в Node з підставленими `localStorage` і `matchMedia` (5 випадків, усі дали очікувану тему).
2. Другий запуск /code-review — знахідок немає.

### After review

- Перевірити мигання світлої теми під час перезавантаження в темній.
- Прибрати мигання на dev через `<style>` в `index.html`.
- Застосувати рішення 1: окремий `try/catch` для `localStorage` у скрипті `index.html`.
- Перевірити це виправлення в браузері.

### Browser check

- Очистив через JS `localStorage.theme` і перезавантажив сторінку — світла тема (система світла), перемикач сірий, `aria-checked="false"`, 20 карток.
- Клікнув перемикач — темний фон, світлий текст, зелена тінь карток, перемикач зелений, `aria-checked="true"`, у `localStorage.theme` — `dark`; картинка першої картки без змін (`filter: none`, `opacity: 1`, `mix-blend-mode: normal`, 300×300).
- Перезавантажив сторінку — тема лишилась темною, `aria-checked="true"`, 20 карток.
- Клікнув у поле пошуку, ввів `rick` і натиснув ↓ — поле і список підказок темні, текст читається.
- Клікнув перемикач — світла тема, у `localStorage.theme` — `light`.
- Перезавантажив сторінку — тема лишилась світлою, `aria-checked="false"`.
- Прочитав консоль — лише `[vite] connecting...` і `[vite] connected.`, помилок немає.
- Завантажив сторінку dev-сервера 3 рази в iframe з темою `dark` і записував стан на кожному кадрі — клас `dark` з першого кадру, але перші 2–3 кадри (~35 мс) без CSS, без фону і з порожньою сторінкою.
- Завантажив збірку (`vite preview`) 5 разів у iframe з темою `dark` — на всіх кадрах клас `dark`, CSS і `color-scheme: dark`, світлих кадрів немає.
- Після додавання `<style>` завантажив сторінку dev-сервера 5 разів у iframe з темою `dark` — 0 кадрів без класу `dark`, без `color-scheme: dark` або без темного фону.
- Завантажив сторінку dev-сервера 2 рази в iframe з темою `light` — перші кадри без стилів, далі світлий фон, як і до змін.
- Перезавантажив сторінку і клікнув перемикач — клік не влучив, бо вікно стало ширшим; тема лишилась темною.
- Клікнув перемикач на новому місці — світла тема, фон `<html>` прибрано, `color-scheme: light`, у `localStorage.theme` — `light`.
- Прочитав консоль — лише `[vite] connecting...` і `[vite] connected.`, помилок немає.
- Завантажив тестовий `srcdoc` в iframe з `sandbox="allow-scripts"` — `localStorage` кидає `SecurityError`; з `color-scheme: dark` на iframe `prefers-color-scheme: dark` дає `true`, зі `light` — `false`.
- Завантажив сторінку в два iframe з `sandbox="allow-scripts"` (ліворуч темна система, праворуч світла) — ліворуч темно, правого iframe на скриншоті не видно.
- Додав пурпуровий фон за iframe і завантажив знову — ліворуч колір `gray-950` (клас `dark` є), праворуч прозоро (класу `dark` немає); сам застосунок в iframe не відобразився.
- Порівняв старий і новий скрипт у двох iframe з `sandbox` і темною системою — спроба 1: в обох `prefers-color-scheme: dark` дав `false`, обидва білі, перевірка не спрацювала.
- Спроба 2 (спершу додав iframe, потім вміст) — старий скрипт: класу `dark` немає, білий екран; новий скрипт: клас `dark` є, темний екран; в обох `localStorage` кидає `SecurityError`.
- Завантажив сторінку в iframe без `sandbox` зі збереженими `dark` і `light` — `dark`: клас `dark`, перемикач увімкнено, 20 карток; `light`: класу немає, перемикач вимкнено, 20 карток.
- Прочитав консоль з фільтром помилок і попереджень — повідомлень немає; консолі iframe, ймовірно, не потрапили в журнал.
