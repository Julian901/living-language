import {firstLetter} from './practice-copy.mjs';
import {newRound,currentIndex,passed,checking,submitRound,correction} from './practice-round.mjs';
import {addImportedUnit,addInterest,listUnits,setUnitEnabled,renameUnit,nextSuggestion,acceptSuggestion,dismissSuggestion,planTasks,recordUnitAttempt,addGeneratedTopic,discardGeneratedTopic,hasUnfinishedGeneratedTopic} from './curriculum.mjs';
import {portugueseKeys} from './ui.mjs';

const $e=(tag,parent,value,cls)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value!==undefined)el.textContent=value;parent?.append(el);return el;};
const action=(p,label,fn,cls='ll-button')=>{const b=$e('button',p,label,cls);b.type='button';b.addEventListener('click',fn);return b;};
const labelInput=(p,title,value='',bs={})=>{const label=$e('label',p,title,'ll-field');const next=$e(bs.rows?'textarea':'input',label);Object.assign(next,{value,...bs});return next;};
const STATUS={new:'Не начато',learning:'Осваиваю',review:'Закрепляю',due:'Пора повторить',mastered:'Уверенно',stable:'Уверенно'};
const safeList=(v)=>Array.isArray(v)?v.filter(x=>typeof x==='string').join(' · '):typeof v==='string'?v:'';
const setStatus=(el,message,error=false)=>{el.classList.toggle('ll-error',error);el.textContent=message;};
function pageDetails(panel,unit){
 if(!unit.pages?.length)return;
 const menu=$e('details',panel,undefined,'ll-pages');$e('summary',menu,'Разбор по страницам');
 for(const p of unit.pages){
  const details=$e('details',menu,undefined,'ll-page');$e('summary',details,`Стр. ${p.page} · ${p.title||'Материал урока'}`);if(p.summaryPage)$e('p',details,`В конспекте: стр. ${p.summaryPage}`);
  for(const [l,values] of [['Описание',p.summary||p.focus],['Грамматика',p.grammar],['В таблицах',p.focusVerbs||p.targetVerbs||p.target],['В тексте и заданиях',p.contextVerbs||p.verbs||p.other],['Возможные глаголы, нужна сверка',p.verbCandidates],['Слова',p.words||p.lex],['Конструкции',p.constructions||p.model],['Примечание',p.warning]])if(safeList(values)){$e('strong',details,l);$e('p',details,safeList(values));}
 }
}
function manualExercise(p,legend='Упражнение для проверки'){
 const group=$e('fieldset',p,undefined,'ll-form');$e('legend',group,legend);
 const prompt=labelInput(group,'Что сказать по-португальски?','',{maxLength:320,placeholder:'Например: Скажи, что вчера ты видел друга.'});
 const answer=labelInput(group,'Верные варианты через |','',{maxLength:420,placeholder:'Ontem eu vi um amigo. | Eu vi um amigo ontem.'});
 return {group,task:()=>{const a=answer.value.split('|').map(s=>s.trim()).filter(Boolean);return prompt.value.trim()&&a.length?{prompt:prompt.value.trim(),answers:a,hint:firstLetter(a[0]),explanation:'Один из вариантов: '+a[0]}:null;}};
}
export function mountCurriculum(parent,{profile,persist,refreshPlan,post,connection}){
 const root=$e('section',parent,undefined,'settings-card ll-curriculum');root.id='ll-curriculum';
 let drill=null,mode='',chosen=null,busy=false,selectionVersion=0;
 function save(){refreshPlan?.();persist();}
 function render(focus){
  root.replaceChildren();
  const header=$e('div',root,undefined,'ll-head');
  const h=$e('div',header);$e('h3',h,'База знаний');
  const add=action(header,mode?'Отмена':'+ Добавить',()=>{mode=mode?'':'add';render(mode?'add-material':'add-root');},'ll-button ll-add');add.dataset.llAction='add-root';add.setAttribute('aria-expanded',String(!!mode));
  $e('p',root,'Выбери темы для истории. Если снять отметку, прогресс сохранится.','ll-muted');
  const gradeOpt=$e('label',root,undefined,'ll-ocr-option ll-semantic');
  const semantic=$e('input',gradeOpt);semantic.type='checkbox';semantic.checked=profile.settings?.semanticGrading!==false;
  $e('span',gradeOpt,'Разрешить ИИ проверять спорные ответы');
  semantic.onchange=()=>{(profile.settings??={}).semanticGrading=semantic.checked;persist();};
  $e('p',root,'После пяти заданий игра отправит в подключённую модель только спорные ответы одним запросом вместе с заданиями и примерами верных ответов. Исправления проверяются на компьютере.','ll-muted');
  const how=$e('details',root,undefined,'ll-how');$e('summary',how,'Как игра выбирает материал');
  $e('p',how,'Сначала возвращаются задания, срок которых подошёл, и места недавних ошибок. Затем упражнения из отмеченных разделов, по которым ещё мало данных. Подсказка помогает учиться, но не засчитывается как самостоятельный ответ. Для уверенного освоения проверяется каждый элемент, в том числе после паузы.');
  $e('p',how,'Новые темы не добавляются во время истории. Когда отмеченный материал закреплён и нет накопившихся повторений, игра может предложить следующую тему. Раздел появляется в базе только после твоего решения.');
  if(mode){
   const bar=$e('div',root,undefined,'ll-actions');
   const material=action(bar,'Добавить материал',()=>{mode='material';render('add-pdf');});material.dataset.llAction='add-material';material.setAttribute('aria-pressed',String(['material','pdf','interest'].includes(mode)));
   const ai=action(bar,'Пусть ИИ предложит следующую тему',()=>{mode='ai';render('ai-generate');});ai.dataset.llAction='add-ai';ai.setAttribute('aria-pressed',String(mode==='ai'));
   if(mode==='ai')aiForm(root);
   if(['material','pdf','interest'].includes(mode)){
    const sources=$e('div',root,undefined,'ll-actions');
    const p=action(sources,'Загрузить PDF',()=>{mode='pdf';render('pdf-file');});p.dataset.llAction='add-pdf';p.setAttribute('aria-pressed',String(mode==='pdf'));
    const n=action(sources,'Ввести свою тему',()=>{mode='interest';render('new-topic');});n.dataset.llAction='new-topic';n.setAttribute('aria-pressed',String(mode==='interest'));
    if(mode==='pdf')importForm(root);
    if(mode==='interest')interestForm(root);
   }
  }
  const groups=listUnits(profile);const active=groups.filter(x=>x.enabled);
  const brief=$e('div',root,undefined,'ll-brief');
  $e('span',brief,`Включено: ${active.length} из ${groups.length}`);
  $e('span',brief,`К повторению: ${active.reduce((n,x)=>n+(x.dueCount||0),0)}`);
  if(active.length)action(brief,'Практиковать выбранное',()=>{chosen='*';render('practice-answer');},'ll-button ll-practice-all');
  const suggestion=nextSuggestion(profile);
  if(suggestion){
   const proposal=$e('aside',root,undefined,'ll-proposal');$e('p',proposal,'СЛЕДУЮЩАЯ ТЕМА','ll-kicker');
   $e('strong',proposal,suggestion.title);$e('p',proposal,suggestion.description||suggestion.reason,'ll-muted');if(suggestion.description&&suggestion.reason)$e('p',proposal,suggestion.reason,'ll-muted');
   const buttons=$e('div',proposal,undefined,'ll-actions');
   action(buttons,'Добавить тему',()=>{try{acceptSuggestion(profile);save();render('add-root');}catch(e){$e('p',proposal,e.message,'ll-error');}});
   action(buttons,'Не предлагать эту тему',()=>{dismissSuggestion(profile);save();render('add-root');});
  }
  if(chosen&&chosen==='*'&&!active.length)chosen=null;
  if(chosen==='*')practice(root,undefined);
  const grid=$e('div',root,undefined,'ll-unit-grid');
  for(const u of groups){
   const card=$e('article',grid,undefined,'ll-unit');card.dataset.unitId=u.id;card.classList.toggle('ll-active',u.enabled);
   const line=$e('div',card,undefined,'ll-unit-line');
   const label=$e('label',line,undefined,'ll-check');
   const check=$e('input',label);Object.assign(check,{type:'checkbox',checked:!!u.enabled});check.dataset.llAction='check-'+u.id;check.setAttribute('aria-label','Включить '+u.title);
   const mark=$e('span',label,undefined,'ll-check-mark');mark.setAttribute('aria-hidden','true');mark.textContent='✓';
   $e('span',label,u.title,'ll-unit-title');
   const pencil=action(line,'',()=>edit(card,u),'ll-icon');
   pencil.setAttribute('aria-label','Переименовать '+u.title);pencil.title='Переименовать';pencil.dataset.llAction='edit-'+u.id;
   pencil.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m14 6 4 4m-13 9 4.2-.9L20 7.3a1.5 1.5 0 0 0 0-2.2l-1.1-1.1a1.5 1.5 0 0 0-2.2 0L5.9 14.8 5 19Z"/></svg>';
   check.onchange=()=>{setUnitEnabled(profile,u.id,check.checked);if(!check.checked&&chosen===u.id)chosen=null;save();render('check-'+u.id);};
   const more=$e('details',card,undefined,'unit-more');
   $e('summary',more,'Подробнее');
   $e('p',more,u.description,'ll-unit-description');
   const row=$e('div',card,undefined,'ll-meter-label');
   $e('span',row,STATUS[u.stage]||u.stage||(!u.progress?'Не начато':u.dueCount?'Пора повторить':u.progress>=90?'Уверенно':'В процессе'));
   $e('strong',row,`${u.progress}%`).dataset.llPercent='true';
   const meter=$e('progress',card,undefined,'ll-meter');meter.max=100;meter.value=u.progress;meter.setAttribute('aria-label','Освоение '+u.title);meter.dataset.llUnitMeter='true';
   const note=$e('p',more,coverageText(u),'ll-unit-note');note.dataset.llCoverage='true';
   if(u.items?.length){
    const skills=$e('details',more,undefined,'ll-pages');$e('summary',skills,'Отдельные навыки');
    const list=$e('ul',skills,undefined,'ll-skill-list');
    for(const skill of u.items){
     const line=$e('li',list);const label=skill.label||'Навык';$e('span',line,label+(skill.dueNow?' · пора повторить':''));
     $e('strong',line,`${skill.progress??0}%`);
     if(skill.coverage?.total>1)$e('small',line,`${skill.coverage.mastered}/${skill.coverage.total} закреплено`,'ll-muted');
     const met=$e('progress',line,undefined,'ll-meter');met.max=100;met.value=skill.progress??0;met.setAttribute('aria-label','Освоение: '+label);
    }
   }
   if(u.coverageTargets?.length){
    const gaps=$e('details',more,undefined,'ll-pages');$e('summary',gaps,'Что ещё закрепить');
    const body=$e('div',gaps);
    gaps.addEventListener('toggle',()=>{
     if(!gaps.open)return;
     const current=listUnits(profile).find(unit=>unit.id===u.id)||u;
     const pending=current.coverageTargets.filter(goal=>goal.status!=='mastered'||goal.dueNow);
     body.replaceChildren();
     if(!pending.length){$e('p',body,'Все проверяемые элементы закреплены.','ll-muted');return;}
     const list=$e('ul',body,undefined,'ll-skill-list ll-gaps');
     for(const goal of pending){
      const row=$e('li',list);
      $e('span',row,goal.label);
      $e('small',row,goal.dueNow?'Пора повторить':({unseen:'Не проверено',partial:'Частичный зачёт',learning:'Закрепляю',assisted:'Нужен самостоятельный ответ'}[goal.status]||'В работе'),'ll-muted');
     }
    });
   }
   pageDetails(more,u);
   if(u.enabled)action(card,'Практика',()=>{chosen=u.id;render('practice-answer');},'ll-button unit-drill');
   if(['ai','suggestion'].includes(u.source?.kind))action(card,'Убрать тему ИИ',()=>{
    const existing=card.querySelector('.ll-remove-confirm');if(existing){existing.querySelector('button')?.focus();return;}
    const confirm=$e('div',card,undefined,'ll-remove-confirm');
    $e('p',confirm,'Убрать эту тему вместе с её прогрессом?','ll-muted');
    const buttons=$e('div',confirm,undefined,'ll-actions');
    action(buttons,'Оставить',()=>{confirm.remove();card.querySelector('.ll-remove')?.focus();}).focus();
    action(buttons,'Да, убрать',()=>{try{discardGeneratedTopic(profile,u.id);if(chosen===u.id)chosen=null;save();render('add-root');}catch(err){$e('p',confirm,err.message,'ll-error');}});
   },'ll-button ll-remove');

   if(chosen===u.id)practice(card,u.id);
  }
  if(focus){
   const target=Array.from(root.querySelectorAll('[data-ll-action]')).find(x=>x.dataset.llAction===focus);
   target?.focus({preventScroll:true});
   (target?.closest('.ll-practice')??target)?.scrollIntoView({block:'nearest'});
  }
 }
 function coverageText(u){
  const c=u.coverage;
  if(!c)return `${u.covered} из ${u.total} навыков опробовано`;
  return `Закреплено: ${c.mastered} из ${c.total} · пробовал: ${c.seen}`+(c.due?` · к повторению: ${c.due}`:'')+(c.referenceOnly?` · справочных позиций без проверки: ${c.referenceOnly}`:'');
 }
 function aiForm(p){
  const f=$e('div',p,undefined,'ll-import');$e('strong',f,'Продолжить с одной новой темой');
  $e('p',f,'Подключённая модель получит названия разделов и общий прогресс, а не PDF или ответы. Новая тема появится только после подтверждения.','ll-muted');
  const interest=labelInput(f,'Что тебе интересно? (необязательно)','',{maxLength:200,placeholder:'Например, такси или разговор с соседями'});
  const row=$e('div',f,undefined,'ll-actions'),m=$e('p',f,'','ll-muted');m.setAttribute('role','status');
  const preview=$e('div',f);
  const generate=action(row,'Предложить одну тему',async()=>{
   const cn=connection();
   if(!cn?.sharing||!cn.model){setStatus(m,'Сначала подключи ИИ-модель в настройках.',true);return;}
   const units=listUnits(profile);
   if(hasUnfinishedGeneratedTopic(profile)){setStatus(m,'Сначала закрепи одну уже добавленную тему от ИИ или убери её из базы.',true);return;}
   generate.disabled=true;interest.disabled=true;preview.replaceChildren();setStatus(m,'Подбираю один следующий шаг…');
   try{
    const proposal=await post('/api/curriculum/propose-topic',{model:cn.model,shareText:true,interest:interest.value,units:units.map(({title,description,enabled,progress})=>({title,description,enabled,progress}))});
    if(!f.isConnected)return;
    const title=labelInput(preview,'Название',proposal.title,{maxLength:72});
    const description=labelInput(preview,'Зачем эта тема',proposal.description,{rows:2,maxLength:420});
    const list=$e('ul',preview);for(const item of proposal.items)$e('li',list,item.label);
    action(preview,'Добавить в базу',()=>{try{
     const unit=addGeneratedTopic(profile,{...proposal,title:title.value,description:description.value});
     mode='';save();render('check-'+unit.id);
    }catch(err){setStatus(m,err.message,true);}},'ll-button ll-add');
    action(preview,'Не добавлять',()=>{preview.replaceChildren();setStatus(m,'Тема не добавлена.');});
    setStatus(m,'Предложение готово.');
   }catch(err){setStatus(m,err.message,true);}finally{generate.disabled=false;interest.disabled=false;}
  },'ll-button ll-add');
  generate.dataset.llAction='ai-generate';
 }
 function edit(card,u){
  const existing=card.querySelector('.ll-rename');if(existing){existing.querySelector('input').focus();return;}
  const f=$e('form',card,undefined,'ll-form ll-rename'), input=labelInput(f,'Новое название',u.title,{required:true,maxLength:72});
  const row=$e('div',f,undefined,'ll-actions');const submit=$e('button',row,'Сохранить','ll-button');submit.type='submit';action(row,'Отмена',()=>render('edit-'+u.id));
  const msg=$e('p',f,'','ll-muted');msg.setAttribute('role','status');
  f.onsubmit=e=>{e.preventDefault();try{renameUnit(profile,u.id,input.value);save();render('edit-'+u.id);}catch(err){setStatus(msg,err.message,true);}};input.focus();input.select();
 }
 function interestForm(p){
  const f=$e('form',p,undefined,'ll-import');$e('strong',f,'Своя учебная цель');
  $e('p',f,'Один конкретный навык: например, «Как переспросить на встрече», а не «Вся грамматика».','ll-muted');
  const title=labelInput(f,'Название','',{maxLength:72,required:true,placeholder:'Как переспросить на встрече'});
  const description=labelInput(f,'Описание','',{maxLength:360,rows:2,required:true,placeholder:'Хочу попросить собеседника повторить фразу медленнее.'});
  const manual=manualExercise(f);
  const m=$e('p',f,'','ll-muted');m.setAttribute('role','status');
  const row=$e('div',f,undefined,'ll-actions'),submit=$e('button',row,'Добавить тему','ll-button');
  let prepared=null;
  const prepare=action(row,'Составить задание через ИИ',async()=>{
   if(!title.value.trim()||!description.value.trim()){setStatus(m,'Укажи название и описание.',true);return;}
   const cn=connection();if(!cn.model||!cn.sharing){setStatus(m,'ИИ-модель не подключена. Можно заполнить пример вручную.',true);return;}
   prepare.disabled=true;submit.disabled=true;setStatus(m,'Название и описание отправлены в подключённую модель…');
   try{const v=await post('/api/curriculum/analyse-page',{mode:'interest',page:1,text:description.value.trim(),title:title.value.trim(),model:cn.model,shareText:true});
     prepared=v.items;if(!prepared.length)throw Error('Не удалось составить проверяемое упражнение.');
     const t=prepared[0].tasks[0];manual.group.querySelector('input').value=t.prompt;manual.group.querySelectorAll('input')[1].value=t.answers.join(' | ');setStatus(m,`Готово: навыков ${prepared.length}. Проверь первый пример; при правке он заменит подборку.`);
     manual.group.addEventListener('input',()=>{prepared=null;},{once:true});
   }catch(e){setStatus(m,e.message,true);}finally{prepare.disabled=false;submit.disabled=false;}
  });
  const discardDraft=()=>{if(prepared){prepared=null;manual.group.querySelectorAll('input').forEach(el=>el.value='');setStatus(m,'Тема изменилась. Составь примеры заново или введи свой.');}};
  title.addEventListener('input',discardDraft);description.addEventListener('input',discardDraft);
  f.onsubmit=e=>{e.preventDefault();const t=manual.task();try{
   if(!prepared&&!t)throw Error('Добавь хотя бы одну проверяемую реплику или составь задание через ИИ.');
   const unit=addInterest(profile,{title:title.value,description:description.value,items:prepared||[{label:title.value,explanation:description.value,tasks:[t]}]});
   mode='';save();render('check-'+unit.id);
  }catch(err){setStatus(m,err.message,true);}};
 }
 function importForm(p){
  const f=$e('div',p,undefined,'ll-import');$e('strong',f,'Загрузить PDF');
  $e('p',f,'До 20 МБ и 32 страниц. Скан распознаётся на этом компьютере. Ничего не сохранится, пока ты не добавишь раздел.','ll-muted');
  const input=labelInput(f,'Файл урока','',{type:'file'});input.accept='.pdf,application/pdf';input.dataset.llAction='pdf-file';
  const language=$e('label',f,undefined,'ll-ocr-option');const bilingual=$e('input',language);bilingual.type='checkbox';$e('span',language,'Скан содержит ещё и русский текст');
  const status=$e('p',f,'','ll-muted');status.setAttribute('role','status');
  const preview=$e('div',f,undefined,'ll-preview');let result=null,source=null;
  const updatePreview=()=>{
   if(!result)return;
   preview.replaceChildren();
   const title=labelInput(preview,'Название раздела',result.title,{maxLength:72});title.oninput=()=>{result.title=title.value;};
   const description=labelInput(preview,'Описание раздела',result.description,{maxLength:800,rows:2});description.oninput=()=>{result.description=description.value;};
   const parsed=result.pages.filter(x=>!x.warning||x.words?.length||x.verbs?.length).length;
   $e('p',preview,`Прочитано страниц: ${parsed}/${result.pages.length} · навыков для практики: ${result.items.length}`,'ll-muted');
   if(result.source.analysis==='local')$e('p',preview,'Локальный разбор не заменяет филологическую проверку. Слова извлечены из текста, а отдельные формы и темы могут быть распознаны не полностью.','ll-muted');
   pageDetails(preview,result);
   const manual=manualExercise(preview,'Дополнительная проверяемая реплика (необязательно)');
   const row=$e('div',preview,undefined,'ll-actions');
   const improve=action(row,'Уточнить через ИИ',async()=>{
    if(busy)return;const cn=connection();
    if(!cn.model||!cn.sharing){setStatus(status,'Нет подключения к ИИ. Можно сохранить локальный вариант.',true);return;}
    const v=selectionVersion;busy=true;input.disabled=true;improve.disabled=true;submit.disabled=true;
    try{const {getSemanticCurriculum}=await import('./pdf-curriculum.mjs');const previous=result;
      const enriched=await getSemanticCurriculum({...source,title:previous.title,description:previous.description},payload=>post('/api/curriculum/analyse-page',{...payload,model:cn.model,shareText:true}),msg=>setStatus(status,msg));
      if(v===selectionVersion&&f.isConnected){result=enriched;setStatus(status,'Разбор ИИ готов. Сверь его с оригиналом.');updatePreview();}
    }catch(err){if(v===selectionVersion)setStatus(status,'Локальный черновик сохранён: '+err.message,true);}
    finally{busy=false;input.disabled=false;improve.disabled=false;submit.disabled=false;}
   });improve.title='Отправляется только извлечённый текст страниц и название; не файл целиком.';
   if(result.source.analysis==='local')$e('p',preview,'Кнопка «Уточнить» отправит извлечённый текст страниц в подключённую модель.','ll-muted');
   else improve.hidden=true;
   const submit=action(row,'Добавить раздел',()=>{
    if(busy)return;
    try{const extra=manual.task(),items=[...result.items];if(extra)items.push({label:'Мой пример',tasks:[extra]});
      if(!items.length)throw Error('Добавь проверяемую реплику или нажми «Уточнить через ИИ». Без упражнения прогресс измерить нельзя.');
      const unit=addImportedUnit(profile,{...result,source:{...result.source,method:result.source.method||'Локальное извлечение / OCR'},items});mode='';save();render('check-'+unit.id);
    }catch(err){setStatus(status,err.message,true);}
   },'ll-button ll-add');
  };
  input.onchange=async()=>{
   if(busy)return;const file=input.files?.[0];if(!file)return;
   const v=++selectionVersion;result=null;source=null;preview.replaceChildren();busy=true;input.disabled=true;setStatus(status,'Открываю PDF…');
   try{const {readCurriculumPdf}=await import('./pdf-curriculum.mjs');const r=await readCurriculumPdf(file,msg=>{if(v===selectionVersion)setStatus(status,msg);},{bilingual:bilingual.checked});
    if(v!==selectionVersion||!f.isConnected)return;const {sources,...previewData}=r;source=r;result=previewData;setStatus(status,'Локальный разбор готов. Проверь страницы и название.');updatePreview();
   }catch(err){if(v===selectionVersion)setStatus(status,err.message,true);}
   finally{busy=false;input.disabled=false;}
  };
 }
 function practice(p,unitId){
  const card=$e('div',p,undefined,'ll-practice'),bar=$e('div',card,undefined,'ll-unit-line');
  const scope=unitId||'*';
  if(!drill||drill.scope!==scope||drill.revision!==profile.curriculum.revision){
   drill={scope,revision:profile.curriculum.revision,round:newRound(),tasks:planTasks(profile,{unitId,count:5,context:'drill:'+scope})};
  }
  const session=drill,{round,tasks}=session;
  const valid=()=>drill===session&&session.revision===profile.curriculum.revision;
  const i=currentIndex(round);
  $e('strong',bar,passed(round)?'Все пять ответов верны':(round.review?'Исправь ответ ':'Задание ')+(i+1)+' из 5');
  action(bar,'Завершить практику',()=>{drill=null;chosen=null;render(unitId?'check-'+unitId:'add-root');});
  if(!tasks.length){$e('p',card,'Пока нет подходящих заданий.','ll-muted');return;}
  if(passed(round)){
   action(card,'Ещё пять заданий',()=>{drill=null;render('practice-answer');},'ll-button ll-add').dataset.llAction='practice-answer';
   return;
  }
  const task=tasks[i],entry=round.rows[i];
  const f=$e('form',card,undefined,'ll-form');
  const input=labelInput(f,task.prompt,entry.answer,{required:true,maxLength:300,autocomplete:'off',placeholder:'Твой ответ по-португальски'});
  input.dataset.llAction='practice-answer';input.oninput=()=>{entry.answer=input.value;};
  f.append(portugueseKeys(input));
  const row=$e('div',f,undefined,'ll-actions');
  const check=$e('button',row,round.review?'Проверить':i===4?'Проверить ответы':'Далее','ll-button ll-add');check.type='submit';
  if(round.notice)$e('p',f,round.notice,'ll-muted');
  const status=$e('p',f,round.review?correction(entry,task):'Проверим ответы после пятого задания.','ll-muted');
  status.setAttribute('role','status');
  const hint=action(row,'Подсказка',()=>{entry.hinted=true;setStatus(status,task.hint||firstLetter(task.answers[0]));});
  function lock(){check.disabled=hint.disabled=input.disabled=true;setStatus(status,'Проверяю…');}
  if(checking(round))lock();
  f.onsubmit=async e=>{
   e.preventDefault();if(!valid()||checking(round)||!input.value.trim())return;
   entry.answer=input.value.trim();lock();
   await submitRound(round,tasks,{post,connection,settings:profile.settings,valid,
    record:(t,answer,grade,hinted)=>recordUnitAttempt(profile,t,{correct:grade.score===1,grade,hinted,context:t.context||'drill:'+scope})
   });
   if(!valid())return;
   persist();if(root.isConnected&&chosen===scope)render('practice-answer');
  };
 }

 render();
}
