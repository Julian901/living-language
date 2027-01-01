// The chapter drills one grammar topic until it sticks: one clean chapter is
// enough, a shaky topic takes two or three, and an unclear one is never skipped.
import {BUILTIN_UNITS} from './lesson-seed.mjs';
import {coverageIndex} from './coverage-index.mjs';

// ser/estar, then regular and irregular verbs, then modal verbs.
export const ORDER=['identidade','propriedade','tempo','presente','alternancia','movimento','hiato','rotina','posse','idade','sensacao','modal'];
const PAST_ORDER=['ser-ir','estar-ter','resposta','terminacoes','ortografia','cronologia','irregulares','poder','air','reflexivo','posicao','reciproco'];
// The past is offered once this many present topics are learned; a refusal waits some chapters.
export const PAST_TRIGGER=8,PAST_RETRY=5;
const PAST_UNITS=new Set(['u12','u13','u14','u15']);
export const pastOpen=profile=>profile?.settings?.pastTense===true;
export const allowedUnit=(profile,id)=>pastOpen(profile)||!PAST_UNITS.has(id);
export const focusState=c=>c.focus??={id:null,chapters:0,done:[]};
const known=list=>list.every(s=>s?.full>0&&!s.corrective);
function learned(c,id){
 if(focusState(c).done.includes(id))return true;
 const unit=BUILTIN_UNITS.find(u=>u.items.some(i=>i.id===id)),atoms=[...coverageIndex(unit).byItem.get(id)?.keys()??[]];
 return atoms.length>0&&known(atoms.map(a=>c.targetEvidence?.[unit.id]?.[a]));
}
export function pastOfferDue(profile){
 const c=profile.curriculum,state=focusState(c);
 return !pastOpen(profile)&&(state.blocks??0)>=(state.offerAfter??0)&&ORDER.filter(id=>learned(c,id)).length>=PAST_TRIGGER;
}
export function answerPastOffer(profile,yes){
 const c=profile.curriculum,state=focusState(c);
 if(yes){profile.settings.pastTense=true;c.revision++;}
 else state.offerAfter=(state.blocks??0)+PAST_RETRY;
}

const words=s=>String(s??'').toLocaleLowerCase('pt-BR').match(/\p{L}+/gu)??[];
// Verb forms of one tense, taken from the lessons themselves.
function verbForms(past){
 const map=new Map();
 for(const unit of BUILTIN_UNITS.filter(u=>PAST_UNITS.has(u.id)===past))for(const item of unit.items)if(item.kind==='forms')for(const t of item.tasks){
  const verb=t.context.slice(0,t.context.lastIndexOf('-'));
  if(!map.has(verb))map.set(verb,{verb,name:t.label.replace(/ в (настоящем|прошедшем) времени$/,''),forms:[]});
  map.get(verb).forms[+t.context.slice(verb.length+1)]=t.answers[0];
 }
 return map;
}
const PRESENT=verbForms(false),PAST=verbForms(true);
export function verbsOf(answers,map=PRESENT){
 const used=new Set(answers.flatMap(words));
 return [...map.values()].filter(v=>used.has(v.verb)||v.forms.some(f=>used.has(f)));
}
export const conjugations=tasks=>[
 {title:'настоящее время',verbs:verbsOf(tasks.map(t=>t.answers[0]))},
 {title:'прошедшее время',verbs:verbsOf(tasks.filter(t=>PAST_UNITS.has(t.unitId)).map(t=>t.answers[0]),PAST)},
].filter(group=>group.verbs.length);

// Returns five pool entries on a single topic, or null when every topic is done.
export function focusBlock(c,pool,n,rotation){
 const state=focusState(c);
 const own=id=>pool.filter(x=>x.ref.item.id===id);
 const id=[state.id,...ORDER,...PAST_ORDER].find(id=>id&&!state.done.includes(id)&&own(id).length&&(id===state.id||!known(own(id).map(x=>x.s))));
 if(!id)return null;
 const topic=own(id),verbs=new Set(verbsOf(topic.map(x=>x.ref.task.answers[0]),PAST_UNITS.has(topic[0].u.id)?PAST:PRESENT).map(v=>v.verb));
 const forms=pool.filter(x=>x.u===topic[0].u&&x.ref.item.kind==='forms'&&verbs.has(x.ref.task.context.replace(/-\d+$/,'')));
 const turn=list=>list.map((_,i)=>list[(i+rotation)%list.length]);
 const chosen=[...topic,...turn(forms)].slice(0,n);
 for(let i=0;chosen.length<n;i++)chosen.push(topic[(i+rotation)%topic.length]);
 // Once the past is open, a present-tense chapter carries one past-tense task too.
 // and a past-tense chapter repeats one present-tense task: the tenses stay mixed.
 const other=PAST_UNITS.has(topic[0].u.id)?turn(ORDER)[0]:PAST_ORDER.find(id=>!state.done.includes(id)&&own(id).length);
 if(other&&own(other).length)chosen[n-1]=turn(own(other))[0];
 return chosen;
}

// Call once, when the five answers of a chapter are all correct.
export function finishBlock(c,tasks,missed){
 const state=focusState(c);
 state.blocks=(state.blocks??0)+1;
 const id=tasks.find(t=>ORDER.includes(t.itemId)||PAST_ORDER.includes(t.itemId))?.itemId;
 if(!id)return null;
 if(state.id!==id){state.id=id;state.chapters=0;}
 state.chapters++;
 // The mixed-in past task does not hold back a present-tense topic.
 const past=PAST_ORDER.includes(id),errors=tasks.filter((t,i)=>missed[i]&&PAST_UNITS.has(t.unitId)===past).length;
 const done=!errors||state.chapters>=2&&errors<=1;
 const result={id,done,variant:state.chapters-1};
 if(done){state.done.push(id);state.id=null;state.chapters=0;}
 return result;
}
