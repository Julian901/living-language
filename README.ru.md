<p align="center">
  <img src="docs/media/logo.svg" alt="Living Language" width="640">
</p>

<p align="center"><a href="README.md">English</a> | <b>Русский</b></p>

<p align="center"><b>Визуальная новелла, где разговорный бразильский португальский учится внутри истории, которая отвечает на твои поступки.</b></p>

<p align="center">
  <img alt="AI: Claude or ChatGPT" src="https://img.shields.io/badge/AI-Claude%20%7C%20ChatGPT-blueviolet?style=flat-square" />
  <img alt="Node.js 22+" src="https://img.shields.io/badge/Node.js-22%2B-blue?style=flat-square" />
  <img alt="Linux and Windows" src="https://img.shields.io/badge/Linux%20%7C%20Windows-supported-blue?style=flat-square" />
  <img alt="License MIT" src="https://img.shields.io/badge/License-MIT-green?style=flat-square" />
</p>

<p align="center">
  <img src="docs/media/screenshot.jpg" alt="Стартовый экран: станция между дождями" width="900">
</p>

<p align="center">
  <a href="#зачем">Зачем</a> · <a href="#что-внутри">Что внутри</a> · <a href="#установка">Установка</a> · <a href="#ограничения">Ограничения</a>
</p>

---

## Зачем

Упражнения забываются, когда от них ничего не зависит. Здесь каждая глава **строится вокруг пяти фраз, которые ты сейчас тренируешь**, а твои решения меняют то, что случится дальше. Интерфейс и история на русском, изучаемый язык — бразильский португальский.

## Что внутри

| Часть | Что делает |
| --- | --- |
| История | Подключённая модель пишет главы, помнит прошлые выборы и завершает арку за 8, 10 или 12 глав. |
| Практика | Пять заданий за ход, интервальное повторение, ½ балла, если пропущены только диакритические знаки. |
| Проверка ответов | Точные ответы проверяет игра, простые варианты — локальный Qwen (если установлен), остальное — подключённая модель. |
| `claude-plan.mjs` | Claude через вход Claude Code на твоём компьютере. Игра не читает и не хранит учётные данные. |
| `chatgpt-plan.mjs` | Альтернатива: вход через ChatGPT. |
| Учебные материалы | Импорт PDF (до 20 МБ и 32 страниц, с локальным OCR) или своя тема. |
| Локальный Qwen (по желанию) | Всегда проверяет простые варианты перевода, какой бы провайдер ни был выбран. |
| Картинки | Генерируются локально в ComfyUI на NVIDIA GPU или на подключённом сервере генерации. |

Провайдер, выбранный в **Настройки → Подключения**, отвечает за историю, сложные проверки ответов, разбор PDF и новые темы. Простые проверки остаются на локальном Qwen.

## Установка

Нужен Node.js 22 или новее и [Claude Code](https://claude.com/claude-code) с подпиской Claude либо тариф ChatGPT.

```bash
git clone https://github.com/Julian901/living-language.git
cd living-language
npm ci --legacy-peer-deps
npm run build
claude auth login          # один раз, если используешь Claude
node server.mjs            # http://127.0.0.1:4173/
```

### Генератор картинок

Для истории нужен работающий генератор: Python 3.12, NVIDIA GPU с 12 ГБ видеопамяти и около 25 ГБ на диске. Практика и учебные материалы работают без него.

```bash
bash Install-Linux.sh      # скачает ComfyUI и около 13 ГБ моделей
bash Start-Generator.sh    # панель: http://127.0.0.1:4180/
```

В Windows: `Install-Generator.cmd` и `Start-Generator.cmd`. Как подключиться к чужому серверу генерации: [docs/generator-setup.md](docs/generator-setup.md).

## Ограничения

- Запросы к модели расходуют лимит твоей подписки.
- Коннектор Claude использует CLI, в который вошли на **этом** компьютере. Он рассчитан на личный локальный запуск: каждый входит в свой аккаунт.
- Модели картинок не включены, Claude картинки не рисует.
- Качество длинной сюжетной арки не измерялось.

## Лицензия

MIT, как указано в `package.json`. Модели и сторонние библиотеки распространяются по своим лицензиям.
