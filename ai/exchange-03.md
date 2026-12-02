---
id: 3
date: 2026-12-01
tool: Claude Code (Claude desktop app) + built-in Chromium browser, Node.js, W3C validators
model: Claude Opus 5.5 (claude-opus-5-5)
stage: testing
---
## Prompt summary

The agent offered two next steps (deployment or tests). I chose tests first. The agent wrote automated checks, ran them in a real browser on desktop and 375 px, validated HTML/CSS, measured contrast and filled tests.csv and 04_testing.md.

## Exact prompt

```
Сначала тесты
```

(Answer to the agent's question "Переходим к деплою на InfinityFree?" with options "Да, деплой" / "Сначала тесты". Context in the session: requirements.csv with AC-01…AC-12, the site in src/, the submission guide rules for automated checks.)

## Complete response

Verbatim text the assistant showed during this turn. Between the messages it ran tool calls (writing the test scripts, running them in the built-in Chromium, calling the W3C validators); the raw outputs are in docs/evidence/tests/.

**Progress messages (in order):**

> Вижу, вы параллельно создаёте хостинг: **bagdat.freedev.app**, хороший выбор. Нажимайте **Create Account**. Пароль, который сгенерировал InfinityFree, сохраните у себя (например, в связке ключей) и **не присылайте мне и не кладите в репозиторий**. Рекламу «Buy now» не трогайте, ничего не покупаем. Синий баннер про недоступный IP — это общий статус хостинга. Если ваш аккаунт попадёт на этот сервер, сайт какое-то время может не открываться; проверим после загрузки. Я тем временем продолжаю тесты.

> Первый реальный дефект найден: Student ID попал в `src/` через ссылку на репозиторий `tsis01-24B031645`. Название репозитория обязательно по правилам курса, поэтому ID будет только в URL, а не в видимом тексте. Уточняю это в проверке и в документе T2 и записываю как дефект.

> Статические проверки: 42/42. Теперь пишу функциональный тест, который запускается в настоящем браузере.

> Один тест упал: после клика по «Education» секция оказалась на 851 px ниже нужного места. Проверяю, медленная это плавная прокрутка или реальный баг.

> Это проблема теста, а не сайта: в этой встроенной панели плавная прокрутка занимает ~4 секунды, а потом секция встаёт ровно под шапкой (top = 92 px, равно `scroll-padding-top`). Исправляю тест, чтобы он ждал окончания прокрутки, и запускаю снова.

> На десктопе (1280 px) все проверки проходят. Теперь полный прогон на 375 px.

> На телефоне прокрутка к «Education» после 8 секунд так и не дошла. Проверяю вручную, как пользователь: обычный тап по меню.

> Ошибки формы теперь красные, как и должно быть. Открываю меню и нажимаю «Education».

> Похоже, вы тоже кликаете в панели браузера: язык переключился на KK, и это сбивает автотест. **Пожалуйста, пару минут не трогайте панель браузера справа**, пока идут проверки.
>
> Чтобы тест не зависел от анимации плавной прокрутки, на время этой проверки отключаю `scroll-behavior: smooth`: проверяем, куда ведёт ссылка, а не скорость анимации.

> Это реальный дефект: на телефоне после нажатия пункта в мобильном меню адрес меняется на `#education`, но страница не прокручивается. Ищу причину.

> Причина найдена: это **артефакт самого теста, а не сайта**. Тест вызывал прокрутку (фокус на поле с ошибкой, `scrollTo` вниз), а у страницы включено `scroll-behavior: smooth`. Эта плавная прокрутка ещё шла, когда тест кликал по ссылке, и «дотаскивала» страницу обратно вниз (видно по логу: scrollY растёт 9362 → 9423…). Когда меню и ссылка работают без параллельной прокрутки, секция встаёт ровно на 92 px. Исправляю тест: перед кликом он ждёт, пока страница перестанет прокручиваться.

> Ещё одно: на десктопе кнопки языка 40 px в высоту, а в требованиях (NFR-02) — не меньше 44 px. Исправляю CSS и делаю проверку строгой (≥ 44).

> На 375 px: **46/46**. Но страница ещё подгрузила старый CSS из кэша (`?v=1`), поэтому перезапускаю на свежей версии, а затем на десктопе.

> Одна проверка («меню открылось, видны 7 ссылок и KK/RU/EN») в этот раз упала, хотя в прошлом прогоне прошла. Похоже на тайминг: тест проверяет меню через 350 мс, пока ещё идёт анимация появления. Проверяю.

> Меню работает: через 350 мс оно уже полностью видно, но тест проверял ровно на границе. Увеличиваю ожидание до 700 мс и делаю финальные прогоны на телефоне и десктопе с сохранением результатов.

> Мобильный прогон: **46/46**. Сохраняю результат как доказательство.

> Десктоп (1280 px): **43/43**. Сохраняю оба отчёта и проверяю то, чего скрипт не покрывает: сохранение языка после перезагрузки (AC-03), клавиатуру (AC-10) и 404 (AC-12).

> AC-03 пройден: открыл `/` без параметра, и страница загрузилась на русском из localStorage. Теперь клавиатура (AC-10): нажимаю настоящий Tab.

> Клавиатура работает: первый Tab попадает на ссылку «Перейти к содержанию» с ярко-зелёной рамкой 3 px, дальше фокус идёт по логотипу, меню и кнопкам языка, и у каждого элемента видимая рамка. Проверяю 404.

> Страница 404 работает на RU и KK (на хостинге её ещё проверим через `.htaccess`). В консоли есть одна ошибка 404, выясняю, какой файл не нашёлся.

> Все ресурсы отдают 200, включая шрифты с кириллицей. Ошибка 404 в консоли осталась от моей ранней проверки несуществующего адреса `/no-such-page`. Теперь валидация HTML через W3C и проверка внешних ссылок.

> HTML: **0 ошибок** (предупреждения — особенность валидатора, который не знает origin сайта). CSS: **0 ошибок**. Внешние ссылки отдают 200, кириллица-ext у шрифтов есть. Последняя автопроверка — контрастность цветов (WCAG AA).

> Все цвета проходят WCAG AA (самый близкий к порогу — фиолетовый тег, 4.55:1). Автотесты закончены, оформляю `tests.csv` и отчёт T6.

**Final answer:**

> Тесты (T6) готовы, прогнаны в настоящем браузере и загружены на GitHub (теперь 10 коммитов).
>
> ## ✅ Результаты
> | Проверка | Результат |
> |---|---|
> | `tests/static-check.mjs`: разметка, метки для автопроверки, `http://`, ссылки, ключи переводов, приватность, CSP, **секреты во всей истории git** | **42/42** |
> | `tests/browser-check.js` на ПК 1280 px: 3 языка, `html lang`, title, сохранение языка, предметы, ошибки формы, прокрутка | **43/43** |
> | То же на телефоне 375 px + мобильное меню, без горизонтальной прокрутки | **46/46** |
> | W3C HTML / CSS валидатор | **0 ошибок** / **0 ошибок** |
> | Контраст WCAG AA | все пары ≥ 4.5:1 |
> | Клавиатура (реальный Tab), сохранение языка после перезагрузки, 404 | PASS |
>
> В [docs/tests.csv](docs/tests.csv) **22 теста**: 21 PASS и 1 FAIL с исправлением. Подробный отчёт с трассировкой AC → тест, дефектами и проверкой безопасности лежит в [docs/04_testing.md](docs/04_testing.md), сырые выводы — в `docs/evidence/tests/`.
>
> ## 🐞 Что тесты нашли
> - **Student ID попал на сайт** через ссылку на GitHub (`tsis01-24B031645`). Название репозитория требует курс, поэтому ID остаётся только внутри ссылки, а в тексте сайта его нет. Решение записано в T2.
> - **Кнопки языка на ПК были 40 px** вместо 44 px. Исправил.
> - Два падения были ошибками самого теста (плавная прокрутка и анимация меню), сайт тут ни при чём. Я честно записал их в tests.csv, это хороший материал для T7.
>
> ## 🤖 AI-доказательства
> Готово уже 4 из 6 обменов: [exchange-03](ai/exchange-03.md) (testing) и [exchange-04](ai/exchange-04.md) (debugging, ошибка push с токеном).
>
> ## ⏳ Что ещё нужно для T6
> - **AC-09** (форма открывает почту) и **AC-11** (reduced motion) автоматически не проверить. Их проверит **другой человек** (друг или одногруппник) по чек-листу M-01…M-07 в `04_testing.md`, лучше уже на опубликованном сайте со своего телефона.
> - Lighthouse и проверка `.htaccess` (HTTPS, 404) — после деплоя.
>
> Когда создадите хостинг, в панели InfinityFree откройте **File Manager** → папку **htdocs**, и я подскажу, что загрузить.

## Output used

- `tests/static-check.mjs`, `tests/browser-check.js`
- `docs/tests.csv` (T-01…T-22), `docs/04_testing.md` (traceability, defects, security review, manual test plan)
- Evidence files in `docs/evidence/tests/`
- CSS fix: language buttons `min-height: 44px`, asset version `?v=2`

## Problems found

1. The first browser run reported AC-04 FAIL (section top −9136 px). The agent first suspected the site, then logged `scrollY` and found that the previous test step had started a smooth scroll that was still running when the link was clicked — a test problem, not a site bug.
2. The menu-visibility check was flaky because it measured exactly when the fade animation ended in a slow embedded tab.
3. The privacy check found my Student ID in the GitHub link. Removing the link would hide my project; the repository name is required by the course, so we documented it as an accepted decision instead.
4. I was clicking inside the browser pane during the tests, which changed the language and spoiled one manual run; the agent asked me to stop and repeated it.

## Changes made

- Test scripts fixed (wait for scrolling to stop; 700 ms wait for menu).
- `src/css/style.css`: language buttons 44 px; `?v=2` in index.html and 404.html.
- `docs/02_content_privacy.md`: Student ID row clarified.

## Verification sources

- Real Chromium browser runs (outputs in `docs/evidence/tests/`), real Tab key presses, W3C Nu HTML validator, W3C CSS validator, WCAG 2.1 contrast formula, `git log -p --all` scan.
