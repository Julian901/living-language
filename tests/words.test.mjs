import test from 'node:test';
import assert from 'node:assert/strict';
import {tenseLabel} from '../src/novel/tense.mjs';
import {learnedToday,DAILY_LIMIT,backfill,dueWords,startSession,advanceSession,glossaryWords,marked} from '../src/novel/words.mjs';

import {SENTENCES} from '../src/novel/word-sentences.mjs';

test('Every dictionary word has four situations with the word marked',()=>{
 for(const pt of glossaryWords())assert.deepEqual(SENTENCES[pt]?.map(s=>s.ru&&marked(s.sentence).length),[3,3,3,3],pt);
});
test('Missed words are collected from history, drilled and then rescheduled',()=>{
 const profile={};
 backfill(profile,[{prompt:'Этот стол деревянный.',answer:'Isso mesa é',correct:false},{prompt:'Стакан стеклянный.',answer:'IDK',correct:false}]);
 assert.deepEqual(dueWords(profile).sort(),['a madeira','o copo','o vidro']);
 const session=startSession(profile,{now:1000});
 advanceSession(profile,false,{now:1000});
 while(profile.wordStudy.session)advanceSession(profile,true,{now:1000});
 assert.equal(session.queue.filter(s=>s.pt===session.words[0]&&s.kind==='card').length,2);
 assert.deepEqual(dueWords(profile,2000),[]);
});
test('The words section stops after the daily limit and reopens the next day',()=>{
 const now=new Date(2026,0,1,12).getTime();
 const profile={wordStudy:{version:1,session:null,words:Object.fromEntries(glossaryWords().slice(0,15).map(pt=>[pt,{misses:1,level:0,due:0}]))}};
 while(startSession(profile,{now}))while(profile.wordStudy.session)advanceSession(profile,true,{now});
 assert.equal(learnedToday(profile,now).length,DAILY_LIMIT);
 assert.ok(startSession(profile,{now:now+864e5}));
});
test('A task names the tense of its answer',()=>{
 assert.match(tenseLabel('Ela trouxe flores.','Она принесла цветы.','trouxe'),/Pretérito Perfeito/);
 assert.match(tenseLabel('Eu como pão.','Я ем хлеб.'),/Presente/);
 assert.match(tenseLabel('Vou sair agora.','Я сейчас выйду.'),/Futuro/);
 assert.equal(tenseLabel('o copo','стакан'),'');
});
