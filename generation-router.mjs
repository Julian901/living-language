import {readFile,writeFile,unlink} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {generateFrame} from './local-image-engine.mjs';
import {compositeScene} from './image-composite.mjs';
const ROOT=fileURLToPath(new URL('./',import.meta.url));
const localURL='http://127.0.0.1:4180';
let cached=null;
export function generatorURL(value){const url=new URL(value);if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.search||url.hash)throw Error('Нужен HTTP/HTTPS-адрес генератора без параметров');if(url.protocol==='http:'&&!/^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(url.hostname))throw Error('Для внешнего сервера нужен HTTPS');return url.origin;}
async function configuration(){let remote={},local={};try{remote=JSON.parse(await readFile(join(ROOT,'data','generation-router.json'),'utf8'));}catch{}try{local=JSON.parse(await readFile(join(ROOT,'data','generator-service','connection.json'),'utf8'));}catch{}return {author:{url:generatorURL(process.env.LIVING_LANGUAGE_AUTHOR_GENERATOR_URL||remote.authorURL||localURL),token:process.env.LIVING_LANGUAGE_AUTHOR_GENERATOR_TOKEN||remote.authorToken||local.token||''},local:{url:localURL,token:local.token||''}};}
async function probe(endpoint){try{const r=await fetch(endpoint.url+'/v1/health',{headers:endpoint.token?{Authorization:'Bearer '+endpoint.token}:{},signal:AbortSignal.timeout(1700)});if(!r.ok)return null;const health=await r.json();return health.ready&&health.authorized?health:null;}catch{return null;}}
export async function chooseGenerator({force=false}={}){
 if(!force&&cached&&Date.now()-cached.at<2000)return cached;
 cached={at:Date.now(),...await pickGenerator(await configuration())};return cached;
}
export async function pickGenerator(config,probeEndpoint=probe){const author=await probeEndpoint(config.author);let local=null;if(!author&&config.local.url!==config.author.url)local=await probeEndpoint(config.local);return {online:!!(author||local),source:author?'author':local?'local':null,endpoint:author?config.author:local?config.local:null,authorOnline:!!author,localOnline:!!local,health:author||local};}
export async function handleGenerationApi(req,res,url){if(url.pathname!=='/api/generation/status')return false;const status=await chooseGenerator();res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify({online:status.online,source:status.source,authorOnline:status.authorOnline,localOnline:status.localOnline,download:'/downloads/Living-Language-Generator.zip'}));return true;}
export async function routedFrame(options){
 // Pixel reuse and approved assets remain local. Only a new model inference
 // goes over the GPU service, never progress, ChatGPT tokens or learning data.
 if(options.kind==='reuse'||options.inheritPath||options.canonical||options.patch)return generateFrame(options);
 let choice=await chooseGenerator({force:true});if(!choice.online)throw Error('Генератор Offline. Запусти программу генерации или дождись сервера автора.');
 const payload={async:true,kind:options.kind,prompt:options.prompt,seed:options.seed,writing:options.writing,regions:options.regions,...(options.kind==='edit'?{baseImage:(await readFile(options.basePath)).toString('base64')}:{})};
 const render=async endpoint=>{
  const headers={Authorization:'Bearer '+endpoint.token,'Content-Type':'application/json'};
  const r=await fetch(endpoint.url+'/v1/render',{method:'POST',headers,body:JSON.stringify(payload),signal:AbortSignal.timeout(30000)});let result=await r.json();if(!r.ok)throw Error(result.error??'Генерация остановилась');
  if(result.image)return result;
  const job=result.jobId;if(!/^[a-f0-9]{64}$/.test(job))throw Error('Генератор не создал задание');
  for(let attempt=0;attempt<600;attempt++){
   await new Promise(r=>setTimeout(r,1000));const status=await fetch(endpoint.url+'/v1/jobs/'+job,{headers,signal:AbortSignal.timeout(20000)});result=await status.json();
   if(!status.ok||result.state==='error')throw Error(result.error??'Ошибка локального генератора');if(result.state==='ready')return result;
  }throw Error('Превышено время генерации');
 };
 let result;try{result=await render(choice.endpoint);}catch(error){const config=await configuration();if(choice.source!=='author'||choice.endpoint.url===config.local.url||!await probe(config.local))throw error;result=await render(config.local);}
 const bytes=Buffer.from(result.image,'base64');if(bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('Генератор вернул повреждённый PNG');if(options.kind==='edit'&&options.protectedRegions?.length){
  // Remote generators may run an older build: enforce preservation locally too.
  const patchPath=options.outputPath+'.remote-patch.png';await writeFile(patchPath,bytes);
  try{await compositeScene({source:options.basePath,candidate:patchPath,output:options.outputPath,regions:options.regions,protectedRegions:options.protectedRegions,blend:'exact'});}
  finally{await unlink(patchPath).catch(()=>{});}
 }else await writeFile(options.outputPath,bytes);
 if(result.verification)await writeFile(options.outputPath+'.verification.json',JSON.stringify(result.verification,null,2));
}
