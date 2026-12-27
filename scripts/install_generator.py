"""Explicit user-run installer. Only selected models, pinned upstream files."""
from pathlib import Path
import hashlib,json,os,shutil,subprocess,sys,urllib.request,zipfile
ROOT=Path(__file__).resolve().parent.parent
HOME=Path(os.environ.get('LIVING_LANGUAGE_IMAGE_HOME',ROOT.parent/'Living-Language-Image-Benchmark'))
if sys.version_info[:2]!=(3,12):raise SystemExit('Use Python 3.12: py -3.12 scripts/install_generator.py')
HOME.mkdir(parents=True,exist_ok=True)
models=json.loads((ROOT/'generator-models.json').read_text(encoding='utf-8'))
client_only='--client-only' in sys.argv
missing=0 if client_only else sum(x['size'] for x in models if not (HOME/'ComfyUI/models'/x['target']).exists())
if shutil.disk_usage(HOME).free<missing+(1 if client_only else 8)*1024**3:raise SystemExit('Not enough free space. Allow about 25 GB for models and runtime.')
def download(url,path,expected_hash=None):
 path.parent.mkdir(parents=True,exist_ok=True)
 if path.exists() and expected_hash:
  with path.open('rb') as stream:
   if hashlib.file_digest(stream,'sha256').hexdigest()==expected_hash:return
 elif path.exists():return
 partial=Path(str(path)+'.part');offset=partial.stat().st_size if partial.exists() else 0
 headers={'User-Agent':'Living-Language-Installer'}
 if offset:headers['Range']='bytes='+str(offset)+'-'
 if 'huggingface.co' in url and os.environ.get('HF_TOKEN'):headers['Authorization']='Bearer '+os.environ['HF_TOKEN']
 try:response=urllib.request.urlopen(urllib.request.Request(url,headers=headers),timeout=90)
 except Exception as error:raise RuntimeError('Download failed. For gated models, accept the model license on Hugging Face in your own account and provide HF_TOKEN locally. No token is displayed.') from error
 with response,partial.open('ab' if response.status==206 and offset else 'wb') as stream:
  shutil.copyfileobj(response,stream,1024*1024)
 if expected_hash:
  with partial.open('rb') as stream:
   if hashlib.file_digest(stream,'sha256').hexdigest()!=expected_hash:raise RuntimeError('SHA256 verification failed for '+path.name)
 partial.replace(path)
environment=HOME/('venv' if os.name=='nt' else 'venv-linux')
python=environment/('Scripts/python.exe' if os.name=='nt' else 'bin/python')
if not python.exists():subprocess.run([sys.executable,'-m','venv',str(environment)],check=True)
if client_only:
 subprocess.run([str(python),'-m','pip','install','scipy','pillow'],check=True)
 raise SystemExit('Client ready. Start-Generator.cmd opens the connection panel; enter the author address/code. Local GPU models are optional until the author is offline.')
if not (HOME/'ComfyUI/main.py').exists():
 archive=HOME/'comfyui-pinned.zip';download('https://github.com/Comfy-Org/ComfyUI/archive/8c0b9b2e2c908dc4c708eae46b65b08ee90a9d6a.zip',archive)
 with zipfile.ZipFile(archive) as z:
  for item in z.infolist():
   parts=Path(item.filename).parts[1:]
   if not parts or item.is_dir():continue
   target=(HOME/'ComfyUI').joinpath(*parts).resolve()
   if not target.is_relative_to((HOME/'ComfyUI').resolve()):raise RuntimeError('Unsafe archive path')
   target.parent.mkdir(parents=True,exist_ok=True)
   with z.open(item) as source,target.open('wb') as out:shutil.copyfileobj(source,out)
environment=HOME/('venv' if os.name=='nt' else 'venv-linux')
python=environment/('Scripts/python.exe' if os.name=='nt' else 'bin/python')
if not python.exists():subprocess.run([sys.executable,'-m','venv',str(environment)],check=True)
subprocess.run([str(python),'-m','pip','install','torch==2.11.0','torchvision','torchaudio','--index-url','https://download.pytorch.org/whl/cu130'],check=True)
subprocess.run([str(python),'-m','pip','install','-r',str(HOME/'ComfyUI/requirements.txt'),'scipy','pillow'],check=True)
for index,item in enumerate(models):
 print(f"Model {index+1}/{len(models)}: {item['target']}",flush=True)
 download(item['url'],HOME/'ComfyUI/models'/item['target'],item['sha256'])
print('Installed. Run Start-Generator.cmd, then Start-Game.cmd. Pair with the author server in http://127.0.0.1:4180 if needed.')
