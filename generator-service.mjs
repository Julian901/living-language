import {PYTHON} from './image-runtime.mjs';
import http from 'node:http';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {access,mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {networkInterfaces} from 'node:os';
import {generateFrame,HOME} from './local-image-engine.mjs';
import {imageWritingMode} from './src/novel/image-writing.mjs';
import {validateRegions} from './src/novel/regions.mjs';
const ROOT=fileURLToPath(new URL('./',import.meta.url));
const directory=join(ROOT,'data','generator-service');
const required=['diffusion_models/anima-turbo-v1.2.safetensors','diffusion_models/flux-2-klein-4b-fp8.safetensors','text_encoders/qwen_3_06b_base.safetensors','text_encoders/qwen_3_4b_fp4_flux2.safetensors','vae/qwen_image_vae.safetensors','vae/flux2-vae.safetensors'];
let gpuCache;
export async function engineHealth(){const missing=[];for(const file of required)try{await access(join(HOME,'ComfyUI','models',file));}catch{missing.push(file);}for(const file of [PYTHON,join(HOME,'ComfyUI/main.py')])try{await access(file);}catch{missing.push(file);}if(!gpuCache||Date.now()-gpuCache.at>15000){try{const {stdout}=await promisify(execFile)('nvidia-smi',['--query-gpu=name,memory.total','--format=csv,noheader,nounits'],{timeout:2500,windowsHide:true});gpuCache={at:Date.now(),name:stdout.trim().split(',')[0],available:true};}catch{gpuCache={at:Date.now(),available:false};}}if(!gpuCache.available)missing.push('NVIDIA GPU / driver');return {ready:missing.length===0,missing,gpu:gpuCache.name,models:['Anima Turbo','FLUX.2'],localOnlyComfy:true};}
const localRequest=req=>['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)&&!req.headers['x-forwarded-for']&&!req.headers['cf-connecting-ip']&&/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host??'');
async function body(req){let data='';for await(const chunk of req){data+=chunk;if(data.length>32000000)throw Error('Слишком большой запрос');}return JSON.parse(data||'{}');}
export async function createGeneratorService({token,health=engineHealth,render=generateFrame,storage=directory}={}){
 await mkdir(storage,{recursive:true});if(!token){try{token=JSON.parse(await readFile(join(storage,'connection.json'),'utf8')).token;}catch{token=randomBytes(32).toString('hex');}await writeFile(join(storage,'connection.json'),JSON.stringify({token,port:4180}),{mode:0o600});}
 let tail=Promise.resolve(),queued=0;const jobs=new Map();
 const authorized=req=>{const value=req.headers.authorization??'',expected='Bearer '+token;return Buffer.byteLength(value)===Buffer.byteLength(expected)&&timingSafeEqual(Buffer.from(value),Buffer.from(expected));};
 return http.createServer(async(req,res)=>{
  const send=(value,status=200)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value));};
  try{const url=new URL(req.url,'http://127.0.0.1');
   if(url.pathname==='/v1/health'&&req.method==='GET'){send({...await health(),authorized:authorized(req),queued});return;}
   if(url.pathname==='/v1/render'&&req.method==='POST'){
    if(!authorized(req)){send({error:'Нужен код доступа к серверу генерации'},401);return;}
    const input=await body(req);if(!['base','edit'].includes(input.kind)||typeof input.prompt!=='string'||input.prompt.length>12000||!Number.isSafeInteger(input.seed))throw Error('Неверный запрос генерации');imageWritingMode(input.writing);
    if(input.kind==='edit'){validateRegions(input.regions);if(typeof input.baseImage!=='string'||input.baseImage.length>25000000)throw Error('Нужен исходный PNG');}
    const key=createHash('sha256').update(JSON.stringify(input)).digest('hex');if(input.async&&jobs.has(key)&&jobs.get(key).state!=='error'){send({jobId:key,state:jobs.get(key).state},202);return;}if(queued>=4){send({error:'Очередь заполнена. Попробуй через минуту.'},429);return;}const folder=join(storage,'frames',key);await mkdir(folder,{recursive:true});const output=join(folder,'result.png');
    const job={id:key,state:'queued'};jobs.set(key,job);const work=async()=>{job.state='generating';try{await access(output);return;}catch{}const base=join(folder,'source.png');if(input.kind==='edit'){const bytes=Buffer.from(input.baseImage,'base64');if(bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('Повреждённый исходный PNG');await writeFile(base,bytes);}await render({kind:input.kind,prompt:input.prompt,seed:input.seed,writing:input.writing,regions:input.regions,basePath:base,outputPath:output});};
    queued++;const task=tail.catch(()=>{}).then(work).then(()=>{job.state='ready';},error=>{job.state='error';job.error=String(error.message).slice(0,500);throw error;}).finally(()=>queued--);tail=task;
    if(input.async){void task.catch(()=>{});send({jobId:key,state:job.state},202);return;}await task;
    let verification;try{verification=JSON.parse(await readFile(output+'.verification.json','utf8'));}catch{}send({image:(await readFile(output)).toString('base64'),verification});return;
   }
   const match=url.pathname.match(/^\/v1\/jobs\/([a-f0-9]{64})$/);
   if(match&&req.method==='GET'){
    if(!authorized(req)){send({error:'Нужен код доступа'},401);return;}
    const id=match[1],job=jobs.get(id);if(!job){send({error:'Задание не найдено'},404);return;}
    if(job.state!=='ready'){send({state:job.state,error:job.error});return;}
    const output=join(storage,'frames',id,'result.png');let verification;try{verification=JSON.parse(await readFile(output+'.verification.json','utf8'));}catch{}
    send({state:'ready',image:(await readFile(output)).toString('base64'),verification});return;
   }
   if(url.pathname==='/configure'&&req.method==='POST'){
    if(!localRequest(req)){send({error:'Настройка доступна только на этом ПК'},403);return;}
    if(req.headers.origin&&!/^http:\/\/(127\.0\.0\.1|localhost):4180$/.test(req.headers.origin)){send({error:'Неверный источник'},403);return;}
    const input=await body(req);const {generatorURL}=await import('./generation-router.mjs');const authorURL=input.authorURL?generatorURL(input.authorURL):'';if(typeof input.authorToken!=='string'||input.authorToken.length>200)throw Error('Неверный код доступа');await writeFile(join(ROOT,'data','generation-router.json'),JSON.stringify({authorURL,authorToken:input.authorToken}),{mode:0o600});send({saved:true});return;
   }
   if(url.pathname==='/'&&req.method==='GET'){
    if(!localRequest(req)){send({error:'Панель доступна только на ПК владельца. Для игры используй адрес игры.'},403);return;}
    const info=await health(),ips=Object.values(networkInterfaces()).flat().filter(i=>i.family==='IPv4'&&!i.internal).map(i=>`http://${i.address}:4180`);
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
    res.end(`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Living Language · Генератор</title><style>body{background:#0e1b2c;color:#efe2c9;font:16px Segoe UI,sans-serif;max-width:780px;margin:7vh auto;padding:25px}h1{font:38px Georgia}section{padding:25px;background:#182b40;border:1px solid #e5c58b30;border-radius:18px;margin:20px 0}input,button{font:inherit;padding:12px;border-radius:10px;border:1px solid #c3b18b44;background:#0d1d30;color:#f3dfbc;margin:8px 0;width:94%}button{background:#e7c48c;color:#1b2535;cursor:pointer}code{word-break:break-all;font-size:13px}small,p{line-height:1.8;color:#b7c5d2}</style><h1>Living Language<br>Сервер генерации</h1><section><h2>${info.ready?'🟢 Online':'🔴 Нужна установка моделей'}</h2><p>Anima Turbo · FLUX.2. Генерация выполняется на этом ПК. Чтобы прекратить доступ, закрой окно программы.</p>${info.missing.length?'<p>Запусти Install-Generator.ps1. Не хватает компонентов: '+info.missing.join(', ')+'</p>':''}<p>Адреса домашней сети:</p><code>${ips.join('<br>')||'http://127.0.0.1:4180'}</code><p>Код доступа — передавай только своим игрокам:</p><code>${token}</code><p><a style="color:#e7c48c" href="http://127.0.0.1:4173">Открыть игру</a></p></section><section><h2>Приоритетный ПК автора</h2><p>На другом ПК укажи адрес и код из программы автора. Если он Offline, игра использует местный генератор. Пустой адрес — использовать этот ПК как авторский.</p><form id="config"><label>Адрес сервера автора<input id="address" placeholder="http://192.168.1.10:4180" maxlength="250"></label><label>Код доступа<input id="key" type="password" autocomplete="off" maxlength="200"></label><button>Сохранить подключение</button></form><p id="result"></p></section><script>document.getElementById('config').onsubmit=async e=>{e.preventDefault();const r=await fetch('/configure',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({authorURL:document.getElementById('address').value,authorToken:document.getElementById('key').value})});const j=await r.json();document.getElementById('result').textContent=r.ok?'Сохранено. Игра выберет доступный сервер.':j.error;};</script></html>`);return;
   }send({error:'Не найдено'},404);
  }catch(e){send({error:e.message},400);}
 });
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){const server=await createGeneratorService();server.listen(Number(process.env.LIVING_LANGUAGE_GENERATOR_PORT)||4180,process.env.LIVING_LANGUAGE_GENERATOR_BIND||'0.0.0.0',()=>console.log('Living Language Generator: http://127.0.0.1:4180 — закрой программу, чтобы остановить доступ.'));}
