import {watchIdle} from './idle-stop.mjs';
import {imagePrompt,IMAGE_TEXT_NEGATIVE} from './src/novel/image-writing.mjs';
import {compositeScene} from './image-composite.mjs';
import {validateRegions,STATION_PATCHES} from './src/novel/regions.mjs';
import {openSync,closeSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {access,mkdir,readFile,writeFile,rename,copyFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=fileURLToPath(new URL('./',import.meta.url));
import {HOME,PYTHON} from './image-runtime.mjs';
export {HOME} from './image-runtime.mjs';
const COMFY=process.env.LIVING_LANGUAGE_COMFY_URL||'http://127.0.0.1:8188';
if(!['127.0.0.1','localhost','[::1]'].includes(new URL(COMFY).hostname))throw Error('ComfyUI must be local');
let starting,child;
export function imageWorkflow(kind,prompt,seed,reference,maskReference,{writing='none',alphabetReference}={}){
 const n=(class_type,inputs)=>({class_type,inputs});const edit=kind==='edit';
 const p={
 '1':n('UNETLoader',{unet_name:edit?'flux-2-klein-4b-fp8.safetensors':'anima-turbo-v1.2.safetensors',weight_dtype:'default'}),
 '2':n('CLIPLoader',{clip_name:edit?'qwen_3_4b_fp4_flux2.safetensors':'qwen_3_06b_base.safetensors',type:edit?'flux2':'stable_diffusion',device:'default'}),
 '3':n('VAELoader',{vae_name:edit?'flux2-vae.safetensors':'qwen_image_vae.safetensors'}),
 '4':n('CLIPTextEncode',{text:imagePrompt(prompt,{writing}),clip:['2',0]}),'5':n('CLIPTextEncode',{text:IMAGE_TEXT_NEGATIVE,clip:['2',0]})};
 if(edit){
  if(!reference)throw Error('FLUX.2 requires the base image');
  Object.assign(p,{'6':n('EmptyFlux2LatentImage',{width:1280,height:720,batch_size:1}),'7':n('RandomNoise',{noise_seed:seed}),'8':n('KSamplerSelect',{sampler_name:'euler'}),'9':n('Flux2Scheduler',{steps:4,width:1280,height:720}),'20':n('LoadImage',{image:reference}),'21':n('VAEEncode',{pixels:['20',0],vae:['3',0]}),'22':n('ReferenceLatent',{conditioning:['4',0],latent:['21',0]}),'23':n('ReferenceLatent',{conditioning:['5',0],latent:['21',0]}),'11':n('CFGGuider',{model:['1',0],positive:['22',0],negative:['23',0],cfg:1}),'12':n('SamplerCustomAdvanced',{noise:['7',0],guider:['11',0],sampler:['8',0],sigmas:['9',0],latent_image:['6',0]})});
  if(alphabetReference){p['26']=n('LoadImage',{image:alphabetReference});p['27']=n('VAEEncode',{pixels:['26',0],vae:['3',0]});p['28']=n('ReferenceLatent',{conditioning:['22',0],latent:['27',0]});p['29']=n('ReferenceLatent',{conditioning:['23',0],latent:['27',0]});p['11'].inputs.positive=['28',0];p['11'].inputs.negative=['29',0];}
  if(maskReference){p['24']=n('LoadImageMask',{image:maskReference,channel:'red'});p['25']=n('SetLatentNoiseMask',{samples:['21',0],mask:['24',0]});p['12'].inputs.latent_image=['25',0];}
 }else Object.assign(p,{'6':n('EmptyLatentImage',{width:1280,height:720,batch_size:1}),'12':n('KSampler',{model:['1',0],seed,steps:10,cfg:1,sampler_name:'euler',scheduler:'simple',positive:['4',0],negative:['5',0],latent_image:['6',0],denoise:1})});
 p['13']=n('VAEDecode',{samples:['12',0],vae:['3',0]});p['14']=n('SaveImage',{images:['13',0],filename_prefix:'living-language/scene'});return p;
}
async function alive(){try{return (await fetch(COMFY+'/system_stats',{signal:AbortSignal.timeout(1200)})).ok;}catch{return false;}}
export async function ensureComfy(){
 if(await alive())return;
 if(starting)return starting;
 starting=(async()=>{
  const python=PYTHON,main=join(HOME,'ComfyUI','main.py');await access(python);await access(main);
  // ComfyUI can outlive the game. Its progress bar must never write to a dead parent pipe.
  const dir=join(ROOT,'data','generator-service');
  await mkdir(dir,{recursive:true});
  const log=openSync(join(dir,'comfy-last-run.log'),'w');
  let failure;
  try{
    child=spawn(python,['-u',main,'--listen','127.0.0.1','--port',new URL(COMFY).port||'8188','--offline','--disable-all-custom-nodes','--reserve-vram','1','--disable-dynamic-vram','--disable-pinned-memory'],{cwd:join(HOME,'ComfyUI'),windowsHide:true,stdio:['ignore',log,log],env:{...process.env,HF_HUB_DISABLE_TELEMETRY:'1'}});
  }finally{closeSync(log);}
  child.on('error',e=>failure=e);child.unref();
  if(child.pid)watchIdle('comfy',child.pid,new URL(COMFY).origin);
  for(let i=0;i<120;i++){if(await alive())return;if(failure||child.exitCode!==null)throw Error('ComfyUI не запустился. Проверь локальные модели.');await new Promise(r=>setTimeout(r,1000));}
  throw Error('ComfyUI не успел запуститься');
 })().finally(()=>starting=null);return starting;
}
export async function generateFrame({kind,prompt,seed,basePath,outputPath,regions,protectedRegions,donorPath,canonical,patch,inheritPath,writing='none',onProgress=()=>{}}){
 await mkdir(resolve(outputPath,'..'),{recursive:true});
 if(kind==='base'&&inheritPath){await copyFile(inheritPath,outputPath);return;}
 if(kind==='base'&&canonical==='station-nox-v1'){await copyFile(join(ROOT,'public','novel','station-canonical-closed.png'),outputPath);return;}
 if(kind==='reuse'){if(!donorPath)throw Error('Нет сохранённого состояния');await compositeScene({source:basePath,candidate:donorPath,output:outputPath,regions,protectedRegions,blend:'exact'});return;}
 if(kind==='edit')validateRegions(regions);
 if(kind==='edit'&&Object.hasOwn(STATION_PATCHES,patch)){const approved=STATION_PATCHES[patch];await compositeScene({source:basePath,candidate:join(ROOT,'public','novel',approved.file),output:outputPath,regions,protectedRegions,blend:approved.blend});return;}
 await ensureComfy();let reference,maskReference;
 if(kind==='edit'){
  const form=new FormData();form.set('image',new Blob([await readFile(basePath)],{type:'image/png'}),'living-language-base.png');form.set('type','input');form.set('overwrite','true');
  const r=await fetch(COMFY+'/upload/image',{method:'POST',body:form,signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('Не удалось передать базовый кадр в FLUX.2');const upload=await r.json();reference=[upload.subfolder,upload.name].filter(Boolean).join('/');
 }
 if(kind==='edit'){
  const maskPath=outputPath+'.generation-mask.png';
  await compositeScene({source:basePath,output:maskPath,regions,protectedRegions,maskOnly:true});
  const form=new FormData();form.set('image',new Blob([await readFile(maskPath)],{type:'image/png'}),'living-language-mask.png');form.set('type','input');form.set('overwrite','true');
  const r=await fetch(COMFY+'/upload/image',{method:'POST',body:form,signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('Не удалось передать маску в FLUX.2');const upload=await r.json();maskReference=[upload.subfolder,upload.name].filter(Boolean).join('/');
 }
 const graph=imageWorkflow(kind,prompt,seed,reference,maskReference,{writing});
 await mkdir(resolve(outputPath,'..'),{recursive:true});await writeFile(outputPath+'.workflow.json',JSON.stringify(graph,null,2));
 const r=await fetch(COMFY+'/prompt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:graph,client_id:'living-language-game'}),signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error('ComfyUI отклонил кадр: '+(await r.text()).slice(0,400));const {prompt_id}=await r.json();const start=Date.now();
 for(;;){
  const h=await fetch(COMFY+'/history/'+prompt_id,{signal:AbortSignal.timeout(15000)});if(!h.ok)throw Error('ComfyUI потерял задание');const entry=(await h.json())[prompt_id];
  if(entry?.status?.status_str==='error'){
   const detail=entry.status.messages?.find(([type])=>type==='execution_error')?.[1]?.exception_message?.trim()||'Не удалось нарисовать кадр.';
   throw Error(detail.includes('Broken pipe')?'Прервалась связь с генератором. Перезапусти ComfyUI и повтори попытку.':detail.slice(0,220));
  }
  if(entry?.status?.completed){
   const img=entry.outputs?.['14']?.images?.[0];if(!img)throw Error('Генератор не вернул PNG');
   const view=await fetch(COMFY+'/view?'+new URLSearchParams(img),{signal:AbortSignal.timeout(30000)});if(!view.ok)throw Error('Кадр не скачан');const data=Buffer.from(await view.arrayBuffer());
   if(data.length<8||data.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('Неверный формат изображения');
   const target=kind==='edit'?outputPath+'.raw.png':outputPath;const tmp=target+'.tmp';await writeFile(tmp,data);await rename(tmp,target);if(kind==='edit')await compositeScene({source:basePath,candidate:target,output:outputPath,regions,protectedRegions});return;
  }
  if(Date.now()-start>600000)throw Error('Генерация кадра превысила 10 минут');onProgress();await new Promise(r=>setTimeout(r,700));
 }
}
