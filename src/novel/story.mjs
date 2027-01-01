import {worldOf,isDeparture,isIntro} from './worlds.mjs';
import {passed} from './practice-round.mjs';
import {ENDLESS_LENGTH,arcForTurn,closeArc,ensureStoryArc,finalChapter,newArc} from './story-arc.mjs';
import {STATION_FACE,STATION_PAW,STATION_DOOR} from './regions.mjs';
import {validateVisuals,normalizeCue} from './visual-plan.mjs';
import {planTasks,ensureCurriculum,isTaskEnabled,PLAN_VERSION} from './curriculum.mjs';
export const ART_STYLE='aurora-painted-v1';
export {SOUND_IDS} from './sound-catalog.mjs';
import {SOUND_IDS,AMBIENCE_IDS} from './sound-catalog.mjs';
import {MOODS,THEMES} from './music.mjs';
export const EFFECT_IDS=['thunder','bell','door','pages','steps','train','radio'];
export const BACKGROUNDS=['station','platform','counter'];
const line=(speaker,text,sound,anchor)=>({speaker,text,cues:sound?[{sound,anchor}]:[]});
export function fiveTasks(profile,chapter=0){return planTasks(profile,{chapter,context:'story',count:5});}
const CLUES={
 u1:'В журнале пропал столбец с именами. Остались только профессии и города: по ним ещё можно установить, кто сошёл с поезда.',
 u7:'На полях журнала кто-то записывал привычки пассажира: какую газету он читает, что берёт с собой. Одна деталь не совпадает с сегодняшней.',
 u9:'Стрелки на билете указывают сразу в обе стороны. Нокс хочет понять, кто приходит на станцию, а кто уходит: от этого зависит, куда отправить ответ.',
 u11:'У потерянного чемодана два претендента. Один знает, что внутри; другой помнит цвет глаз человека, который его оставил.',
 u12:'Нужно отделить два показания: кто вчера был на станции и кто на самом деле уехал. В португальской записи слово foi допускает два прочтения.',
 u13:'Утренний журнал промок. Чтобы понять, когда исчез билет, придётся восстановить по порядку, кто открыл дверь, расплатился и ушёл.',
 u14:'На запотевшем стекле видны вчерашние следы. Важно не то, кто обычно приносит ключ, а кто принёс его именно вчера.',
 u15:'В списке пассажиров две похожие записи. Одна описывает человека, который сам представился; другая — двоих, которые встретились на платформе.'
};
function weaveLocal(scene){
 const t=scene.tasks?.find(t=>t.unitId);if(!t||!scene.beats.length)return scene;
 const last=scene.beats.length-1,b=scene.beats[last];
 const clue=CLUES[t.unitId]||'В журнале нашлась заметка на тему «'+String(t.unitTitle).slice(0,90)+'». Нокс предлагает использовать её как ключ к загадке.';
 scene.beats[last]={...b,text:clue+' '+b.text};return scene;
}
export function opening(profile){return weaveLocal({curriculumRevision:ensureCurriculum(profile).revision,planVersion:PLAN_VERSION,id:'arrival-live-v3',title:'Станция между дождями',actionQuestion:'Нокс спрашивает: «Você está aí?»',background:'station',weather:'rain',mood:'Тайна · тёплый свет · гроза',source:'local',beats:[
 line('Рассказчик','У этой станции нет адреса. Только тёплый свет, мокрые витражи и поезд, который появляется в расписании, когда кто-то решает изменить свою историю.'),
 {speaker:'Нокс · хранитель станции',text:'«СЛУШАТЬ ВСЕМ ВНИМАТЕЛЬНО!» — Нокс поднимает сжатый кулак. «Не подходите к краю платформы. Этот поезд ещё не решил, где остановиться».',cues:[{effect:'shake',anchor:'СЛУШАТЬ ВСЕМ ВНИМАТЕЛЬНО!'}]},
 line('Рассказчик','Нокс опустил лапу, успокоился и открыл дверь на платформу. В зал ворвались холодный воздух и запах мокрого железа. За порогом двигались огни поезда.','door','открыл дверь'),
 {speaker:'Рассказчик',text:'Грянул гром. На миг за стеклом проступил силуэт города, парящего над пропастью. Нокс замер у открытой двери.',cues:[{sound:'thunder',effect:'flash',anchor:'Грянул гром'}]},
 line('Нокс · хранитель станции','Нокс спокойно прислушался к рации. «Você está aí? Ты здесь?» Из динамика ответили помехи. «А, вот и ты. Здесь никто не торопит. Если захочешь ответить — я помогу».','radio','помехи')],
 visuals:{canonical:'station-nox-v1',basePrompt:'Use the approved original stained-glass station illustration and its original cute large-eared furry Nox. Calm pose, exact original face and setting, door closed.',variants:[
 {id:'shout',beat:1,layer:'character',subject:'nox',state:'shout',patch:'station-nox-shout',regions:[STATION_FACE,STATION_PAW],editPrompt:'Only the SAME adorable furry creature Nox on the right changes expression and gesture. His small mammalian mouth is open while shouting, amber eyes intense, and his LEFT paw lifts OFF the ledger and moves up into a clenched fist beside his shoulder. Remove that paw from its old resting position on the book: only his RIGHT paw remains on the ledger. He has exactly TWO paws, one raised and one resting, never three. Keep the same tiny nose, cream muzzle, giant furry ears and red embroidered cloak. Do not change the door or add characters.'},
 {id:'door-open',beat:2,layer:'world',subject:'door',state:'open',regions:[STATION_DOOR],patch:'station-door-open',editPrompt:'Only the existing door opening at the far left changes to the approved OPEN state. The platform beyond is EMPTY and retains the exact approved architecture and street view. No people, no animals, no characters in the doorway. Nox stays where he already is; do not depict anyone opening the door.'},
 {id:'radio',beat:4,layer:'character',subject:'nox',state:'neutral',regions:[STATION_FACE,STATION_PAW],editPrompt:'Only the same furry Nox on the RIGHT changes: mouth slightly open for quiet speech, his raised paw lowers back onto the ledger at the counter, attentive warm expression. Keep the same tiny black mammalian nose, cream muzzle and original face. The already open doorway, platform and exterior are LOCKED and must not change. Do not add a new person or object.'}]},
 tasks:fiveTasks(profile),choices:['Спрашиваю Нокса, чей голос он ждёт в рации.','Подхожу к стеклу и рассматриваю поезд.','Предлагаю Ноксу чай и прошу рассказать о станции.']});}
function classify(action){
 if(/не\s+(?:иду|идти|пойду|выход|хочу выход)|остаюсь|остаться/i.test(action))return 'shelter';
 if(/поезд|перрон|платформ|выхожу|выход|двер|стекл|окн|снаруж/i.test(action))return 'train';
 if(/раци|голос|расслед|ищу|найти|книг|ключ|тайн|кто|чей|запис/i.test(action))return 'mystery';
 if(/чай|помог|говор|спраш|расска|обним|друг|довер|нокс/i.test(action))return 'trust';
 return 'free';
}
export function localContinuation(action,novel,profile){
 const route=classify(action),n=(novel.chapter??0)+1,flags={...(novel.flags??{})};flags[route]=(flags[route]??0)+1;
 const recent=novel.history?.filter(h=>h.action).at(-1)?.action;
 const remembered=recent?' Нокс помнит ваш предыдущий разговор и не начинает знакомство заново.':'';
 const routes={
 train:{title:'Поезд без номера',background:'platform',beats:[line('Рассказчик','За стеклом медленно проплыл поезд. Звонок с платформы раздался прежде, чем загорелись его огни. На табличке вместо времени отправления стояло твоё имя.','bell','Звонок'),line('Нокс','«Я пойду с тобой до двери, если решишь выйти. А могу остаться здесь и рассказать, почему этот поезд пришёл». Он не тянет тебя за собой. Решение остаётся твоим.'),line('Рассказчик',flags.train>1?'Поезд всё ещё ждёт. Теперь в последнем окне видна раскрытая ладонь — она повторяет твой жест.':'Механизмы поезда тихо загудели. В одном из окон кто-то оставил на запотевшем стекле знак ключа.','train','поезда')]},
 mystery:{title:'Голос за помехами',background:'counter',beats:[line('Рассказчик','В рации щёлкнуло. Между помехами отчётливо прозвучали два слова: «Estou aqui» — «Я здесь». Нокс коснулся своего ключа.','radio','щёлкнуло'),line('Нокс',flags.mystery>1?'«Ты снова возвращаешься к этому голосу. Хорошо. Вчера в журнале появилась ещё одна запись: тот же почерк, но дата — завтрашняя».':'«Этот голос звучит каждую ночь. Он говорит, что здесь. Но я обыскал всю станцию». На странице журнала нарисован точно такой же ключ, как на его шее.'),line('Рассказчик','Шелест страниц заполнил паузу. Под рисунком виднеется ещё одна строка — её можно прочесть, спросить о ней или закрыть книгу.','pages','Шелест страниц')]},
 trust:{title:'Чай перед отправлением',background:'counter',beats:[line('Рассказчик','Нокс отодвинул книгу, освобождая место рядом. За витражами дождь стал тише. Между вами впервые возникла пауза, которую не хотелось заполнять.'),line('Нокс',flags.trust>1?'«Ты уже второй раз выбираешь остаться со мной. Тогда я скажу правду: я жду не пассажира. Я жду самого себя — из того поезда».':'«Спасибо, что не спешишь. Люди обычно сразу спрашивают, как отсюда выбраться. Ты можешь остаться, если тебе нужно время».'),line('Рассказчик','У двери прозвенел колокольчик. Но дверь не открылась. Нокс посмотрел на неё и придвинул к тебе вторую чашку.','bell','прозвенел колокольчик')]},
 shelter:{title:'Остаться в тепле',background:'station',beats:[line('Рассказчик','Ты остаёшься в зале. Нокс молча закрывает дверь на платформу, и шум дождя становится мягче. Никто не требует, чтобы ты уходил.','door','закрывает дверь'),line('Нокс','«Поезда умеют ждать. Мы можем разобраться с рацией, посмотреть журнал или просто побыть здесь». Он гасит холодную лампу над выходом и оставляет тёплый свет у стойки.'+remembered)]},
 free:{title:'Твоя сторона истории',background:'station',beats:[line('Рассказчик','Ты выбираешь собственный ход: «'+action.slice(0,350)+'». Нокс откладывает книгу и внимательно ждёт, чем ты продолжишь. За стеклом тянутся огни неподвижного поезда.'),line('Нокс','«Я тебя слышу. Расскажи, что для тебя сейчас важнее: голос в рации, поезд или то, что происходит здесь, между нами?»'+remembered),line('Рассказчик','Над стойкой тихо звякнул колокольчик. Пауза оставляет место твоему следующему решению.','bell','колокольчик')]}}
 const r=routes[route];if(r.beats.length<3)r.beats.push(line('Рассказчик','Нокс остаётся рядом. Тёплый свет ложится на книгу и рацию; у вас есть время решить, что делать дальше.'));return {scene:weaveLocal({curriculumRevision:ensureCurriculum(profile).revision,id:`local-${n}-${route}`,title:r.title,background:r.background,weather:route==='trust'||route==='shelter'?'drizzle':'rain',mood:route==='trust'?'Доверие · тёплый свет':'Тайна · станция Аврора',source:'local',beats:r.beats,tasks:fiveTasks(profile,n),choices:route==='train'?['Остаюсь внутри и спрашиваю о знаке ключа.','Открываю дверь на платформу.','Возвращаюсь к Ноксу и предлагаю поговорить.']:['Исследую рацию и отвечаю незнакомому голосу.','Прошу Нокса рассказать, что он скрывает.','Решаю остаться здесь и наблюдать за поездом.']}),flags,route};
}
const str=(v,max)=>typeof v==='string'&&v.trim()&&v.length<=max;
export function validateScene(v,profile,{plannedTasks,visualOnly=false,finale=false}={}){
 if(!v||!str(v.id,80)||!str(v.title,120)||!BACKGROUNDS.includes(v.background)||!['rain','drizzle','clear','sun','fog','snow','wind','moonlight'].includes(v.weather))throw Error('Неверная сцена или неизвестный визуальный ресурс');
 if(!Array.isArray(v.beats)||v.beats.length<(finale?2:1)||v.beats.length>(finale?5:8))throw Error(finale?'В эпилоге должно быть 2–5 реплик.':'Нужно 1–8 реплик');
 const beats=v.beats.map(b=>{if(!str(b.speaker,80)||!str(b.text,1800)||!Array.isArray(b.cues??[]))throw Error('Неверная реплика');const cues=(b.cues??[]).map(c=>{if(c.sound&&!SOUND_IDS.includes(c.sound)||!c.sound&&!c.effect)throw Error('Неизвестный звук или эффект');return normalizeCue(c,b.text);});if(cues.length>4)throw Error('Слишком много эффектов');return {speaker:b.speaker,text:b.text,cues,...(MOODS.includes(b.music)?{music:b.music}:{})};});
 const c=ensureCurriculum(profile), tagFor=t=>t?.storyReply===false?{storyReply:false}:t?.storyReply&&str(t.storyReply.question,600)&&str(t.storyReply.translation,300)?{storyReply:{question:t.storyReply.question,translation:t.storyReply.translation}}:{};
 let tasks;
 if(visualOnly||finale)tasks=[];
 else if(plannedTasks){
  if(plannedTasks.length!==5||!plannedTasks.every(t=>isTaskEnabled(profile,t)))throw Error('Выбери хотя бы один раздел с практикой.');
  // The writer can ground a canonical exercise in this story, not replace its
  // skill or answer with unselected material. Unknown/duplicate keys are ignored.
  const extras=Array.isArray(v.tasks)?v.tasks:[];
  tasks=plannedTasks.map(t=>{const ext=extras.find(x=>x&&x.unitId===t.unitId&&x.itemId===t.itemId&&x.taskId===t.taskId);
   const situation=ext&&str(ext.situation,180)?ext.situation:'';
   return {...t,...(situation?{situation}:{}),...tagFor(ext)};});
 }else{
  const hasTargets=planTasks(profile,{count:1}).length>0;
  if(!Array.isArray(v.tasks)||v.tasks.length!==(hasTargets?5:0))throw Error('В сцене должно быть пять ответов по выбранному материалу.');
  tasks=v.tasks.map(t=>{if(!t||!isTaskEnabled(profile,t)||!str(t.prompt,700)||!str(t.hint,300)||!str(t.explanation,600)||!Array.isArray(t.answers)||!t.answers.length||t.answers.length>15||t.answers.some(a=>!str(a,300)))throw Error('Задание не относится к выбранной теме');
   return {...t,answers:[...t.answers],...tagFor(t)};});
 }
 if(!finale&&(!Array.isArray(v.choices)||v.choices.length>3||v.choices.some(x=>!str(x,250))))throw Error('Неверные варианты действия');
 const visuals=validateVisuals(v.visuals);if(visuals?.variants.some(x=>x.beat>=beats.length))throw Error('Кадр ссылается на отсутствующую реплику');
 const memory=v.memory&&typeof v.memory==='object'?{summary:String(v.memory.summary??'').slice(0,3000),facts:(Array.isArray(v.memory.facts)?v.memory.facts:[]).filter(x=>typeof x==='string').slice(0,32).map(x=>x.slice(0,240)),openThreads:(Array.isArray(v.memory.openThreads)?v.memory.openThreads:[]).filter(x=>typeof x==='string').slice(0,16).map(x=>x.slice(0,240))}:undefined;
 return {curriculumRevision:c.revision,...(plannedTasks?{planVersion:PLAN_VERSION}:{}),...(typeof v.storyId==='string'&&/^[a-z0-9-]{1,60}$/.test(v.storyId)?{storyId:v.storyId,storyTitle:String(v.storyTitle??v.title).slice(0,120)}:{}),...(memory?{memory}:{}),...(visuals?{visuals}:{}),id:v.id,title:v.title,...(!finale&&str(v.actionQuestion,600)?{actionQuestion:v.actionQuestion}:{}),background:v.background,weather:v.weather,...(MOODS.includes(v.music)?{music:v.music}:{}),...(THEMES.includes(v.theme)?{theme:v.theme}:{}),...(AMBIENCE_IDS.includes(v.ambience)?{ambience:v.ambience}:{}),mood:str(v.mood,120)?v.mood:'Станция Аврора',beats,tasks,choices:finale?[]:[...v.choices],source:'ai'};
}
// Replace stale future exercises in place without granting or deleting evidence.
// Already-submitted answers stay part of the chapter history, not a new target.
export function replanNovelPractice(novel,profile){
 if(!novel?.scene||novel.replayOf||isDeparture(novel)||finalChapter(novel)||novel.phase==='ended')return false;
 const c=ensureCurriculum(profile),scene=novel.scene,old=Array.isArray(scene.tasks)?scene.tasks:[],finished=Math.min(5,Math.max(0,Math.floor(novel.completed||0)));
 const current=scene.curriculumRevision===c.revision&&scene.planVersion===PLAN_VERSION;
 if(current&&old.length>0&&old.slice(novel.round?0:finished).every(t=>isTaskEnabled(profile,t)))return false;
 const next=fiveTasks(profile,novel.chapter||0);
 if(!old.length&&!next.length&&current)return false;
 // A mixed batch can have gaps. Only carry forward a consecutive verified prefix.
 let retain=next.length?Math.min(finished,old.length):0;
 if(novel.round&&novel.phase!=='action'){
  retain=0;
  while(retain<next.length&&novel.round.rows[retain]?.grade?.score===1)retain++;
  delete novel.round;
 }
 const kept=old.slice(0,retain),keys=new Set(kept.map(t=>t.unitId+'/'+t.itemId+'/'+t.taskId));
 const ordered=[...next.filter(t=>!keys.has(t.unitId+'/'+t.itemId+'/'+t.taskId)),...next.filter(t=>keys.has(t.unitId+'/'+t.itemId+'/'+t.taskId))];
 scene.tasks=[...kept,...ordered.slice(0,Math.max(0,5-retain))];scene.curriculumRevision=c.revision;scene.planVersion=PLAN_VERSION;
 novel.completed=retain;novel.practiceReplies=(novel.practiceReplies||[]).slice(0,retain);
 if(!(retain===5&&novel.phase==='action')){
   novel.attempted=false;novel.hinted=false;novel.feedback=null;novel.selectedReply=null;
   if((novel.phase==='practice'||novel.phase==='action'&&!scene.tasks.length)&&!(arcForTurn(novel).stage==='finale'&&!scene.tasks.length&&novel.phase==='action'))novel.phase='table';
 }
 return true;
}
export function cueCrossings(beat,before,after,fired){return (beat.cues??[]).filter((c,i)=>{const end=beat.text.indexOf(c.anchor)+c.anchor.length;if(fired.has(i)||end<=before||end>after)return false;fired.add(i);return true;});}
export function canContinue(novel){
 if(!novel?.scene||novel.phase==='ended'||finalChapter(novel))return false;
 return novel.completed===5&&novel.scene.tasks?.length===5&&(!novel.round||passed(novel.round))||
   novel.phase==='action'&&novel.scene.tasks?.length===0&&arcForTurn(novel).stage==='finale';
}
export function advanceNovel(novel,scene,action,flags){
 if(!canContinue(novel))throw Error(finalChapter(novel)?'История уже дошла до финала.':'Сначала закончи тренировочные ответы.');
 const arc=ensureStoryArc(novel),isFinale=arcForTurn(novel).stage==='finale';
 const {actionQuestion,closing,...rest}=scene;
 const nextScene=isFinale?{...rest,id:'ll-finale-'+arc.total,tasks:[],choices:[]}:scene;
 const storyId=novel.storyId??scene.storyId??'between-rains';
 return {...novel,arc:closeArc(arc,novel.chapter+2,closing),chapter:novel.chapter+1,storyId,scene:{...nextScene,storyId,storyTitle:novel.scene.storyTitle??scene.storyTitle},storyMemory:scene.memory??novel.storyMemory,previousVisualJobId:novel.visualJobId,visualJobId:null,
  atmosphere:scene.weather,beat:0,phase:'story',completed:0,round:null,practiceReplies:[],selectedReply:null,draft:'',attempted:false,hinted:false,feedback:null,flags:flags??novel.flags,history:[...(novel.history??[]),{title:novel.scene.title,action,source:scene.source,at:Date.now()}].slice(-30)};
}
export function createNovel(profile,{length=profile.settings?.storyLength,storyId,storyTitle}={}){
 const scene=opening(profile);
 if(storyId)Object.assign(scene,{storyId,storyTitle});
 return {version:1,chapter:0,arc:newArc(length),...(storyId?{storyId}:{}),scene,atmosphere:'rain',phase:'story',beat:0,completed:0,attempted:false,hinted:false,feedback:null,flags:{},history:[]};
}

// Completed practice becomes the player's set of in-world replies.
// Older saves have no recorded replies: use a known accepted example.
export function practicedChoices(novel){return novel.scene.tasks.map((task,index)=>({index,reply:novel.practiceReplies?.[index]||task.answers[0],context:task.prompt}));}
export function resolveStoryAction(novel){
 const custom=String(novel.draft??'').trim();if(custom)return custom;
 const choice=storyChoices(novel).find(c=>c.index===novel.selectedReply);
 return choice?`Я отвечаю: «${choice.reply}». Ответ на вопрос: ${storyQuestion(novel.scene)}`:'';
}

export function storyQuestion(scene){
 if(scene.actionQuestion?.trim())return scene.actionQuestion;
 for(const beat of [...scene.beats].reverse()){
  const match=beat.text.match(/[^.!?\n]*[?？]/gu);
  if(match?.length)return beat.speaker+': '+match.at(-1).trim();
 }
 const last=scene.beats.at(-1);return last?last.speaker+': '+last.text:'';
}

const plainReply=value=>String(value).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\s]/gu,'').replace(/\s+/g,' ').trim();
export function storyChoices(novel){
 const question=storyQuestion(novel.scene),q=plainReply(question),seen=new Set(),result=[];
 // A second-person location question calls for the player's own location.
 const asksLocation=/(?:voce|tu) (?:esta|ta|estas) (?:ai|aqui|ali|la)|onde (?:voce |tu )?(?:esta|ta|estas)|ты (?:там|здесь|тут)|где ты/u.test(q);
 for(const candidate of practicedChoices(novel)){
  const task=novel.scene.tasks[candidate.index],reply=candidate.reply.trim(),r=plainReply(reply),tag=task.storyReply;
  if(task.storyReply===false||/[?？]/u.test(reply))continue;
  let translation='',semantic='';
  if(asksLocation){
   const location=r.match(/^(?:sim )?(?:eu )?(nao )?(?:estou|to) (aqui|ai|ali|la)$/u);
   if(!location)continue;
   const place={aqui:'здесь',ai:'там, рядом с тобой',ali:'вон там',la:'там'}[location[2]];
   translation='Я '+(location[1]?'не ':'')+place;semantic='location:'+!!location[1]+':'+location[2];
  }else{
   // For open-ended situations require an explicit author link to this exact
   // question. Unlinked practice is not silently promoted into story dialogue.
   if(!tag||plainReply(tag.question)!==q||!tag.translation?.trim())continue;
   translation=tag.translation;semantic=r.replace(/^eu /u,'').replace(/\bto\b/gu,'estou').replace(/\bta\b/gu,'esta');
  }
  if(seen.has(semantic))continue;seen.add(semantic);
  result.push({...candidate,context:translation});
 }
 return result;
}

// The station is a prologue. Older saves may already be reading its extra scene.
export function stationTransition(n,profile){
 if(n.worldId||n.stayAtStation||n.replayOf)return n;
 // A repeated prologue saved by earlier versions goes straight to the world tiles.
 if(isIntro(n)&&!n.replay&&n.storyId?.startsWith('between-rains-')&&['story','table','practice'].includes(n.phase)){
  const {storyId,storyTitle,...scene}=n.scene,{storyId:repeated,...base}=n;
  return {...base,scene,phase:'worlds',replay:true,completed:5,round:null,beat:scene.beats.length-1};
 }
 if(isIntro(n)&&['practice','action'].includes(n.phase)&&canContinue(n)){
  return {...n,phase:'farewell'};
 }
 if(n.chapter===1&&n.phase==='story'&&n.scene.visuals?.canonical==='station-nox-v1'&&n.history?.[0]?.title==='Станция между дождями'){
  profile.stationBackup=n;
  return {...createNovel(profile,{length:n.arc?.open?ENDLESS_LENGTH:n.arc?.total}),phase:'farewell',beat:4,completed:5,fromLegacy:true,startedAt:n.startedAt};
 }
 return n;
}

export function beginWorld(n,scene,worldId,storyId){
 const world=worldOf(n,worldId);
 if(!world||n.phase!=='worlds'||!isIntro(n)||!canContinue(n))throw Error('Сначала заверши тренировку на вокзале и выбери мир.');
 const next=advanceNovel(n,scene,world.name);
 const {fromLegacy,selectedWorld,replay,...base}=next;
 return {...base,chapter:0,storyId,worldId,musicTheme:scene.theme,history:[],flags:{},previousVisualJobId:null,
  storyMemory:scene.memory,scene:{...scene,storyId,storyTitle:world.id==='custom'&&scene.title?scene.title:world.name}};
}
