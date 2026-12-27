// Run without flags for a local size comparison. --live sends only the two synthetic scenes.
import {prepareStoryTurn,NOVEL_INSTRUCTIONS,ARC_INSTRUCTIONS} from '../novel-api.mjs';
import {curriculumContext} from '../src/novel/curriculum.mjs';
import {createNovel,validateScene} from '../src/novel/story.mjs';
import {freshState} from '../src/learning.js';
import {planText} from '../chatgpt-plan.mjs';
const profile=freshState(),novel=createNovel(profile);
const action='Не выхожу на платформу. Спрашиваю Нокса, кто оставил ключ на стойке.';
const {context,plannedTasks}=prepareStoryTurn({profile,novel,action});
const before={...JSON.parse(context),learning:curriculumContext(profile,{tasks:plannedTasks})};
const rules=NOVEL_INSTRUCTIONS+'\n'+ARC_INSTRUCTIONS;
for(const [name,input] of [['original',JSON.stringify(before)],['compact',context]]){
 console.log(name,{learning:JSON.stringify(JSON.parse(input).learning).length,context:input.length,total:input.length+rules.length});
 if(!process.argv.includes('--live')||process.argv.includes('--compact')&&name==='original'||process.argv.includes('--original')&&name==='compact')continue;
 const raw=await planText('gpt-6.3-astra',rules,input);
 const draft=JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```$/g,''));
 if(draft.visuals)draft.visuals.policy=2;
 console.log(draft.visuals?.variants?.map(({id,subject,state})=>({id,subject,state})));
 const s=validateScene(draft,profile,{plannedTasks});
 console.log({title:s.title,tasks:s.tasks.length,memory:!!s.memory,visuals:!!s.visuals,question:s.actionQuestion,beats:s.beats.map(b=>b.text)});
}
