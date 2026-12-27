import {localJudge} from '../qwen.mjs';
import {GRADE_INSTRUCTIONS} from '../curriculum-grade-api.mjs';
import {planText} from '../chatgpt-plan.mjs';
import {cases as base,holdout} from './qwen-cases.mjs';
const cases=process.argv.includes('--holdout')?holdout:base;
const cloud=process.argv.includes('--chatgpt');
const items=cases.map(([prompt,ref,answer],id)=>({id,prompt,answers:[ref],answer}));
if(cloud){
 for(let start=0;start<items.length;start+=12){
  const input=items.slice(start,start+12);
  const now=Date.now();
  const result=await planText('gpt-6.3-astra',GRADE_INSTRUCTIONS+' Для тестирования оцени каждый элемент массива независимо. Верни JSON вида {"results":[{"id":0,"verdict":"wrong"}]} с исходными id и только verdict, без пояснений.',JSON.stringify(input));
  const parsed=JSON.parse(result.replace(/^```(?:json)?\s*|\s*```$/g,''));
  for(const {id} of input)console.log(id,parsed.results.find(x=>x.id===id)?.verdict,cases[id][3],Date.now()-now);
 }
}else{
 for(const {id,...item} of items){
  const now=Date.now();
  const result=await localJudge(item,120000).catch(e=>e.message);
  console.log(id,result,cases[id][3],Date.now()-now);
  if(result.includes('HTTP'))break;
 }
}
