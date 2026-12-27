export class SceneMediaPlayer{
 constructor({status,changed,enabled=true}={}){this.onStatus=status??(()=>{});this.onChanged=changed??(()=>{});this.enabled=enabled;this.token=0;this.job=null;this.loaded=new Map();this.pending=new Map();}
 async json(url,value){const r=await fetch(url,value===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(value)});const d=await r.json();if(!r.ok)throw Error(d.error||'Не удалось подготовить иллюстрации');return d;}
 async load(url){if(this.loaded.has(url))return;if(!this.pending.has(url))this.pending.set(url,new Promise((resolve,reject)=>{const image=new Image();image.onload=async()=>{try{await image.decode();}catch{}this.loaded.set(url,image);resolve();};image.onerror=()=>reject(Error('Кадр не загрузился'));image.src=url;}).finally(()=>this.pending.delete(url)));await this.pending.get(url);}
 async prepare(scene,previousJobId){
  const token=++this.token;this.job=null;if(!this.enabled){this.onStatus('Готовые иллюстрации');return;}
  this.onStatus('Подготавливаем локацию…');
  try{const job=await this.json('/api/visuals/prepare',{scene,previousJobId});if(token!==this.token)return;this.job=job;this.onChanged(job);void this.poll(token);return job;}
  catch(e){if(token===this.token)this.onStatus(e.message,true);}
 }
 async poll(token){
  while(token===this.token&&this.enabled&&this.job){
   const j=this.job,frames=Object.values(j.frames);this.onStatus(`Иллюстрации ${frames.filter(x=>x.status==='ready').length}/${frames.length}${j.state==='error'?' · нужна повторная попытка':''}`,j.state==='error');
   await Promise.allSettled(frames.filter(x=>x.status==='ready').map(x=>this.load(x.url)));
   if(token!==this.token)return;this.onChanged(j);
   if(['ready','error','cancelled'].includes(j.state))return;
   await new Promise(r=>setTimeout(r,700));if(token!==this.token)return;
   try{const next=await this.json('/api/visuals/jobs/'+j.id);if(token===this.token)this.job=next;}catch(e){if(token===this.token){this.job.state='error';this.job.error=e.message;this.onStatus(e.message,true);}return;}
  }
 }
 frameId(beat){return this.job?.plan.beatFrames[beat]??'base';}
 frameCue(beat){return this.job?.plan.frameCues?.[beat];}
 async waitFor(beat,{continuation=false,beforeCue=false}={}){
  if(!this.enabled)return null;const token=this.token;
  // prepare's POST may still be pending; never show another scene's completed job.
  for(let i=0;!this.job&&i<60&&token===this.token;i++)await new Promise(r=>setTimeout(r,100));
  if(!this.job)throw Error('Локация не подготовлена. Повтори загрузку иллюстраций.');
  const id=continuation?(this.job.plan.continuationFrame??this.job.plan.beatFrames.at(-1)):beforeCue?(this.job.plan.beatStartFrames?.[beat]??this.frameId(beat)):this.frameId(beat);
  for(;;){
   if(token!==this.token)throw Error('Локация уже сменилась');const f=this.job.frames[id];
   if(f?.status==='ready'){await this.load(f.url);if(token!==this.token)throw Error('Локация уже сменилась');return f.url;}
   if(!f||['error','cancelled'].includes(this.job.state)||f.status==='error')throw Error(f?.error||'Кадр не готов. Повтори генерацию.');
   await new Promise(r=>setTimeout(r,150));
  }
 }
 async retry(){if(!this.job)throw Error('Сначала открой локацию');this.job=await this.json('/api/visuals/jobs/'+this.job.id+'/retry',{});void this.poll(++this.token);}
}
