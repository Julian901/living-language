import test from 'node:test';
import assert from 'node:assert/strict';
import {freshState} from '../src/learning.js';
import {BUILTIN_UNITS} from '../src/novel/lesson-seed.mjs';
import {practiceRows} from '../src/novel/practice-copy.mjs';
import {fiveTasks} from '../src/novel/story.mjs';
import {refreshPracticeCopy} from '../src/novel/curriculum.mjs';
import {NOVEL_INSTRUCTIONS,FINALE_INSTRUCTIONS} from '../novel-api.mjs';
import {STORY_TEXT} from '../writing-rules.mjs';

test('First lesson explains the selected translations and form in plain Russian',()=>{
 const tasks=fiveTasks(freshState());
 assert.deepEqual(tasks,fiveTasks(freshState()));
 const rows=practiceRows(tasks);
 assert.equal(rows.length,3);
 const copy=JSON.stringify(rows);
 for(const term of ['из Бразилии','профессией','настоящем','eu','sou','somos','são'])assert.ok(copy.includes(term),term);
 assert.doesNotMatch(copy,/Unidade|стр\.|отдельно|\btu\b|indicativo|принадлежность/i);
 for(const row of rows)assert.match(row.example,/ — [А-Я]/u);
});
test('Updating saved wording keeps the planned questions and accepted answers',()=>{
 const tasks=fiveTasks(freshState()),saved=structuredClone(tasks);
 for(const t of saved){t.ru='стр. 6';t.hint='см. учебник';t.label='старый текст';}
 saved[4].prompt='старое задание';
 refreshPracticeCopy(saved);
 assert.deepEqual(practiceRows(saved),practiceRows(tasks));
 assert.deepEqual(saved.map(t=>[t.taskId,t.prompt,t.answers]),tasks.map(t=>[t.taskId,t.prompt,t.answers]));
});
test('Every built-in task is usable without the book',()=>{
 for(const u of BUILTIN_UNITS)for(const i of u.items)for(const t of i.tasks){
  assert.ok(t.hint&&t.prompt&&t.answers.length);
  assert.doesNotMatch([i.label,i.explanation,t.prompt,t.hint].join(' '),/стр\.\s*\d|как на странице|в карточке раздела|вспомни пример из|tu\/vós/iu);
  if(t.kind==='verb-form')assert.match(t.prompt,/«.+».*(прошедшем|настоящем) времени.*«.+»/u);
 }
});
test('Both ordinary chapters and the ending carry the same clarity instructions',()=>{
 for(const prompt of [NOVEL_INSTRUCTIONS,FINALE_INSTRUCTIONS])assert.ok(prompt.includes(STORY_TEXT));
});
