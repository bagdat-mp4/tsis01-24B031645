---
id: 1
date: 2026-12-01
tool: Claude Code (Claude desktop app)
model: Claude Opus 5.5 (claude-opus-5-5)
stage: planning
---
## Prompt summary

I attached the assignment PDF, the submission guide PDF, the course template zip and a screenshot of the Microsoft Forms submission form and asked the AI to explain the whole assignment.

## Exact prompt

```
@"/Users/mac/Downloads/Lesson 14 - Software Engineering - TSIS 01 (1).pdf" @"/Users/mac/Downloads/TSIS #01 Submission Guide.pdf" @"/Users/mac/Downloads/tsis01-template.zip"
TSIS (project)
Rules and regulations
Манызды!
General
Project type: individual
Deadline: 06.12.2026 23:59:59 GMT+5:00
Requirements: see the attached file.
Points: 8.
Stay tuned for updates with information in this post.
Lesson 14 - Software Engineering - TSIS 01.pdf

обесни полнстю
```
(+ screenshot of the submission form)

## Complete response

> # TSIS #01: полный разбор задания
>
> ## Суть в одной фразе
> Нужно сделать **личный сайт-визитку о себе** с помощью AI (это и есть «vibe coding»): Bolt.new, Lovable, Claude, ChatGPT и т. п. Сайт должен работать на **трёх языках (KK / RU / EN)**, быть опубликован бесплатно на **InfinityFree** по HTTPS, а весь процесс разработки нужно **задокументировать как настоящий инженерный проект**: требования → дизайн → код → тесты → ревью → запуск.
>
> ⚠️ Главное правило из слайда 51: **сайт без доказательств инженерной работы считается незаконченным.** Документация весит не меньше самого сайта.
>
> **Дедлайн:** воскресенье, 6 декабря 2026, 23:59 (GMT+5). Сегодня 1 декабря, значит осталось **5 дней**. **Баллы:** 8. Пересдать нельзя: если формат неправильный, работу отклонят даже при готовом сайте.
>
> ## Что должно быть на сайте (обязательный контент)
> | Раздел | `data-section` |
> |---|---|
> | Главная: короткое интро + переключатель языка | `intro` |
> | Образование: KBTU, специальность, школа | `education` |
> | Пройденные предметы или портфолио учёбы | `subjects` |
> | Хобби, достижения, внеучебная активность | `activities` |
> | Проекты или доказательства навыков | `projects` |
> | Планы на будущее | `plans` |
> | Контакты / профессиональные ссылки | `contact` |
> | Короткое заявление о приватности | `privacy` |
>
> **Нельзя публиковать:** номер телефона, домашний адрес, оценки, документы, ИИН и другие личные идентификаторы. Вся информация должна быть правдивой.
>
> **Опционально:** логин. Его стоит делать только с настоящей защитой и моделью угроз, иначе баллов за него не будет. Анимации приветствуются. Дополнительные языки (японский, турецкий и т. д.) по желанию.
>
> ## Технические требования (сайт проверяет скрипт в браузере!)
> Это критично: без этих меток автопроверка провалится.
> - На **каждой** главной странице есть кнопки `data-testid="lang-kk"`, `lang-ru`, `lang-en`. Если они спрятаны в мобильном меню, у кнопки меню должен быть `data-testid="menu"`.
> - При смене языка меняется `<html lang="kk|ru|en">`.
> - Блоки размечены атрибутами `data-section="..."` из таблицы выше.
> - В коде есть `<meta charset="utf-8">`, viewport meta и осмысленный `<title>`.
> - У каждой картинки есть `alt`.
> - На экране шириной **375 px** нет горизонтальной прокрутки.
> - Всё работает по **HTTPS**: нет `http://` ресурсов, битых ссылок и отсутствующих файлов.
> - Казахские буквы (ә, ғ, қ, ң, ө, ұ, ү, һ, і) должны правильно отображаться на опубликованном сайте.
> - Переводы нужно проверить самому. Непереведённый текст считается невыполненным требованием.
>
> ## 8 оцениваемых задач
> **T1. Требования и Agile-план** → `docs/01_requirements.md` + `requirements.csv` — аудитория, цели, рамки, ограничения, риски, исключения; минимум 8 FR и 6 NFR; минимум 6 user stories с Given / When / Then; ID FR-01, NFR-01, US-01, AC-01; бэклог и минимум 2 итерации.
> **T2. Контент, приватность, этика** → `docs/02_content_privacy.md` — инвентарь контента на трёх языках, public / private / omitted, разрешения, оценка рисков, способ связи без лишних данных.
> **T3. Дизайн и UML** → sitemap, wireframes для ПК и телефона, 2 диаграммы в Mermaid/PlantUML (use-case или sequence + component или class), архитектура, навигация, смена языка, хранение, минимум 2 дизайн-решения с плюсами и минусами.
> **T4. Реализация через AI** → сохранить точный первый промпт и первый рабочий результат; семантический HTML, CSS, JS/PHP; убрать мусор и секреты; README.md и AGENTS.md.
> **T5. Три языка** → всё переведено, включая кнопки, ошибки форм и meta.
> **T6. Тестирование** → таблица трассировки AC → тест; минимум 12 тестов; автопроверки + ручное тестирование с другим человеком; проверка безопасности.
> **T7. AI-процесс и агентное ревью** → минимум 6 диалогов (planning, implementation, testing, debugging, refactoring, review); ревью: минимум 3 принятых, 1 исправленное, 1 отклонённое предложение.
> **T8. Деплой и рефлексия** → InfinityFree, бесплатный поддомен, File Manager → htdocs; ничего не покупать; скриншоты, URL, дата; рефлексия 400–600 слов.
>
> ## Структура репозитория
> (дерево `tsis01-<StudentID>/` с README.md, AGENTS.md, LICENSES.md, submission.json, src/, docs/, ai/, submission/ — как в шаблоне)
>
> ## Как сдавать
> 1. Коммитить регулярно. 2. `git tag v1.0` → `git push origin v1.0`. 3. `git rev-parse v1.0`. 4. Форма: Student ID, Full name, Group (`Tue, 13 - 16` / `Tue, 16 - 19` / `Thu, 14 - 17`), Website URL, Repository URL, SHA, Test login (если есть), submission.json. 5. Оценивается только коммит с этим SHA.
>
> ## Ловушки
> Похожий сайт у двух студентов — оба получают fail; выдуманные тесты и диалоги; скрытый текст для AI-проверщика; пароли и личные данные в публичном репо; на защите могут спросить любую строку кода.
>
> ## 5 чекпоинтов
> Требования → Дизайн → Прототип → Качество → Запуск; изменения записывать в `08_checkpoints.md`.
>
> **Реалистичный план на 5 дней:** День 1 — T1, T2. День 2 — T3, T4. День 3 — T5 и деплой. День 4 — тесты и AI-ревью. День 5 — PDF, презентация, тег, форма.

(Response reproduced from the session; long tables shortened only where marked in parentheses.)

## Output used

- The checklist of required markers (`data-testid`, `data-section`, `html lang`, 375 px rule) became FR-01, FR-02, NFR-01 and the conventions in AGENTS.md.
- The 5-day plan became the backlog and three iterations in docs/01_requirements.md.

## Problems found

- The AI first assumed the repository name `tsis01-StudentID`; I had to supply my real Student ID.
- The note that `submission.json` might not be accepted by the form (only Word/PDF/images listed) is unverified — I must ask the teacher.

## Changes made

- Created the project folder `SOFT-PROJECK/tsis01-24B031645` from the template and filled `submission.json`.

## Verification sources

- Original PDFs: "Lesson 14 - Software Engineering - TSIS 01", "TSIS #01 Submission Guide" (I compared every point of the summary with the slides 17–53 and pages 1–4 of the guide).
