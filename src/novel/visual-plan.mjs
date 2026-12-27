import {imageWritingMode} from './image-writing.mjs';
import {regionsFor,validateRegions,STATION_PATCHES} from './regions.mjs';
export const VISUAL_STYLE='Richly colorful hand-painted fantasy illustration, expressive appealing characters, elegant dark outlines, detailed painterly materials, saturated turquoise and coral, warm amber light against deep indigo, cinematic wide composition, no lettering, no captions, no panels.';
export const CHARACTER='Nox is the SAME small adorable nocturnal jerboa-fox fantasy MAMMAL from the approved reference: enormous upright furry ears with cream interiors, soft navy-blue fur, a cream muzzle and chest, tiny black mammalian nose, warm amber eyes, small rounded paws, red hoodless embroidered cloak and brass key pendant. Keep the same proportions and face. He has FUR, not feathers, and a small NOSE, not a beak. Only one character is present.';
export const VIDEO_EFFECTS=['flash','lightning','shake','pulse','rain','drizzle','clear','sun','moonlight','fog','snow','wind','fireflies','embers','leaves','dust'];
const clean=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'';
export function variantState(x){
 const text=x.id+' '+x.editPrompt;
 const layer=x.layer??(x.regionType==='door'||/^station-door-/.test(x.patch??'')||/door/i.test(x.id)?'world':'character');
 if(!['character','world'].includes(layer))throw Error('Неизвестный слой состояния');
 const subject=x.subject??(layer==='character'?'nox':/door/i.test(text)?'door':x.id);
 let state=x.state??(layer==='world'?(/closed|close the|now closed/i.test(text)?'closed':/open/i.test(text)?'open':x.id):/shout|angry|clenched fist/i.test(text)?'shout':/neutral|calm|quiet|relax|attentive|curious/i.test(text)?'neutral':x.id);
 if(layer==='character'&&['calm','relaxed','normal','default','original','speaking','talking'].includes(state))state='neutral';
 if(![subject,state].every(v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,59}$/.test(v)))throw Error('Нужны стабильные идентификаторы объекта и состояния');
 return {layer,subject,state};
}
export function validateVisuals(v){
 if(v==null)return undefined;
 if(!v||!clean(v.basePrompt,5000)||!Array.isArray(v.variants)||v.variants.length>4)throw Error('Нужны базовая сцена и до 4 необходимых изменений');
 const ids=new Set(['base']);const variants=v.variants.map(x=>{
  const id=clean(x.id,40);if(!/^[a-z][a-z0-9-]{0,39}$/.test(id)||ids.has(id)||!clean(x.editPrompt,3000)||!Number.isInteger(x.beat)||x.beat<0||x.beat>7)throw Error('Неверный вариант кадра');ids.add(id);
  const state=variantState(x),type=x.regionType??(state.layer==='world'&&state.subject==='door'?'door':/fist|hand|arm|paw|gesture/i.test(x.editPrompt)?'gesture':'face');
  return {id,beat:x.beat,editPrompt:clean(x.editPrompt,3000),...(clean(x.anchor,110)?{anchor:clean(x.anchor,110)}:{}),...state,writing:imageWritingMode(x.writing??v.writing),regions:validateRegions(x.regions??regionsFor(type)),...(Object.hasOwn(STATION_PATCHES,x.patch)?{patch:x.patch}:{})};
 });
 if(new Set(variants.map(v=>v.beat)).size!==variants.length)throw Error('Один вариант на одну реплику');
 return {basePrompt:clean(v.basePrompt,5000),...(v.policy===2?{policy:2}:{}),writing:imageWritingMode(v.writing),variants,...(v.canonical==='station-nox-v1'?{canonical:v.canonical}:{})};
}
// Only completed/actual narrated changes, not a command, plan, question or
// quotation. This deliberately abstains instead of inventing visual actions.
export function doorEvent(text){
 const source=String(text??'').replace(/«[^»]*»|"[^"]*"/gu,m=>' '.repeat(m.length));
 const forms=[
  ['open',/(?:\bdoor (?:slowly |suddenly )?opened\b|открыл(?:ась|а|и)?|распахнул(?:ась|а|и)?|открывает(?:ся)?|распахивает(?:ся)?)/giu],
  ['closed',/(?:\bdoor (?:slowly |suddenly )?closed\b|закрыл(?:ась|а|и)?|захлопнул(?:ась|а|и)?|закрывает(?:ся)?|захлопывает(?:ся)?)/giu]
 ];
 const events=[];
 for(const [state,re] of forms)for(const m of source.matchAll(re)){
  const left=source.slice(0,m.index),right=source.slice(m.index+m[0].length);
  if(/^[\p{L}]/u.test(right)||/[\p{L}]$/u.test(left))continue;
  const pre=left.match(/[^.!?;…:,\n]{0,68}$/u)?.[0]||'',post=right.match(/^[^.!?;…:,\n]{0,44}/u)?.[0]||'';
  const prefix=pre.match(/двер[ьи](?:\s+(?:тихо|медленно|резко|внезапно|сама|сами|наконец|с\s+треском)){0,3}\s*$/iu)?.[0];
  const suffix=post.match(/^\s+(?:(?:эту|ту|старую|тяжёлую|тяжелую|деревянную|боковую)\s+){0,2}двер[ьи](?![\p{L}])/iu)?.[0];
  if(/\bdoor /iu.test(m[0])||prefix||suffix){
   if(/(?:^|\s)(?:не|если|будто|бы|почти|якобы|неужели|хотел\p{L}*|просил\p{L}*)(?:\s|$)/iu.test(pre)||/^\s+бы(?:\s|$)/iu.test(post))continue;
   if(/^\s*\?/u.test(right)||/\?\s*$/u.test(source.slice(m.index,m.index+m[0].length+post.length+1)))continue;
   const anchor=prefix?text.slice(m.index-prefix.length,m.index+m[0].length):suffix?text.slice(m.index,m.index+m[0].length+suffix.length):text.slice(m.index,m.index+m[0].length);
   events.push({state,anchor,index:m.index,offset:m.index-(prefix?.length||0)});
  }
 }
 return events.sort((a,b)=>a.index-b.index).at(-1);
}
const doorPrompt=state=>state==='open'?'Show the existing door open. Do not change the character, handle, camera, other objects or composition.':'Show the existing door closed. Do not change the character, handle, camera, other objects or composition.';
const noArtStates=new Set(['rain','drizzle','snow','wind','thunder','lightning','flash','fog','dust','fireflies','embers','leaves','speaking','talking','attentive','curious','calm']);
function actualIntent(v,b){
 if(!b||!v.anchor||!b.text.includes(v.anchor)||b.text.indexOf(v.anchor)!==b.text.lastIndexOf(v.anchor))return false;
 const offset=b.text.indexOf(v.anchor),spoken=b.text.replace(/«[^»]*»|"[^"]*"/gu,m=>' '.repeat(m.length));
 if(!spoken.includes(v.anchor)||/\?/u.test(v.anchor))return false;
 const scope=spoken.slice(0,offset).match(/[^.!?;…:,\n]{0,55}$/u)?.[0]||'';
 if(/(?:^|\s)(?:если|будто|якобы|почти|неужели|давай|можно|хотел\p{L}*)(?:\s|$)/iu.test(scope+' '+v.anchor))return false;
 if(v.layer==='character'&&(!/(?:отпрян|вздро|вскоч|подскоч|сжал|нахмур|насуп|оскал|разин|вскрик|закрич|рассме|засме|улыб|расширил|застыл|поджал|прижал уши|вжал|сл[её]з|прикрыл рот|вскинул лап|вытаращ|flinch|gasp|shout|recoil|frown|grin|clench|widen)/iu.test(v.anchor)||/(?:^|\s)не\s+[\p{L}-]+/iu.test(v.anchor)))return false;
 if(noArtStates.has(v.state)||v.layer==='world'&&['weather','rain','sky','wind','thunder','fog','camera'].includes(v.subject))return false;
 if(v.layer==='world'&&v.subject==='door'&&['open','closed'].includes(v.state)){const e=doorEvent(b.text);return e?.state===v.state&&v.anchor.includes(e.anchor);}
 return true;
}
export function frameCueCrossing(cue,text,before,after){
 if(!cue?.anchor||typeof text!=='string')return false;
 const index=Number.isInteger(cue.offset)&&text.startsWith(cue.anchor,cue.offset)?cue.offset:text.indexOf(cue.anchor);
 return index>=0&&index+cue.anchor.length>before&&index+cue.anchor.length<=after;
}
export function planScene(scene,{initialStates,catalog=[]}={}){
 const supplied=validateVisuals(scene.visuals),beats=scene.beats;
 const canonical=supplied?.canonical??(!supplied?'station-nox-v1':undefined);
 const location=scene.background==='platform'?'the glazed doorway toward the train platform':scene.background==='counter'?'the carved reception counter and old radio':'the main waiting room';
 const basePrompt=supplied?.basePrompt??`${VISUAL_STYLE} ${CHARACTER} A single coherent location: an extraordinary stained-glass railway station at night, ${location}. Nox stands calmly at the right side, mouth closed, paws lowered. A wooden-and-brass door at the left, a radio and ledger at the counter, wet windows and warm lanterns. Keep the approved location and original neutral character. Weather: ${scene.weather}. Scene: ${scene.title}.`;
 // Dialogue and weather cues alone do not need a new picture.
 const inferred=beats.flatMap((b,i)=>{
  const event=doorEvent(b.text);
  if(event)return [{id:`ll-auto-door-${i}`,beat:i,anchor:event.anchor,offset:event.offset,editPrompt:doorPrompt(event.state),layer:'world',subject:'door',state:event.state,regions:regionsFor('door'),...(canonical?{patch:event.state==='open'?'station-door-open':'station-door-closed'}:{})}];
  const shout=b.text.replace(/«[^»]*»|"[^"]*"/gu,' ').match(/(?:Нокс|он|она) (?:вдруг )?(?:закричал[аи]?|вскрикнул[аи]?|отпрянул[аи]?|сжал[аи]? кулак)(?![\p{L}])/iu);
  if(!shout||/\b(?:could|would)\b/iu.test(b.text))return [];
  return [{id:`beat-${i}`,beat:i,anchor:shout[0],editPrompt:'Show only this clear visible reaction: '+shout[0]+'. Preserve identity and surroundings.',layer:'character',subject:'nox',state:/крич|крик|кулак/iu.test(shout[0])?'shout':'startled',regions:regionsFor('gesture'),...(canonical&&/крич|крик|кулак/iu.test(shout[0])?{patch:'station-nox-shout'}:{})}];
 });
 const modern=!supplied||supplied.policy===2;
 const requests=supplied?.variants??inferred;
 const byBeat=new Map();
 for(const v of requests)if(v.beat<beats.length&&(!modern||actualIntent(v,beats[v.beat])))byBeat.set(v.beat,v);
 if(modern&&canonical){
  // A clearly narrated persistent change wins its beat over a transient reaction,
  // including when the story model did not request a visual update.
  for(const v of inferred)if(v.layer==='world'&&(!byBeat.has(v.beat)||byBeat.get(v.beat).layer==='character'||byBeat.get(v.beat).subject==='door'))byBeat.set(v.beat,v);
 }
 const variants=[...byBeat.values()].sort((a,b)=>a.beat-b.beat);
 const frames=[{id:'base',kind:'base',prompt:basePrompt,writing:supplied?.writing??'none',...(canonical?{canonical}:{})}];
 const states=new Map(Object.entries(initialStates??(canonical?{'world:door':{state:'closed',regions:regionsFor('door')}}:{})));
 const known=new Map(catalog.map(entry=>[entry.key,{...entry}]));
 for(const [key,value]of states)known.set(`${key}:${value.state}`,{key:`${key}:${value.state}`,regions:value.regions,frameId:'base'});
 const beatFrames=[],beatStartFrames=[],frameCues={},decisions=[];let current='base',transient=null,lastEmotionBeat=-2,freshEdits=0,shownEmotions=0;
 for(let beat=0;beat<beats.length;beat++){
  // A transient expression never becomes the baseline for the next phrase.
  if(transient){current=transient.baseline;transient=null;decisions.push({beat,action:'restore',reason:'emotion-expired',frameId:current});}
  const v=variants.find(v=>v.beat===beat);beatStartFrames.push(current);
  if(v){
   const key=`${v.layer}:${v.subject}`,cacheKey=`${key}:${v.state}`,baseline=current;
   const already=v.layer==='character'?v.state==='neutral':states.get(key)?.state===v.state;
   if(already)decisions.push({beat,action:'hold',reason:'state-already-visible',state:cacheKey,frameId:current});
   else if(v.layer==='character'&&lastEmotionBeat===beat-1)decisions.push({beat,action:'hold',reason:'emotion-cooldown',state:cacheKey,frameId:current});
   else{
    const cached=known.get(cacheKey);
    const needsGpu=!cached&&!v.patch;
    const futureWorld=variants.some(q=>q.beat>beat&&q.layer==='world'&&!q.patch&&!known.has(`${q.layer}:${q.subject}:${q.state}`));
    if(modern&&((v.layer==='character'&&shownEmotions>=1)||(needsGpu&&(freshEdits>=2||(v.layer==='character'&&futureWorld&&freshEdits>=1))))){
     decisions.push({beat,action:'hold',reason:'visual-budget',state:cacheKey,frameId:current});beatFrames.push(current);continue;
    }
    if(needsGpu)freshEdits++;
    if(v.layer==='character')shownEmotions++;
    const protectedRegions=[...states.entries()].filter(([other])=>other!==key).flatMap(([,value])=>value.regions);
    const frame=cached?{id:v.id,kind:'reuse',sourceId:current,...(cached.donor?{donorFrom:cached.donor}:{donorId:cached.frameId}),regions:cached.regions,protectedRegions,state:cacheKey}:{id:v.id,kind:'edit',sourceId:current,regions:v.regions,...(modern&&protectedRegions.length?{protectedRegions}:{}),writing:v.writing??'none',...(v.patch?{patch:v.patch}:{}),state:cacheKey,prompt:`Edit only the permitted regions in the CURRENT scene. Keep the exact same character identity, composition and unrelated objects. Do not add additional characters. ${v.editPrompt} Make only the requested change. No text or lettering.`};
    frames.push(frame);current=frame.id;if(modern&&v.anchor)frameCues[beat]={anchor:v.anchor,frameId:current,...(Number.isInteger(v.offset)?{offset:v.offset}:{})};
    known.set(cacheKey,{key:cacheKey,regions:frame.regions,frameId:current});
    decisions.push({beat,action:cached?'reuse':v.patch?'approved':'generate',state:cacheKey,frameId:current});
    if(v.layer==='character'){transient={baseline};lastEmotionBeat=beat;}
    else states.set(key,{state:v.state,regions:frame.regions});
   }
  }
  beatFrames.push(current);
 }
 return {version:modern?5:4,...(modern?{beatStartFrames,frameCues}:{}),sceneId:scene.id,width:1280,height:720,frames,beatFrames,continuationFrame:transient?.baseline??current,endStates:Object.fromEntries(states),catalog:[...known.values()],decisions,generationCount:frames.filter(f=>f.kind==='edit'&&!f.patch||f.kind==='base'&&!f.canonical).length};
}
export function normalizeCue(c,text){
 if(!c||typeof c.anchor!=='string'||!c.anchor.trim()||c.anchor.length>100||!text.includes(c.anchor))throw Error('Эффект должен быть привязан к точному фрагменту текста');
 if(c.effect&&!VIDEO_EFFECTS.includes(c.effect))throw Error('Неизвестный видеоэффект');
 return {...(c.sound?{sound:c.sound}:{}),...(c.effect?{effect:c.effect}:{}),anchor:c.anchor};
}
