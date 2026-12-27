// One-button setup of the local image generator: runs the project installer, then starts the service.
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {engineHealth,createGeneratorService} from './generator-service.mjs';

const ROOT=fileURLToPath(new URL('./',import.meta.url));
const job={state:'idle',message:''};
let service=null;

// Serve the generator from the game process. A busy port means a generator is already running.
export async function ensureGenerator(){
 if(service||!(await engineHealth()).ready)return;
 service=await createGeneratorService();
 service.once('error',()=>{service=null;});
 service.listen(4180,'127.0.0.1');
}

function install(){
 job.state='installing';job.message='Запускаю установку…';
 const [command,...args]=process.platform==='win32'?['py','-3.12']:['python3.12'];
 const child=spawn(command,[...args,'-u','scripts/install_generator.py'],{cwd:ROOT,stdio:['ignore','pipe','pipe']});
 const read=chunk=>{const line=String(chunk).split(/[\r\n]+/).map(x=>x.trim()).filter(Boolean).pop();if(line)job.message=line.slice(0,300);};
 child.stdout.on('data',read);child.stderr.on('data',read);
 child.on('error',()=>{job.state='error';job.message='Не найден Python 3.12. Установи его и нажми кнопку ещё раз.';});
 child.on('close',async code=>{
  if(job.state!=='installing')return;
  if(code!==0){job.state='error';return;}
  try{await ensureGenerator();job.state='done';job.message='Всё установлено.';}
  catch(error){job.state='error';job.message=error.message;}
 });
}

export async function handleSetupApi(req,res,url){
 if(!url.pathname.startsWith('/api/setup/'))return false;
 const send=(value,status=200)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value));};
 // Only this computer may start an installation; the Host check blocks DNS rebinding.
 if(!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host??'')){send({error:'Только на этом ПК'},403);return true;}
 if(url.pathname==='/api/setup/install'&&req.method==='POST'){
  if(!/^application\/json/i.test(req.headers['content-type']??'')){send({error:'Ожидается JSON'},415);return true;}
  if(job.state!=='installing')install();
  send(job);
 }else if(url.pathname==='/api/setup/status'&&req.method==='GET')send(job);
 else send({error:'Unknown endpoint'},404);
 return true;
}
