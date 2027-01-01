// Vocabulary section between chapters: words the learner keeps missing, drilled by recall.
// Five words at a time, several retrievals each, then spaced reviews (1, 3, 7, 21 days).
import {BUILTIN_UNITS} from './lesson-seed.mjs';
import {SENTENCES} from './word-sentences.mjs';
import {tenseLabel} from './tense.mjs';
import {pastOpen} from './focus.mjs';
// Past-tense examples wait until the player opens the past.
const usable=(sentence,ru,past)=>past||!tenseLabel(sentence.replaceAll('*',''),ru).includes('прошедшее');

export const SESSION_SIZE=5,MIN_DUE=3,DAILY_LIMIT=10;
const DAY=86400000,GAPS=[0,DAY,3*DAY,7*DAY,21*DAY],LEARNED=GAPS.length;

// "слово|перевод|формы из заданий"
const GLOSSARY=`
a madeira|дерево, древесина|
o vidro|стекло|
o copo|стакан|
a mesa|стол|
o dicionário|словарь|
o irmão|брат|irmã
a médica|врач|médico
o professor|преподаватель|professora professores
o país|страна|
a hora|час|horas
a mala|чемодан|malas
pesado|тяжёлый|pesadas
a quarta-feira|среда|
a segunda-feira|понедельник|
o sábado|суббота|sábados
o domingo|воскресенье|domingos
o trem|поезд|
o jornal|газета|
a revista|журнал|
o café da manhã|завтрак|
o almoço|обед|
a verdade|правда|
sempre|всегда|
nunca|никогда|
já|уже|
ainda|ещё|
logo|скоро, вскоре|
cedo|рано|
antes|раньше, до|
demais|слишком|
hoje|сегодня|
amanhã|завтра|
ontem|вчера|
agora|сейчас|
à noite|вечером, ночью|noite
o pão|хлеб|
o computador|компьютер|
o olho|глаз|olhos
azul|голубой|azuis
o carro|машина|
o ano|год|anos
quantos|сколько|
o tempo|время|
saber|уметь, знать|sei sabe sabemos sabem soube soubemos souberam
poder|мочь|posso pode podemos podem pude pudemos puderam pôde
querer|хотеть|quero quer queremos querem quis quisemos quiseram
ficar|оставаться|fico fica ficamos ficam fiquei ficou ficaram
a casa|дом|
sair|выходить|saio sai saímos saem saí saiu saíram
ver|видеть|vejo vê vemos veem vi viu vimos viram
ler|читать|leio lê lemos leem
dizer|говорить, сказать|digo diz dizemos dizem disse dissemos disseram
fazer|делать, готовить|faço faz fazemos fazem fiz fez fizemos fizeram
trazer|приносить|trago traz trazemos trazem trouxe trouxemos trouxeram
ouvir|слышать|ouço ouve ouvimos ouvem
pedir|просить|peço pede pedimos pedem
perder|терять, опаздывать (на транспорт)|perco perde perdemos perdem perdi perdeu perderam
pôr|класть, ставить|ponho põe pomos põem pus pôs pusemos puseram
vir|приходить|venho vem vimos vêm vim veio viemos vieram
ir|идти, ехать|vou vai vamos vão fui foi fomos foram
dar|давать|dou dá damos dão dei deu demos deram
dormir|спать|durmo dorme dormimos dormem dormi dormiu dormiram
subir|подниматься|subo sobe subimos sobem subi subiu subiram
fugir|убегать|fujo foge fugimos fogem fui fugiram
rir|смеяться|rio ri rimos riem
cair|падать|caio cai caímos caem caí caiu caíram
começar|начинать|comecei começou começamos começaram
comer|есть|comi comeu comemos comeram
comprar|покупать|comprei comprou compramos compraram
pagar|платить|paguei pagou pagamos pagaram
partir|уезжать|parti partiu partimos partiram
falar|говорить|falo fala falamos falam falei falou falaram
conseguir|суметь, получить|consigo consegui conseguiu conseguimos conseguiram
construir|строить|construo constrói construímos constroem
destruir|разрушать|destruo destrói destruímos destroem
contribuir|вносить вклад|contribuo contribui contribuímos contribuem
atribuir|приписывать, присваивать|atribuo atribui atribuímos atribuem
a chave|ключ|
a cama|кровать|
a janela|окно|
a porta|дверь|
o portão|ворота|
o livro|книга|
a caneta|ручка|
o lápis|карандаш|
a borracha|ластик|
a folha|лист|folhas
o bilhete|билет, записка|
a escola|школа|
o escritório|кабинет, офис|
a escrivaninha|письменный стол|
o banho|душ, ванна|
o chuveiro|душ (лейка)|
o elevador|лифт|
as escadas|лестница|
o quintal|двор|
a rua|улица|
a avenida|проспект|
o avião|самолёт|
o ônibus|автобус|
o metrô|метро|
o dinheiro|деньги|
a carne|мясо|
o bolo|торт, пирог|
o vinho|вино|
o leite|молоко|
o suéter|свитер|
o casaco|куртка, пальто|casacos
o guarda-chuva|зонт|
o brinquedo|игрушка|
o cachorro|собака|cachorros
o rato|мышь|ratos
o macaco|обезьяна|
a árvore|дерево (растущее)|
a flor|цветок|flores
a chuva|дождь|chuvas
o frio|холод|
o calor|жара|
a fome|голод|
o medo|страх|
a febre|температура, жар|
a gripe|грипп|
a criança|ребёнок|crianças
o filho|сын|filhos
o pai|отец|pais
a mãe|мать|
a avó|бабушка|
o vizinho|сосед|
o amigo|друг|amigos
a festa|праздник, вечеринка|festas
o aniversário|день рождения|
a reunião|собрание, встреча|
a aula|урок|aulas
o exame|экзамен|
a dificuldade|трудность|dificuldades
o necessário|необходимое|
cansado|уставший|cansativa
doente|больной|
bonito|красивый|bonita bonitas
casado|женатый|casada casados
solteiro|холостой|
atrasado|опоздавший|
alto|высокий|
baixo|низкий|
longe|далеко|
o sul|юг|
a desculpa|прощение, извинение|desculpas
o atraso|опоздание|
o barulho|шум|
os óculos|очки|
o folheto|листовка|folhetos
a sede|жажда|
o pé|нога (ступня)|pés
às vezes|иногда|
o norte|север|
`.trim().split('\n').map(line=>{const [pt,ru,forms='']=line.split('|'),head=pt.replace(/^(o|a|os|as) /,'');return {pt,ru,head,forms:[head,...forms.split(' ').filter(Boolean)]};});

const tokens=s=>String(s??'').toLocaleLowerCase('pt-BR').match(/\p{L}+(-\p{L}+)*/gu)??[];
const bare=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('pt-BR').replace(/[^\p{L}]+/gu,' ').trim();
const phrase=(list,form)=>(' '+list.join(' ')+' ').includes(' '+form+' ');
export const wordInfo=pt=>GLOSSARY.find(w=>w.pt===pt);
export const glossaryWords=()=>GLOSSARY.map(w=>w.pt);

// Dictionary words of the reference answer that the learner's answer does not contain.
export function missedWords(answer,answers){
 const have=tokens(answer).map(bare);
 const gaps=(answers??[]).map(reference=>{const list=tokens(reference);
  return GLOSSARY.filter(w=>w.forms.some(f=>phrase(list,f))&&!w.forms.some(f=>phrase(have,bare(f)))).map(w=>w.pt);});
 return gaps.sort((a,b)=>a.length-b.length)[0]??[];
}
// Words outside the dictionary, met in the player's own story replies, live in the save.
function register(pt,{ru,forms=[],sentences}){
 if(wordInfo(pt))return;
 const head=pt.replace(/^(o|a|os|as) /,'');GLOSSARY.push({pt,ru,head,forms:[head,...forms]});SENTENCES[pt]=sentences;
}
export function addWords(profile,list,{now=Date.now()}={}){
 const study=wordStudy(profile),added=[];
 for(const item of Array.isArray(list)?list.slice(0,8):[]){
  const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
  let pt=clean(item?.pt,40).toLocaleLowerCase('pt-BR');const ru=clean(item?.ru,80);
  if(!/^\p{L}[\p{L} -]+$/u.test(pt)||!/\p{Script=Cyrillic}/u.test(ru))continue;
  const head=pt.replace(/^(o|a|os|as) /,''),known=GLOSSARY.find(w=>w.head===head);
  if(known)pt=known.pt;
  else{
   const sentences=(Array.isArray(item.sentences)?item.sentences:[]).map(x=>({sentence:clean(x?.pt,160),ru:clean(x?.ru,160)})).filter(x=>x.ru&&marked(x.sentence).length===3).slice(0,4);
   if(sentences.length<2)continue;
   const forms=(Array.isArray(item.forms)?item.forms:[]).map(f=>clean(f,40).toLocaleLowerCase('pt-BR')).filter(Boolean).slice(0,8);
   register(pt,study.custom[pt]={ru,forms,sentences});
  }
  const w=study.words[pt]??={misses:0,level:0,due:0};w.misses++;w.level=0;w.due=now;added.push(pt);
 }
 return added;
}
export function wordStudy(profile){const study=profile.wordStudy??={version:1,words:{},session:null};
 study.custom??={};for(const [pt,entry] of Object.entries(study.custom))register(pt,entry);
 // A session saved in the earlier format is planned again.
 if(study.session&&study.session.format!==2)study.session=null;
 return study;}
export function noteMisses(profile,task,answer,{now=Date.now()}={}){
 const {words}=wordStudy(profile);
 for(const pt of missedWords(answer,task?.answers)){
  const w=words[pt]??={misses:0,level:0,due:0};
  w.misses++;w.level=0;w.due=now;
 }
}
// One-time import of the answers given before this section existed.
export function backfill(profile,history){
 const tasks=BUILTIN_UNITS.flatMap(u=>u.items.flatMap(i=>i.tasks));
 for(const event of history){
  if(event.correct||event.ungraded||event.score===.5)continue;
  const task=tasks.find(t=>t.prompt.endsWith(event.prompt))??tasks.find(t=>event.prompt?.endsWith(t.prompt));
  if(task)noteMisses(profile,task,event.answer,{now:event.at??0});
 }
}
export const dueWords=(profile,now=Date.now())=>Object.entries(wordStudy(profile).words)
 .filter(([pt,w])=>wordInfo(pt)&&w.level<LEARNED&&w.due<=now).sort((a,b)=>b[1].misses-a[1].misses||a[1].due-b[1].due).map(([pt])=>pt);

// Splits a marked sentence so the trained word can be highlighted or blanked out.
export const marked=sentence=>sentence.split('*');
const gapOf=({sentence,ru})=>{const [before,form,after]=marked(sentence);return {question:before+'___'+after,note:ru,form};};
function lessonSentence(word){
 for(const u of BUILTIN_UNITS)for(const i of u.items)for(const t of i.tasks){
  if(t.kind!=='production')continue;
  for(const form of word.forms){
   const sentence=t.answers[0].replace(new RegExp('(?<![\\p{L}-])'+form+'(?![\\p{L}-])','iu'),'*$&*');
   if(sentence!==t.answers[0])return [{sentence,ru:t.prompt}];
  }
 }
 return [];
}
const shuffle=(list,random)=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
// Distinct words finished on the current local day.
export function learnedToday(profile,now=Date.now()){
 const study=wordStudy(profile),date=new Date(now).toLocaleDateString('sv');
 if(study.today?.date!==date)study.today={date,words:[]};
 return study.today.words;
}
export function startSession(profile,{now=Date.now(),random=Math.random}={}){
 const study=wordStudy(profile),left=Math.max(0,DAILY_LIMIT-learnedToday(profile,now).length),words=dueWords(profile,now).slice(0,Math.min(SESSION_SIZE,left));
 if(!words.length)return null;
 // Cards first, then each kind of recall over all words, so repeats of one word are spaced apart.
 const queue=words.map(pt=>({kind:'card',pt}));
 const past=pastOpen(profile),gaps=pt=>{
  const open=SENTENCES[pt].map((x,n)=>usable(x.sentence,x.ru,past)?n:-1).filter(n=>n>=0);
  // Sentences shown on the card come last, so a gap is new whenever possible.
  return [...open.filter(n=>n>=2),...open.filter(n=>n<2)].slice(0,2);
 };
 for(const kind of ['meaning','choose','type'])for(const pt of shuffle(words,random))queue.push({kind,pt});
 for(const k of [0,1])for(const pt of shuffle(words,random)){const n=gaps(pt)[k];if(n!==undefined)queue.push({kind:'gap',pt,n});}
 return study.session={format:2,words,queue,at:0,failed:[]};
}
export function exercise(step,random=Math.random,past=true){
 const word=wordInfo(step.pt),sentences=SENTENCES[step.pt];
 if(step.kind==='card')return {word,situations:[...sentences,...lessonSentence(word)].filter(x=>usable(x.sentence,x.ru,past)).slice(0,3)};
 if(step.kind==='type')return {question:word.ru,label:'Напиши по-португальски',answers:[word.pt,word.head]};
 if(step.kind==='gap'){const {question,note,form}=gapOf(sentences[step.n]);return {question,note,label:'Вставь слово в предложение',answers:[form]};}
 const key=step.kind==='meaning'?'ru':'pt';
 const others=shuffle(GLOSSARY.filter(w=>w.pt!==word.pt&&w.ru!==word.ru),random).slice(0,3);
 return {question:step.kind==='meaning'?word.pt:word.ru,label:step.kind==='meaning'?'Что это значит?':'Как это по-португальски?',
  options:shuffle([word,...others],random).map(w=>w[key]),answers:[word[key]]};
}
// Accents may be skipped, but the caller shows the exact spelling.
export const isRight=(answer,task)=>task.answers.some(a=>bare(a)===bare(answer));

export function advanceSession(profile,right,{now=Date.now()}={}){
 const study=wordStudy(profile),session=study.session,step=session.queue[session.at];
 if(!right){
  if(!session.failed.includes(step.pt))session.failed.push(step.pt);
  if((step.retry??0)<2)session.queue.splice(Math.min(session.queue.length,session.at+4),0,{...step,retry:(step.retry??0)+1});
 }
 session.at++;
 const today=learnedToday(profile,now);
 if(!session.queue.slice(session.at).some(s=>s.pt===step.pt)&&!today.includes(step.pt))today.push(step.pt);
 if(session.at<session.queue.length)return false;
 for(const pt of session.words){
  const w=study.words[pt];if(!w)continue;
  w.level=session.failed.includes(pt)?1:Math.min(LEARNED,w.level+1);
  w.due=now+GAPS[Math.min(w.level,LEARNED-1)];
 }
 study.session=null;return true;
}
