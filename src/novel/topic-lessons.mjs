// Hand-written lessons shown when a topic keeps going wrong: plain explanation, then a table.
// Keys are the grammar item ids of the built-in lessons.
const lesson=(title,text,rows)=>({title,text,rows:rows.trim().split('\n').map(r=>r.split('|'))});
export const TOPIC_LESSONS={
artigos:lesson('Артикли: o, a, um, uma',['Артикль стоит перед существительным и показывает род и число. По-русски его нет, поэтому он легко теряется.','o / a / os / as: тот самый, известный. um / uma: какой-то, один из многих.','Мужской род: o menino. Женский: a menina. Много: os meninos, as meninas.'],`
o livro|эта самая книга|Eu leio o livro.
a mesa|этот самый стол|A mesa é nova.
as crianças|эти дети|Eu rio com as crianças.
um carro / uma casa|какая-то машина, дом|Eles têm um carro.`),
contracoes:lesson('Слияния: do, na, pelo, pela',['Предлог и артикль по-португальски склеиваются в одно слово.','de («от, из») + o = do. em («в, на») + a = na. por («за, по») + o = pelo, por + a = pela.','Род берётся от следующего слова: o atraso → pelo atraso, a ajuda → pela ajuda.'],`
pelo / pela|за, по|Obrigado pela ajuda.
do / da|от, из|Eu fujo do cachorro.
no / na|в, на|O livro está na mesa.
ao / à|к, в|Nós vamos à escola.`),
identidade:lesson('Кто ты и откуда',['По-русски «она врач» обходится без глагола. По-португальски глагол нужен всегда: ser («быть»).','Профессия идёт сразу после глагола, артикль обычно не нужен.','Откуда человек: de («из»). С названиями стран, у которых есть артикль, de сливается с ним: o Brasil → do Brasil. У Португалии артикля нет: de Portugal.'],`
eu sou|я есть|Eu sou do Brasil.
você / ele / ela é|ты / он / она|Ela é médica.
nós somos|мы|Nós somos professores.
vocês / eles / elas são|вы / они|Eles não são de Portugal.`),
propriedade:lesson('Из чего сделано и чьё',['И материал, и владельца показывает слово de после глагола é.','Перед материалом артикля нет: de madeira, de vidro.','Перед конкретным человеком или предметом de сливается с артиклем: de + o = do, de + a = da.','«Этот» зависит от рода: este / esse для мужского, esta / essa для женского.'],`
de madeira|из дерева|Esta mesa é de madeira.
de vidro|из стекла|O copo é de vidro.
do meu irmão|моего брата|Este dicionário é do meu irmão.
da Ana|Аны|O livro é da Ana.`),
tempo:lesson('Время, дни и признаки',['Для одной вещи и «часа дня» берём é, для нескольких: são.','Вопрос о времени всегда во множественном: Que horas são?','Прилагательное меняется вместе с предметом: a mala pesada → as malas pesadas.'],`
Que horas são?|Который час?|Que horas são agora?
é uma|час (один)|É uma da tarde.
são duas|два (и больше)|São duas horas.
hoje é|сегодня|Hoje é quarta-feira.`),
presente:lesson('Что я делаю обычно',['Глагол меняет окончание в зависимости от того, кто действует.','Правильные глаголы на -ar: eu -o, ele -a, nós -amos, eles -am. На -er: -o, -e, -emos, -em.','Частые глаголы меняют и корень: их проще запомнить целиком.'],`
ver → eu vejo|я вижу|Eu vejo o trem.
ler → nós lemos|мы читаем|Nós lemos o jornal.
fazer → eu faço|я делаю, готовлю|Eu faço o café da manhã.
dizer → eu digo|я говорю|Eu sempre digo a verdade.
trazer → eu trago|я приношу|Eu trago pão de manhã.`),
modal:lesson('Могу, умею, хочу',['Два глагола подряд: первый меняется по лицу, второй остаётся в начальной форме (на -r).','Между ними нет никакого слова: «умею читать» = sei ler.','Разница: saber — умею, потому что научился; poder — могу, есть возможность или разрешение.'],`
saber (уметь)|eu sei · você sabe · nós sabemos · eles sabem|Eu sei ler em português.
poder (мочь)|eu posso · você pode · nós podemos · eles podem|Eu posso ficar em casa.
querer (хотеть)|eu quero · você quer · nós queremos · eles querem|Nós queremos sair hoje à noite.`),
rotina:lesson('Опаздываю, накрываю, надеваю',['perder — и «терять», и «опаздывать на транспорт».','pôr — «класть, ставить, надевать»: eu ponho, ela põe, eles põem.','«По воскресеньям»: aos domingos.'],`
perco|я опаздываю, теряю|Às vezes eu perco o ônibus.
ponho|я кладу, накрываю|Eu ponho a mesa.
põe|он кладёт, надевает|Ela põe os óculos.
põem|они кладут|Eles põem a mesa aos domingos.`),
alternancia:lesson('Корень меняется у «я»',['У этих глаголов в форме eu меняется гласная или согласная в корне, в остальных формах обычно нет.','Их проще запомнить парой: начальная форма + eu.'],`
pedir → peço|прошу|Eu peço desculpa pelo atraso.
ouvir → ouço|слышу|Eu ouço um barulho.
dormir → durmo|сплю|Eu durmo cedo.
rir → rio|смеюсь|Eu rio com as crianças.`),
movimento:lesson('Как двигаемся',['На чём: de (de elevador, de ônibus). Пешком: a pé.','Откуда: de + артикль (da escola, do cachorro).'],`
vou de elevador|еду на лифте|Eu vou de elevador.
venho da escola|прихожу из школы|Eu venho da escola.
subimos a pé|поднимаемся пешком|Nós subimos a pé.
fujo do cachorro|убегаю от собаки|Eu fujo do cachorro.`),
hiato:lesson('Выходить, падать, строить',['sair и cair спрягаются одинаково: eu saio / caio, ela sai / cai.','Значок над í разделяет гласные: saí, caí.'],`
saio|я выхожу|Eu saio cedo.
distribuem|они раздают|Eles distribuem folhetos.
constroem|они строят|Eles constroem casas.
cai|она падает|Ela cai da cama.`),
posse:lesson('У меня есть',['«У меня есть» по-португальски «я имею»: глагол ter.','Один предмет в значении «есть какой-то»: um / uma, а не o / a.','У слов «он имеет» и «они имеют» разница только в значке: tem и têm.'],`
eu tenho|у меня|Eu tenho um irmão.
ela tem|у неё|Ela tem olhos azuis.
nós temos|у нас|Nós temos um computador.
eles têm|у них|Eles têm um carro.`),
idade:lesson('Возраст и наличие',['Возраст тоже «имеют»: Eu tenho vinte anos (буквально «я имею двадцать лет»).','Вопрос: Quantos anos você tem?','«Нет времени»: não tem tempo, без артикля.'],`
quantos anos?|сколько лет?|Quantos anos você tem?
tenho … anos|мне … лет|Eu tenho vinte anos.
não tem tempo|нет времени|Ele não tem tempo.
você tem …?|у тебя есть …?|Você tem um dicionário?`),
sensacao:lesson('Хочу пить, боюсь, холодно',['Ощущения тоже «имеют» с глаголом ter или «чувствуют себя» с estar com.','Бояться чего-то: ter medo de.'],`
estou com sede|хочу пить|Eu estou com sede.
temos medo de|боимся|Nós temos medo de ratos.
estou com frio|мне холодно|Eu estou com frio.
está com calor?|тебе жарко?|Você está com calor?`),
'ser-ir':lesson('Был и ходил — одна форма',['В прошедшем времени у ser («быть») и ir («идти») формы совпадают. Смысл ясен из контекста.'],`
eu fui|я был / ходил|Ontem eu fui à praia.
ele foi|он был / ходил|O filme foi ótimo.
nós fomos|мы были / ездили|Nós fomos a Salvador.
eles foram|они были / ходили|Eles foram ao cinema.`),
'estar-ter':lesson('Был где-то, был грипп',['estar — где кто находился и с кем. ter — что у кого было.'],`
eu estive · eu tive|я был · у меня было|Ontem eu estive no escritório.
ele esteve · ele teve|он был · у него было|Ela teve febre.
nós estivemos · nós tivemos|мы были · у нас было|Nós estivemos com os amigos.
eles estiveram · eles tiveram|они были · у них было|Eles tiveram gripe.`),
resposta:lesson('Короткий ответ глаголом',['Бразильцы часто отвечают не «да», а глаголом из вопроса: — Vocês foram? — Fomos.','Отрицательный ответ: Não, não fomos.'],`
Vocês foram…?|Fomos.|Мы ходили.
Você teve febre?|Não, não tive.|Нет, не было.
O exame foi difícil?|Foi.|Да, был.
Vocês estiveram…?|Não estivemos.|Нет, не были.`),
terminacoes:lesson('Прошедшее время: окончания',['Правильные глаголы: окончание зависит от группы и лица.'],`
-ar: falar|falei · falou · falamos · falaram|Ontem eu falei com a Ana.
-er: comer|comi · comeu · comemos · comeram|Nós comemos em casa.
-ir: abrir|abri · abriu · abrimos · abriram|Ela abriu a janela.`),
ortografia:lesson('Прошедшее: меняется буква у «я»',['Чтобы звук не изменился, в форме eu пишем другую букву: c → qu, g → gu, ç → c.','Остальные формы пишутся как обычно.'],`
começar → comecei|я начал|Eu comecei a trabalhar.
ficar → fiquei|я остался|Eu fiquei em casa.
pagar → paguei|я оплатил|Eu paguei as contas.`),
cronologia:lesson('Рассказ по порядку',['Сначала когда, потом что произошло. Глагол в прошедшем времени.','«В субботу»: no sábado. «В полночь»: à meia-noite.'],`
no sábado|в субботу|No sábado eu acordei cedo.
liguei para|позвонил (кому)|Eu liguei para a minha avó.
jantamos fora|ужинали не дома|Nós jantamos fora.
voltei para casa|вернулся домой|Eu voltei para casa à meia-noite.`),
irregulares:lesson('Особые формы прошедшего: часть 1',['Эти глаголы меняются целиком, их запоминают как слова.'],`
dizer|eu disse · ela disse · eles disseram|Eu disse a verdade.
trazer|eu trouxe · ela trouxe · eles trouxeram|Ela trouxe um presente.
fazer|eu fiz · ela fez · eles fizeram|Eu fiz uma festa.
querer|eu quis · ela quis · eles quiseram|Eles quiseram ficar.
ver|eu vi · ela viu · eles viram|Eu vi o seu vizinho.`),
poder:lesson('Особые формы прошедшего: часть 2',['Ещё несколько глаголов с собственными формами.'],`
poder|eu pude · ele pôde · eles puderam|Ele pôde vir.
vir|eu vim · ele veio · eles vieram|Eu vim de ônibus.
pôr|eu pus · ele pôs · eles puseram|Eu pus o casaco.
dar|eu dei · ele deu · nós demos|Nós demos um abraço na Ana.
saber|eu soube · ele soube · eles souberam|Eu soube disso ontem.`),
air:lesson('Вышел и упал',['sair и cair в прошедшем: у «я» ударение на í.'],`
eu saí · caí|я вышел · упал|Eu saí cedo.
ela saiu · caiu|она вышла · упала|Ela caiu em casa.
nós saímos · caímos|мы вышли · упали|Nós saímos depois da festa.
eles saíram · caíram|они вышли · упали|Eles saíram.`),
reflexivo:lesson('Глаголы с «-ся»',['Перед глаголом ставим маленькое местоимение, по лицу.'],`
eu me|я|Eu me levanto cedo.
ele / ela se|он / она|Ela se chama Ana.
nós nos|мы|Nós nos encontramos aqui.
eles se|они|Eles se queixam do barulho.`),
posicao:lesson('Где стоит me / se / nos',['В бразильской речи местоимение обычно перед глаголом.','Слова não, ainda, já идут перед местоимением: eu ainda não me vesti.'],`
ainda não me|ещё не|Eu ainda não me vesti.
não nos|мы не|Nós não nos deitamos tarde.
já se|уже|Eles já se lavaram?`),
reciproco:lesson('Встречаемся, забыл, садитесь',['nos encontramos — «мы встречаемся (друг с другом)».','«Забыть о ком-то»: esquecer-se de.','Вежливая просьба: Sente-se, por favor.'],`
nos encontramos|встречаемся|A que horas nós nos encontramos?
se esqueceu de|забыл о|Você se esqueceu de mim?
se inscrever|записаться|É preciso se inscrever no curso.
sente-se|садитесь|Sente-se, por favor.`),
};
