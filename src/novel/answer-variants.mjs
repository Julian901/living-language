// The model never gets to invent a transformation or reject a learner's answer.
const words=s=>s.normalize('NFC').toLowerCase().trim().replace(/[.?!]+$/u,'').replace(/\s+/gu,' ');
const subject=/^(eu|ela|ele|nós|eles|elas|você|vocês|a gente) /u;
const simpleTime=/^(hoje|ontem|amanhã|de manhã|à noite|à tarde|todos os dias|aos domingos) (.+)$/u;
const singular={vamos:'vai',podemos:'pode',queremos:'quer'};
function casual(s){
 return s.replace(/\bpara os /gu,'pros ').replace(/\bpara as /gu,'pras ').replace(/\bpara o /gu,'pro ').replace(/\bpara a /gu,'pra ').replace(/\bpara /gu,'pra ');
}
export function variantReason({prompt,answer,answers}){
 if(typeof prompt!=='string'||typeof answer!=='string'||!Array.isArray(answers)||
    !/^[А-Яа-яЁё ,«»?!.-]+$/u.test(prompt)||/используй|начни|напиши|переведи дословно|ответь|обязательно|только|официальн|формальн|поставь|сохрани|буквально/iu.test(prompt))return;
 if(/[?!]$/.test(prompt.trim())&&prompt.includes('?')!==answer.includes('?'))return;
 const a=words(answer);
 if(!/^[a-záàâãçéêíóôõúü-]+(?: [a-záàâãçéêíóôõúü-]+){1,14}$/u.test(a))return;
 for(const original of answers){
  const r=words(original);
  if(!r||a===r||!r.includes(' ')||/[.,;:!?]/u.test(r))continue;
  if(/^(?:(?:eu|nós|ele|ela|eles|elas|a gente) )?(?:vou|vai|vamos|vão|fui|fomos|voltei|trago|levo|liguei|telefonei) /u.test(r)&&casual(r)===a)return 'В разговорной речи para можно сокращать.';
  if(/^(?:eu (?:sou|vou|tenho|trouxe|cheguei|leio|quero|posso|não trabalho)|nós [a-záéíóúâêôãç]+mos) /u.test(r)&&r.replace(/^(eu|nós) /u,'')===a)return 'По форме глагола понятно, кто говорит.';
  const time=r.match(simpleTime);
  if(time&&subject.test(time[2])&&time[2]+' '+time[1]===a)return 'Время действия можно указать в конце фразы.';
  if(/^nós /u.test(r)){
   const [,v,...rest]=r.split(' ');
   if(Object.hasOwn(singular,v)&&rest.length&&/^(?:ao|à|para|comer|sair|ficar|ir|viajar|estudar|voltar|entrar)$/u.test(rest[0])&&!/\b(ontem|passad[oa]|já|semana|nos|mesmos|juntos)\b/u.test(r)){
    const alt=['a gente',singular[v],...rest].join(' ');
    if(a===alt||a===casual(alt))return 'С a gente («мы») глагол ставят в единственном числе.';
   }
  }
 }
}
