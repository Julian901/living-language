import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import {freshState} from '../src/learning.js';
import {newRound} from '../src/novel/practice-round.mjs';
import {createNovel,stationTransition,beginWorld,advanceNovel} from '../src/novel/story.mjs';
import {worlds,preview} from '../src/novel/worlds.mjs';
import {prepareStoryTurn} from '../novel-api.mjs';
import {localFinale} from '../src/novel/story-arc.mjs';

test('Departure requires all five correct, survives reload and keeps the prologue separate',()=>{
 const profile=freshState(),n={...createNovel(profile),phase:'practice',completed:5,round:newRound()};
 assert.equal(stationTransition(n,profile).phase,'practice');
 n.round.rows.forEach(r=>Object.assign(r,{grade:{score:1},answer:'ok'}));
 const farewell=stationTransition(n,profile);
 assert.equal(farewell.phase,'farewell');
 const departure={...farewell,phase:'worlds',selectedWorld:'reef'};
 assert.deepEqual(stationTransition(structuredClone(departure),profile),departure);
 const {context,arc,plannedTasks}=prepareStoryTurn({action:'reef',novel:{...departure,worldId:'reef'},profile});
 assert.equal(arc.chapter,1);assert.equal(plannedTasks.length,5);
 assert.equal(JSON.parse(context).world.id,'reef');assert.equal(JSON.parse(context).scene,undefined);
 assert.throws(()=>beginWorld(departure,{},'unknown','world-test'));
 const start=beginWorld(departure,{id:'reef-one',tasks:plannedTasks,beats:[],background:'platform',weather:'sun'},'reef','world-test');
 assert.equal(start.chapter,0);assert.equal(start.previousVisualJobId,null);assert.equal(start.completed,0);
 assert.equal(start.scene.storyTitle,'Город под водой');
 const next=advanceNovel({...start,completed:5},start.scene,'reply');
 assert.equal(next.chapter,1);assert.equal(next.worldId,'reef');
 assert.equal(stationTransition(next,profile),next);
 assert.doesNotMatch(JSON.stringify(localFinale(next,'reply')),/Нокс/);
});
test('Existing second station scene can depart or resume, without repeating practice',()=>{
 const profile=freshState(),n=createNovel(profile);
 const old=advanceNovel({...n,completed:5},{...n.scene,id:'station-voices-02'},'test');
 const after=stationTransition(old,profile);
 assert.equal(after.phase,'farewell');assert.equal(profile.stationBackup,old);
 assert.equal(stationTransition({...old,stayAtStation:true},profile).phase,'story');
 assert.equal(stationTransition({...old,chapter:2},profile).chapter,2);
});
test('Every world has its own preview',async()=>{
 assert.equal(new Set(worlds.map(w=>w.id)).size,12);
 for(const w of worlds)await access(new URL('../public'+preview(w),import.meta.url));
});
