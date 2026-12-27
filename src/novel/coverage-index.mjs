// The denominator is the union of independently assessable targets, not the number
// of clicks, contexts, duplicate worksheets or indefinitely many surface forms.
const show=(x,n=500)=>typeof x==='string'?x.trim().replace(/\s+/gu,' ').slice(0,n):'';
const orig=x=>show(x).normalize('NFC').toLocaleLowerCase('pt-BR');
const key=x=>orig(x).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const answerKey=x=>key(x).replace(/^(?:eu|nós)\s+/u,'');
const safeArray=x=>Array.isArray(x)?x:[];
const hash=s=>{let h=2166136261;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(36)};
function pairs(v){
 const sep=v.match(/\s+[—–-]\s+|:\s+/u);if(!sep?.index)return [];
 const left=v.slice(0,sep.index).trim(),right=v.slice(sep.index+sep[0].length).trim();
 const aa=left.split(/\s+\/\s+/u),bb=right.split(/\s+\/\s+/u);
 if(aa.length!==bb.length)return [];
 return aa.map((a,i)=>[a.replace(/\(-se\)/g,'').trim(),bb[i].trim()]).filter(([pt,gloss])=>
   pt.length<=100&&gloss.length<=180&&/[\p{Script=Latin}]/u.test(pt)&&!/[\p{Script=Cyrillic}]/u.test(pt)&&/[\p{L}]/u.test(gloss)&&key(pt)!==key(gloss));
}
const expanded=new WeakMap();
// Older imported PDFs gain deterministic, source-linked checks for bilingual entries.
// A bare OCR token/sentence with no vetted answer is a reference, not proof of study.
export function expandCustomUnit(u){
 if(!u||typeof u!=='object'||!Array.isArray(u.items))return null;
 if(expanded.has(u))return expanded.get(u);
 const out={...u,items:[...u.items]},usedIds=new Set(u.items.map(i=>i.id));
 for(const p of safeArray(u.pages)){
  const entries=[...safeArray(p.words).map(x=>['vocabulary',x]),...new Set([...safeArray(p.verbs),...safeArray(p.targetVerbs),...safeArray(p.contextVerbs)])].map(x=>Array.isArray(x)?x:['infinitive',x]);
  entries.push(...safeArray(p.constructions).map(x=>['construction',x]),...safeArray(p.grammar).map(x=>['construction',x]));
  const tasks=[],seen=new Set();
  for(const [kind,raw] of entries){
   if(typeof raw!=='string')continue;
   for(const [pt,gloss] of pairs(raw)){
    const cov=(kind==='construction'?'application:':'lex:')+key(pt);
    if(seen.has(cov))continue;seen.add(cov);
    tasks.push({id:'pair-'+hash(cov),page:p.page,kind,coverageKey:cov,sourceEntry:raw,prompt:'Как сказать по-португальски «'+gloss+'»?',answers:[pt],
      hint:'Первая буква: '+pt[0]+'…',explanation:pt+' — '+gloss,example:pt,translation:gloss,context:'source-'+p.page+'-'+hash(cov)});
   }
  }
  if(tasks.length){
   let id='source-pairs-'+p.page;while(usedIds.has(id))id+='-s';usedIds.add(id);
   out.items.push({id,label:'Слова и выражения',kind:'vocabulary',page:p.page,explanation:'Переведи на португальский.',examples:[],tasks});
  }
 }
 expanded.set(u,out);return out;
}
const indexes=new WeakMap();
function featureAliases(t){
 if(t.coverageKey)return [t.coverageKey.startsWith('lex:')?'lex:'+key(t.coverageKey.slice(4)):t.coverageKey];
 const first=t.answers?.[0]||'';
 if(t.kind==='vocabulary'||t.kind==='infinitive'||(!/\s/u.test(first.trim())&&t.kind!=='verb-form'&&t.kind!=='construction'&&/инфинитив|слово|словар|infinitiv|traduz/iu.test(t.prompt||'')))return ['lex:'+key(first)];
 // Multiple accepted paraphrases or optional subject pronouns name ONE proposition.
 return [...new Set(safeArray(t.answers).map(a=>'application:'+answerKey(a)).filter(k=>k!=='application:'))];
}
export function coverageIndex(u){
 if(indexes.has(u))return indexes.get(u);
 const aliasToGroup=new Map(),groupParent=new Map(),rowEntries=[],annotated=new Set(),lexIds=new Set(),labelsOnPages=new Map();
 const lexicalAnswers=new Set((u.items??[]).flatMap(i=>(i.tasks??[]).filter(t=>t.coverageKey?.startsWith('lex:')||['vocabulary','infinitive'].includes(t.kind)).map(t=>key(t.answers?.[0]||''))));
 const root=k=>{let r=k;while(groupParent.has(r))r=groupParent.get(r);let n=k;while(n!==r){const next=groupParent.get(n);groupParent.set(n,r);n=next;}return r;};
 for(const i of u.items??[]){
  for(const t of i.tasks??[]){
   let aliases=featureAliases(t);
   // A handwritten one-word translation and the same bilingual pair from the
   // page are one word, even if the importer labelled one of them 'production'.
   if(!t.coverageKey&&t.kind!=='verb-form'&&t.kind!=='construction'&&t.answers?.length===1&&lexicalAnswers.has(key(t.answers[0])))aliases=['lex:'+key(t.answers[0])];
   if(!aliases.length)continue;
   const known=aliases.map(a=>aliasToGroup.get(a)).filter(Boolean).map(root),group=known[0]||aliases[0];
   for(const old of known)if(old!==group)groupParent.set(old,group);
   for(const a of aliases)aliasToGroup.set(a,group);
   const page=t.page??i.page;
   rowEntries.push({i,t,group,page});
   if(t.sourceEntry)annotated.add(page+'|'+orig(t.sourceEntry));
   if(group.startsWith('lex:'))lexIds.add(group.slice(4));
   if(page){
    if(!labelsOnPages.has(page))labelsOnPages.set(page,new Set());
    labelsOnPages.get(page).add(key(i.label||''));
   }
  }
 }
 const atoms=new Map(),rows=new Map(),byItem=new Map();
 for(const {i,t,page,group} of rowEntries){
   const id=root(group);let a=atoms.get(id);
   if(!a){a={id,kind:t.kind||i.kind||'production',label:t.kind==='verb-form'?t.explanation:(t.kind==='vocabulary'||t.kind==='infinitive')?t.answers[0]+(t.translation?' · '+t.translation:''):t.answers[0],page,refs:[]};atoms.set(id,a)}
   a.refs.push({item:i,task:t});rows.set(i.id+'/'+t.id,a);
   if(!byItem.has(i.id))byItem.set(i.id,new Map());byItem.get(i.id).set(id,a);
 }
 const refs=[],seenRef=new Set();
 for(const p of safeArray(u.pages)){
  for(const [kind,values] of [['word',p.words],['verb',[...new Set([...safeArray(p.targetVerbs),...safeArray(p.contextVerbs),...safeArray(p.verbs)])]],['construction',p.constructions],['candidate',p.verbCandidates],...(u.source?.kind==='builtin'?[]:[['grammar',p.grammar]])]){
   for(const x of safeArray(values)){
    if(typeof x!=='string'||!x.trim())continue;
    const tag=p.page+'|'+orig(x);if(annotated.has(tag)||seenRef.has(tag))continue;
    // Only a vocabulary check, or a reviewed explicit exercise whose page label
    // is this actual verb, can link a bare entry. Occurrence in prose is not a test.
    if(kind!=='candidate'&&(lexIds.has(key(x))||labelsOnPages.get(p.page)?.has(key(x))))continue;
    seenRef.add(tag);refs.push({page:p.page,kind,text:x,reason:kind==='candidate'?'Непроверенный кандидат OCR/разбора':'Нет подтверждённого задания или однозначного перевода'});
   }
  }
 }
 const idx={atoms,byItem,rows,references:refs};indexes.set(u,idx);return idx;
}
