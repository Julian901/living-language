import test from 'node:test';
import assert from 'node:assert/strict';
import {backfillTopics,startTopic,advanceTopic,dueTopic} from '../src/novel/topics.mjs';
import {splitSituation,promptParts} from '../src/novel/prompt-parts.mjs';

test('Two mistakes in a topic open a lesson; the situation is not part of the phrase',()=>{
 const profile={};
 backfillTopics(profile,[{prompt:'Ты говоришь. Я умею читать по-португальски.',answer:'Eu não posso ler',correct:false},{prompt:'Я могу остаться дома.',answer:'Eu posso em home',correct:false}]);
 assert.equal(dueTopic(profile),'modal');
 startTopic(profile);while(profile.topicStudy.session)advanceTopic(profile,true);
 assert.equal(dueTopic(profile),null);
 const task={prompt:'Ты на палубе. Я вижу поезд.'};
 splitSituation(task,'Я вижу поезд.');
 assert.deepEqual(promptParts(task),{situation:'Ты на палубе.',phrase:'Я вижу поезд.',note:''});
 assert.equal(promptParts({prompt:'Я хочу пить. Используй sede.'}).note,'Используй sede.');
});
