import {formCopy} from './practice-copy.mjs';
// Original BR-PT checks for each printed construction in the page index.
// A newline maps to one source entry in order; ~ separates distinct applications.
// These are teaching examples, not statements attributed to the learner or quotations from a PDF.
const applications={
6:`Я из Бразилии.|Sou do Brasil.~Ключ Аны.|A chave é da Ana.~Стол деревянный.|A mesa é de madeira.
Я врач.|Sou médico.|Sou médica.
Встреча в школе.|A reunião é na escola.
Важно учиться.|É importante estudar.
Который час?|Que horas são?~Сейчас час.|É uma hora.
Я преподаватель.|Sou professor.|Sou professora.`,
7:`Стакан стеклянный.|O copo é de vidro.~Свитер шерстяной.|O suéter é de lã.
Упражнение не трудное.|O exercício não é difícil.
Вон тот дом современный.|Aquela casa é moderna.~Эти цветы красивые.|Estas flores são bonitas.|Essas flores são bonitas.
Моя ручка.|Minha caneta.~Мой словарь.|Meu dicionário.
Мы с тобой друзья. Начни с Eu e você.|Eu e você somos amigos.|Eu e você somos amigas.`,
18:`Я смотрю телевизор.|Eu vejo televisão.|Eu vejo TV.
Я читаю газету.|Eu leio o jornal.
Я готовлю завтрак. Используй fazer.|Eu faço o café da manhã.~У меня день рождения в мае. Используй fazer.|Eu faço aniversário em maio.
Она надевает очки. Используй pôr.|Ela põe os óculos.
Я умею говорить по-португальски.|Eu sei falar português.
Мы можем выйти.|Nós podemos sair.|A gente pode sair.
Мне нужно учиться. Используй ter que.|Eu tenho que estudar.
Он говорит, что поезд опаздывает.|Ele diz que o trem está atrasado.
Они скоро приедут. Используй ir + инфинитив.|Eles vão chegar logo.|Elas vão chegar logo.
Я остаюсь ждать здесь.|Eu fico esperando aqui.
По воскресеньям.|Aos domingos.~Каждый день.|Todos os dias.
Вы не подскажете время? Начни с Pode me dizer.|Pode me dizer as horas?|Pode me dizer que horas são?
Передай книжное trago-lhe в разговорной фразе «Я приношу вам книгу».|Eu trago o livro para você.|Eu trago um livro para você.|Eu trago o livro pra você.`,
19:`Я накрываю на стол. Используй pôr.|Eu ponho a mesa.
Я устраиваю праздник. Используй fazer.|Eu faço uma festa.
Мой сын уже умеет читать.|Meu filho já sabe ler.
Она носит очки.|Ela usa óculos.
Я плохо вижу издали.|Eu vejo mal de longe.~Я хорошо вижу издали.|Eu vejo bem de longe.
Я приношу хлеб Ане. Используй trazer para.|Eu trago pão para a Ana.|Eu trago pão pra Ana.
Я хочу остаться дома.|Eu quero ficar em casa.
Кто это говорит? Начни с Quem é que.|Quem é que diz isso?|Quem é que fala isso?`,
22:`Я еду на лифте.|Eu vou de elevador.~Я поднимаюсь пешком.|Eu subo a pé.
Я прихожу из школы.|Eu venho da escola.
Я прошу прощения за опоздание.|Eu peço desculpas pelo atraso.|Eu peço desculpa pelo atraso.
Они убегают от собаки.|Eles fogem do cachorro.|Elas fogem do cachorro.
Я боюсь собак.|Eu tenho medo de cachorros.|Eu tenho medo de cães.
Она сердится. Скажи через ficar + brava.|Ela fica brava.
Я только схожу вон туда за хлебом. Начни с Vou só ali.|Vou só ali comprar pão.
Мы заменяем воздушные фильтры.|Nós substituímos os filtros de ar.`,
23:`Они смеются над шутками.|Eles riem das piadas.|Elas riem das piadas.
Я прошу всех обратить внимание. Используй pedir a atenção.|Eu peço a atenção de todos.
Говори громче, пожалуйста.|Fale mais alto, por favor.|Pode falar mais alto, por favor?
Во сколько ты выходишь? Начни с A que horas é que.|A que horas é que você sai?
Всегда найдётся другой человек, который поможет. Начни с Há sempre outro.|Há sempre outro que ajuda.
Они присуждают премию автору. Используй atribuir.|Eles atribuem um prêmio ao autor.
Я отвечаю на праздничные поздравления. Используй retribuir.|Eu retribuo os votos de boas festas.
Они составляют исключение из правила.|Eles constituem a exceção à regra.|Elas constituem a exceção à regra.
Я помогаю родителям оплачивать счета.|Eu ajudo meus pais a pagar as contas.|Eu ajudo os meus pais a pagar as contas.
Ты видел?|Você viu?|Viu?`,
26:`Мне двадцать лет.|Eu tenho vinte anos.
Мне холодно.|Eu estou com frio.|Eu tenho frio.~Мне жарко.|Eu estou com calor.|Eu tenho calor.~Я голоден.|Eu estou com fome.|Eu tenho fome.~Я боюсь. Используй estar com medo.|Eu estou com medo.
Что с тобой? Используй O que é que.|O que é que você tem?
Откройте окно.|Abra a janela.
У него голубые глаза.|Ele tem olhos azuis.|Ele tem os olhos azuis.`,
27:`Сколько тебе лет?|Quantos anos você tem?
У меня нет, но у неё есть.|Eu não tenho, mas ela tem.
У меня есть время.|Eu tenho tempo.~У меня трудности с этим упражнением.|Eu tenho dificuldades com este exercício.|Eu tenho dificuldade com esse exercício.~У неё есть терпение.|Ela tem paciência.
Мне жарко. Используй estar.|Eu estou com calor.~Я хочу пить. Используй ter.|Eu tenho sede.`,
28:`Вчера мы ездили на пляж.|Ontem nós fomos à praia.|Nós fomos à praia ontem.
Вчера мы были в школе. Используй estar.|Ontem nós estivemos na escola.|Nós estivemos na escola ontem.
У нас был урок.|Nós tivemos aula.|Nós tivemos uma aula.
Я ходил на пляж.|Eu fui à praia.~Фильм был хорошим.|O filme foi bom.
Я был с друзьями. Используй estar.|Eu estive com amigos.|Eu estive com meus amigos.
Я болел гриппом. Используй ter.|Eu tive gripe.
Я ездил туда по делам.|Eu fui lá a negócios.
У меня больше не было температуры. Используй ter в pretérito perfeito.|Eu não tive mais febre.`,
29:`Было ли представление хорошим? Ответь одним глаголом: да, было.|Foi.~Была ли у тебя температура? Ответь «Нет, не было».|Não, não tive.~Вы ходили? Ответьте за группу одним глаголом.|Fomos.~Вы там были? Ответь отрицательно с estar.|Não, não estivemos.
Я ходил в кино.|Eu fui ao cinema.~Я ходил на пляж.|Eu fui à praia.~Я уехал домой.|Eu fui para casa.|Eu fui pra casa.
Я был в офисе. Используй estar.|Eu estive no escritório.~Я был с друзьями.|Eu estive com amigos.|Eu estive com os amigos.
Замени hoje в «Hoje eu estou em casa» на ontem и поставь estar в pretérito perfeito.|Ontem eu estive em casa.~Замени agora на «в прошлом месяце»: Agora eu estou no Brasil. Используй estive.|No mês passado eu estive no Brasil.`,
30:`Вчера я разговаривал с Аной.|Ontem eu falei com a Ana.|Ontem eu falei com Ana.
Она съела шоколад.|Ela comeu chocolate.|Ela comeu o chocolate.
Мы открыли дверь.|Nós abrimos a porta.
Я почувствовал себя плохо.|Eu me senti mal.
Я остался дома.|Eu fiquei em casa.~Он почувствовал недомогание. Используй ficar maldisposto.|Ele ficou maldisposto.|Ele ficou mal disposto.
Я родился в Куритибе.|Eu nasci em Curitiba.
Я жил в Куритибе. Используй pretérito perfeito.|Eu morei em Curitiba.`,
31:`Я принял душ.|Eu tomei banho de chuveiro.|Eu tomei um banho de chuveiro.~Я позавтракал. Используй tomar.|Eu tomei café da manhã.|Eu tomei o café da manhã.
Я проснулся в девять.|Eu acordei às nove.
Мы проспали до полудня.|Nós dormimos até o meio-dia.
Я прибрался дома. Используй arrumar.|Eu arrumei a casa.
Я написал друзьям.|Eu escrevi aos amigos.|Eu escrevi para os amigos.
Я позвонил бабушке.|Eu liguei para a minha avó.|Eu liguei pra minha avó.
Мы поужинали не дома.|Nós jantamos fora.
Я пошёл спать. Используй ir para a cama.|Eu fui para a cama.|Eu fui pra cama.
Я вернулся домой в полночь.|Eu voltei para casa à meia-noite.|Eu voltei pra casa à meia-noite.`,
32:`Я сказал правду.|Eu disse a verdade.
Он смог прийти. Скажи в прошедшем времени.|Ele pôde vir.~Он может прийти. Скажи в настоящем времени.|Ele pode vir.
Я упал.|Eu caí.~Они упали.|Eles caíram.|Elas caíram.~Я вышел.|Eu saí.~Они вышли.|Eles saíram.|Elas saíram.
Я приехал на автобусе.|Eu vim de ônibus.
Я поздравил Ану. Используй dar os parabéns.|Eu dei os parabéns à Ana.|Eu dei os parabéns para a Ana.
Я надел куртку. Используй pôr.|Eu pus o casaco.
Он сказал, что устал. Используй estava.|Ele disse que estava cansado.
Мне нужно было учиться. Используй tinha que («нужно было»).|Eu tinha que estudar.`,
33:`Они шумели. Используй fazer barulho в pretérito perfeito.|Eles fizeram barulho.|Elas fizeram barulho.
Он доставил родителям хлопот. Используй dar trabalho.|Ele deu trabalho aos pais.|Ele deu trabalho para os pais.
Она сумела объяснить, что произошло. Используй saber.|Ela soube explicar o que aconteceu.
Он меня видел, но я его не видел. Для «его» используй o перед глаголом.|Ele me viu, mas eu não o vi.
Они устроили праздник. Используй dar.|Eles deram uma festa.|Elas deram uma festa.
Я обнял Ану. Используй dar um abraço.|Eu dei um abraço na Ana.|Eu dei um abraço em Ana.
Они надели куртки и вышли.|Eles puseram os casacos e saíram.|Elas puseram os casacos e saíram.`,
34:`Я не встаю рано. Используй возвратную форму.|Eu não me levanto cedo.
Как вас зовут? Используй chamar-se.|Como você se chama?|Como se chama?
Они уже умылись?|Eles já se lavaram?|Elas já se lavaram?|Já se lavaram?
Я ещё не оделся.|Eu ainda não me vesti.|Ainda não me vesti.
Она поёт, пока умывается.|Ela canta enquanto se lava.|Enquanto se lava, ela canta.
Я помню об этом. Используй lembrar-se de.|Eu me lembro disso.~Я забыл об этом. Используй esquecer-se de.|Eu me esqueci disso.
Передай книжное levanto-me естественной бразильской фразой «я встаю».|Eu me levanto.
Садитесь, пожалуйста.|Sente-se, por favor.|Pode se sentar, por favor.
Нужно хорошо питаться. Используй alimentar-se.|É preciso se alimentar bem.|É preciso alimentar-se bem.`,
35:`Нужно записаться на курс.|É preciso se inscrever no curso.|É preciso inscrever-se no curso.
Нужно привиться перед поездкой.|É necessário se vacinar antes de viajar.|É necessário vacinar-se antes de viajar.
Он ведёт себя как следует.|Ele se comporta direito.
Ты забыл обо мне? Используй возвратную форму.|Você se esqueceu de mim?
Во сколько мы встречаемся? Начни с A que horas é que.|A que horas é que nos encontramos?|A que horas é que a gente se encontra?
Мы не ложимся поздно.|Nós não nos deitamos tarde.|A gente não se deita tarde.`
};
const paradigms={
  1:'ser:sou é somos são',
  7:'ver:vejo vê vemos veem;ler:leio lê lemos leem;fazer:faço faz fazemos fazem;dizer:digo diz dizemos dizem;trazer:trago traz trazemos trazem;saber:sei sabe sabemos sabem;poder:posso pode podemos podem;perder:perco perde perdemos perdem;querer:quero quer queremos querem;pôr:ponho põe pomos põem',
  9:'pedir:peço pede pedimos pedem;ouvir:ouço ouve ouvimos ouvem;dormir:durmo dorme dormimos dormem;subir:subo sobe subimos sobem;fugir:fujo foge fugimos fogem;rir:rio ri rimos riem;ir:vou vai vamos vão;vir:venho vem vimos vêm;sair:saio sai saímos saem;cair:caio cai caímos caem;distribuir:distribuo distribui distribuímos distribuem;construir:construo constrói construímos constroem;atribuir:atribuo atribui atribuímos atribuem;constituir:constituo constitui constituímos constituem;contribuir:contribuo contribui contribuímos contribuem;destruir:destruo destrói destruímos destroem;retribuir:retribuo retribui retribuímos retribuem;substituir:substituo substitui substituímos substituem',
  11:'ter:tenho tem temos têm;estar:estou está estamos estão',
  12:'ser:fui foi fomos foram;ir:fui foi fomos foram;estar:estive esteve estivemos estiveram;ter:tive teve tivemos tiveram',
  13:'falar:falei falou falamos falaram;comer:comi comeu comemos comeram;abrir:abri abriu abrimos abriram;começar:comecei começou começamos começaram;ficar:fiquei ficou ficamos ficaram;pagar:paguei pagou pagamos pagaram;comprar:comprei comprou compramos compraram;dormir:dormi dormiu dormimos dormiram;partir:parti partiu partimos partiram;nascer:nasci nasceu nascemos nasceram;conseguir:consegui conseguiu conseguimos conseguiram;perder:perdi perdeu perdemos perderam',
  14:'dizer:disse disse dissemos disseram;trazer:trouxe trouxe trouxemos trouxeram;fazer:fiz fez fizemos fizeram;querer:quis quis quisemos quiseram;ver:vi viu vimos viram;vir:vim veio viemos vieram;dar:dei deu demos deram;saber:soube soube soubemos souberam;pôr:pus pôs pusemos puseram;poder:pude pôde pudemos puderam;cair:caí caiu caímos caíram;sair:saí saiu saímos saíram'
};

export function pageApplications(p,translate){
 const data=(applications[p.page]||'').split('\n');
 if(data.length!==p.constructions.length)throw new Error('Проверь постраничную карту конструкций: '+p.page);
 const rows=data.flatMap((group,j)=>group.split('~').map((raw,k)=>{
   const t=translate(raw,k,'pattern-'+p.page+'-'+j,p.page);
   return {...t,sourceEntry:p.constructions[j],kind:'construction'};
 }));
 return {id:'patterns-'+p.page,label:'Перевод фраз',kind:'construction',page:p.page,explanation:'Переведи фразу на португальский.',examples:[],tasks:rows};
}
export function unitForms(num,pages){
 const rows=paradigms[num];if(!rows)return [];
 const past=Number(num)>=12,tense=past?'pretérito perfeito':'presente do indicativo', groups=new Map();
 for(const line of rows.split(';')){const [verb,str]=line.split(':'),forms=str.split(' ');
   const page=pages.find(p=>p.targetVerbs.some(s=>s.split(' — ')[0]===verb))?.page||pages[0].page;
   if(!groups.has(page))groups.set(page,[]);
   const gloss=pages.flatMap(p=>p.targetVerbs).find(x=>x.startsWith(verb+' — '))?.split(' — ')[1].split(',')[0].replace(/ *\(.*\)/,'');
   forms.forEach((answer,j)=>groups.get(page).push({id:'form-'+verb.normalize('NFD').replace(/\p{M}/gu,'')+'-'+j,kind:'verb-form',coverageKey:'form:'+tense+':'+verb+':'+j,
     ...formCopy(verb,j,past,answer,gloss),answers:[answer],page,context:verb+'-'+j}));
 }
 return [...groups].map(([page,tasks])=>({id:'forms-'+page,label:past?'Прошедшее время':'Настоящее время',kind:'forms',page,explanation:'Выбери форму глагола для указанного человека.',examples:[],tasks}));
}
