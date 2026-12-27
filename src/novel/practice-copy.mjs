// Each built-in lesson teaches one move with a new example, never a page summary.
export const lessons={
 identidade:['Профессия и страна','Глагол ser («быть») помогает назвать профессию. Чтобы сказать, откуда человек, добавь de («из»). Сравни de Portugal и do Brasil.','Ela é professora. Ela é de Cuba.','Она учительница. Она из Кубы.'],
 propriedade:['Из чего и чьё','После é de назови материал или владельца. Перед o и a слово de превращается в do и da.','O livro é da Ana.','Книга принадлежит Ане.'],
 tempo:['Время и признаки','С одним предметом или одним часом используй é, с несколькими — são.','São duas horas.','Сейчас два часа.'],
 presente:['Обычные действия','Когда говоришь о себе, форма глагола меняется. Например, ler («читать») превращается в leio.','Eu leio à noite.','Я читаю вечером.'],
 modal:['Могу, умею, хочу','После posso («могу»), sei («умею») и quero («хочу») оставь второй глагол в начальной форме.','Eu quero viajar.','Я хочу путешествовать.'],
 rotina:['Опаздывать и класть','Perder o ônibus значит «опоздать на автобус», а pôr a mesa — «накрыть на стол».','Eu ponho o livro na mesa.','Я кладу книгу на стол.'],
 alternancia:['Просьбы и привычки','С eu («я») меняется середина глагола. Например, pedir («просить») превращается в peço.','Eu peço água.','Я прошу воды.'],
 movimento:['Куда и откуда','Ir значит «идти», vir — «приходить», subir — «подниматься», fugir — «убегать».','Eu vou à escola.','Я иду в школу.'],
 hiato:['Движение и действия','Сравни формы для одного и нескольких людей. Например, sair значит «выходить».','Eu saio. Eles saem.','Я выхожу. Они выходят.'],
 posse:['У кого что есть','Вместо русского «у меня есть» скажи eu tenho. Для «у неё есть» используй ela tem.','Ela tem um gato.','У неё есть кот.'],
 idade:['Возраст и наличие','Глагол ter означает «иметь». В португальском с ним также называют возраст.','Ele tem dez anos.','Ему десять лет.'],
 sensacao:['Ощущения','Для голода, жажды или холода можно использовать ter или estar com.','Estou com fome.','Я хочу есть.'],
 'ser-ir':['Был или ходил','В прошлом ser («быть») и ir («идти») звучат одинаково. Направление движения помогает понять смысл.','Fui ao cinema.','Я ходил в кино.'],
 'estar-ter':['Где был и что было','Estive означает «я был где-то», tive — «у меня было».','Estive em casa.','Я был дома.'],
 resposta:['Короткий ответ','Повтори глагол из вопроса, изменив его для того, кто отвечает.','Você foi? Fui.','Ты ходил? Да.'],
 terminacoes:['Что произошло','В прошедшем времени у обычных глаголов с «я» замени -ar на -ei, а -er или -ir на -i.','Eu comi cedo.','Я поел рано.'],
 ortografia:['Как написать «я начал»','В прошлом перед -ei меняется написание. В começar буква ç становится c, в ficar вместо c пишем qu, в pagar вместо g пишем gu.','Eu fiquei aqui.','Я остался здесь.'],
 cronologia:['Рассказ о выходных','Сначала назови день или время. Затем скажи, что произошло.','No sábado, eu trabalhei.','В субботу я работал.'],
 irregulares:['Что сделали вчера','У некоторых глаголов форма прошлого времени меняется целиком. Например, fazer («делать») превращается в fiz, когда говоришь о себе.','Eu fiz um bolo.','Я испёк торт.'],
 poder:['Действия в прошлом','В прошедшем времени глагол может сильно измениться. Например, poder («мочь») превращается в pude («я смог») или pôde («он смог»).','Eu pude sair.','Я смог выйти.'],
 air:['Выйти и упасть','Сравни sair («выходить») и cair («падать»). В прошлом для «я» на конце обоих глаголов ставится ударение.','Eu caí.','Я упал.'],
 reflexivo:['Действия с «-ся»','Перед глаголом поставь me для «я», se для «он» или «она», nos для «мы».','Eu me chamo Bia.','Меня зовут Биа.'],
 posicao:['Уже или ещё нет','Поставь já («уже») или ainda não («ещё не») перед me, se или nos.','Ela já se vestiu.','Она уже оделась.'],
 reciproco:['Встречи и другие действия с «-ся»','Для «мы встречаемся» используй nos encontramos. Когда говоришь о себе, вместо nos нужно me.','Nós nos encontramos às oito.','Мы встречаемся в восемь.']
};
const identityHints=[
 '«Я» — eu. Перед Brasil соедини de («из») и o в do.',
 '«Мы» — nós. Профессия тоже должна стоять во множественном числе.',
 '«Она» — ela. Врач-женщина — médica. Между ними нужен глагол ser.',
 'Поставь não («не») перед глаголом. Перед Portugal используй de.'
];
export function translationHint(id,index,answer){
 if(id==='identidade')return identityHints[index];
 return lessons[id]?.[1]||firstLetter(answer);
}
export const firstLetter=answer=>'Начни с буквы «'+answer.trim()[0]+'».';
const persons=['eu','você','nós','eles'], meanings=['я','ты','мы','они'];
export function formCopy(verb,j,past,answer,gloss){
 const time=past?'прошедшем':'настоящем',person=persons[j]+' («'+meanings[j]+'»)';
 const term=verb+(gloss?' («'+gloss+'»)':'');
 return {
  label:term+' в '+time+' времени',
  ru:'Подбери форму глагола для '+person+'.',
  prompt:'Вставь '+term+' в '+time+' времени. '+person+' ___',
  hint:'Нужно одно слово. '+firstLetter(answer),
  explanation:persons[j]+' '+answer+' — форма '+verb+' для «'+meanings[j]+'» в '+time+' времени.'
 };
}

const normalize=s=>String(s||'').toLowerCase().replace(/[\p{P}\s]/gu,'');
const clean=s=>String(s||'').replace(/(?:\s*·\s*)?стр\.\s*\d+(?:[–-]\d+)?/giu,'').trim();
export function practiceRows(tasks){
 const hidden=new Set(tasks.flatMap(t=>t.answers||[]).map(normalize));
 const rows=new Map();
 for(const t of tasks){
  let title=clean(t.label||t.unitTitle),rule=clean(t.ru),example=t.example,translation=t.translation;
  let key=[t.unitId,t.itemId||t.skill||title].join('/');
  if(t.unitId==='u1'&&t.itemId==='identidade'){
   const origin=['identidade-1','identidade-4'].includes(t.taskId);
   key+=origin?'/origin':'/job';
   if(origin){
    title='Откуда человек';
    rule='После ser («быть») добавь de («из»). Сравни de Portugal («из Португалии») и do Brasil («из Бразилии»).';
    example='Ela é de Cuba.';translation='Она из Кубы.';
   }else{
    title='Кем работает человек';
    rule='По-русски мы говорим «он учитель». По-португальски перед профессией добавляем форму ser.';
    example='Ele é professor.';translation='Он учитель.';
   }
  }else if(t.kind==='verb-form'){
   key+='/'+t.taskId;
   if(t.unitId==='u1'&&t.taskId==='form-ser-0'){
    title='Ser в настоящем времени';
    rule='Форма зависит от того, о ком речь. С eu («я») говорим sou, с ela («она») — é, с nós («мы») — somos, с eles («они») — são.';
    example='Nós somos amigos.';
    translation='Мы друзья.';
   }
  }else if(['infinitive','vocabulary','construction'].includes(t.kind)){
   title=t.kind==='infinitive'?'Глаголы':t.kind==='vocabulary'?'Слова и выражения':'Перевод фраз';
   rule=t.translation||clean(t.prompt);
   example=translation='';
  }
  if(!rows.has(key))rows.set(key,{title:title||'Перевод',rule:rule||clean(t.prompt),example:example&&translation&&!hidden.has(normalize(example))?example+' — '+translation:'',terms:[]});
  const row=rows.get(key);
  if(['infinitive','vocabulary','construction'].includes(t.kind)){
   row.terms.push(t.translation||clean(t.prompt));
   row.rule=[...new Set(row.terms)].join(' · ');
  }
 }
 return [...rows.values()];
}
