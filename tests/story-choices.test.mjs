import test from 'node:test';
import assert from 'node:assert/strict';
import {createNovel,storyChoices,resolveStoryAction,validateScene,storyQuestion} from '../src/novel/story.mjs';
import {freshState} from '../src/learning.js';
test('Location question excludes second-person drills, counterquestions and equivalent colloquial replies',()=>{
 const n=createNovel(freshState());n.practiceReplies=['Eu estou aqui','Você está aí','Você está aqui','Você tá aí','Tô aqui'];
 // Exercise descriptions can be stale in old saves: classify the actual reply.
 n.scene.tasks[0].prompt='Спроси Марину: «Ты там?»';
 assert.deepEqual(storyChoices(n).map(c=>[c.index,c.reply,c.context]),[[0,'Eu estou aqui','Я здесь']]);
 n.selectedReply=2;assert.equal(resolveStoryAction(n),'');n.selectedReply=0;assert.match(resolveStoryAction(n),/Eu estou aqui/);
});
test('Unrelated practice never becomes a fallback choice, but custom action always works',()=>{
 const n=createNovel(freshState());n.scene.actionQuestion='Ты возьмёшь ключ?';
 assert.deepEqual(storyChoices(n),[]);n.draft='Não, obrigado.';assert.equal(resolveStoryAction(n),'Não, obrigado.');
});
test('New scenes retain explicit links only to the current question and reject question replies',()=>{
 const n=createNovel(freshState());n.scene.actionQuestion='Ты возьмёшь ключ?';
 n.scene.tasks[0].storyReply={question:n.scene.actionQuestion,translation:'Да, я возьму ключ'};
 n.scene.tasks[1].storyReply={question:'Другой вопрос?',translation:'Ты там?'};
 n.scene.tasks[2].storyReply=false;
 n.scene.tasks[3].storyReply={question:n.scene.actionQuestion,translation:'Ты там?'};
 n.practiceReplies=['Sim, vou pegar a chave.','Você está aí','Você está aqui','Você está aí?','Tô aqui'];
 const parsed=validateScene(n.scene,freshState());assert.equal(parsed.tasks[0].storyReply.question,storyQuestion(n.scene));assert.equal(parsed.tasks[2].storyReply,false);
 n.scene=parsed;assert.deepEqual(storyChoices(n).map(c=>c.index),[0]);
});
test('First-person negative and a different location remain distinct meaningful answers',()=>{
 const n=createNovel(freshState());n.practiceReplies=['Eu estou aqui','Eu não estou aí','Você está aqui','Estou ali','Tô aqui'];
 assert.deepEqual(storyChoices(n).map(c=>c.context),['Я здесь','Я не там, рядом с тобой','Я вон там']);
});
