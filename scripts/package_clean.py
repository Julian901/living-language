"""Source and playable build, no personal state, models or machine environments."""
from pathlib import Path
import io,json,re,stat,zipfile
ROOT=Path(__file__).resolve().parent.parent
OUTPUT=ROOT.parent/'123-clean.zip'
if OUTPUT.exists():raise SystemExit('123-clean.zip already exists; preserve it before creating another.')
entries={}
root_names=['.gitignore','package.json','package-lock.json','index.html','tsconfig.json','vite.config.ts','vite.novel.config.mjs','generator-models.json','concept-document.md','art-direction.md','Install-Client.cmd','Install-Generator.cmd','Install-Linux.sh','Start-Game.sh','Start-All.sh','Start-Qwen.sh','Start-Generator.sh','Start-Generator.cmd']
root_names += [p.name for p in ROOT.glob('*.mjs')]
for name in root_names:entries[name]=(ROOT/name).read_bytes()
entries['Start-Game.cmd']=b'@echo off\r\ncd /d "%~dp0"\r\nnode server.mjs\r\npause\r\n'
for directory in ['src','mcp','tests','examples','public','dist']:
 for file in (ROOT/directory).rglob('*'):
  if not file.is_file():continue
  relative=file.relative_to(ROOT)
  if any(part in {'downloads','__pycache__','node_modules','data','.git'} for part in relative.parts):continue
  if any(tag in file.name for tag in ['.raw.','.mask.','.workflow.','.verification.']):continue
  entries[relative.as_posix()]=file.read_bytes()
for name in ['install_generator.py','composite_scene.py','test_scene_composite.py','package_clean.py']:
 entries['scripts/'+name]=(ROOT/'scripts'/name).read_bytes()
for name in ['generator-setup.md','scene-design.md','visual-engines-design.md','siwc-cookbook.md','linux-transfer.md']:
 content=(ROOT/'docs'/name).read_text(encoding='utf-8')
 if name=='linux-transfer.md':continue # Full backup instructions do not describe this distribution.
 entries['docs/'+name]=content.encode('utf-8')
readme="""# Living Language — чистая версия

Включены исходники, готовая сборка, игровые изображения и звуки, тесты, Windows/Linux-запуск. Нет моделей, data, сохранений, аккаунтов, токенов, кэша, результатов сравнений, node_modules или Python-окружений. JSON generator-models.json — только список необходимых моделей, не веса.

## Запуск
Установите Node.js 24 LTS. Windows: Start-Game.cmd. Linux/Zorin: bash Start-Game.sh. Откройте http://127.0.0.1:4173/ . Для запуска готовой сборки npm install не нужен.

Для игры нужен подключённый сервер генерации. Он не включён с готовыми моделями в эту чистую поставку. Можно настроить существующий сервер или установить свой. Продолжение истории требует собственного подключения ChatGPT в настройках. Новые сохранения и код доступа создаются на новом устройстве.

## Своя генерация
Нужны Python 3.12 (с venv), NVIDIA GPU/драйвер и место для моделей (~13 ГБ) и зависимостей. Windows: Install-Generator.cmd. Linux: bash Install-Linux.sh. Затем Start-Generator.cmd / bash Start-Generator.sh. Установка скачает модели; в ZIP их нет. При другом расположении задайте LIVING_LANGUAGE_IMAGE_HOME. Для сервера автора без локальных моделей: Windows Install-Client.cmd, Linux bash Install-Linux.sh --client-only. Панель подключения: http://127.0.0.1:4180/ .

## Разработка
npm ci
npm run build
npm test

Встроенный небольшой архив программы генерации (кнопка в настройках) тоже не содержит моделей, токенов и личных данных; Node.js/Python устанавливаются отдельно. Исходные ресурсы и утверждённые изображения сцены сохранены, потому что необходимы самой игре. Окружение Linux подготовлено в коде; запуск на Zorin не проверялся на этом Windows-ПК.
"""
entries['README.md']=readme.encode('utf-8')
# No external user paths, no serialized credentials; never print matched values.
for name,body in entries.items():
 if name.endswith(('.mjs','.js','.json','.md','.cmd','.sh','.py','.html','.ts')):
  if re.search(rb'hf_[A-Za-z0-9]{25,}|sk-[A-Za-z0-9_-]{30,}',body):raise RuntimeError('Credential-like value in '+name)
  entries[name]=body.replace(b'/path/to/user',b'/path/to/user').replace(b'C:\\Users\\vokel',b'/path/to/user')

def add(archive,name,body):
 info=zipfile.ZipInfo(name);info.compress_type=zipfile.ZIP_DEFLATED
 if name.endswith('.sh'):info.create_system=3;info.external_attr=(stat.S_IFREG|0o755)<<16
 archive.writestr(info,body,compresslevel=6)
# Functional settings download, built only from the same clean files.
helper=io.BytesIO()
with zipfile.ZipFile(helper,'w') as z:
 for name,body in sorted(entries.items()):
  if not name.startswith(('tests/','mcp/','examples/')):add(z,name,body)
entries['dist/downloads/Living-Language-Generator.zip']=helper.getvalue()
entries['public/downloads/Living-Language-Generator.zip']=helper.getvalue()
with zipfile.ZipFile(OUTPUT,'w') as z:
 for name,body in sorted(entries.items()):add(z,'Living-Language/'+name,body)
with zipfile.ZipFile(OUTPUT) as z:
 assert z.testzip() is None
 names=z.namelist();assert not any('/data/' in n or '/node_modules/' in n or '/venv/' in n or n.endswith('.safetensors') for n in names)
 for nested in ['Living-Language/dist/downloads/Living-Language-Generator.zip','Living-Language/public/downloads/Living-Language-Generator.zip']:
  with zipfile.ZipFile(io.BytesIO(z.read(nested))) as child:assert child.testzip() is None
print(json.dumps({'archive':str(OUTPUT),'MiB':round(OUTPUT.stat().st_size/1024**2,2),'files':len(entries),'crc':'passed','models':False,'personalData':False,'environments':False}))
