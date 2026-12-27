import {SKILLS,normalize} from '../learning.js';
export function rememberAnswer(profile,{task,answer,correct,hinted,sceneId,score,ungraded=false,at=Date.now()}){
 const memory=profile.learningMemory??={version:1,totalAnswers:0,independentAnswers:0,words:{},recent:[]};
 memory.totalAnswers++;if(correct&&!hinted&&!ungraded)memory.independentAnswers++;
 if(correct&&!ungraded)for(const word of new Set(answer.toLocaleLowerCase('pt-BR').match(/[\p{L}]+/gu)??[])){const key=normalize(word);memory.words[key]??={pt:word,uses:0,firstSeen:at};memory.words[key].uses++;memory.words[key].lastSeen=at;}
 const event={skill:task.skill,prompt:task.prompt,answer,correct,hinted,ungraded,sceneId,at,...([0,.5,1].includes(score)?{score}:{})};memory.recent.push(event);memory.recent=memory.recent.slice(-30);return event;
}
export function learningContext(profile){return {pace:'slow-mastery-and-review',newVocabularyAllowed:false,constructs:Object.entries(profile.skills??{}).map(([id,value])=>({id,pt:SKILLS[id]?.pt??id,stage:value.stage,independent:value.independent,attempts:value.attempts,due:value.due,contexts:value.contexts})),words:Object.values(profile.learningMemory?.words??{}),totalAnswers:profile.learningMemory?.totalAnswers??profile.events?.length??0,recentAnswers:profile.learningMemory?.recent??[],instruction:'Повторяй знакомое. Используй ошибки и подсказки для адресной практики. Всегда ровно пять реплик, без автоматического ввода новых слов.'};}
export function learningStats(profile){return {constructs:Object.values(profile.skills??{}).filter(s=>s.independent>0).length,words:Object.keys(profile.learningMemory?.words??{}).length,answers:profile.learningMemory?.totalAnswers??profile.events?.length??0};}
