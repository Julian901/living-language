// Chapter number is one-based for the player. The cap is chosen once per run,
// kept in the save, and cannot be overwritten by a model-generated scene.
export const STORY_LENGTHS=Object.freeze([8,10,12]);
export const DEFAULT_STORY_LENGTH=10;
export const storyLength=value=>STORY_LENGTHS.includes(Number(value))?Number(value):DEFAULT_STORY_LENGTH;
export const chapterNumber=novel=>Number.isSafeInteger(novel?.chapter)&&novel.chapter>=0?novel.chapter+1:1;
export function ensureStoryArc(novel,preferred){
 const current=chapterNumber(novel),old=novel.arc?.total;
 if(!Number.isSafeInteger(old)||old<8||old<current||old>Math.max(12,current+2)){
  // Old endless saves keep their chapter, and get room to settle the ending.
  const total=STORY_LENGTHS.includes(old)&&old>=current?old:Math.max(storyLength(preferred),current+2);
  novel.arc={version:1,total};
 }
 return novel.arc;
}
export const finalChapter=novel=>chapterNumber(novel)>=ensureStoryArc(novel).total;
export function arcForTurn(novel,preferred){
 const {total}=ensureStoryArc(novel,preferred),chapter=chapterNumber(novel)+1;
 const stage=chapter>=total?'finale':chapter===total-1?'last-choice':chapter>=total-2?'converge':chapter<=2?'setup':'develop';
 return {chapter,total,stage,remaining:Math.max(0,total-chapter)};
}
export const canUseStaticArt=novel=>!!novel?.scene&&(finalChapter(novel)||arcForTurn(novel).stage==='finale');
export const chapterLabel=novel=>finalChapter(novel)?'Финал · '+chapterNumber(novel)+' из '+ensureStoryArc(novel).total:'Глава '+chapterNumber(novel)+' из '+ensureStoryArc(novel).total;
export function finishStory(novel){
 if(!finalChapter(novel)||novel.phase!=='story'||novel.beat!==novel.scene?.beats?.length-1)throw Error('Сначала дочитай финал.');
 return {...novel,phase:'ended',endingRead:true};
}

const line=(speaker,text)=>({speaker,text,cues:[]});
// An authored fallback is intentionally bounded and makes no claims about
// unrelated custom plot threads it cannot reliably resolve offline.
export function localFinale(novel,action){
 const prev=novel.scene??{},choice=String(action??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
 if(novel.worldId){
  const last={
   isles:'Внизу проплывают облака. За ними медленно исчезает край родного острова.',
   neon:'На рассвете радио впервые за ночь играет музыку.',cafe:'Первый посетитель заказывает кофе. За открытой дверью шумит океан.',
   manor:'Утренний свет падает на пустой стул во главе стола.',orbit:'Кольца Сатурна тонкой линией отражаются в стекле иллюминатора.',
   reef:'Последний удар колокола слышат даже на берегу.',desert:'К полудню ветер стирает следы каравана.',
   snow:'Первый луч солнца ложится на циферблат.',pirates:'К вечеру парус превращается в чёрную точку на горизонте.',
   forest:'Дождь стихает. За листвой снова слышно реку.',jazz:'Игла доходит до края пластинки. Музыканты убирают инструменты.',
   castle:'Над крепостной стеной поднимают новое знамя.'
  };
  return {id:'world-ending',title:'Эпилог',background:prev.background,weather:prev.weather,mood:'Эпилог',source:'local',
   beats:[line('Рассказчик','В дневнике остаются твои последние слова. «'+String(action).slice(0,1500)+'»'),line('Рассказчик',last[novel.worldId]||'Этот день подходит к концу.')],tasks:[],choices:[]};
 }
 const stay=/остаюсь|остаться|не (?:уйду|поеду|сажусь|иду)|\b(?:eu fico|vou ficar|nao vou embarcar)\b/u.test(choice);
 const leave=!stay&&/уезжаю|еду на|сажусь в|сесть в|покидаю|\b(?:embarco|vou embarcar)\b/u.test(choice);
 const station=!novel.storyId||novel.storyId==='between-rains'||novel.storyId.startsWith('between-rains-');
 const reveal=station?'«Поезд приходил не за пассажиром», говорит Нокс. «Он носил по кругу последнее сообщение. Пока на него никто не отвечал, станции приходилось снова проживать одну и ту же ночь».':'Последняя запись в журнале оказалась ответом, а не новым указанием. Нокс выключает рацию: возвращаться к тому же вопросу больше не нужно.';
 const consequence=stay?'Ты остаёшься на платформе. Поезд уходит без тебя, и впервые за ночь станция не исчезает. Нокс приносит вторую чашку.':leave?'Ты находишь свободное кресло у окна. Когда поезд трогается, Нокс машет лапой с платформы. Станция остаётся на своём месте и не растворяется в дожде.':'Нокс принимает твой ответ, запирает журнал и кладёт ключ рядом. Поезд уходит, а станция больше не ждёт от тебя решения.';
 return {id:'ll-offline-finale',title:'Когда кончился дождь',background:prev.background||'station',weather:'clear',mood:'Эпилог',source:'local',beats:[
  line('Рассказчик','Твой ответ прозвучал до того, как стихла рация. Нокс дождался тишины и снял с шеи ключ.'),
  line('Нокс',reveal),
  line('Рассказчик',consequence),
  line('Рассказчик','За стеклом светало. Время на станционных часах наконец сдвинулось вперёд.')
 ],tasks:[],choices:[]};
}
