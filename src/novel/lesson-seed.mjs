import {lessons,translationHint} from './practice-copy.mjs';
// Exercises are original BR-PT practice, NOT quotations from the workbook.
// The page index preserves the target verbs, incidental verbs, expressions and constructions separately.
import {LESSON_PAGES} from './lesson-pages.mjs';
import {pageApplications,unitForms} from './lesson-practice.mjs';

const SYLLABUS = {
  1:['Как назвать профессию, страну, владельца вещи и время с глаголом ser («быть»).',
    ['identidade',6,
      'Я из Бразилии.|Eu sou do Brasil.',
      'Мы преподаватели.|Nós somos professores.|Nós somos professoras.',
      'Она врач.|Ela é médica.|Ela é uma médica.',
      'Они не из Португалии.|Eles não são de Portugal.|Elas não são de Portugal.'],
    ['propriedade',7,
      'Этот стол деревянный.|Esta mesa é de madeira.|Essa mesa é de madeira.',
      'Стакан стеклянный.|O copo é de vidro.',
      'Этот словарь моего брата.|Este dicionário é do meu irmão.|Esse dicionário é do meu irmão.'],
    ['tempo',6,
      'Который час?|Que horas são?|Que horas são agora?',
      'Сейчас час дня.|Agora é uma da tarde.|É uma hora da tarde.|É uma da tarde.',
      'Сегодня среда.|Hoje é quarta-feira.|Hoje é quarta.',
      'Эти чемоданы тяжёлые.|Estas malas são pesadas.|Essas malas são pesadas.']],
  7:['Неправильные глаголы на -er и pôr в настоящем: привычки, умения, просьбы.',
    ['presente',18,
      'Я вижу поезд.|Eu vejo o trem.',
      'Мы читаем газету.|Nós lemos o jornal.',
      'Я готовлю завтрак.|Eu faço o café da manhã.|Eu preparo o café da manhã.',
      'Я всегда говорю правду.|Eu sempre digo a verdade.|Eu digo sempre a verdade.',
      'Я приношу хлеб утром.|Eu trago pão de manhã.|De manhã eu trago pão.'],
    ['modal',19,
      'Я умею читать по-португальски.|Eu sei ler em português.',
      'Я могу остаться дома.|Eu posso ficar em casa.',
      'Мы хотим выйти сегодня вечером.|Nós queremos sair hoje à noite.|A gente quer sair hoje à noite.',
      'Ты можешь принести зонт?|Você pode trazer o guarda-chuva?|Pode trazer um guarda-chuva?'],
    ['rotina',19,
      'Я иногда опаздываю на автобус. Используй perder.|Eu às vezes perco o ônibus.|Às vezes eu perco o ônibus.|Eu perco o ônibus às vezes.',
      'Я накрываю на стол.|Eu ponho a mesa.|Eu coloco a mesa.',
      'Она надевает очки. Используй pôr.|Ela põe os óculos.',
      'Они накрывают на стол по воскресеньям.|Eles põem a mesa aos domingos.|Elas põem a mesa aos domingos.']],
  9:['Неправильные -ir, окончания -air / -uir: просьбы, движение, бытовые действия.',
    ['alternancia',22,
      'Я прошу прощения за опоздание.|Eu peço desculpa pelo atraso.|Eu peço desculpas pelo atraso.',
      'Я слышу шум.|Eu ouço um barulho.|Eu ouço o barulho.',
      'Я рано ложусь спать. Используй dormir («спать»).|Eu durmo cedo.',
      'Я смеюсь вместе с детьми.|Eu rio com as crianças.|Eu dou risada com as crianças.'],
    ['movimento',22,
      'Я еду на лифте.|Eu vou de elevador.',
      'Я прихожу из школы.|Eu venho da escola.',
      'Мы поднимаемся пешком.|Nós subimos a pé.|A gente sobe a pé.',
      'Я убегаю от собаки.|Eu fujo do cachorro.|Eu fujo do cão.'],
    ['hiato',23,
      'Я выхожу рано.|Eu saio cedo.',
      'Они разносят листовки.|Eles distribuem folhetos.|Elas distribuem folhetos.',
      'Они строят дома.|Eles constroem casas.|Elas constroem casas.',
      'Она падает с кровати.|Ela cai da cama.']],
  11:['Ter: обладание, возраст, ощущения, описания и короткие ответы.',
    ['posse',26,
      'У меня есть брат.|Eu tenho um irmão.',
      'У неё голубые глаза.|Ela tem olhos azuis.|Ela tem os olhos azuis.',
      'У них есть машина.|Eles têm um carro.|Elas têm um carro.',
      'У нас есть компьютер.|Nós temos um computador.|A gente tem um computador.'],
    ['idade',27,
      'Сколько тебе лет?|Quantos anos você tem?|Qual é a sua idade?',
      'Мне двадцать лет.|Eu tenho vinte anos.',
      'У него нет времени.|Ele não tem tempo.',
      'У тебя есть словарь?|Você tem um dicionário?|Você tem dicionário?'],
    ['sensacao',26,
      'Я хочу пить. Используй sede.|Eu estou com sede.|Eu tenho sede.|Eu tô com sede.',
      'Мы боимся крыс.|Nós temos medo de ratos.|A gente tem medo de ratos.',
      'Мне холодно.|Eu estou com frio.|Eu tô com frio.|Eu tenho frio.',
      'Тебе жарко?|Você está com calor?|Você tá com calor?|Você tem calor?']],
  12:['Pretérito perfeito: ser, ir, estar и ter в завершённом прошлом.',
    ['ser-ir',28,
      'Вчера я ходил на пляж.|Ontem eu fui à praia.|Eu fui à praia ontem.|Ontem fui para a praia.|Fui pra praia ontem.',
      'Фильм был отличным.|O filme foi ótimo.|O filme foi excelente.',
      'Мы ездили в Салвадор.|Nós fomos a Salvador.|Nós fomos para Salvador.|A gente foi para Salvador.',
      'Поездка была долгой.|A viagem foi longa.|Foi uma viagem longa.'],
    ['estar-ter',28,
      'Вчера я был в офисе. Используй estar.|Ontem eu estive no escritório.|Eu estive no escritório ontem.',
      'На прошлой неделе у меня был грипп.|Na semana passada eu tive gripe.|Eu tive gripe na semana passada.',
      'Мы были с друзьями. Используй estar.|Nós estivemos com os amigos.|Nós estivemos com amigos.|A gente esteve com os amigos.',
      'У неё была температура.|Ela teve febre.'],
    ['resposta',29,
      'На вопрос «Vocês foram à reunião?» ответь одним глаголом: «Мы ходили».|Fomos.',
      'На вопрос «Você teve febre?» ответь: «Нет, не было».|Não, não tive.|Não tive.',
      'На вопрос «O exame foi difícil?» ответь одним глаголом: «Да, был».|Foi.',
      'На вопрос «Vocês estiveram no banco?» ответь: «Нет, не были».|Não, não estivemos.|Não estivemos.']],
  13:['Pretérito perfeito: регулярные окончания и написание comecei, fiquei, paguei.',
    ['terminacoes',30,
      'Вчера я разговаривал с Аной.|Ontem eu falei com a Ana.|Eu falei com a Ana ontem.|Ontem falei com Ana.|Falei com Ana ontem.',
      'Мы поели дома.|Nós comemos em casa.|A gente comeu em casa.',
      'Она открыла окно.|Ela abriu a janela.',
      'Они работали вчера.|Eles trabalharam ontem.|Elas trabalharam ontem.'],
    ['ortografia',30,
      'Я начал работать.|Eu comecei a trabalhar.',
      'Я остался дома.|Eu fiquei em casa.',
      'Я оплатил счета.|Eu paguei as contas.',
      'Вчера я начал рано.|Ontem eu comecei cedo.|Eu comecei cedo ontem.'],
    ['cronologia',31,
      'В субботу я проснулся рано.|No sábado eu acordei cedo.|Eu acordei cedo no sábado.',
      'Я позвонил бабушке.|Eu liguei para a minha avó.|Eu liguei pra minha avó.|Eu telefonei para a minha avó.',
      'Мы ужинали не дома.|Nós jantamos fora.|A gente jantou fora.',
      'Я вернулся домой в полночь.|Eu voltei para casa à meia-noite.|Eu voltei pra casa à meia-noite.']],
  14:['Как рассказать, что ты сделал, увидел или узнал вчера.',
    ['irregulares',32,
      'Я сказал правду.|Eu disse a verdade.',
      'Она принесла подарок.|Ela trouxe um presente.|Ela trouxe o presente.',
      'Я устроил праздник. Используй fazer.|Eu fiz uma festa.',
      'Они хотели остаться.|Eles quiseram ficar.|Elas quiseram ficar.',
      'Я видел твоего соседа.|Eu vi seu vizinho.|Eu vi o seu vizinho.'],
    ['poder',32,
      'Он смог прийти.|Ele pôde vir.',
      'Я приехал на автобусе.|Eu vim de ônibus.',
      'Я надел куртку. Используй pôr.|Eu pus o casaco.',
      'Мы обняли Ану. Скажи через dar um abraço.|Nós demos um abraço na Ana.|Nós demos um abraço em Ana.|A gente deu um abraço na Ana.',
      'Я узнал об этом вчера. Используй saber.|Eu soube disso ontem.|Ontem eu soube disso.'],
    ['air',33,
      'Я вышел рано.|Eu saí cedo.',
      'Она упала дома.|Ela caiu em casa.',
      'Они надели пальто и вышли.|Eles puseram os casacos e saíram.|Elas puseram os casacos e saíram.',
      'Мы ушли после праздника.|Nós saímos depois da festa.|A gente saiu depois da festa.']],
  15:['Возвратные и взаимные действия: me / se / nos и положение местоимения в бразильской речи.',
    ['reflexivo',34,
      'Я встаю рано.|Eu me levanto cedo.|Eu levanto cedo.',
      'Её зовут Ана. Используй chamar-se.|Ela se chama Ana.',
      'Мы встречаемся здесь.|Nós nos encontramos aqui.|A gente se encontra aqui.',
      'Он жалуется на шум.|Ele se queixa do barulho.|Ele reclama do barulho.'],
    ['posicao',34,
      'Я ещё не оделся.|Eu ainda não me vesti.|Ainda não me vesti.',
      'Мы не ложимся поздно.|Nós não nos deitamos tarde.|A gente não se deita tarde.',
      'Они уже умылись?|Eles já se lavaram?|Elas já se lavaram?|Já se lavaram?',
      'Я не помню номера. Используй lembrar-se de.|Eu não me lembro do número.'],
    ['reciproco',35,
      'Во сколько мы встречаемся?|A que horas nós nos encontramos?|A que horas a gente se encontra?|Que horas a gente se encontra?',
      'Ты забыл обо мне?|Você se esqueceu de mim?|Você esqueceu de mim?',
      'Нужно записаться на курс.|É preciso se inscrever no curso.|É necessário se inscrever no curso.|É preciso inscrever-se no curso.',
      'Садитесь, пожалуйста.|Sente-se, por favor.|Pode se sentar, por favor.']],
};

const tidy=s=>s.trim().replace(/[.!?]+$/u,'');
const key=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function translateTask(row,index,itemId,page){
  const [ru,...answers]=row.split('|');
  const all=answers.flatMap(a=>/^(Eu|Nós) /u.test(a)?[a,a.slice(a.indexOf(' ')+1).replace(/^./u,s=>s.toUpperCase())]:[a]);
  return {id:itemId+'-'+(index+1),page,prompt:ru,answers:[...new Set(all)],hint:translationHint(itemId,index,answers[0]),explanation:lessons[itemId]?.[1]||answers[0]+' — '+ru,context:itemId+'-'+(index+1),kind:'production'};
}
function glossaryTaskList(entries,page,kind){
  const result=[],seen=new Set(),ids=new Set();
  for(const line of entries){
    const i=line.indexOf(' — '); if(i<1)continue;
    const pt=line.slice(0,i).trim(),ru=line.slice(i+3).trim(),aa=pt.split(/\s+\/\s+/),bb=ru.split(/\s+\/\s+/);
    // Shared glosses with unequal lengths stay visible in the reference; don't guess word-to-gloss alignments.
    if(aa.length!==bb.length)continue;
    for(let j=0;j<aa.length;j++){
      const word=aa[j].replace(/\(-se\)/g,'').trim(),gloss=bb[j].replace(/\s*\([^)]*\)\.?$/u,'').trim();
      if(!word||!gloss||!/[А-Яа-яЁё]/u.test(gloss)||word.length>70||gloss.length>100||seen.has(word))continue;seen.add(word);

      let id=kind+'-'+key(word);if(ids.has(id))id+='-'+[...word].map(c=>c.codePointAt(0).toString(36)).join('');ids.add(id);
      result.push({id,coverageKey:'lex:'+word.toLocaleLowerCase('pt-BR').normalize('NFC'),sourceEntry:line,page,kind:kind==='word'?'vocabulary':'infinitive',prompt:'Как сказать по-португальски «'+tidy(gloss)+'»?'+(kind==='word'?'':' Напиши глагол в начальной форме.'),answers:[word],hint:'Первая буква: '+word[0]+'…',explanation:word+' — '+gloss,example:word,translation:gloss,context:'p'+page+'-'+key(word)});
    }
  }
  return result;
}
export const BUILTIN_UNITS=Object.entries(SYLLABUS).map(([num,[description,...groups]])=>{
  const pages=LESSON_PAGES.filter(p=>p.unit===+num);
  const items=groups.map(([id,page,...rows])=>{
    const tasks=rows.map((r,i)=>translateTask(r,i,id,page));
    const [title,rule,pt,ru]=lessons[id];
    return {id,label:title,page,kind:'grammar',explanation:rule,examples:[{pt,ru}],tasks};
  });
  for(const p of pages){
    for(const [id,label,entries,kind] of [
      ['verbs','Основные глаголы',p.targetVerbs,'verb'],
      ['context','Глаголы, встретившиеся в тексте',p.contextVerbs,'context'],
      ['lex','Слова и выражения',p.words,'word']]){
      const tasks=glossaryTaskList(entries,p.page,kind);
      if(tasks.length)items.push({id:id+'-'+p.page,label,page:p.page,kind:id==='lex'?'vocabulary':'verbs',explanation:kind==='word'?'Переведи слово или выражение.':'Напиши глагол в начальной форме.',examples:tasks.slice(0,2).map(t=>({pt:t.answers[0],ru:t.translation})),tasks});
    }
  }
  items.push(...pages.map(p=>pageApplications(p,translateTask)),...unitForms(num,pages));
  return {id:'u'+num,title:'Unidade '+num,description,source:{kind:'builtin',filename:'Unidade-'+num+'.pdf',book:'Gramática Ativa 1',summary:'Португальский — конспект занятий.pdf'},pages,items};
});
