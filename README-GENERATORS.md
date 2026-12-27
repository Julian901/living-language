# Living Language 0.10 + локальные генераторы

Версия 0.10 взята из Living-Language-0.10-update.zip поверх недостающих файлов чистой базовой поставки. Все 57 файлов обновления сохранены побайтно. Модели: Anima Turbo v1.2 и FLUX.2 Klein 4B, с четырьмя требуемыми text encoder/VAE. ComfyUI и Windows venv лежат рядом в Living-Language-Image-Benchmark. Не меняйте взаимное расположение этих двух папок.

Windows: Node.js 24 LTS и Python 3.12 должны быть установлены отдельно. Затем Start-Generator.cmd и Start-Game.cmd. Перенесённый Windows venv зависит от исходной установки Python. Если он не запускается, переименуйте папку venv в venv.windows-backup и запустите Install-Generator.cmd: окружение пересоздастся; исправные модели повторно не скачиваются, проверяются SHA256.

Linux/Zorin: Node.js 24 LTS, Python 3.12 + venv и драйвер NVIDIA; bash Install-Linux.sh создаст отдельный venv-linux. Затем bash Start-Generator.sh и в другом терминале bash Start-Game.sh. Не используйте Windows venv на Linux. Интернет нужен для зависимостей; имеющиеся модели проверяются и не скачиваются заново. Понадобится место для Linux PyTorch и зависимостей.

Игра: http://127.0.0.1:4173/ . Панель генератора: http://127.0.0.1:4180/ . Нужен совместимый NVIDIA GPU (ранее использовался RTX 4070 12 ГБ). Сохранения, токены ChatGPT/Hugging Face, входящие картинки ComfyUI и результаты старых генераций в архив не включены. Подключение ChatGPT нужно настроить заново.

Проверки: 68 тестов и HTTP-проверка готовой сборки пройдены на Windows. Фактическая генерация на GPU и Linux-запуск версии 0.10 в этом проходе не запускались. Windows node_modules не включены; для готовой сборки они не нужны, для разработки используйте npm ci --legacy-peer-deps.
