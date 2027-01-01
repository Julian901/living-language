import test from 'node:test';
import assert from 'node:assert/strict';
import {watch} from '../idle-stop.mjs';

test('A model server is stopped only after the idle limit since its last job',async()=>{
 let clock=0,stoppedAt=0;
 // busy at 10 s, a short job finished between the checks at 20 s and 30 s, nothing afterwards
 const result=await watch({limit:60000,interval:10000,now:()=>clock,sleep:async ms=>{clock+=ms;},
  activity:async()=>({busy:clock===10000,mark:clock<30000?'a':'b'}),
  alive:()=>!stoppedAt&&clock<600000,stop:()=>{stoppedAt=clock;}});
 assert.equal(result,'stopped');
 assert.equal(stoppedAt,90000);
});
