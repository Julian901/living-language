import {worlds,worldById,worldOf,CUSTOM_ID,SETTING_MIN,SETTING_MAX,isDeparture,isIntro,preview} from './worlds.mjs';
import {stationTransition,beginWorld} from './story.mjs';
import {practiceRows} from './practice-copy.mjs';
import {ENDLESS_LENGTH,MIN_STORY_LENGTH,newArc,arcForTurn,canUseStaticArt,chapterLabel,ensureStoryArc,finalChapter,finishStory,storyLength} from './story-arc.mjs';
import {frameCueCrossing} from './visual-plan.mjs';
import {resumeRound,currentIndex,passed,checking,submitRound,correction,openQuestion,reachable} from './practice-round.mjs';
import {mountCurriculum} from './curriculum-ui.mjs';
import {ensureCurriculum,recordUnitAttempt,refreshPracticeCopy,originalPrompt} from './curriculum.mjs';
import {mountCast,removeCast,syncCast} from './cast.mjs';
import {expressionPlan,createExpressionWriter} from './text-expression.mjs';
import {icon,portugueseKeys} from './ui.mjs';
import {rememberAnswer,learningStats} from './learning-memory.mjs';
import {SceneMediaPlayer} from './media.mjs';
import {freshState,recordAttempt} from '../learning.js';
import {conjugations,finishBlock,pastOpen,pastOfferDue,answerPastOffer} from './focus.mjs';
import {why} from './explain.mjs';
import {curtain,BETWEEN_LINES} from './between.mjs';
import {topicStudy,noteTopicMiss,backfillTopics,startTopic,topicStep,advanceTopic} from './topics.mjs';
import {promptParts,splitSituation} from './prompt-parts.mjs';
import {tenseLabel} from './tense.mjs';
import {MIN_DUE,addWords,wordStudy,noteMisses,backfill,dueWords,startSession,exercise,isRight,advanceSession,marked,learnedToday,DAILY_LIMIT} from './words.mjs';
import {createNovel,advanceNovel,cueCrossings,ART_STYLE,SOUND_IDS,practicedChoices,resolveStoryAction,storyQuestion,storyChoices,replanNovelPractice} from './story.mjs';
import {SoundBank,MUSIC} from './audio.mjs';import {trackFor} from './music.mjs';import {keepChapter,replayNovel,hasReplays,forgetReplays} from './replay.mjs';import {Weather} from './weather.mjs';
const $=id=>document.getElementById(id),qa=new URLSearchParams(location.search).has('qa'),key=qa?'living-language-novel-qa-'+(new URLSearchParams(location.search).get('qa')||'1'):'living-language-v1';
let profile=freshState(),novel,started=false,typing=false,frame=0,characters=0,fired=new Set(),lastAt=0,saveTimer,model='',provider='claude',busy=false;
let playerId=qa?'qa':localStorage.getItem('living-language-player-id')??crypto.randomUUID();if(!qa)localStorage.setItem('living-language-player-id',playerId);
let writeStoryText=null;
let gateFocus=null;let generation={online:false,checking:true},providerState={connected:false,sharing:false,models:[]};
const audio=new SoundBank(),weather=new Weather($('weather'));let preferences={speed:30,effects:true,volume:.38,generated:true};
let transitioning=false,frameBlocked=false,drawToken=0,mediaSceneId=null,resetting=false;
// Every part must work: image generator, local Qwen and the story model.
let qwenOk=false,storyOk=false;
const missingParts=()=>[!generation.online&&'генератор изображений',!qa&&!qwenOk&&'Qwen (если он запущен, перезапусти сервер игры)',!qa&&!storyOk&&'ИИ-модель истории (подключается в настройках)'].filter(Boolean);
const playAvailable=()=>!missingParts().length;
const finalTurn=()=>!finalChapter(novel)&&arcForTurn(novel).stage==='finale';
const beatButtonLabel=()=>novel.beat<novel.scene.beats.length-1?'Далее':finalChapter(novel)?'Завершить историю':'Перейти к практике';
const media=new SceneMediaPlayer({status:(message,error)=>{if($('visual-status'))$('visual-status').textContent=message;if($('retry-visuals'))$('retry-visuals').hidden=!error;},changed:job=>{if(novel&&novel.visualJobId!==job.id){novel.visualJobId=job.id;persist();}document.body.dataset.visualJob=job.id;document.body.dataset.visualState=job.state;const entry=profile.storyLibrary?.find(e=>e.id===(novel?.storyId??'between-rains'));if(entry&&entry.id!=='between-rains'&&!entry.coverPrepared&&job.frames.base.status==='ready'&&entry.cover!==job.frames.base.url){entry.cover=job.frames.base.url;entry.coverPrepared=true;persist();}if(!started&&job.frames.base.status==='ready'&&media.loaded.has(job.frames.base.url))showArt(job.frames.base.url);}});
function showArt(url){if(!url&&novel?.worldId)url=preview(worldOf(novel));if(url){$('art').style.backgroundImage=`url("${url}")`;$('novel').classList.add('generated-art');$('art').dataset.frame=url;}else{$('art').style.backgroundImage='';$('novel').classList.remove('generated-art');delete $('art').dataset.frame;}}
function prepareVisuals(){media.enabled=preferences.generated!==false&&!finalChapter(novel)&&!(canUseStaticArt(novel)&&(!generation.online||novel.staticArt));if(!media.enabled){if(mediaSceneId!==null){media.token++;media.job=null;}mediaSceneId=null;showArt(null);return;}const sceneKey=JSON.stringify([novel.scene.id,novel.scene.title,novel.scene.background,novel.scene.weather,novel.scene.beats,novel.scene.visuals]);if(mediaSceneId!==sceneKey){mediaSceneId=sceneKey;void media.prepare(novel.scene,novel.previousVisualJobId);}if(audio.context)void audio.prepare(novel.scene.beats.flatMap(b=>(b.cues??[]).map(c=>c.sound).filter(Boolean)));}
async function retryVisuals(){try{if(media.job)await media.retry();else{mediaSceneId=null;prepareVisuals();}if(started&&novel.phase==='story')void drawBeat();}catch(e){toast(e.message);}}

function text(parent,value,tag='p',cls){const el=document.createElement(tag);el.textContent=value;if(tag==='h2'&&parent===$('modal-content'))el.id='current-modal-title';if(cls)el.className=cls;parent.append(el);return el;}
function button(parent,label,fn,cls){const el=document.createElement('button');el.type='button';el.textContent=label;if(cls)el.className=cls;el.onclick=fn;parent.append(el);return el;}
function toast(value){$('toast').textContent=value;$('toast').hidden=false;setTimeout(()=>$('toast').hidden=true,4500);}
async function post(path,value){const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(value)});const data=await r.json();if(!r.ok)throw Object.assign(Error(data.error||'Запрос не выполнен'),{status:r.status});return data;}
function persist(){if(resetting||!novel)return;profile.novel=novel;profile.savedAt=Date.now();profile.novelPreferences={...preferences,provider,model};try{localStorage.setItem(key,JSON.stringify(profile));$('save-state').textContent='Сохранено на этом устройстве';}catch{$('save-state').textContent='Не удалось сохранить — Скачай сохранение в настройках';}if(!qa){clearTimeout(saveTimer);saveTimer=setTimeout(async()=>{try{await post('/api/progress?player='+encodeURIComponent(playerId),profile);}catch{$('save-state').textContent='Сохранено в браузере · сервер недоступен';}},350);}document.body.dataset.phase=novel.phase;document.body.dataset.completed=String(novel.completed);document.body.dataset.chapter=String(novel.chapter);}
function setScene(){const s=novel.scene;
 const world=worldOf(novel),between=novel.phase==='between';
 $('novel').classList.toggle('between-worlds',between);
 $('dialogue').classList.toggle('world-picker',novel.phase==='worlds');
 $('visit-station').hidden=!world||!started;
 document.querySelector('.scene-caption .eyebrow').textContent=between?'РАССКАЗЧИК':world?world.name.toUpperCase():'ХРОНИКИ АВРОРЫ';
 $('novel').dataset.background=s.background;$('scene-title').textContent=between?'Между мирами':s.title;$('art').setAttribute('aria-label','Иллюстрация: '+s.title);$('chapter').textContent=isIntro(novel)?'Пролог':chapterLabel(novel);const sky=between?'clear':novel.atmosphere??s.weather;weather.set(sky);if(started){audio.weather(sky);audio.ambience(between?null:s.ambience);}updateMusic();
 $('exit-replay').hidden=!novel.replayOf||!started;if(novel.replayOf){$('chapter').textContent='Повтор · '+(novel.replayOf.index+1)+' глава';$('visit-station').hidden=true;}
 const video=$('art-video');if(between&&!matchMedia('(prefers-reduced-motion: reduce)').matches)void video.play().catch(()=>{});else video.pause();}
function updateMusic(){if(!started)return;audio.music(novel.phase==='between'?MUSIC.between:novel.worldId||novel.replayOf&&novel.storyId!=='between-rains'?trackFor(novel):MUSIC.rains);}
function stopTyping(){cancelAnimationFrame(frame);typing=false;}
function startReplay(entry,index){
 if(!novel.replayOf)profile.replayReturn=novel;
 novel=replayNovel(entry,index);$('modal').close();
 if(!started){$('begin').disabled=false;$('begin').click();return;}
 persist();render();
}
function endReplay(){if(!novel.replayOf)return;novel=profile.replayReturn??createNovel(profile);delete profile.replayReturn;persist();render();}
function nextReplay(){
 const entry=profile.storyLibrary.find(e=>e.id===novel.replayOf.storyId),index=novel.replayOf.index+1;
 if(!entry||index>=entry.chapters.length){endReplay();toast('Повтор окончен. Ты снова там, где остановился.');return;}
 novel=replayNovel(entry,index);persist();render();
}
function replayAction(box,controls){
 $('speaker').textContent='Повтор истории';
 const chapter=profile.storyLibrary.find(e=>e.id===novel.replayOf.storyId)?.chapters[novel.replayOf.index];
 text(box,'Твой тогдашний выбор','h2','action-title');
 if(chapter?.action)text(box,chapter.action,'p','story-text');
 button(controls,'Дальше',nextReplay,'primary');
}
function cue(c){
 if(c.sound)void audio.play(c.sound);
 const effect=c.effect??(c.sound==='thunder'?'flash':null);
 if(effect){weather.effect(effect);if(['rain','drizzle','clear','sun','fog','snow','wind','moonlight'].includes(effect)){novel.atmosphere=effect;audio.weather(effect);}}
 const events=JSON.parse(document.body.dataset.cueEvents||'[]');events.push({scene:novel.scene.id,beat:novel.beat,anchor:c.anchor,sound:c.sound,effect,characters,at:performance.now()});document.body.dataset.cueEvents=JSON.stringify(events.slice(-40));
}
function revealArtCue(index,text,before,after,token){
 if(!frameCueCrossing(media.frameCue(index),text,before,after))return;
 void media.waitFor(index).then(url=>{if(token===drawToken&&novel.phase==='story'&&novel.beat===index)showArt(url);}).catch(e=>{if(token===drawToken)toast(e.message);});
}
async function drawBeat(){
 stopTyping();const token=++drawToken;transitioning=true;frameBlocked=false;audio.beginBeat();
 $('novel').classList.add('loading-frame');
 try{
  const url=await media.waitFor(novel.beat,{beforeCue:true});
  if(token!==drawToken)return;
  await audio.prepare(novel.scene.beats[novel.beat].cues?.map(c=>c.sound).filter(Boolean)??[]);
  if(token!==drawToken)return;
  showArt(url);
 }catch(e){if(token!==drawToken)return;if(canUseStaticArt(novel)&&media.enabled){novel.staticArt=true;prepareVisuals();persist();return drawBeat();}frameBlocked=true;toast(e.message);$('dialogue-controls').replaceChildren();button($('dialogue-controls'),'Повторить подготовку кадров',retryVisuals,'primary');return;}
 finally{if(token===drawToken){transitioning=false;$('novel').classList.remove('loading-frame');}}
 updateMusic();characters=0;fired=new Set();const beat=novel.scene.beats[novel.beat];$('speaker').textContent=beat.speaker;$('content').replaceChildren();$('dialogue-controls').replaceChildren();
 const p=text($('content'),'','p','story-text typing');p.setAttribute('aria-label',beat.text);const accent=expressionPlan(novel.scene);writeStoryText=createExpressionWriter(p,beat.text,accent?.beat===novel.beat?accent:null,{motion:preferences.effects&&!matchMedia('(prefers-reduced-motion: reduce)').matches});
 button($('dialogue-controls'),'Показать текст',()=>{if(typing)finishBeat();else next();},'primary').id='next';
 $('next').focus({preventScroll:true});typing=true;lastAt=performance.now();document.body.dataset.beat=String(novel.beat);
 const tick=now=>{if(!typing||token!==drawToken)return;if(playAvailable()&&!$('modal').open&&!document.hidden&&now-lastAt>=preferences.speed){const before=characters;characters=Math.min(beat.text.length,characters+Math.min(4,Math.max(1,Math.floor((now-lastAt)/preferences.speed))));writeStoryText(characters);revealArtCue(novel.beat,beat.text,before,characters,token);for(const c of cueCrossings(beat,before,characters,fired))cue(c);lastAt=now;if(characters===beat.text.length){typing=false;p.classList.remove('typing');$('next').textContent=beatButtonLabel();return;}}frame=requestAnimationFrame(tick);};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)finishBeat();else frame=requestAnimationFrame(tick);
}
function finishBeat(){const beat=novel.scene.beats[novel.beat],before=characters;characters=beat.text.length;stopTyping();const p=$('content').querySelector('.story-text');if(p){writeStoryText?.(characters);p.classList.remove('typing');}revealArtCue(novel.beat,beat.text,before,characters,drawToken);for(const c of cueCrossings(beat,before,characters,fired))cue(c);if($('next'))$('next').textContent=beatButtonLabel();}
function next(){
 if(!started||!playAvailable()||$('modal').open||busy||transitioning||frameBlocked||novel.phase!=='story')return;
 if(typing)return finishBeat();
 if(novel.beat<novel.scene.beats.length-1){novel.beat++;persist();drawBeat();return;}
 if(novel.replayOf&&novel.scene.tasks.length!==5){nextReplay();return;}
 if(!novel.replayOf&&finalChapter(novel)){
  const entry=bookmarkScene(novel.scene);entry.finished=true;entry.totalChapters=ensureStoryArc(novel).total;
  novel=finishStory(novel);persist();render();return;
 }
 novel.phase=!novel.replayOf&&pastOfferDue(profile)?'offer':'table';persist();render();
}
// Story length slider, shared by the world picker and the settings.
function lengthControl(parent,caption,onchange){
 const box=text(parent,'','div','ll-length'),head=text(box,'','div','ll-length-head');
 text(head,caption,'span');
 const value=text(head,'','output');value.setAttribute('aria-live','polite');
 const range=document.createElement('input');
 Object.assign(range,{type:'range',min:String(MIN_STORY_LENGTH),max:String(ENDLESS_LENGTH),step:'1'});
 range.setAttribute('aria-label',caption);box.append(range);
 const paint=()=>{
  const length=storyLength(range.value),endless=length===ENDLESS_LENGTH;
  range.value=String(length);
  value.textContent=endless?'∞':length+' '+(length<=4?'главы':'глав');
  range.setAttribute('aria-valuetext',endless?'Бесконечность: до логического финала':value.textContent);
  box.classList.toggle('endless',endless);
  box.style.setProperty('--fill',(length-MIN_STORY_LENGTH)/(ENDLESS_LENGTH-MIN_STORY_LENGTH)*100+'%');
 };
 const sync=()=>{range.value=String(storyLength(profile.settings?.storyLength));paint();};
 range.oninput=()=>{
  profile.settings.storyLength=storyLength(range.value);paint();
  value.classList.remove('bump');void value.offsetWidth;value.classList.add('bump');
  for(const other of document.querySelectorAll('.ll-length'))if(other!==box)other.sync();
  onchange?.();
 };
 box.sync=sync;sync();return box;
}
// The station prologue is told once: the next story starts right at the world tiles.
async function startNextStory(){
 if(novel.phase!=='ended'||busy)return;
 busy=true;
 try{await curtain('Между мирами',()=>{
  const fresh=createNovel(profile);
  novel={...fresh,phase:'between',replay:true,completed:5,beat:fresh.scene.beats.length-1,startedAt:Date.now()};
  persist();paintGeneration();$('dialogue').scrollTop=0;render();
 });}finally{busy=false;}
}
function betweenScreen(box,controls){
 $('speaker').textContent='Рассказчик';$('chapter').textContent='';
 text(box,BETWEEN_LINES[(profile.storyLibrary?.length??0)%BETWEEN_LINES.length],'p','story-text between-line');
 button(controls,'Выбрать новый мир',()=>toWorlds(),'primary');
}
async function toWorlds(){
 if(busy)return;
 busy=true;
 try{await curtain('Двенадцать миров и твой собственный',()=>{novel.phase='worlds';persist();render();});}finally{busy=false;}
}
// The narrator's farewell; one story always gets the same words.
const AFTERWORDS=[
 ['Вот и всё. Последняя страница перевёрнута, а чернила на ней ещё не высохли.','Понравилась история? Она получилась такой только потому, что выбирал ты: в другой раз те же герои поступили бы иначе.','Отдохни минуту. А потом я открою тебе новую дверь.'],
 ['Красивый финал! Я рассказал немало историй, но такой развязки у меня ещё не было.','Герои останутся жить там, где ты их оставил, и, кажется, будут тебя вспоминать.','Ну что, куда отправимся теперь?'],
 ['Занавес опускается, огни гаснут один за другим, и только твоё последнее слово ещё звучит в тишине.','Спасибо, что дошёл до конца. Не каждую историю дослушивают, и не каждый говорит в ней на новом языке.','Следующая уже ждёт своего героя.'],
 ['Конец. Хотя хорошие истории не кончаются, они просто перестают нуждаться в рассказчике.','Забери с собой то, что пригодится: пару новых слов, смелое решение и память о тех, кто был рядом.','Когда будешь готов, начнём сначала, только совсем другое.'],
 ['Как тебе? Признаюсь, в середине я сам не знал, чем всё обернётся.','Ты говорил, ошибался, пробовал снова, и с каждой главой твой голос звучал увереннее.','Впереди новые миры. Выбирай любой или придумай свой.'],
 ['Отличная получилась история. Я запишу её в дневник, чтобы ни одна подробность не потерялась.','Boa viagem, говорят в таких случаях: счастливого пути. Хотя твой путь только начинается.','Переверни страницу, там чистый лист.'],
];
function endingScreen(box,controls){
 $('speaker').textContent='Рассказчик';
 text(box,'Конец','h2','action-title');
 const id=[...String(novel.storyId??'')].reduce((sum,c)=>sum+c.charCodeAt(0),0);
 for(const line of AFTERWORDS[id%AFTERWORDS.length])text(box,line,'p','story-text afterword');
 text(box,'Это прохождение сохранено в дневнике. Учебный прогресс и база знаний остаются с тобой.','p','subtle');
 button(controls,'Новая история',startNextStory,'primary');
 button(controls,'Открыть дневник',journal,'text-button');
}
function table(parent){
 const t=document.createElement('table');t.innerHTML='<thead><tr><th>Что тренируем</th><th>Как сказать по-португальски</th></tr></thead>';
 const body=document.createElement('tbody');
 for(const lesson of practiceRows(novel.scene.tasks)){
  const row=text(body,'','tr');
  text(row,lesson.title,'td');
  const cell=text(row,lesson.rule,'td');
  if(lesson.example)text(cell,lesson.example,'small');
 }
 t.append(body);parent.append(t);
 for(const {title,verbs} of conjugations(novel.scene.tasks)){
  text(parent,'Глаголы этого блока · '+title,'h3');
  const forms=document.createElement('table');forms.className='verb-table';
  forms.innerHTML='<thead><tr><th>Глагол</th><th>eu · я</th><th>você, ele, ela</th><th>nós · мы</th><th>vocês, eles</th></tr></thead>';
  const rows=document.createElement('tbody');
  for(const v of verbs){const tr=text(rows,'','tr');text(tr,v.name,'td');for(const form of v.forms)text(tr,form,'td').lang='pt-BR';}
  forms.append(rows);parent.append(forms);
 }
}
// The narrator offers the past tense inside the story, between a chapter and its practice.
function pastOffer(box,controls){
 $('speaker').textContent='Рассказчик';
 text(box,'Ты уже уверенно говоришь о том, что происходит сейчас. А ведь у каждой истории есть и то, что случилось раньше. Добавим прошедшее время?','p','story-text');
 const answer=yes=>{answerPastOffer(profile,yes);novel.phase='table';if(yes)replanNovelPractice(novel,profile);persist();render();};
 button(controls,'Да, добавить прошедшее',()=>answer(true),'primary');
 button(controls,'Пока нет',()=>answer(false),'text-button');
}
function cast(){
 if(!qa&&!novel.replayOf)void syncCast({novel,library:profile.storyLibrary,post,current:()=>novel,save:persist});
}
function render(){novel=stationTransition(novel,profile);setScene();prepareVisuals();cast();removeCast();if(novel.phase==='topic'&&!topicStudy(profile).session&&!startTopic(profile))novel.phase=novel.returnPhase??'story';if(novel.phase==='words'&&!wordStudy(profile).session&&!startSession(profile))novel.phase=novel.returnPhase??'story';if(novel.phase==='story')return drawBeat();stopTyping();audio.beginBeat();const restToken=++drawToken;void media.waitFor(novel.beat,{continuation:true}).then(url=>{if(restToken===drawToken&&novel.phase!=='story')showArt(url);}).catch(()=>{});$('content').replaceChildren();$('dialogue-controls').replaceChildren();$('speaker').textContent=novel.phase==='topic'?'Разбор темы':novel.phase==='words'?'Закрепление слов':novel.phase==='action'?'Твой ход':novel.worldId?'Практика':'Практика с Ноксом';const box=$('content'),controls=$('dialogue-controls');if(novel.phase==='words')return words(box,controls);if(novel.phase==='topic')return topic(box,controls);if(qwenOk&&['table','practice','action'].includes(novel.phase))queueMicrotask(()=>mountCast(novel,controls));if(novel.replayOf&&novel.phase==='action')return replayAction(box,controls);if(isDeparture(novel)){departure(box,controls);persist();return;}if(novel.phase==='ended'){endingScreen(box,controls);return;}if(novel.phase==='between'){betweenScreen(box,controls);return;}if(novel.phase==='offer'){pastOffer(box,controls);return;}queueMicrotask(()=>{if(novel.phase!=='story'&&!$('modal').open)(box.querySelector('.choice-list button[aria-pressed="true"]')??box.querySelector('input,textarea')??controls.querySelector('button'))?.focus({preventScroll:true});});if(['table','practice'].includes(novel.phase)&&novel.scene.tasks.length===0){if(finalTurn()){text(box,'Последний выбор','h2','action-title');text(box,'Финал доступен и без выбранных упражнений.','p','subtle');button(controls,'Сделать последний ход',()=>{novel.phase='action';persist();render();},'primary');return;}text(box,'Выбери, что практиковать','h2','action-title');text(box,'Отметь хотя бы одну тему в базе знаний.','p','subtle');button(controls,'Открыть базу знаний',()=>settings('learn'),'primary');return;}if(novel.phase==='table'){text(box,'Что будем тренировать','h2','action-title');const tasks=novel.scene.tasks;
 const intro=tasks.length===5&&tasks.slice(0,4).every(t=>t.kind==='production')&&tasks[4].kind==='verb-form'
  ?'Сначала переведи четыре фразы. В пятом задании впиши одно слово.'
  :'Впереди пять заданий. Пиши ответы по-португальски.';
 text(box,intro,'p','subtle');table(box);button(controls,'Начать практику',()=>{novel.phase='practice';persist();render();},'primary');return;}if(novel.phase==='practice')return practice(box,controls);if(novel.phase==='action')return action(box);}
function practice(box,controls){
 const session=novel,round=resumeRound(session),tasks=session.scene.tasks;
 const valid=()=>novel===session&&session.round===round&&session.scene.tasks===tasks;
 const correct=round.rows.filter(r=>r.grade?.score===1).length;
 if(passed(round)){
  text(box,'Все пять ответов верны','h2','action-title');
  button(controls,'Мой ход в истории',()=>{
   if(!valid()||!passed(round))return;
   novel.practiceReplies=round.rows.map(r=>r.answer);
   novel.completed=5;novel.phase='action';
   const block=finishBlock(profile.curriculum,tasks,round.rows.map(r=>!!r.missed));
   // An unclear topic is explained right away, differently each time.
   if(block&&!block.done&&startTopic(profile,block.id,block.variant)){novel.returnPhase='action';novel.phase='topic';}
   persist();render();
  },'primary');
  return;
 }
 const i=currentIndex(round),entry=round.rows[i],task=tasks[i];
 const progress=text(box,'','div','task-progress');
 progress.setAttribute('role','group');progress.setAttribute('aria-label','Вопросы раунда');
 round.rows.forEach((r,j)=>{
  const step=button(progress,'',()=>{if(valid()&&openQuestion(round,j)){persist();render();}},(round.review?r.grade?.score===1:r.submitted||j===i)?'done':'');
  step.title=step.ariaLabel='Вопрос '+(j+1);step.disabled=!reachable(round,j);
  if(j===i)step.setAttribute('aria-current','step');
 });
 text(box,round.review?'Исправь ответ '+(i+1)+' · Верно '+correct+' из 5':'Задание '+(i+1)+' из 5','div','section-label');
 const parts=promptParts(task);
 if(parts.situation)text(box,parts.situation,'p','task-situation');
 taskLabel(box,task.kind==='verb-form'?'':'Переведи',tenseLabel(task.answers[0],parts.phrase));
 text(box,parts.phrase,'h2','task-prompt');
 if(parts.note)text(box,parts.note,'p','subtle');
 const form=text(box,'','form');
 text(form,task.kind==='verb-form'?'Напиши только глагол':'Ответ по-португальски','label').htmlFor='answer';
 const row=text(form,'','div','answer-row');
 const input=document.createElement('input');
 Object.assign(input,{id:'answer',value:entry.answer,placeholder:task.kind==='verb-form'?'Одно слово':'Твой ответ',autocomplete:'off',required:true,maxLength:300});
 row.append(input);
 const check=text(row,round.review?'Проверить':round.rows.every((r,j)=>j===i||r.submitted)?'Проверить ответы':'Далее','button','primary');
 check.type='submit';form.append(portugueseKeys(input));
 if(round.review&&round.notice)text(box,round.notice,'p','subtle');
 const feedback=text(box,round.review?correction(entry,task):'','p',round.review?'feedback':'subtle');
 feedback.setAttribute('role','status');
 const reason=round.review?why(entry.answer,task):'';
 if(reason)text(box,'Почему: '+reason,'p','subtle');
 const wrong=entry.answer;
 input.oninput=()=>{entry.answer=input.value;if(round.review)feedback.textContent=input.value&&input.value!==wrong?'Пиши по памяти. Сотри поле, чтобы снова увидеть пример.':correction(entry,task);};
 const hint=button(controls,'Подсказка',()=>{entry.hinted=true;feedback.textContent=task.hint;persist();},'hint-button');
 function lock(){
  check.disabled=hint.disabled=input.disabled=true;
  feedback.textContent=round.review?'Проверяю исправление…':'Проверяю ответы…';
 }
 if(checking(round))lock();
 form.onsubmit=async e=>{
  e.preventDefault();
  if(!valid()||checking(round)||!input.value.trim())return;
  entry.answer=input.value.trim();lock();persist();
  await submitRound(round,tasks,{
   post,valid,settings:profile.settings,connection:()=>qa?null:{...providerState,model},
   record:(t,answer,grade,hinted)=>{
    const correct=grade.score===1;
    const context=t.context||'novel:'+session.scene.id;
    if(t.unitId)recordUnitAttempt(profile,t,{correct,grade,hinted,context});
    else if(grade.score!==.5)recordAttempt(profile,t.skill,{correct,hinted,context});
    if(!correct&&grade.score!==.5){noteMisses(profile,t,answer);noteTopicMiss(profile,t,answer);learnWords(answer,t.answers[0]);}
    const event=rememberAnswer(profile,{task:t,answer,correct,score:grade.score,hinted,sceneId:session.scene.id});
    if(!qa)void post('/api/learning/attempt?player='+encodeURIComponent(playerId),event).catch(()=>{});
   }
  });
  if(!valid())return;
  novel.completed=round.rows.filter(r=>r.grade?.score===1).length;
  novel.practiceReplies=round.rows.map(r=>r.grade?.score===1?r.answer:null);
  persist();render();
 };
}
// Any word the player did not know joins the list: the model translates it in the background.
let learning=false;
function learnWords(answer,right){
 if(qa)return;const study=wordStudy(profile);
 study.pending=[...study.pending??[],{answer,right}].slice(-40);persist();void flushWords();
}
async function flushWords(){
 const items=wordStudy(profile).pending?.slice(0,8);
 if(learning||!items?.length||!providerState.sharing||!model)return;
 learning=true;
 try{
  const {words}=await post('/api/novel/words',{items,provider,model});
  const study=wordStudy(profile),added=addWords(profile,words);
  study.pending=study.pending.filter(x=>!items.some(y=>y.answer===x.answer&&y.right===x.right));persist();
  if(added.length)toast('В список слов: '+added.join(', '));
 }catch{}finally{learning=false;}
}
// The words section interrupts the chapter and then returns to where the player was.
function openSections(){
 const kind=(wordStudy(profile).session||dueWords(profile).length>=MIN_DUE&&startSession(profile))?'words':topicStudy(profile).session?'topic':null;
 if(!kind)return false;
 if(!['topic','words'].includes(novel.phase))novel.returnPhase=novel.phase;
 novel.phase=kind;return true;
}
function topic(box,controls){
 const step=topicStep(profile);
 const next=right=>{if(advanceTopic(profile,right))novel.phase=novel.returnPhase??'story';persist();render();};
 if(step.lesson){
  text(box,'Тема, которая пока не даётся','div','section-label');
  text(box,step.lesson.title,'h2','task-prompt');
  for(const line of step.lesson.text)text(box,line,'p','topic-text');
  const t=document.createElement('table'),body=document.createElement('tbody');t.className='topic-table';
  for(const cells of step.lesson.rows){const tr=text(body,'','tr');for(const cell of cells)text(tr,cell,'td');}
  t.append(body);box.append(t);
  if(step.mistakes.length){text(box,'Твои ошибки','h3');for(const m of step.mistakes){const p=text(box,'','p','feedback');text(p,promptParts(m).phrase,'div');text(p,'Ты написал: '+m.answer,'div','subtle');text(p,'Правильно: '+m.right,'div');}}
  button(controls,'К упражнениям',()=>next(true),'primary'); return;
 }
 const parts=promptParts(step);
 text(box,step.title+' · '+step.at+' из '+(step.total-1),'div','section-label');
 taskLabel(box,'Переведи',tenseLabel(step.answers[0],parts.phrase));text(box,parts.phrase,'h2','task-prompt');
 if(parts.note)text(box,parts.note,'p','subtle');
 typedAnswer(box,controls,step,next);
}
// The tense sits quietly at the far end of the task line.
function taskLabel(box,label,tense,kind='task-label'){
 if(!label&&!tense)return;
 const line=text(box,'','div','task-line');text(line,label,'span',kind);if(tense)text(line,tense,'span','task-tense').lang='pt-BR';
}
function typedAnswer(box,controls,task,next){
 const form=text(box,'','form'),row=text(form,'','div','answer-row'),input=document.createElement('input');
 Object.assign(input,{autocomplete:'off',required:true,maxLength:300,placeholder:'Твой ответ'});input.setAttribute('aria-label','Ответ по-португальски');
 row.append(input);text(row,'Проверить','button','primary').type='submit';form.append(portugueseKeys(input));
 form.onsubmit=e=>{e.preventDefault();if(input.disabled||!input.value.trim())return;const right=isRight(input.value,task);if(!right&&task.title)learnWords(input.value.trim(),task.answers[0]);for(const el of form.querySelectorAll('button,input'))el.disabled=true;verdict(box,controls,right,task.answers[0],next);if(!right){const reason=why(input.value,task);if(reason)text(box,'Почему: '+reason,'p','subtle');}};
}
function verdict(box,controls,right,answer,next){
 const feedback=text(box,(right?'Верно: ':'Нет. Правильно: ')+answer,'p',right?'feedback success':'feedback');feedback.setAttribute('role','status');
 button(controls,'Дальше',()=>next(right),'primary').focus();
}
function words(box,controls){
 const session=wordStudy(profile).session,step=session.queue[session.at],task=exercise(step,Math.random,pastOpen(profile));
 const next=right=>{if(advanceSession(profile,right))novel.phase=topicStudy(profile).session?'topic':novel.returnPhase??'story';persist();render();};
 text($('speaker'),(session.at+1)+' из '+session.queue.length,'span','speaker-count');
 if(step.kind==='card'){
  text(box,task.word.pt,'h2','task-prompt').lang='pt-BR';
  text(box,task.word.ru,'p');
  for(const {sentence,ru} of task.situations){
   const block=text(box,'','div','word-situation'),line=text(block,'','p'),[before,form,after]=marked(sentence);line.lang='pt-BR';
   line.append(before);text(line,form,'mark','word-mark');line.append(after);
   text(block,ru,'p','subtle');
   const tense=tenseLabel(sentence.replaceAll('*',''),ru);if(tense)text(block,tense,'span','task-tense').lang='pt-BR';
  }
  button(controls,'Дальше',()=>next(true),'primary');
  return;
 }
 // Only a gap sentence has a tense; single words and their meanings do not.
 taskLabel(box,task.label,step.kind==='gap'?tenseLabel(task.question.replace('___',task.answers[0]),task.note,task.answers[0]):'','subtle');
 text(box,task.question,'h2','task-prompt');
 if(task.note)text(box,task.note,'p','subtle');
 if(!task.options){typedAnswer(box,controls,task,next);return;}
 const list=text(box,'','div','choice-list');
 for(const option of task.options)button(list,option,()=>{for(const el of list.children)el.disabled=true;verdict(box,controls,isRight(option,task),task.answers[0],next);});
}
function departure(box,controls){
 const session=novel;
 if(session.phase==='farewell'){
  $('speaker').textContent='Нокс · хранитель станции';
  text(box,'Нокс протягивает тебе билет. «Все пять ответов верны! Теперь выбирай, куда отправиться. Удачи тебе! Если появятся вопросы, ты всегда можешь вернуться на вокзал. Я буду здесь. Até logo! До встречи!»','p','story-text');
  if(session.fromLegacy)button(controls,'Остаться в прежней истории',()=>{
   novel={...profile.stationBackup,stayAtStation:true};persist();render();
  },'text-button');
  button(controls,'Выбрать мир',()=>toWorlds(),'primary');
  return;
 }
 $('speaker').textContent='Вокзал Аврора';
 $('chapter').textContent='12 миров и свой';
 text(box,'Куда отправимся?','h2','action-title');
 const grid=text(box,'','div','destinations');
 const own=text(box,'','div','own-setting');own.hidden=true;
 const label=text(own,'Опиши свою историю: где всё происходит, кто ты и с чего начинается.','label');
 const setting=document.createElement('textarea');Object.assign(setting,{id:'own-setting',maxLength:SETTING_MAX,value:session.setting??'',placeholder:'Например: я смотритель маяка на краю света, и однажды ночью к берегу прибивает корабль без команды…'});
 label.htmlFor=setting.id;own.append(setting);
 const lengthBox=lengthControl(box,'Длина истории',persist);lengthBox.classList.add('ll-length-start');
 const back=button(controls,'К Ноксу',()=>{
  if(busy)return;
  novel.phase='farewell';persist();render();
 },'text-button');
 back.hidden=!!session.replay;
 const notice=text(controls,'Выбери мир для первой главы.','span','destination-status');
 notice.setAttribute('role','status');
 const start=button(controls,'Начать историю',async()=>{
  const world=worldOf(session,session.selectedWorld);
  if(!world||busy||session!==novel)return;
  if(!providerState.sharing||!model){notice.textContent='Подключи ИИ-модель в настройках.';settings('links');return;}
  busy=true;back.disabled=true;start.disabled=true;grid.inert=true;setting.disabled=true;
  notice.textContent='Пишем первую главу «'+world.name+'»…';
  lengthBox.inert=true;session.arc=newArc(profile.settings.storyLength);persist();
  try{
   const result=await post('/api/novel/continue',{novel:{...session,worldId:world.id},profile,model,provider,action:'Выбираю мир «'+world.name+'».'});
   if(session!==novel||resetting)return;
   await curtain(world.name,()=>{
    novel=beginWorld(session,result.scene,world.id,'world-'+crypto.randomUUID());
    const entry=bookmarkScene(novel.scene);entry.cover=preview(world);
    persist();paintGeneration();
    $('dialogue').scrollTop=0;
    box.replaceChildren();controls.replaceChildren();text(box,'Рисуем первую сцену…','p','story-text');
    showArt(preview(world));render();
   });
  }catch{
   notice.textContent='Не удалось создать главу. Проверь подключение модели и выбранные темы.';
   start.textContent='Повторить';start.disabled=false;back.disabled=false;grid.inert=false;lengthBox.inert=false;setting.disabled=false;
  }finally{busy=false;}
 },'primary');
 function select(id){
  session.selectedWorld=id;
  for(const item of grid.children)item.setAttribute('aria-pressed',String(item.dataset.world===id));
  own.hidden=id!==CUSTOM_ID;
  lengthBox.classList.add('shown');
  const world=worldOf(session,id);
  notice.textContent=world?world.name:'Напиши хотя бы пару слов о своей истории.';start.disabled=!world;persist();
 }
 setting.oninput=()=>{session.setting=setting.value;select(CUSTOM_ID);};
 start.disabled=true;
 for(const w of worlds){
  const card=button(grid,'',()=>select(w.id),'destination');
  card.dataset.world=w.id;card.setAttribute('aria-pressed','false');
  const img=new Image();img.src=preview(w);img.alt='';card.append(img);
  text(card,w.genre,'small');text(card,w.name,'strong');text(card,w.hook,'span');
 }
 const custom=button(grid,'',()=>{select(CUSTOM_ID);setting.focus();},'destination');
 custom.dataset.world=CUSTOM_ID;custom.setAttribute('aria-pressed','false');
 text(custom,'?','b','own-mark');
 text(custom,'Свой сеттинг','small');text(custom,'Своя история','strong');text(custom,'Опиши мир сам, и по нему появится уникальная история.','span');
 if(session.selectedWorld===CUSTOM_ID||worldById(session.selectedWorld))select(session.selectedWorld);
 grid.scrollTop=0;
 grid.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
}
function visitStation(){
 const box=modal('Вокзал Авроры');
 const picture=new Image();picture.src='/novel/station-canonical-open.png';picture.alt='Нокс у выхода на платформу';picture.className='station-visit';box.append(picture);
 text(box,'«С возвращением! Твоё место в истории я сохранил. Чем помочь?»','p','story-text');
 for(const [q,a] of [
  ['Как исправить ошибку?','После пяти заданий ты снова увидишь ответы с ошибками. Исправь их по очереди. Если застрянешь, нажми «Подсказка».'],
  ['Как ответить герою?','Выбери подходящую реплику или напиши своё действие по-русски или по-португальски. Можно предложить свой план.'],
  ['Как сменить темы?','Открой настройки и выбери «Обучение». Отметь темы, которые хочешь повторить. Прогресс по остальным сохранится.']
 ]){
  const item=text(box,'','details','station-question');text(item,q,'summary');text(item,a);
 }
 button(box,'Вернуться в историю',()=>$('modal').close(),'primary');
}
function action(box){
 const closing=finalTurn();
 text(box,closing?'Последний выбор':'Как ты ответишь?','h2','action-title');
 text(box,storyQuestion(novel.scene),'p','situation-question');
 const form=document.createElement('form'),choices=document.createElement('div');choices.className='choice-list';choices.setAttribute('role','group');choices.setAttribute('aria-label','Реплики из тренировки');form.append(choices);
 if(novel.draft?.trim()==='Я подхожу к открытому окну.')novel.draft='';
 if(!storyChoices(novel).some(c=>c.index===novel.selectedReply))novel.selectedReply=null;
 const area=document.createElement('textarea');Object.assign(area,{id:'action',placeholder:'Eu…',maxLength:1800,value:novel.draft??''});
 const updateSelection=()=>{choices.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(!area.value.trim()&&novel.selectedReply===Number(btn.dataset.replyIndex))));area.classList.toggle('is-selected',novel.selectedReply==null);};
 for(const choice of storyChoices(novel)){
  const btn=button(choices,'',()=>{novel.selectedReply=choice.index;novel.draft='';area.value='';error.hidden=true;updateSelection();persist();});
  btn.dataset.replyIndex=String(choice.index);text(btn,choice.reply,'span','reply-text');text(btn,choice.context,'small','reply-context');
 }
 text(form,'Своё действие','label').htmlFor='action';form.append(area,portugueseKeys(area));
 const error=text(form,'Выбери реплику или напиши своё действие.','p','form-error');error.setAttribute('role','status');error.hidden=true;
 const selectCustom=()=>{novel.selectedReply=null;error.hidden=true;updateSelection();persist();};area.onfocus=selectCustom;area.onclick=selectCustom;
 area.oninput=()=>{novel.selectedReply=null;novel.draft=area.value;error.hidden=true;updateSelection();persist();};updateSelection();
 const row=document.createElement('div');row.className='action-submit';const submit=document.createElement('button');Object.assign(submit,{type:'submit',className:'primary',textContent:closing?'Перейти к финалу':'Продолжить историю',id:'continue-story'});const shortcut=text(submit,'','small','space-hint');shortcut.innerHTML='<svg width="18" height="7" viewBox="0 0 18 7" fill="none"><path d="M2 1v4h14V1" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';shortcut.setAttribute('aria-hidden','true');submit.setAttribute('aria-label',closing?'Перейти к финалу':'Продолжить историю');submit.setAttribute('aria-keyshortcuts','Space');row.append(submit);form.append(row);box.append(form);
 const selection=()=>{const value=resolveStoryAction(novel);if(!value){error.hidden=false;error.textContent='Выбери реплику или напиши своё действие.';area.focus();}return value;};
 const acceptScene=(scene,value,flags)=>{const done=bookmarkScene(novel.scene).chapters.find(c=>c.id===novel.scene.id);if(done?.replay)done.action=value;novel=advanceNovel(novel,scene,value,flags);bookmarkScene(novel.scene);openSections();persist();paintGeneration();render();};
 if(closing)text(form,'После этого хода будет эпилог, без нового круга заданий.','p','subtle');
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return;const value=selection();if(!value)return;
  if(!providerState.sharing||!model){
   toast('В настройках подключи ИИ-модель.');settings('links');
   return;
  }
  busy=true;submit.disabled=true;submit.textContent=closing?'Готовим эпилог…':'История продолжается…';
  try{const result=await post('/api/novel/continue',{action:value,novel,profile,provider,model});const added=addWords(profile,result.words);acceptScene(result.scene,value,result.flags);if(added.length)toast('В список слов: '+added.join(', '));}
  catch(err){error.textContent=err.message+' Твой выбор сохранён. Проверь подключение модели в настройках и повтори.';error.hidden=false;submit.disabled=false;submit.textContent=closing?'Повторить генерацию финала':'Повторить продолжение';submit.append(shortcut);}
  finally{busy=false;}
 };

}
function modal(title){$('generation-gate').inert=true;const box=$('modal-content');box.replaceChildren();box.className='';$('modal').scrollTop=0;text(box,title,'h2');$('modal').setAttribute('aria-labelledby','current-modal-title');$('modal').showModal();return box;}
function bookmarkScene(scene){
 const storyId=scene.storyId??novel?.storyId??'between-rains';
 profile.storyLibrary??=[];
 if(profile.storyLibrary.some(entry=>!entry.chapters)){
  const old=profile.storyLibrary;profile.storyLibrary=[{id:'between-rains',title:'Станция между дождями',cover:'/novel/station-storm.png',chapters:old.map(entry=>({id:entry.id,title:entry.title,beats:entry.beats??[]}))}];
 }
 let entry=profile.storyLibrary.find(e=>e.id===storyId);
 if(!entry){entry={id:storyId,title:scene.storyTitle??(storyId==='between-rains'?'Станция между дождями':scene.title),cover:'/novel/station-storm.png',chapters:[],createdAt:Date.now()};profile.storyLibrary.push(entry);}
 let chapter=entry.chapters.find(c=>c.id===scene.id);if(!chapter)entry.chapters.push(chapter={id:scene.id,title:scene.title,beats:scene.beats});
 if(novel&&!novel.replayOf&&scene===novel.scene&&novel.phase!=='between'){
  if(novel.worldId)Object.assign(entry,{worldId:novel.worldId,setting:novel.setting,musicTheme:novel.musicTheme});
  if(profile.settings?.keepStories!==false)keepChapter(chapter,novel,scene);
 }
 return entry;
}
function exportSave(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(profile,null,2)],{type:'application/json'}));a.download='living-language-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function journal(){
 const box=modal('Твои истории');box.className='library';
 const stats=learningStats(profile),strip=document.createElement('div');strip.className='journal-stats';
 for(const [name,value,label]of [['book',stats.constructs,'Конструкции'],['words',stats.words,'Слова'],['chat',stats.answers,'Ответы']]){const item=document.createElement('div');item.className='stat-chip';item.innerHTML=icon(name);const content=document.createElement('span');text(content,String(value),'strong');text(content,label,'small');item.append(content);strip.append(item);
  if(name==='words'){text(content,'('+learnedToday(profile).length+'/'+DAILY_LIMIT+' сегодня)','small');item.title='Не больше '+DAILY_LIMIT+' слов в день. Когда лимит набран, закрепление слов вернётся завтра.';}
 }box.append(strip);
 const gallery=document.createElement('div');gallery.className='story-gallery';bookmarkScene(novel.scene);
 for(const entry of profile.storyLibrary){
  const card=button(gallery,'',()=>readStory(entry),'library-entry');
  const image=document.createElement('img');image.src=entry.cover;image.alt='';card.append(image);
  const info=text(card,'','span');
  text(info,entry.title,'strong');
  const count=entry.chapters.length;
  text(info,(entry.finished?'Завершено':'В процессе')+' · '+count+' '+(count===1?'глава':count<5?'главы':'глав'),'small');
  card.insertAdjacentHTML('beforeend',icon('arrow'));
 }
 box.append(gallery);
}
function readStory(entry){
 const box=modal(entry.title);box.className='reader';
 const tools=text(box,'','div','reader-tools');
 button(tools,'← Все истории',journal,'text-button').focus();
 const pages=text(box,'','article','reading');
 const show=i=>{
  const chapter=entry.chapters[i];pages.replaceChildren();
  text(pages,'Глава '+(i+1)+(chapter.title!==entry.title?' · '+chapter.title:''),'h3');
  if(i<entry.chapters.length-1||entry.finished){const again=button(pages.querySelector('h3'),'↻',()=>startReplay(entry,i),'replay-button');again.title='Пройти ещё раз';again.setAttribute('aria-label','Пройти главу ещё раз');}
  for(const beat of chapter.beats){text(pages,beat.speaker,'h4');text(pages,beat.text);}
  pages.scrollTop=0;
 };
 if(entry.chapters.length>1){
  const picker=document.createElement('select');picker.setAttribute('aria-label','Глава');
  entry.chapters.forEach((c,i)=>picker.add(new Option((i+1)+'. '+c.title,String(i))));
  picker.onchange=()=>show(picker.selectedIndex);tools.append(picker);
 }
 if(entry.chapters.length)show(0);
}
function confirmProgressReset(){
 const box=modal('Начать игру заново?');box.className='confirm';
 text(box,'История и результаты тренировок начнутся с нуля. Разделы базы знаний, галочки и настройки сохранятся.');
 text(box,'Предыдущее сохранение можно будет вернуть в настройках.','p','subtle');
 button(box,'Отмена',()=>settings('saves')).focus();button(box,'Сбросить прогресс и начать заново',()=>replaceProgress(null),'danger');
}
async function replaceProgress(saved){
 if(resetting)return;resetting=true;clearTimeout(saveTimer);
 $('modal-content').querySelector('.form-error')?.remove();const buttons=$('modal-content').querySelectorAll('button');buttons.forEach(b=>b.disabled=true);
 try{
  const library=ensureCurriculum(profile);
  const next=saved??{...freshState(),settings:{...profile.settings},novelPreferences:{...preferences,provider,model},curriculum:{...library,revision:library.revision+1,evidence:{},recent:[]}};
  // Keep a recoverable snapshot. Generated pictures and model files are reusable.
  if(!saved)localStorage.setItem(key+'-before-reset',JSON.stringify({...profile,novel}));
  next.savedAt=Date.now();
  if(!qa)await post('/api/progress?player='+encodeURIComponent(playerId),next);
  localStorage.setItem(key,JSON.stringify(next));
  location.reload();
 }catch(e){resetting=false;buttons.forEach(b=>b.disabled=false);const error=text($('modal-content'),'Не удалось сохранить прогресс: '+e.message+'. Повтори попытку.','p','form-error');error.setAttribute('role','status');}
}
function replaySettings(box){
 text(box,'Повтор пройденных историй','h3');
 const label=text(box,'','label','ll-ocr-option'),skip=document.createElement('input');skip.type='checkbox';skip.checked=profile.settings.keepStories===false;
 skip.onchange=()=>{profile.settings.keepStories=!skip.checked;persist();};label.append(skip,'Не сохранять пройденные истории');
 if(hasReplays(profile))button(box,'Удалить сохранённые истории',()=>{
  const content=modal('Удалить сохранённые истории?');content.className='confirm';
  text(content,'Картинки, подборка музыки и тексты для повторного прохождения будут удалены без возможности вернуть. Дневник, прогресс и настройки останутся.');
  button(content,'Отмена',()=>settings('saves')).focus();
  button(content,'Удалить',async()=>{
   if(novel.replayOf)endReplay();
   const {images,keep}=forgetReplays(profile,[novel]);
   for(const entry of profile.storyLibrary)if(images.some(id=>entry.cover?.includes(id)))entry.cover=preview(worldById(entry.worldId)??{id:CUSTOM_ID});
   persist();settings('saves');
   if(!qa)try{await post('/api/visuals/purge',{ids:images,keep});}catch{toast('Картинки удалить не удалось, остальное удалено.');}
  },'danger');
 },'danger');
}
function progressSettings(box){
 replaySettings(box);
 text(box,'Сохранение игры','h3');
 text(box,'Скачай копию истории и результатов тренировок на это устройство.','p','subtle');
 button(box,'Скачать сохранение',exportSave,'primary').insertAdjacentHTML('afterbegin',icon('download'));
 text(box,'Сброс прогресса','h3');
 text(box,'История и тренировки начнутся заново. База знаний и настройки сохранятся.','p','subtle');
 button(box,'Начать игру заново',confirmProgressReset,'danger').id='reset-progress';
 let backup;try{backup=JSON.parse(localStorage.getItem(key+'-before-reset')||'null');}catch{}
 if(backup?.version===1)button(box,'Вернуть прогресс до сброса',()=>{
  const content=modal('Вернуть прежнее сохранение?');content.className='confirm';
  text(content,'Будет восстановлена история и учебный прогресс, сохранённые перед последним сбросом.');
  button(content,'Отмена',()=>settings('saves')).focus();button(content,'Вернуть сохранение',()=>replaceProgress(backup),'primary');
 });
}
function generationBadge(parent){const box=document.createElement('div');box.className='generation-status';box.dataset.generationStatus='true';parent.append(box);paintGeneration();return box;}
function paintGeneration(){$('welcome-offline').hidden=playAvailable();
 const notice=generation.checking?'Проверяем подключение…':'Не работает: '+missingParts().join(', ')+'.';
 for(const line of [$('welcome-offline').querySelector('p'),$('generation-gate').querySelector('p')])if(line.textContent!==notice)line.textContent=notice;for(const box of document.querySelectorAll('[data-generation-status]')){box.replaceChildren();const dot=document.createElement('span');dot.className='status-dot '+(generation.online?'online':'offline');box.append(dot,document.createTextNode(generation.checking?'Проверяем генерацию…':generation.online?`Online · ${generation.source==='author'?'ПК автора':'твой ПК'}`:'Offline · генерация недоступна'));}if($('begin'))$('begin').disabled=!playAvailable();const gate=$('generation-gate'),show=started&&!playAvailable(),wasHidden=gate.hidden;gate.hidden=!show;for(const child of $('novel').children)if(![gate,$('modal'),$('toast')].includes(child))child.inert=show;if(show&&wasHidden){gateFocus=document.activeElement;if(!$('modal').open)gate.querySelector('button')?.focus();}else if(!show&&!wasHidden&&gateFocus?.isConnected)gateFocus.focus({preventScroll:true});document.body.dataset.generatorOnline=String(generation.online);}
async function checkGeneration(){try{const response=await fetch('/api/generation/status',{signal:AbortSignal.timeout(4000)});if(!response.ok)throw Error();generation={...await response.json(),checking:false};}catch{generation={online:false,checking:false};}
 try{const response=await fetch('/api/qwen/status',{cache:'no-store',signal:AbortSignal.timeout(4000)}),status=await response.json();qwenOk=!!(status.ready&&status.characters);}catch{qwenOk=false;}
 paintGeneration();}
async function checkStory(){try{const data=await (await fetch('/api/novel/providers',{signal:AbortSignal.timeout(20000)})).json();providerState={sharing:data[provider].connected,...data[provider]};if(!providerState.models?.some(entry=>entry.slug===model))model=providerState.models?.[0]?.slug??model;void flushWords();storyOk=!!(providerState.sharing&&providerState.models?.length);}catch{storyOk=false;}paintGeneration();}
function installControls(parent){const wrap=document.createElement('div');wrap.style.cssText='flex:0 0 100%;width:100%;grid-column:1/-1';parent.append(wrap);const box=document.createElement('div');box.className='connection-actions';wrap.append(box);
 const info=text(wrap,'','p','subtle');let timer=0;
 const show=job=>{start.disabled=job.state==='installing';info.textContent=job.state==='installing'?'Устанавливается, не закрывай сервер игры: '+job.message:job.state==='error'?'Не получилось: '+job.message+' Нажми ещё раз, загрузка продолжится.':job.message;clearTimeout(timer);if(job.state==='installing')timer=setTimeout(poll,3000);if(job.state==='done')void checkGeneration();};
 const poll=async()=>{try{show(await (await fetch('/api/setup/status',{cache:'no-store'})).json());}catch{timer=setTimeout(poll,5000);}};
 const start=button(box,'Установить всё (≈25 ГБ на диске)',async()=>{start.disabled=true;try{show(await post('/api/setup/install',{}));}catch(error){start.disabled=false;info.textContent=error.message;}},'primary');
 void poll();}
function offlineActions(parent){installControls(parent);const copy=text(parent,'Если сервер автора недоступен, игра ищет генератор на твоём компьютере.','p','subtle');const row=document.createElement('div');row.className='connection-actions';const download=document.createElement('a');download.className='button-link';download.href='/downloads/Living-Language-Generator.zip';download.download='Living-Language-Generator.zip';download.innerHTML=icon('download')+'<span>Скачать программу</span>';row.append(download);button(row,'Проверить снова',checkGeneration,'text-button');parent.append(row);return copy;}
async function settings(initial='game'){
 const root=modal('Настройки');root.className='preferences';
 const tabs=text(root,'','div','menu-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Разделы настроек');
 const panels=new Map();
 function activate(id){
  for(const [name,{tab,panel}] of panels){
   const active=name===id;
   tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;panel.hidden=!active;
  }
 }
 for(const [id,title,symbol] of [['game','Игра','settings'],['learn','Обучение','book'],['links','Подключения','spark'],['saves','Сохранения','download']]){
  const tab=button(tabs,title,()=>activate(id));
  tab.insertAdjacentHTML('afterbegin',icon(symbol));tab.id='tab-'+id;tab.setAttribute('role','tab');
  const panel=text(root,'','div','menu-page');panel.id='page-'+id;panel.setAttribute('role','tabpanel');
  tab.setAttribute('aria-controls',panel.id);panel.setAttribute('aria-labelledby',tab.id);
  panels.set(id,{tab,panel});
 }
 tabs.onkeydown=e=>{
  const list=[...tabs.children],i=list.indexOf(e.target);
  const next={ArrowLeft:(i+list.length-1)%list.length,ArrowRight:(i+1)%list.length,Home:0,End:list.length-1}[e.key];
  if(next===undefined)return;
  e.preventDefault();list[next].focus();list[next].click();
 };
 activate(panels.has(initial)?initial:'game');
 const box=panels.get('game').panel;
 const preview=text(box,'','div','chapter-preview');
 const cover=document.createElement('img');cover.alt='';cover.src=$('art').dataset.frame||'/novel/station-storm.png';preview.append(cover);
 const meta=text(preview,'','div');text(meta,novel.scene.title,'h3');
 const current=text(meta,'','p');

 const arcBox=document.createElement('section');arcBox.className='settings-card ll-arc-settings';
 text(arcBox,'Длина истории','h3');
 const beforeStart=!started&&!novel.startedAt&&novel.chapter===0&&novel.beat===0&&novel.phase==='story';
 const arcHelp=document.createElement('p');arcHelp.className='subtle';
 const describe=()=>{current.textContent=chapterLabel(novel);arcHelp.textContent=beforeStart||novel.phase==='worlds'?'Финал входит в число глав. ∞ — история закончится, когда сюжет дойдёт до финала.':'Длина текущей истории не изменится.';};
 lengthControl(arcBox,beforeStart||novel.phase==='worlds'?'Для этого прохождения':'Для следующего прохождения',()=>{if(beforeStart){novel.arc=newArc(profile.settings.storyLength);setScene();}persist();describe();});
 arcBox.append(arcHelp);
 describe();box.append(arcBox);
 mountCurriculum(panels.get('learn').panel,{profile,persist,post,connection:()=>({...providerState,model}),refreshPlan:()=>replanNovelPractice(novel,profile)});
 const progress=document.createElement('section');progress.className='settings-card';progressSettings(progress);
 const sound=document.createElement('section');sound.className='settings-card';text(sound,'Звук','h3');
 const label=text(sound,'Громкость','label'),row=document.createElement('div');row.className='volume-row';const range=document.createElement('input'),value=document.createElement('output');Object.assign(range,{type:'range',min:'0',max:'1',step:'.01',value:String(preferences.volume)});range.setAttribute('aria-label','Громкость');value.textContent=Math.round(preferences.volume*100)+'%';range.oninput=()=>{preferences.volume=Number(range.value);audio.setVolume(preferences.volume);value.textContent=Math.round(preferences.volume*100)+'%';soundButton();persist();};row.append(range,value);label.append(row);box.append(sound);
 const narrator=document.createElement('section');narrator.className='settings-card';text(narrator,'ИИ-модель','h3');
 const providerLabel=text(narrator,'Кто отвечает за всё: историю, проверку ответов, PDF и темы','label'),providerSelect=document.createElement('select');providerSelect.setAttribute('aria-label','ИИ-провайдер');for(const [value,name] of [['claude','Claude'],['chatgpt','ChatGPT']]){const option=document.createElement('option');option.value=value;option.textContent=name;providerSelect.append(option);}providerSelect.value=provider;providerLabel.append(providerSelect);
 const status=text(narrator,'Проверяем подключение…','p','connection-copy');const actions=document.createElement('div');actions.className='connection-actions';narrator.append(actions);
 providerSelect.onchange=async()=>{provider=preferences.chosenProvider=providerSelect.value;model='';persist();await checkProviders(status,narrator,connect);};
 const authLink=document.createElement('a');authLink.className='button-link auth-fallback';authLink.textContent='Открыть вход в ChatGPT';authLink.target='_blank';authLink.rel='noopener';authLink.hidden=true;narrator.append(authLink);const connect=button(actions,'Подключить ChatGPT',async()=>{try{const result=await post('/api/chatgpt/sign-in',{});authLink.href=result.url;authLink.hidden=false;window.open(result.url,'_blank','noopener');status.textContent='Заверши вход. Если новое окно не открылось, используй ссылку ниже, затем проверь подключение.';}catch(e){status.textContent=e.message;}},'primary');
 button(actions,'Проверить подключение',()=>checkProviders(status,narrator,connect),'text-button');
 const disconnect=button(actions,'Отключить',async()=>{await post('/api/chatgpt/sign-out',{});model='';persist();await checkProviders(status,narrator,connect);},'text-button');
 disconnect.dataset.disconnect='';disconnect.hidden=!providerState.connected;
 const images=text(panels.get('links').panel,'','section','settings-card');
 const qwen=document.createElement('section');qwen.className='settings-card';
 text(qwen,'Qwen4','h3');
 const info=text(qwen,'Проверяю подключение…','p','connection-copy');
 const toggle=text(qwen,'','label','ll-ocr-option');
 const useLocal=document.createElement('input');useLocal.type='checkbox';useLocal.checked=profile.settings?.qwenGrading!==false;
 useLocal.onchange=()=>{profile.settings.qwenGrading=useLocal.checked;persist();};
 toggle.append(useLocal,'Проверять простые варианты перевода на этом компьютере');
 async function checkLocal(){
  let ready=false;
  try{ready=(await (await fetch('/api/qwen/status',{cache:'no-store'})).json()).ready;}catch{}
  info.textContent=ready?'Подключён локально. Проверяет сокращения, местоимения и порядок слов.':'Не подключён. Точные ответы по-прежнему проверяет игра.';
 }
 void checkLocal();
 const retry=text(qwen,'','div','connection-actions');button(retry,'Проверить подключение Qwen4',checkLocal,'text-button');
 images.before(narrator,qwen);text(images,'Генерация изображений','h3');generationBadge(images);offlineActions(images);
 panels.get('saves').panel.append(progress);void checkGeneration();await checkProviders(status,narrator,connect);
}
async function checkProviders(status,box,connect){try{
 const response=await fetch('/api/novel/providers');const data=await response.json();providerState={sharing:data[provider].connected,...data[provider]};
 if(!providerState.models?.some(entry=>entry.slug===model))model=providerState.models?.[0]?.slug??model;void flushWords();
 const chatgpt=provider==='chatgpt',ready=providerState.sharing&&providerState.models?.length>0;storyOk=!!ready;paintGeneration();
 if(status)status.textContent=ready?'Подключён. Эта модель пишет историю, проверяет ответы и разбирает материалы.':!chatgpt?'Выполни в терминале claude auth login и проверь снова.':providerState.sharing?data.modelsError??'Нет доступных моделей. Проверь разрешение подписки и повтори проверку.':providerState.connected?'Вход выполнен. Разреши использование подписки.':'Подключи ChatGPT.';
 if(box){box.querySelector('[data-disconnect]').hidden=!chatgpt||!providerState.connected;box.querySelector('[data-models]')?.remove();}
 if(connect)connect.hidden=!chatgpt||ready;
 if(ready&&box){const label=text(box,'Модель','label');label.dataset.models='true';const select=document.createElement('select');select.setAttribute('aria-label','Модель');for(const entry of providerState.models){const option=document.createElement('option');option.value=entry.slug;option.textContent=entry.display_name;select.append(option);}select.value=model;select.onchange=()=>{model=select.value;persist();};label.append(select);persist();}
 }catch{if(status)status.textContent='Подключение временно недоступно. Твой прогресс сохранён.';}}
function soundButton(){const muted=audio.muted;$('sound').innerHTML=icon(muted?'muted':'sound');$('sound').dataset.muted=String(muted);$('sound').setAttribute('aria-label',muted?'Включить звук':'Выключить звук');$('sound').setAttribute('aria-pressed',String(muted));$('volume-slider').value=String(muted?0:preferences.volume);}
function dismissIntro(){$('intro-hints').classList.add('dismissed');}
// The copy on disk wins unless this browser holds a newer one of the same profile.
async function loadSaved(){const local=JSON.parse(localStorage.getItem(key)||'null');if(qa)return local;try{const main=(await(await fetch('/api/player')).json()).id,own=!main||main===playerId;if(main){playerId=main;localStorage.setItem('living-language-player-id',main);}const r=await fetch('/api/progress?player='+encodeURIComponent(playerId)),disk=r.ok?await r.json():null;if(!disk||own&&(local?.savedAt??0)>(disk.savedAt??0))return local;localStorage.setItem(key,JSON.stringify(disk));return disk;}catch{return local;}}
async function init(){try{const saved=await loadSaved();if(saved?.version===1)profile={...profile,...saved,settings:{...profile.settings,...saved.settings}};}catch{}novel=profile.novel?.version===1?profile.novel:createNovel(profile);ensureCurriculum(profile);profile.storyLibrary=profile.storyLibrary?.filter(e=>!(e.id?.startsWith('between-rains-')&&e.chapters?.every(c=>/^arrival/.test(c.id))));if(!novel.scene||!Array.isArray(novel.scene.tasks))novel=createNovel(profile);ensureStoryArc(novel,profile.settings?.storyLength);novel=stationTransition(novel,profile);if(!novel.replayOf&&isIntro(novel)&&['arrival','arrival-live-v1','arrival-live-v2','arrival-live-v3'].includes(novel.scene.id)){novel.scene={...createNovel(profile).scene,tasks:novel.scene.tasks};novel.beat=Math.min(novel.beat,novel.scene.beats.length-1);}replanNovelPractice(novel,profile);refreshPracticeCopy(novel.scene.tasks);preferences={...preferences,...profile.novelPreferences};provider=preferences.chosenProvider??'claude';preferences.generated=true;model=profile.novelPreferences?.model??'';weather.active=preferences.effects;audio.setVolume(preferences.volume);if(!profile.wordStudy?.imported&&!qa){try{const r=await fetch('/api/learning/history?player='+encodeURIComponent(playerId));if(r.ok){backfill(profile,await r.json());wordStudy(profile).imported=true;if(['story','table','practice','action'].includes(novel.phase))openSections();persist();}}catch{}}if(!profile.topicStudy?.imported&&!qa){try{const r=await fetch('/api/learning/history?player='+encodeURIComponent(playerId));if(r.ok){backfillTopics(profile,await r.json());topicStudy(profile).imported=true;if(['story','table','practice','action','words'].includes(novel.phase))openSections();persist();}}catch{}}if(novel.phase==='topic'&&wordStudy(profile).session)novel.phase='words';for(const t of novel.scene.tasks)splitSituation(t,originalPrompt(profile,t));setScene();prepareVisuals();if(profile.novel)$('begin').textContent=novel.phase==='ended'?'Открыть завершённую историю':'Продолжить историю';$('begin').onclick=async()=>{if(!playAvailable()){checkGeneration();checkStory();return;}started=true;novel.startedAt??=Date.now();document.body.classList.add('playing');dismissIntro();$('welcome').hidden=true;$('dialogue').hidden=false;try{await audio.unlock();audio.weather(novel.scene.weather);}catch{toast('Звук недоступен в этом браузере. Историю можно читать без него.');}render();persist();};$('sound').onclick=async()=>{try{await audio.unlock();audio.toggle();preferences.muted=audio.muted;soundButton();$('sound').classList.add('is-toggling');setTimeout(()=>$('sound').classList.remove('is-toggling'),300);persist();}catch{toast('Браузер не смог включить звук. Проверь разрешения воспроизведения.');}};if($('retry-visuals'))$('retry-visuals').onclick=retryVisuals;$('novel').addEventListener('click',e=>{if(e.button!==0||e.target.closest('button,a,input,textarea,select,dialog,#welcome'))return;next();});$('visit-station').onclick=visitStation;$('exit-replay').onclick=endReplay;$('volume-slider').oninput=async e=>{preferences.volume=Number(e.target.value);preferences.muted=audio.muted=false;audio.setVolume(preferences.volume);soundButton();persist();if(started)try{await audio.unlock();}catch{}};$('journal').onclick=journal;$('settings').onclick=settings;$('close-modal').onclick=()=>$('modal').close();$('modal').addEventListener('close',()=>{$('generation-gate').inert=false;if(started&&!busy&&playAvailable()&&['table','practice','action','words','topic'].includes(novel.phase))render();if(started&&!playAvailable())$('generation-gate').querySelector('button')?.focus();});document.addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();if($('modal').open)$('modal').close();else settings();return;}if(e.target instanceof HTMLElement&&e.target.matches('input,textarea,select,button'))return;if(e.code==='Space'&&!e.repeat){e.preventDefault();if(started&&playAvailable()&&!$('modal').open&&!busy&&novel.phase==='action')$('continue-story')?.form.requestSubmit();else next();}});window.addEventListener('beforeunload',()=>{if(resetting)return;profile.novel=novel;try{localStorage.setItem(key,JSON.stringify(profile));}catch{}});document.addEventListener('visibilitychange',()=>{audio.hidden(document.hidden);if(audio.context){if(document.hidden)audio.context.suspend();else if(started)audio.context.resume();}});bookmarkScene(novel.scene);audio.muted=!!preferences.muted;soundButton();button($('generation-offline-actions'),'Открыть настройки',()=>settings('links'),'primary');installControls($('welcome-offline'));$('open-connection').onclick=()=>settings('links');$('generation-recheck').onclick=()=>{void checkGeneration();void checkStory();};$('generation-settings').onclick=()=>settings('links');void checkGeneration();void checkStory();setInterval(checkGeneration,5000);setInterval(checkStory,30000);setTimeout(dismissIntro,7000);void checkProviders(null,null,null);document.body.dataset.style=ART_STYLE;document.body.dataset.ready='true';}
init();
