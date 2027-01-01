import {routedFrame} from './generation-router.mjs';
import {createHash} from 'node:crypto';
import {readFile,writeFile,rename,mkdir,access,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,join} from 'node:path';
import {planScene} from './src/novel/visual-plan.mjs';
import {validateScene} from './src/novel/story.mjs';
import {freshState} from './src/learning.js';
import {generateFrame} from './local-image-engine.mjs';
const ROOT=fileURLToPath(new URL('./',import.meta.url));
export class SceneMediaQueue{
 constructor({directory=process.env.LIVING_LANGUAGE_MEDIA_DIR||join(ROOT,'data','generated'),generate=generateFrame}={}){this.directory=directory;this.generate=generate;this.jobs=new Map();this.tail=Promise.resolve();this.preparing=new Map();}
 async save(job){await mkdir(join(this.directory,job.id),{recursive:true});const p=join(this.directory,job.id,'manifest.json');await writeFile(p+'.tmp',JSON.stringify(job,null,2));await rename(p+'.tmp',p);}
 async prepare(scene,previousJobId){
  let plan=planScene(scene);if(previousJobId){
   const previous=await this.get(previousJobId);
   if(previous&&previous.plan.sceneId!==scene.id&&previous.plan.frames[0].canonical&&previous.plan.frames[0].canonical===plan.frames[0].canonical){
    const last=previous.plan.continuationFrame??previous.plan.beatFrames.at(-1);
    if(previous.frames[last]?.status==='ready'){
     const catalog=(previous.plan.catalog??[]).flatMap(entry=>entry.donor?[entry]:previous.frames[entry.frameId]?.status==='ready'?[{key:entry.key,regions:entry.regions,donor:{jobId:previous.id,frameId:entry.frameId}}]:[]);
     plan=planScene(scene,{initialStates:previous.plan.endStates,catalog});plan.frames[0].inheritFrom={jobId:previous.id,frameId:last};
    }
   }
  }
  const id=createHash('sha256').update(JSON.stringify({engine:'anima-flux2-state-reuse-writing-v5',plan})).digest('hex').slice(0,32);
  if(this.jobs.has(id))return this.jobs.get(id);if(this.preparing.has(id))return this.preparing.get(id);
  const creating=this.create(plan,id);this.preparing.set(id,creating);try{return await creating;}finally{this.preparing.delete(id);}
 }
 async create(plan,id){
  if([...this.jobs.values()].filter(j=>['queued','generating'].includes(j.state)).length>=4)throw Error('Очередь заполнена. Дождись текущей локации.');
  let previous;try{previous=JSON.parse(await readFile(join(this.directory,id,'manifest.json'),'utf8'));}catch{}
  const frames={};for(const f of plan.frames){let ready=false;if(previous?.frames?.[f.id]?.status==='ready')try{await access(join(this.directory,id,f.id+'.png'));ready=true;}catch{}frames[f.id]={status:ready?'ready':'queued',url:`/api/visuals/assets/${id}/${f.id}.png`};}
  const job={id,plan,frames,state:'queued',createdAt:Date.now(),cancelRequested:false};this.jobs.set(id,job);await this.save(job);
  this.tail=this.tail.then(()=>this.run(job),()=>this.run(job));return job;
 }
 async run(job){
  if(job.cancelRequested){job.state='cancelled';await this.save(job);return;}
  job.state='generating';await this.save(job);
  for(const frame of job.plan.frames){
   if(job.cancelRequested){job.state='cancelled';break;}
   if(job.frames[frame.id].status==='ready')continue;
   if(frame.kind!=='base'&&(job.frames[frame.sourceId??'base']?.status!=='ready'||frame.donorId&&job.frames[frame.donorId]?.status!=='ready')){job.frames[frame.id].status='error';job.frames[frame.id].error='Базовый кадр не готов';continue;}
   const item=job.frames[frame.id];item.status='generating';delete item.error;await this.save(job);
   try{await this.generate({kind:frame.kind,prompt:frame.prompt,writing:frame.writing,seed:parseInt(job.id.slice(0,8),16)&0x7fffffff,basePath:join(this.directory,job.id,(frame.sourceId??'base')+'.png'),regions:frame.regions,protectedRegions:frame.protectedRegions,donorPath:frame.donorFrom?join(this.directory,frame.donorFrom.jobId,frame.donorFrom.frameId+'.png'):frame.donorId?join(this.directory,job.id,frame.donorId+'.png'):undefined,canonical:frame.canonical,patch:frame.patch,inheritPath:frame.inheritFrom?join(this.directory,frame.inheritFrom.jobId,frame.inheritFrom.frameId+'.png'):undefined,outputPath:join(this.directory,job.id,frame.id+'.png')});item.status='ready';}
   catch(e){item.status='error';item.error=String(e.message).slice(0,500);}
   await this.save(job);
  }
  if(job.state!=='cancelled')job.state=Object.values(job.frames).every(f=>f.status==='ready')?'ready':'error';await this.save(job);
 }
 async get(id){if(!/^[a-f0-9]{32}$/.test(id))return null;if(this.jobs.has(id))return this.jobs.get(id);try{const job=JSON.parse(await readFile(join(this.directory,id,'manifest.json'),'utf8'));return job.id===id?job:null;}catch{return null;}}
 async retry(id){const job=await this.get(id);if(!job)throw Error('Локация не найдена');if(this.jobs.has(id)&&['queued','generating'].includes(job.state))return job;job.cancelRequested=false;job.state='queued';for(const f of Object.values(job.frames))if(f.status!=='ready'){f.status='queued';delete f.error;}this.jobs.set(id,job);await this.save(job);this.tail=this.tail.then(()=>this.run(job),()=>this.run(job));return job;}
 // Frees the pictures of forgotten stories; jobs still being drawn are left alone.
 async purge(ids,keep=[]){let removed=0;for(const id of ids){if(!/^[a-f0-9]{32}$/.test(id)||keep.includes(id)||['queued','generating'].includes(this.jobs.get(id)?.state))continue;this.jobs.delete(id);await rm(join(this.directory,id),{recursive:true,force:true});removed++;}return removed;}
 async cancel(id){const j=this.jobs.get(id);if(j&&['queued','generating'].includes(j.state)){j.cancelRequested=true;await this.save(j);}return j;}
}
export const sceneMedia=new SceneMediaQueue({generate:routedFrame});
async function body(req){let s='';for await(const c of req){s+=c;if(s.length>150000)throw Error('Слишком большой запрос');}return JSON.parse(s||'{}');}
export async function handleVisualApi(req,res,url){
 if(!url.pathname.startsWith('/api/visuals/'))return false;
 const send=(v,status=200)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(v));};
 try{
  if(url.pathname==='/api/visuals/prepare'&&req.method==='POST'){const input=await body(req);const scene=validateScene(input.scene,freshState(),{visualOnly:true});send(await sceneMedia.prepare(scene,input.previousJobId),202);return true;}
  if(url.pathname==='/api/visuals/purge'&&req.method==='POST'){const input=await body(req);send({removed:await sceneMedia.purge(Array.isArray(input.ids)?input.ids.slice(0,2000):[],Array.isArray(input.keep)?input.keep:[])});return true;}
  let match=url.pathname.match(/^\/api\/visuals\/jobs\/([a-f0-9]{32})(?:\/(retry|cancel))?$/);
  if(match){const [,id,action]=match;let job;if(req.method==='GET'&&!action)job=await sceneMedia.get(id);else if(req.method==='POST'&&action){await body(req);job=action==='retry'?await sceneMedia.retry(id):await sceneMedia.cancel(id);}else{send({error:'Метод недоступен'},405);return true;}send(job??{error:'Локация не найдена'},job?200:404);return true;}
  match=url.pathname.match(/^\/api\/visuals\/assets\/([a-f0-9]{32})\/([a-z][a-z0-9-]{0,39})\.png$/);
  if(match&&req.method==='GET'){const [,id,frame]=match,job=await sceneMedia.get(id);if(job?.frames[frame]?.status!=='ready'){send({error:'Кадр не готов'},404);return true;}const bytes=await readFile(join(sceneMedia.directory,id,frame+'.png'));res.writeHead(200,{'Content-Type':'image/png','Cache-Control':'public,max-age=31536000,immutable'});res.end(bytes);return true;}
  send({error:'Неизвестный маршрут'},404);
 }catch(e){send({error:e.message},400);}return true;
}
