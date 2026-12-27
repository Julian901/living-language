export const SKILLS = {
 aqui:{pt:'aqui',ru:'здесь, около меня',example:'Eu estou aqui.',translation:'Я здесь.'},
 ai:{pt:'aí',ru:'там, около тебя',example:'Você está aí?',translation:'Ты там?'},
 comigo:{pt:'comigo',ru:'со мной',example:'Vem comigo.',translation:'Иди со мной.'},
 quero:{pt:'quero + infinitivo',ru:'хочу + инфинитив',example:'Eu quero comprar pão.',translation:'Я хочу купить хлеб.'},
 juntos:{pt:'juntos',ru:'вместе',example:'Vamos juntos.',translation:'Пойдём вместе.'}
};
export function freshState(){return {version:1,skills:{},seen:[],visits:[],settings:{newLimit:2,reviewOnly:true,semanticGrading:true},introduced:[],events:[],position:{x:5.7,y:7.7},vehicle:false};}
export function normalize(s){return s.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[.,!?;:]/g,'').replace(/\s+/g,' ').trim();}
export const BASE_EPISODE={id:'welcome',title:'Почувствовать себя дома',npc:'marina',skills:['aqui','ai'],tasks:[
 {skill:'aqui',prompt:'Скажи Марине: «Я здесь».',answers:['Eu estou aqui','Estou aqui','Eu tô aqui','Tô aqui'],hint:'Eu estou…',explanation:'С «eu» нужна форма estou. Aqui — рядом с говорящим.'},
 {skill:'ai',prompt:'Спроси Марину: «Ты там?»',answers:['Você está aí','Você tá aí','Tá aí','Está aí','E você aí'],hint:'Você está…',explanation:'Aí обозначает место собеседника. Разговорное tá тоже подходит.'},
 {skill:'aqui',prompt:'Жуан ищет тебя у фонтана. Ответь: «Я здесь».',answers:['Eu estou aqui','Estou aqui','Eu tô aqui','Tô aqui'],hint:'Estou…',explanation:'Повторяем aqui уже с другим собеседником.'}
]};
export function recordAttempt(state,skill,{correct,hinted=false,context='cafe',now=Date.now()}={}){
 const s=state.skills[skill]??={attempts:0,independent:0,streak:0,contexts:[],days:[],due:now,stage:0};
 s.attempts++;s.last=now;s.streak=correct&&!hinted?s.streak+1:0;
 if(correct&&!hinted){s.independent++;if(!s.contexts.includes(context))s.contexts.push(context);const day=Math.floor(now/86400000);if(!s.days.includes(day))s.days.push(day);}
 s.stage=!s.independent?1:s.contexts.length<2?2:s.days.length<2?3:s.independent<5?4:5;
 if(!correct||hinted)s.stage=Math.min(s.stage,3);
 const intervals=[0,60000,300000,86400000,3*86400000,7*86400000];
 s.due=now+(correct&&!hinted?intervals[s.stage]:30000);
 state.events.push({skill,correct,hinted,context,at:now});state.events=state.events.slice(-300);return s;
}
export function canIntroduce(state,skill,now=Date.now()){
 if(state.introduced.includes(skill))return true;
 if(state.settings.reviewOnly||state.introduced.length>=state.settings.newLimit)return false;
 return !Object.values(state.skills).some(s=>s.due<=now||s.stage<3);
}
export function validateEpisode(e){
 if(!e||typeof e!=='object'||!/^[-a-z0-9]{1,60}$/.test(e.id)||typeof e.title!=='string'||e.title.length>120||!['marina','joao','bia'].includes(e.npc))throw Error('Неверный id, title или npc');
 if(!Array.isArray(e.skills)||!e.skills.length||e.skills.length>2||e.skills.some(s=>!Object.hasOwn(SKILLS,s)))throw Error('Нужны 1–2 известные конструкции');
 if(!Array.isArray(e.tasks)||!e.tasks.length||e.tasks.length>5)throw Error('Нужно от 1 до 5 заданий');
 for(const t of e.tasks){if(!e.skills.includes(t.skill)||typeof t.prompt!=='string'||t.prompt.length>500||!Array.isArray(t.answers)||!t.answers.length||t.answers.length>15||t.answers.some(a=>typeof a!=='string'||!a.trim()||a.length>300)||typeof t.hint!=='string'||t.hint.length>300||typeof t.explanation!=='string'||t.explanation.length>500)throw Error('Неверная структура задания');}
 return {id:e.id,title:e.title,npc:e.npc,skills:[...e.skills],tasks:e.tasks.map(t=>({skill:t.skill,prompt:t.prompt,answers:[...t.answers],hint:t.hint,explanation:t.explanation}))};
}
export function evaluate(answer,task){const n=normalize(answer);return task.answers.some(a=>normalize(a)===n);}
export function reviewTasks(tasks,state,now=Date.now()){
 const priority=t=>{const s=state.skills[t.skill];return !s?-1:s.due<=now?0:1;};
 return [...tasks].sort((a,b)=>priority(a)-priority(b)||(state.skills[a.skill]?.due||0)-(state.skills[b.skill]?.due||0));
}
