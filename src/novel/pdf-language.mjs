const labels=[
 [/mais.que.perfeito|tinha\s+(?:feito|falado|ido|visto)/iu,'Pretérito mais-que-perfeito composto'],
 [/pretérito\s+perfeito\s+composto|tenho\s+(?:feito|falado|ido|visto)/iu,'Pretérito perfeito composto'],
 [/pretérito\s+perfeito(?!\s+composto)/iu,'Pretérito perfeito'],
 [/pretérito\s+imperfeito.{0,18}subjuntivo|se\s+eu\s+fizesse/iu,'Imperfeito do subjuntivo'],
 [/pretérito\s+imperfeito(?![^\n]{0,18}subjuntivo)/iu,'Pretérito imperfeito'],
 [/presente\s+do\s+subjuntivo/iu,'Presente do subjuntivo'],
 [/futuro\s+do\s+subjuntivo/iu,'Futuro do subjuntivo'],
 [/futuro\s+do\s+pret[eé]rito|condicional/iu,'Futuro do pretérito'],
 [/futuro\s+do\s+presente/iu,'Futuro do presente'],
 [/presente\s+do\s+indicativo|\bpresente\b.{0,30}\bverbos\b/iu,'Presente do indicativo'],
 [/imperativo/iu,'Imperativo'],[/ger[uú]ndio/iu,'Gerúndio'],
 [/reflexiv[oa]s?|pronomin(?:al|ais)/iu,'Verbos e pronomes reflexivos'],
 [/verbos?\s+irregulares/iu,'Verbos irregulares'],
 [/preposi[cç][oõ]es|contra[cç][aã]o/iu,'Preposições e contrações'],
 [/possessiv[oa]s?/iu,'Possessivos'],
];
const verbs={
 abrir:'открывать',achar:'считать, находить',acordar:'просыпаться',ajudar:'помогать',andar:'ходить',aprender:'учить, осваивать',beber:'пить',caber:'помещаться',cair:'падать',chegar:'приезжать, приходить',chamar:'звать',comer:'есть',comprar:'покупать',conhecer:'знать, быть знакомым',conseguir:'смочь, добиться',construir:'строить',contar:'рассказывать, считать',dançar:'танцевать',dar:'давать',deitar:'ложиться, класть',dizer:'говорить, сказать',dormir:'спать',entender:'понимать',entregar:'доставлять, вручать',escrever:'писать',esperar:'ждать, надеяться',estar:'быть, находиться (состояние или место)',estudar:'учиться, изучать',falar:'говорить',fazer:'делать',ficar:'оставаться, находиться',gostar:'любить, нравиться',haver:'иметься; случаться',ir:'идти, ехать',jantar:'ужинать',lavar:'мыть',ler:'читать',levantar:'поднимать',ligar:'звонить, включать',morar:'жить, проживать',mudar:'менять',nascer:'рождаться',olhar:'смотреть',ouvir:'слушать, слышать',pagar:'платить',partir:'отправляться',passar:'проходить, проводить',pedir:'просить, заказывать',perder:'терять',poder:'мочь',pôr:'класть, ставить',preferir:'предпочитать',procurar:'искать',querer:'хотеть',receber:'получать',repetir:'повторять',responder:'отвечать',saber:'знать, уметь',sair:'выходить',seguir:'следовать',sentir:'чувствовать',ser:'быть, являться (качество или личность)',servir:'подавать, служить',ter:'иметь',tomar:'брать, пить',trabalhar:'работать',trazer:'приносить',usar:'использовать',ver:'видеть',vestir:'одевать',viajar:'путешествовать',vir:'приходить, приезжать',visitar:'посещать',viver:'жить'};
const forms={
 'estou':'estar','estava':'estar','esteve':'estar','está':'estar','estamos':'estar','sou':'ser','somos':'ser','são':'ser','era':'ser','foi':'ser/ir','fui':'ser/ir','tinha':'ter','tem':'ter','têm':'ter','teve':'ter','tenho':'ter','vem':'vir','veio':'vir','vou':'ir','vamos':'ir','iria':'ir','vai':'ir','faço':'fazer','faz':'fazer','fez':'fazer','fiz':'fazer','fazia':'fazer','digo':'dizer','disse':'dizer','vejo':'ver','viu':'ver','ouço':'ouvir','ouvi':'ouvir','posso':'poder','pôde':'poder','sei':'saber','soube':'saber','quero':'querer','quis':'querer','peço':'pedir','pediu':'pedir','ponho':'pôr','pôs':'pôr','dou':'dar','deu':'dar','trouxe':'trazer','trago':'trazer','leio':'ler','li':'ler','saio':'sair','saiu':'sair','caio':'cair','caiu':'cair','prefiro':'preferir','constrói':'construir','durmo':'dormir','sinto':'sentir','respondo':'responder','falou':'falar','falamos':'falar','moro':'morar','cheguei':'chegar','encontrei':'encontrar','gosto':'gostar','gostava':'gostar','pergunto':'perguntar','comi':'comer','bebi':'beber','paguei':'pagar','fiquei':'ficar'};
const stop=new Set('para pela pelo uma umas uns com sem que dos das nos nas não nao por mais como quando onde este esse esta essa eles elas seus suas meu meus seu sua teus suas nosso minha muito todos aqueles aquilo isto isso aquele aquele-lhes desde ainda também texto frase frases verbo verbos unidade lição exercício exercícios português brasileira brasileiro traduza responda complete respostas exemplo exemplos'.split(' '));
const unique=(a)=>[...new Set(a)];
const normal=s=>String(s??'').trim().toLocaleLowerCase('pt-BR');
const cut=(s,max)=>String(s??'').replace(/\s+/g,' ').trim().slice(0,max);
export function analyseLocalPage(src){
 const raw=String(src.raw??''),terms=raw.toLocaleLowerCase('pt-BR').match(/[\p{L}]+(?:-[\p{L}]+)?/gu)??[];
 const grammar=labels.filter(([re])=>re.test(raw)).map(([,label])=>label);
 const identified=unique(terms.map(w=>terms.length&&Object.hasOwn(verbs,w)?w:forms[w]).filter(Boolean));
 const candidates=unique(terms.filter(w=>w.length>=4&&/(?:ar|er|ir|ôr)(?:-se)?$/u.test(w)&&!stop.has(w)&&!identified.includes(w)));
 const candidatesInText=unique(terms.filter(w=>w.length>=3&&!stop.has(w)&&!identified.includes(w)&&!candidates.includes(w))).slice(0,180);
 const lines=raw.split(/[\n]+/).flatMap(l=>l.split(/(?<=[.!?])\s+/u)).map(x=>cut(x,230));
 const found=[];
 for(const sentence of lines){
  if(!/^(?:eu|você|ele|ela|nós|vocês|eles|elas|a gente)\b/iu.test(sentence)||sentence.length<9||/[.…]{2}|_/.test(sentence))continue;
  const matches=[...sentence.matchAll(/[\p{L}]+(?:-[\p{L}]+)?/gu)].filter(m=>forms[normal(m[0])]);
  if(matches.length!==1)continue;
  const m=matches[0],verb=forms[normal(m[0])],blank=sentence.slice(0,m.index)+'___'+sentence.slice(m.index+m[0].length);
  found.push({label:verb,explanation:'Форма из примера на странице '+src.page+'.',examples:[sentence],page:src.page,tasks:[{prompt:'Вставь форму в предложение из PDF: '+blank,answers:[m[0]],hint:'Инфинитив: '+verb,explanation:'В PDF: '+sentence,context:'pdf-source-'+src.page}]});
 }
 for(const v of identified)if(verbs[v]&&!found.some(i=>i.label===v))found.push({label:v,explanation:verbs[v],page:src.page,tasks:[{prompt:'Напиши инфинитив из этого урока: «'+verbs[v]+'».',answers:[v],hint:'Первая буква: '+v[0],explanation:v+' — '+verbs[v],context:'pdf-vocab-'+src.page}]});
 const constructions=unique(lines.filter(l=>/\b(?:eu|você|nós|a gente|ele|ela)\s+[\p{L}]/iu.test(l)&&l.length>=9&&!/[.…]{2}|_/.test(l))).slice(0,18);
 const title=grammar[0]||cut(lines.find(l=>l.length>=5&&l.length<=86)||'Материал урока',85);
 return {page:{page:src.page,title,summary:grammar.length?'Обнаруженные темы: '+grammar.join('; '):'Локальный указатель по извлечённому тексту; точные темы стоит проверить.',grammar,verbs:identified,contextVerbs:identified,verbCandidates:candidates.slice(0,80),words:candidatesInText,constructions,examples:constructions,confidence:src.confidence,method:src.ocr?'ocr':'pdf',warning:src.warning||''},items:found.slice(0,18)};
}
export function inferUnit(filename,sources,hash){
 const fromName=/\bunidade[\s._-]*0*(\d{1,3})\b/i.exec(filename);
 const fromText=/\bunidade\s*[:.#-]?\s*0*(\d{1,3})\b/i.exec(sources.slice(0,2).map(p=>p.raw?.slice(0,400)).join('\n'));
 const num=fromName?.[1]||fromText?.[1], title=num?'Unidade '+num:cut(filename.replace(/\.pdf$/i,'').replace(/[_-]+/g,' '),72)||'Новый урок';
 const output=sources.map(analyseLocalPage);
 const grammar=unique(output.flatMap(x=>x.page.grammar));
 return {title,description:'PDF: '+sources.length+' стр.'+(grammar.length?' '+grammar.join('; ')+'.':' Проверь локальный разбор перед добавлением.'),source:{kind:'pdf',filename:cut(filename,120),sha256:hash,analysis:'local'},pages:output.map(x=>x.page),items:output.flatMap(x=>x.items)};
}
