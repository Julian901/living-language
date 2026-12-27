// Who is who in the current story. Speakers are listed at once; Qwen reads each
// finished chapter in the background and adds names with a short description.
const plain=name=>String(name).split('·')[0].trim().toLowerCase().replace(/ё/g,'е');
const skip=/^(рассказчик|игрок|капитан|ты|вы|я|матросы|команда)$/u;

export function addCharacters(cast,list){
 for(const {name,about} of list){
  const key=plain(name),old=cast.list.find(c=>plain(c.name)===key);
  if(!key||skip.test(key))continue;
  if(!old)cast.list.push({name:String(name).split('·')[0].trim().slice(0,40),about:String(about??'').slice(0,160)});
  else if(!old.about&&about)old.about=String(about).slice(0,160);
 }
}

let running=false,problem='',open=false,panel=null;

export function castPanel(novel){
 panel=document.createElement('details');panel.className='cast-panel';panel.open=open;
 panel.ontoggle=event=>{open=event.target.open;};
 paint(novel.cast);return panel;
}
function paint(cast){
 if(!panel)return;
 const add=(parent,tag,value)=>{const el=document.createElement(tag);el.textContent=value;parent.append(el);return el;};
 panel.replaceChildren();
 add(panel,'summary','Персонажи · '+(cast?.list.length??0));
 const list=add(panel,'dl','');
 for(const c of cast?.list??[]){add(list,'dt',c.name);add(list,'dd',c.about||'Описание появится, когда Qwen прочитает главу.');}
 const note=running?'Qwen читает историю…':problem||(cast?.list.length?'':'Пока никого. Персонажи появятся по ходу истории.');
 if(note)add(panel,'small',note);
}

// One chapter per request keeps the local model within its small context.
export async function syncCast({novel,library,post,current,save}){
 const storyId=novel.storyId??'between-rains';
 if(novel.cast?.storyId!==storyId)novel.cast={storyId,done:[],list:[]};
 const cast=novel.cast;
 const chapters=[...(library?.find(e=>e.id===storyId)?.chapters??[])];
 if(novel.phase!=='story'&&novel.scene.beats&&!chapters.some(c=>c.id===novel.scene.id))chapters.push(novel.scene);
 for(const chapter of chapters)addCharacters(cast,chapter.beats.filter(b=>b.speaker).map(b=>({name:b.speaker,about:b.speaker.split('·')[1]?.trim()??''})));
 if(running)return;
 running=true;problem='';
 try{
  for(const chapter of chapters){
   if(cast.done.includes(chapter.id))continue;
   if(current()?.cast!==cast)break;
   paint(cast);
   const text=chapter.beats.map(b=>b.speaker+': '+b.text).join('\n');
   const {characters}=await post('/api/qwen/characters',{known:cast.list.filter(c=>c.about).map(c=>c.name),text});
   addCharacters(cast,characters);cast.done.push(chapter.id);save();
  }
 }catch{problem='Qwen сейчас недоступен — описания появятся позже.';}
 finally{running=false;if(current()?.cast===cast)paint(cast);}
}
