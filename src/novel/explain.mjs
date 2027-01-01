// One short line saying why an answer is wrong, without asking a model.
const words=s=>String(s??'').toLocaleLowerCase('pt-BR').match(/\p{L}+/gu)??[];
const GENDERED=[['este','esta'],['estes','estas'],['o','a'],['os','as'],['um','uma'],['meu','minha'],['seu','sua'],['do','da'],['no','na']];
const PERSON={eu:'eu («я»)',você:'você («ты»)',ele:'ele («он»)',ela:'ela («она»)',nós:'nós («мы»)',vocês:'vocês («вы»)',eles:'eles («они»)',elas:'elas («они»)'};
const VERB_FORMS=[
 'sou é somos são','estou está estamos estão','tenho tem temos têm','vou vai vamos vão','venho vem vimos vêm','faço faz fazemos fazem',
 'digo diz dizemos dizem','trago traz trazemos trazem','vejo vê vemos veem','leio lê lemos leem','sei sabe sabemos sabem',
 'posso pode podemos podem','quero quer queremos querem','ponho põe pomos põem','perco perde perdemos perdem',
].map(row=>row.split(' '));

export function why(answer,task){
 const given=words(answer),right=words(task?.answers?.[0]);
 if(!given.length||!right.length)return '';
 const foreign=String(answer).match(/[а-яё]+/iu)?.[0];
 if(foreign)return '«'+foreign+'» — русское слово, здесь нужна вся фраза по-португальски.';
 const missing=right.filter(w=>!given.includes(w)),extra=given.filter(w=>!right.includes(w));
 for(const pair of GENDERED){
  const need=pair.find(w=>missing.includes(w)),used=pair.find(w=>w!==need&&extra.includes(w));
  if(need&&used){
   const noun=right[right.indexOf(need)+1];
   return (noun?'«'+noun+'» — '+(pair.indexOf(need)?'женский':'мужской')+' род, поэтому ':'Род другой: ')+'«'+need+'», а не «'+used+'».';
  }
 }
 for(const row of VERB_FORMS){
  const need=row.find(f=>missing.includes(f)),used=row.find(f=>f!==need&&extra.includes(f));
  if(need&&used){
   const who=right.find(w=>PERSON[w]);
   return (who?'С '+PERSON[who]+' нужна форма':'Нужна форма')+' «'+need+'», а не «'+used+'».';
  }
 }
 if(missing.includes('de')&&extra.some(w=>w==='do'||w==='da'))return 'Здесь de без артикля: перед этим словом артикль не ставится.';
 if(missing.some(w=>w==='do'||w==='da')&&!extra.some(w=>w==='do'||w==='da'))return 'de + артикль сливаются: de + o = do, de + a = da.';
 if(missing.length===1&&extra.length===1)return 'Вместо «'+extra[0]+'» нужно «'+missing[0]+'».';
 if(missing.length&&!extra.length)return 'Пропущено: «'+missing.join(' ')+'».';
 if(extra.length&&!missing.length)return 'Лишнее: «'+extra.join(' ')+'».';
 return '';
}
