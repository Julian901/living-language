// One deterministic, memorable accent per scene. No model calls or HTML parsing.
export function expressionPlan(scene){
 const candidates=[];
 for(const [beat,b] of scene.beats.entries()){
  const t=b.text;
  for(const m of t.matchAll(/[А-ЯЁA-ZÀ-Ý][А-ЯЁA-ZÀ-Ý\s!?,—…-]{5,}/gu)){
   const fragment=m[0].trimEnd(),letters=fragment.match(/\p{L}/gu)??[],words=fragment.match(/\p{L}+/gu)??[];
   if(letters.length>=8&&(words.length>=2||/крич|крик|заорал|рявк|shout|grit/iu.test(t)))candidates.push({beat,start:m.index,end:m.index+fragment.length,effect:'shout',score:100});
  }
  for(const m of t.matchAll(/(?<!\p{L})(?:уплыл[аио]?|отплыл[аио]?|уплыва[а-яё]*|отчал[а-яё]*)(?!\p{L})/giu)){
   const sentence=t.slice(Math.max(t.lastIndexOf('.',m.index)+1,t.lastIndexOf('!',m.index)+1),t.indexOf('.',m.index)<0?t.length:t.indexOf('.',m.index));
   if(/корабл|лодк|судно|парус|океан|мор[еяю]|яхт|катер/iu.test(sentence))candidates.push({beat,start:m.index,end:m.index+m[0].length,effect:'wave',score:65});
  }
  for(const m of t.matchAll(/(?<!\p{L})(?:прошептал[аи]?|шёпотом|sussurrou)(?!\p{L})/giu))candidates.push({beat,start:m.index,end:m.index+m[0].length,effect:'whisper',score:45});
 }
 const best=candidates.sort((a,b)=>b.score-a.score||a.beat-b.beat||a.start-b.start)[0];
 return best??null;
}
export function createExpressionWriter(element,text,accent,{motion=true}={}){
 const doc=element.ownerDocument;
 if(!accent){const node=doc.createTextNode('');element.replaceChildren(node);return count=>{node.data=text.slice(0,count);};}
 const before=doc.createTextNode(''),span=doc.createElement('span'),after=doc.createTextNode('');
 span.className='text-expression expression-'+accent.effect;element.replaceChildren(before,span,after);let revealed=false;
 return count=>{before.data=text.slice(0,Math.min(count,accent.start));span.textContent=text.slice(accent.start,Math.min(count,accent.end));after.data=count>accent.end?text.slice(accent.end,count):'';
 if(!revealed&&count>accent.start){revealed=true;if(motion)span.classList.add('expression-enter');}};
}
