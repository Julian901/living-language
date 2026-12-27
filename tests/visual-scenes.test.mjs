import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {join} from 'node:path';import {tmpdir} from 'node:os';
import {SceneMediaQueue} from '../scene-media.mjs';
import {validateRegions} from '../src/novel/regions.mjs';
import {advanceNovel} from '../src/novel/story.mjs';
import {planScene} from '../src/novel/visual-plan.mjs';
import {opening,validateScene,cueCrossings,localContinuation,createNovel,canContinue} from '../src/novel/story.mjs';
import {freshState} from '../src/learning.js';
import {imageWorkflow} from '../local-image-engine.mjs';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
test('Opening reuses original neutral Nox, shouts for one beat, and holds the open door',()=>{
 const s=opening(freshState()),p=planScene(validateScene(s,freshState()));assert.equal(s.tasks.length,5);assert.equal(p.frames.length,3);
 assert.deepEqual(p.beatFrames,['base','shout','door-open','door-open','door-open']);assert.equal(p.frames[0].canonical,'station-nox-v1');
 assert.deepEqual(p.frames.slice(1).map(f=>f.sourceId),['base','base']);assert.equal(p.frames[2].patch,'station-door-open');assert.equal(p.frames[1].patch,'station-nox-shout');
 assert.equal(p.generationCount,0);assert.ok(!p.frames.some(f=>f.id==='radio'));assert.equal(p.endStates['world:door'].state,'open');
});
test('Text anchors trigger sound and video together only when their text appears, once',()=>{
 const b=opening(freshState()).beats[3],fired=new Set(),end=b.text.indexOf('Грянул гром')+'Грянул гром'.length;
 assert.deepEqual(cueCrossings(b,0,end-1,fired),[]);assert.deepEqual(cueCrossings(b,end-1,end,fired),[{sound:'thunder',effect:'flash',anchor:'Грянул гром'}]);assert.deepEqual(cueCrossings(b,end,b.text.length,fired),[]);assert.deepEqual(cueCrossings(b,0,b.text.length,fired),[]);
});
test('Scene validation rejects unbound effects, arbitrary frame references and excessive variants',()=>{
 const s=opening(freshState());assert.throws(()=>validateScene({...s,beats:[{speaker:'a',text:'hello',cues:[{effect:'flash',anchor:'missing'}]}]},freshState()));assert.throws(()=>validateScene({...s,visuals:{...s.visuals,variants:s.visuals.variants.map(v=>({...v,beat:7}))}},freshState()));
});
test('Local branches keep exactly five practice answers without forcing redundant visual changes',()=>{
 const p=freshState(),n={...createNovel(p),completed:5};for(const action of ['поезд','рация','чай','остаюсь','свой ход']){const r=localContinuation(action,n,p);assert.equal(r.scene.tasks.length,5);assert.ok(planScene(r.scene).frames.length>=1);assert.equal(canContinue({...n,completed:4}),false);}
});
test('Native model graphs use chosen local models, FLUX references both conditions',()=>{
 const a=imageWorkflow('base','a',7);assert.equal(a['1'].inputs.unet_name,'anima-turbo-v1.2.safetensors');assert.equal(a['12'].inputs.steps,10);const f=imageWorkflow('edit','b',7,'base.png');assert.equal(f['1'].inputs.unet_name,'flux-2-klein-4b-fp8.safetensors');assert.deepEqual(f['22'].inputs.latent,['21',0]);assert.deepEqual(f['23'].inputs.latent,['21',0]);assert.equal(f['9'].inputs.steps,4);assert.throws(()=>imageWorkflow('edit','b',7));
});
test('GPU queue serializes, deduplicates prepares, follows planned sources and persists cache',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'ll-media-'));let active=0,peak=0,calls=[];
 const generate=async x=>{active++;peak=Math.max(peak,active);calls.push(x);if(x.kind==='edit')assert.equal((await readFile(x.basePath)).toString(),'base');await wait(3);await writeFile(x.outputPath,x.kind);active--;};
 try{const q=new SceneMediaQueue({directory,generate}),s=opening(freshState());const [a,b]=await Promise.all([q.prepare(s),q.prepare(s)]);assert.equal(a.id,b.id);await q.tail;assert.equal(peak,1);assert.equal(calls.length,3);assert.equal(a.state,'ready');for(let i=1;i<calls.length;i++)assert.equal(calls[i].basePath,calls[0].outputPath);
 const restart=new SceneMediaQueue({directory,generate});await restart.prepare(s);await restart.tail;assert.equal(calls.length,3);
 }finally{await rm(directory,{recursive:true,force:true});}
});
test('Retry regenerates failed variant only and keeps the same job, seed, prompt and cache key',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'ll-media-'));let fail=true,calls=[];
 const generate=async x=>{calls.push(x.outputPath);if(fail&&x.outputPath.endsWith('shout.png'))throw Error('test');await writeFile(x.outputPath,x.kind);};
 try{const q=new SceneMediaQueue({directory,generate}),j=await q.prepare(opening(freshState()));await q.tail;assert.equal(j.state,'error');assert.equal(j.frames.base.status,'ready');const before=j.id;fail=false;await q.retry(j.id);await q.tail;assert.equal(j.id,before);assert.equal(j.state,'ready');assert.equal(calls.length,4);assert.equal(calls.filter(p=>p.endsWith('base.png')).length,1);}finally{await rm(directory,{recursive:true,force:true});}
});

test('Region boundaries reject oversized or malformed edits',()=>{
 assert.throws(()=>validateRegions([[[0,0],[1,0],[1,1],[0,1]]]));
 assert.throws(()=>validateRegions([[[.1,.1],[1.1,.2],[.2,.3]]]));
 assert.throws(()=>validateRegions([]));
});
test('Same-location continuation inherits final frame and keeps parent ID through saved state',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'ll-inherit-'));const calls=[];
 try{const generate=async x=>{calls.push(x);await writeFile(x.outputPath,x.kind);};
 const q=new SceneMediaQueue({directory,generate}),profile=freshState(),scene=opening(profile),a=await q.prepare(scene);await q.tail;
 const nextScene={...scene,id:'next-station'};const novel=advanceNovel({...createNovel(profile),completed:5,visualJobId:a.id},nextScene,'остаюсь',{});
 const restored=JSON.parse(JSON.stringify(novel));assert.equal(restored.previousVisualJobId,a.id);
 const b=await q.prepare(restored.scene,restored.previousVisualJobId);await q.tail;
 assert.deepEqual(b.plan.frames[0].inheritFrom,{jobId:a.id,frameId:'door-open'});
 assert.equal(calls[3].inheritPath,join(directory,a.id,'door-open.png'));
 const restart=new SceneMediaQueue({directory,generate});const cached=await restart.prepare(restored.scene,restored.previousVisualJobId);await restart.tail;
 assert.equal(cached.id,b.id);assert.equal(calls.length,5);
 }finally{await rm(directory,{recursive:true,force:true});}
});

test('FLUX masked sampling uses original encoded image and explicit generation mask',()=>{
 const graph=imageWorkflow('edit','open mouth',42,'source.png','mask.png');
 assert.deepEqual(graph['12'].inputs.latent_image,['25',0]);
 assert.equal(graph['24'].class_type,'LoadImageMask');assert.equal(graph['24'].inputs.channel,'red');
 assert.equal(graph['24'].inputs.image,'mask.png');
 assert.deepEqual(graph['25'].inputs.samples,['21',0]);assert.deepEqual(graph['25'].inputs.mask,['24',0]);
});

const polygon=[[[.2,.2],[.4,.2],[.4,.5],[.2,.5]]];
const stateVariant=(id,beat,layer,subject,state)=>({id,beat,layer,subject,state,editPrompt:'Requested local change',regions:polygon});
function customScene(variants,length=5){return {...opening(freshState()),id:'custom-state-scene',beats:Array.from({length},()=>({speaker:'Narrator',text:'A quiet moment.',cues:[]})),visuals:{basePrompt:'Original neutral creature in a room',variants}};}
test('Generic character emotions expire, repeated pose is reused with persistent world protected',()=>{
 const scene=customScene([stateVariant('anger-first',0,'character','alien','anger'),stateVariant('gate-open',1,'world','gate','open'),stateVariant('anger-again',2,'character','alien','anger')]);
 const p=planScene(scene);assert.deepEqual(p.beatFrames,['anger-first','gate-open','anger-again','gate-open','gate-open']);
 const reuse=p.frames.find(f=>f.id==='anger-again');assert.equal(reuse.kind,'reuse');assert.equal(reuse.donorId,'anger-first');assert.equal(reuse.sourceId,'gate-open');assert.deepEqual(reuse.protectedRegions,polygon);
 assert.equal(p.frames.filter(f=>f.kind==='edit'&&f.state==='character:alien:anger').length,1);
 assert.equal(p.continuationFrame,'gate-open');
});
test('Consecutive emotions have a neutral beat between them and never leak into continuation',()=>{
 const scene=customScene([stateVariant('fear-first',0,'character','alien','fear'),stateVariant('anger-next',1,'character','alien','anger'),stateVariant('fear-last',2,'character','alien','fear')],3);
 const p=planScene(scene);assert.deepEqual(p.beatFrames,['fear-first','base','fear-last']);assert.equal(p.continuationFrame,'base');
 assert.ok(p.decisions.some(d=>d.reason==='emotion-cooldown'));assert.equal(p.frames.at(-1).kind,'reuse');
});
test('Object states reuse earlier pixels; unchanged and neutral variants require no generation',()=>{
 const v=[stateVariant('open-first',0,'world','gate','open'),stateVariant('close-next',1,'world','gate','closed'),stateVariant('open-again',2,'world','gate','open'),stateVariant('open-still',3,'world','gate','open')];
 const p=planScene(customScene(v),{initialStates:{'world:gate':{state:'closed',regions:polygon}}});
 assert.equal(p.frames.filter(f=>f.kind==='edit').length,1);assert.equal(p.frames.filter(f=>f.kind==='reuse').length,2);assert.equal(p.beatFrames[2],p.beatFrames[3]);
 const neutral=planScene(customScene([stateVariant('quiet',1,'character','alien','speaking')]));assert.equal(neutral.frames.length,1);
 const unchanged=planScene(customScene([]));assert.equal(unchanged.frames.length,1);assert.ok(unchanged.beatFrames.every(id=>id==='base'));
});
test('Catalogue survives scene changes and process restart, reusing a previous pose without another model call',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'ll-state-cache-'));const calls=[];
 try{
  const q=new SceneMediaQueue({directory,generate:async x=>{calls.push(x);await writeFile(x.outputPath,x.kind);}});
  const first=customScene([stateVariant('shout-last',2,'character','alien','shout')],3);first.visuals.canonical='station-nox-v1';
  const a=await q.prepare(first);await q.tail;
  const second={...first,id:'next-custom-scene'};const restart=new SceneMediaQueue({directory,generate:q.generate});
  const b=await restart.prepare(second,a.id);await restart.tail;
  assert.equal(b.plan.frames[0].inheritFrom.frameId,'base');
  const reuse=b.plan.frames.find(f=>f.id==='shout-last');assert.equal(reuse.kind,'reuse');assert.deepEqual(reuse.donorFrom,{jobId:a.id,frameId:'shout-last'});
  assert.equal(calls.filter(c=>c.kind==='edit').length,1);assert.equal(calls.at(-1).donorPath,join(directory,a.id,'shout-last.png'));
 }finally{await rm(directory,{recursive:true,force:true});}
});


test('Artwork writing policy covers both local models and keeps quoted dialogue out of bitmap prompts',async()=>{
 const {IMAGE_TEXT_POLICY,imagePrompt,FICTIONAL_ALPHABET,alphabetSvg}=await import('../src/novel/image-writing.mjs');
 assert.equal(FICTIONAL_ALPHABET.length,8);assert.equal(new Set(FICTIONAL_ALPHABET.map(g=>g.id)).size,8);
 for(const kind of ['base','edit']){
  const graph=imageWorkflow(kind,'A sign reads «HELLO THERE»; the character shouts “COME HERE”.',12,kind==='edit'?'base.png':undefined);
  const prompt=graph['4'].inputs.text;assert.ok(prompt.includes(IMAGE_TEXT_POLICY));assert.ok(!prompt.includes('HELLO THERE'));assert.ok(!prompt.includes('COME HERE'));
  assert.ok(prompt.includes('Leave signboards'));assert.equal(graph['5'].class_type,'CLIPTextEncode');
 }
 const fictional=imagePrompt('Ancient inscription',{writing:'fictional'});for(const g of FICTIONAL_ALPHABET)assert.ok(fictional.includes(g.description));
 assert.ok(!imagePrompt('The sign reads AURORA. Warm lanterns.').includes('reads AURORA'));assert.ok(!alphabetSvg().includes('<text'));assert.throws(()=>imagePrompt('x',{writing:'readable'}));
 const scene=customScene([]);scene.visuals.writing='readable';assert.throws(()=>validateScene(scene,freshState()));
 const unchanged=opening(freshState()).beats[4].text;assert.ok(unchanged.includes('Você está aí?'));
});


test('Story action uses one of five practiced replies or a custom action, and resets per chapter',async()=>{
 const {practicedChoices,resolveStoryAction}=await import('../src/novel/story.mjs');
 const profile=freshState(),n=createNovel(profile);n.completed=5;n.practiceReplies=['Tô aqui','Você tá aí?','Tá aqui','Está aí?','Estou aqui'];n.selectedReply=0;
 assert.equal(practicedChoices(n).length,5);assert.equal(practicedChoices(n)[1].reply,'Você tá aí?');
 assert.match(resolveStoryAction(n),/Tô aqui/);
 const restored=JSON.parse(JSON.stringify(n));assert.equal(resolveStoryAction(restored),resolveStoryAction(n));
 n.draft='Я остаюсь у двери';assert.equal(resolveStoryAction(n),'Я остаюсь у двери');
 const next=advanceNovel(n,opening(profile),resolveStoryAction(n));assert.equal(next.draft,'');assert.equal(next.selectedReply,null);assert.deepEqual(next.practiceReplies,[]);assert.equal(resolveStoryAction(next),'');
 delete restored.practiceReplies;assert.equal(practicedChoices(restored)[0].reply,restored.scene.tasks[0].answers[0]);
});
