import test from 'node:test';
import assert from 'node:assert/strict';
import {expressionPlan,createExpressionWriter} from '../src/novel/text-expression.mjs';
import {storyQuestion,opening,validateScene} from '../src/novel/story.mjs';
import {freshState} from '../src/learning.js';

test('One scene gets at most one accent, with shouting ahead of movement and whispers',()=>{
 const scene={beats:[{text:'Корабль уплыл в океан.'},{text:'Он прошептал ответ.'},{text:'«СЛУШАТЬ ВСЕМ ВНИМАТЕЛЬНО!» — он закричал.'},{text:'СТОЙТЕ ВСЕ!'}]};
 const p=expressionPlan(scene);assert.equal(p.beat,2);assert.equal(p.effect,'shout');assert.equal(scene.beats[p.beat].text.slice(p.start,p.end),'СЛУШАТЬ ВСЕМ ВНИМАТЕЛЬНО!');
});
test('Quiet ordinary prose stays plain; nautical movement is a single word',()=>{
 assert.equal(expressionPlan({beats:[{text:'Нокс открыл книгу и посмотрел в окно.'},{text:'Вдали виден СССР.'}]}),null);
 const scene={beats:[{text:'Корабль уплыл за горизонт.'}]},p=expressionPlan(scene);assert.equal(p.effect,'wave');assert.equal(scene.beats[0].text.slice(p.start,p.end),'уплыл');
 assert.equal(expressionPlan({beats:[{text:'Из памяти уплыл ответ.'}]}),null);
});
test('Typewriter preserves literal text and the same accent node without restarting its animation',()=>{
 let starts=0;const nodes=[];const doc={createTextNode:data=>({data}),createElement:()=>({textContent:'',classList:{add(){starts++;}}})};
 const element={ownerDocument:doc,replaceChildren(...children){nodes.push(...children);}};
 const t='До «КРИЧУ ГРОМКО!» <img src=x> после',start=t.indexOf('КРИЧУ'),end=t.indexOf('»');
 const write=createExpressionWriter(element,t,{start,end,effect:'shout'});
 write(start);assert.equal(starts,0);write(start+1);write(start+3);write(t.length);assert.equal(starts,1);
 assert.equal(nodes[0].data+nodes[1].textContent+nodes[2].data,t);
 let motion=0;const reduced={ownerDocument:{...doc,createElement:()=>({classList:{add(){motion++;}}})},replaceChildren(){}};
 createExpressionWriter(reduced,t,{start,end,effect:'shout'},{motion:false})(t.length);assert.equal(motion,0);
});
test('Action view repeats the actual question, including a safe fallback for old saves',()=>{
 const scene=opening(freshState());assert.equal(storyQuestion(scene),'Нокс спрашивает: «Você está aí?»');
 assert.equal(validateScene(scene,freshState()).actionQuestion,scene.actionQuestion);
 assert.match(storyQuestion({beats:[{speaker:'Нокс',text:'Не спеши. Ты останешься здесь? Я подожду.'}]}),/Ты останешься здесь\?/);
});
