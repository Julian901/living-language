// Who is who in the current story. Speakers are listed at once; Qwen reads each
// finished chapter in the background and adds names with a short description.
import {icon} from './ui.mjs';
const short=name=>String(name).split('·')[0].trim();
// Russian case endings must not turn one person into several: Биа, Бия, Бие.
const stem=word=>word.length<3?word:word.replace(/(?:ей|ой|ею|ою|ем|ом|[аеиоуыэюяй])$/u,'');
const keyOf=name=>short(name).toLowerCase().replace(/ё/g,'е').split(/\s+/u).map(stem).join(' ');
const skip=/^(рассказчик|игрок|капитан|ты|вы|я|матросы|команда)$/iu;

export function addCharacters(cast,list){
 for(const {name,about} of list){
  if(!short(name)||skip.test(short(name)))continue;
  const key=keyOf(name),info=String(about??'').slice(0,160),old=cast.list.find(c=>keyOf(c.name)===key);
  if(!old)cast.list.push({name:short(name).slice(0,40),about:info});
  else if(info.length>old.about.length)old.about=info; // the fuller description wins
 }
}

let running=false,open=false,panel=null,toggle=null;

export function removeCast(){panel?.remove();toggle?.remove();panel=toggle=null;}
// The button sits beside the hint; the list unfolds under the controls.
export function mountCast(novel,controls){
 removeCast();
 toggle=document.createElement('button');toggle.type='button';toggle.className='cast-button';
 toggle.setAttribute('aria-controls','cast-panel');
 panel=document.createElement('div');panel.id='cast-panel';panel.className='cast-panel';
 toggle.onclick=()=>{open=!open;show();if(open)setTimeout(()=>panel?.scrollIntoView({block:'nearest',behavior:'smooth'}),320);};
 const hint=controls.querySelector('.hint-button');
 if(hint)hint.after(toggle);else controls.prepend(toggle);
 controls.after(panel);
 paint(novel.cast);
 show();
}
function show(){
 panel?.classList.toggle('open',open);
 toggle?.setAttribute('aria-expanded',String(open));
}
function paint(cast){
 if(!panel)return;
 const add=(parent,tag,value,cls)=>{const el=document.createElement(tag);el.textContent=value;if(cls)el.className=cls;parent.append(el);return el;};
 toggle.innerHTML=icon('people')+'<span>Персонажи</span>';
 add(toggle,'b',String(cast?.list.length??0));
 toggle.classList.toggle('reading',running);
 panel.replaceChildren();
 const body=add(add(panel,'div','','cast-clip'),'div','','cast-body');
 (cast?.list??[]).forEach((c,i)=>{
  const card=add(body,'article','');card.style.setProperty('--i',i);
  add(card,'span',c.name[0],'cast-face').setAttribute('aria-hidden','true');
  add(card,'strong',c.name);add(card,'p',c.about||'Описание появится, когда Qwen прочитает главу.');
 });
 const note=running?'Qwen читает историю…':(cast?.list.length?'':'Пока никого. Персонажи появятся по ходу истории.');
 if(note)add(body,'small',note);
}

// One chapter per request keeps the local model within its small context.
export async function syncCast({novel,library,post,current,save}){
 const storyId=novel.storyId??'between-rains';
 if(novel.cast?.storyId!==storyId)novel.cast={storyId,done:[],list:[]};
 const cast=novel.cast;
 // Merge duplicates saved by earlier versions.
 const saved=cast.list;cast.list=[];addCharacters(cast,saved);
 const chapters=[...(library?.find(e=>e.id===storyId)?.chapters??[])];
 if(novel.phase!=='story'&&novel.scene.beats&&!chapters.some(c=>c.id===novel.scene.id))chapters.push(novel.scene);
 for(const chapter of chapters)addCharacters(cast,chapter.beats.filter(b=>b.speaker).map(b=>({name:b.speaker,about:b.speaker.split('·')[1]?.trim()??''})));
 if(running)return;
 running=true;
 try{
  for(const chapter of chapters){
   if(cast.done.includes(chapter.id))continue;
   if(current()?.cast!==cast)break;
   paint(cast);
   const text=chapter.beats.map(b=>b.speaker+': '+b.text).join('\n');
   const {characters}=await post('/api/qwen/characters',{known:cast.list.filter(c=>c.about).map(c=>c.name),text});
   addCharacters(cast,characters);cast.done.push(chapter.id);save();
  }
 }catch{removeCast();return;} // no button without a working Qwen
 finally{running=false;}
 if(current()?.cast===cast)paint(cast);
}
