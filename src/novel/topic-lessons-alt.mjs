// Second and third ways to explain a topic, used when the first lesson did not help.
const alt=(title,text,rows)=>({title,text,rows:rows.trim().split('\n').map(r=>r.split('|'))});
export const ALT_LESSONS={
identidade:[
 alt('Сначала «кто», потом глагол',['Собирай фразу по шагам: 1) кто? 2) какая форма ser? 3) всё остальное.','«Не» ставится перед глаголом: não são.'],`
Ela + é + médica|Она врач|сначала «она», потом é
Nós + somos + professores|Мы преподаватели|somos только с nós
Eles + não + são + de Portugal|Они не из Португалии|não перед глаголом`),
 alt('Запомни парами',['Учи не глагол отдельно, а пару «кто + форма». Повтори вслух каждую строку три раза.'],`
eu — sou|Eu sou do Brasil.|я из Бразилии
ela — é|Ela é médica.|она врач
nós — somos|Nós somos professores.|мы преподаватели
eles — são|Eles são de Portugal.|они из Португалии`),
],
propriedade:[
 alt('Один вопрос: из чего или чьё?',['Фраза всегда одна: ЧТО + é + de + МАТЕРИАЛ или ХОЗЯИН.','Если хозяин с артиклем, de сливается с ним: de + o = do.'],`
A mesa é de madeira|стол из дерева|материал: просто de
O copo é de vidro|стакан из стекла|материал: просто de
O livro é do meu irmão|книга брата|хозяин: de + o`),
 alt('Сначала род слова',['Смотри на конец слова: -a обычно женский род (a mesa, esta mesa), -o мужской (o copo, este copo).'],`
esta mesa|этот стол, женский род|Esta mesa é de madeira.
este dicionário|этот словарь, мужской род|Este dicionário é do meu irmão.
este copo|этот стакан, мужской род|Este copo é de vidro.`),
],
tempo:[
 alt('Один или много?',['Смотри на то, о чём речь: один предмет — é, несколько — são.'],`
é uma hora|один час|É uma hora.
são duas horas|два часа|São duas horas.
a mala é pesada|один чемодан|A mala é pesada.
as malas são pesadas|много чемоданов|Estas malas são pesadas.`),
 alt('Готовые фразы',['Не собирай по словам: запомни три фразы целиком и меняй в них одно слово.'],`
Que horas são?|Который час?
É uma da tarde.|Час дня.
Hoje é quarta-feira.|Сегодня среда.`),
],
presente:[
 alt('Окончание показывает, кто',['У правильных глаголов отрезаем -ar/-er/-ir и добавляем окончание: eu — всегда -o, nós — -amos/-emos/-imos, eles — -am/-em.'],`
falar|eu falo · ele fala · nós falamos · eles falam
comer|eu como · ele come · nós comemos · eles comem
abrir|eu abro · ele abre · nós abrimos · eles abrem`),
 alt('Пять упрямых «я»',['У этих глаголов форма eu особенная. Выучи только её, остальное похоже на обычное.'],`
ver → vejo|Eu vejo o trem.
fazer → faço|Eu faço o café da manhã.
dizer → digo|Eu sempre digo a verdade.
trazer → trago|Eu trago pão de manhã.
ler → leio|Eu leio o jornal.`),
],
modal:[
 alt('Меняется только первый глагол',['Формула: КТО + первый глагол (по лицу) + второй глагол как в словаре.'],`
Eu + posso + ficar|я могу остаться
Você + pode + trazer|ты можешь принести
Nós + queremos + sair|мы хотим выйти`),
 alt('Какой из трёх?',['saber — умею, потому что научился. poder — могу, есть возможность или разрешение. querer — хочу.'],`
Eu sei ler.|я умею читать|научился
Eu posso ficar.|я могу остаться|есть возможность
Eu quero sair.|я хочу выйти|желание`),
],
rotina:[
 alt('Два глагола, две картинки',['perder — «упустить»: ключи, автобус. pôr — «поставить на место»: стол, очки.'],`
perco o ônibus|упускаю автобус
ponho a mesa|накрываю на стол
põe os óculos|надевает очки`),
 alt('Только формы',['pôr: ponho, põe, pomos, põem. perder: perco, perde, perdemos, perdem.'],`
eu|ponho · perco
ele / ela|põe · perde
nós|pomos · perdemos
eles|põem · perdem`),
],
alternancia:[
 alt('Особенное только «я»',['Сначала скажи форму «он», потом замени её на особую для «я».'],`
ele pede → eu peço|прошу
ele ouve → eu ouço|слышу
ele dorme → eu durmo|сплю
ele ri → eu rio|смеюсь`),
 alt('С фразой целиком',['Запоминай каждую форму вместе с коротким случаем из жизни.'],`
Eu peço desculpa.|извиняюсь
Eu ouço um barulho.|слышу шум
Eu durmo cedo.|ложусь рано`),
],
movimento:[
 alt('Как и откуда',['Как? de + транспорт, но a pé. Откуда? de + артикль: da escola, do cachorro.'],`
de ônibus|на автобусе
a pé|пешком
da escola|из школы
do cachorro|от собаки`),
 alt('Четыре «я»',['ir → vou, vir → venho, subir → subo, fugir → fujo.'],`
Eu vou de elevador.|еду
Eu venho da escola.|прихожу
Nós subimos a pé.|поднимаемся
Eu fujo do cachorro.|убегаю`),
],
hiato:[
 alt('Две пары',['sair и cair звучат одинаково; distribuir и construir добавляют -o у «я».'],`
saio · sai|выхожу · выходит
caio · cai|падаю · падает
distribuo · distribuem|раздаю · раздают
construo · constroem|строю · строят`),
 alt('Через фразы',['Прочитай вслух и повтори по памяти.'],`
Eu saio cedo.|Я выхожу рано.
Ela cai da cama.|Она падает с кровати.
Eles constroem casas.|Они строят дома.`),
],
posse:[
 alt('«Я имею»',['Переверни русскую фразу: не «у неё глаза», а «она имеет глаза».'],`
Ela tem olhos azuis.|у неё голубые глаза
Eles têm um carro.|у них есть машина
Nós temos um computador.|у нас есть компьютер`),
 alt('Четыре формы и артикль',['eu tenho, ela tem, nós temos, eles têm. «Какой-то один» — um / uma.'],`
um irmão|брат, мужской род
um carro|машина, по-португальски мужской род
um computador|компьютер, мужской род`),
],
idade:[
 alt('Всё это «иметь»',['Возраст, время, вещи — один глагол ter. Отрицание: não перед ним.'],`
Eu tenho vinte anos.|мне двадцать лет
Ele não tem tempo.|у него нет времени
Você tem um dicionário?|у тебя есть словарь?`),
 alt('Вопрос и ответ',['Учи парой: спросили — ответь тем же глаголом.'],`
Quantos anos você tem?|— Tenho vinte anos.
Você tem um dicionário?|— Tenho.
Ele tem tempo?|— Não tem.`),
],
sensacao:[
 alt('Два способа',['estar com + ощущение: сейчас хочу пить, холодно, жарко. ter medo de: боюсь.'],`
estou com sede|хочу пить
estou com frio|мне холодно
está com calor?|тебе жарко?
temos medo de ratos|боимся крыс`),
 alt('Выбери слово',['Глагол один и тот же, меняется только последнее слово: sede, frio, calor, fome.'],`
Eu estou com sede.|жажда
Eu estou com frio.|холод
Eu estou com fome.|голод`),
],
// Past tense and reflexive verbs.
'ser-ir':[
 alt('Смотри на то, что после глагола',['fui / foi / fomos / foram — и «был», и «ходил». Если дальше a, ao, à или para — это «ходил, ездил». Иначе «был».'],`
Eu fui à praia.|я ходил на пляж
O filme foi ótimo.|фильм был отличный
Nós fomos a Salvador.|мы ездили в Салвадор`),
 alt('Четыре формы на всё',['eu fui, ele foi, nós fomos, eles foram. Больше запоминать нечего: ser и ir тут одинаковые.'],`
eu fui|был · ходил
ele foi|был · ходил
nós fomos|были · ходили
eles foram|были · ходили`),
],
'estar-ter':[
 alt('Где или что',['estive — где я находился. tive — что у меня было (грипп, температура, встреча).'],`
Eu estive no escritório.|был где-то
Eu tive gripe.|у меня было что-то
Nós estivemos com os amigos.|были с кем-то
Ela teve febre.|у неё было`),
 alt('Различай по первой букве',['est- как в estar, t- как в ter. Окончания у них общие: -ive, -eve, -ivemos, -iveram.'],`
estive · tive|я
esteve · teve|он, она
estivemos · tivemos|мы
estiveram · tiveram|они`),
],
resposta:[
 alt('Эхо вопроса',['Услышал глагол в вопросе — верни его в своей форме. Для «нет» добавь Não перед ним.'],`
Vocês foram?|Fomos.
Você teve febre?|Não, não tive.
O exame foi difícil?|Foi.`),
 alt('Меняется только лицо',['Спрашивают «вы?» — отвечаешь «мы» (-mos). Спрашивают «ты?» — отвечаешь «я».'],`
Vocês estiveram…?|Estivemos.
Você foi…?|Fui.
Ele foi…?|Foi.`),
],
terminacoes:[
 alt('Сначала группа',['Отрежь -ar, -er или -ir и приставь окончание этой группы.'],`
fal + ei, ou|eu falei · ela falou
com + i, eu|eu comi · ele comeu
abr + i, iu|eu abri · ela abriu`),
 alt('Узнавай по лицу',['«Мы» — -mos, «они» — -ram. Отличаются только «я» и «он».'],`
nós falamos · comemos · abrimos|мы
eles falaram · comeram · abriram|они
ela falou · comeu · abriu|он, она`),
],
ortografia:[
 alt('Ради звука',['Меняется только буква в форме «я», чтобы слово звучало как в начальной форме.'],`
começar → comecei|ç → c
ficar → fiquei|c → qu
pagar → paguei|g → gu`),
 alt('Три слова-образца',['Запомни comecei, fiquei, paguei. Остальные лица пиши обычно: começou, ficou, pagou.'],`
Eu comecei a trabalhar.|я начал
Eu fiquei em casa.|я остался
Eu paguei as contas.|я оплатил`),
],
cronologia:[
 alt('Когда + что сделал',['Начни фразу со времени, потом кто и что сделал.'],`
No sábado + eu acordei cedo.|в субботу я рано проснулся
À meia-noite + eu voltei.|в полночь я вернулся`),
 alt('Один день по шагам',['Расскажи про субботу четырьмя глаголами подряд.'],`
acordei|проснулся
liguei para|позвонил
jantamos fora|поужинали не дома
voltei para casa|вернулся домой`),
],
irregulares:[
 alt('«Я» и «он» — пара',['Учи парой: disse/disse, trouxe/trouxe, fiz/fez, quis/quis, vi/viu.'],`
eu disse · ela disse|сказал
eu trouxe · ela trouxe|принёс
eu fiz · ela fez|сделал
eu vi · ela viu|увидел`),
 alt('Через фразы',['Повтори каждую фразу по памяти.'],`
Eu disse a verdade.|я сказал правду
Ela trouxe um presente.|она принесла подарок
Eu fiz uma festa.|я устроил праздник`),
],
poder:[
 alt('Гласная меняется',['У poder и pôr в прошедшем появляется u: pude, pus. «Он» — pôde, pôs.'],`
poder|eu pude · ele pôde
pôr|eu pus · ele pôs
saber|eu soube · ele soube`),
 alt('Короткие фразы',['Запомни каждую форму в своей фразе.'],`
Ele pôde vir.|он смог прийти
Eu vim de ônibus.|я приехал на автобусе
Nós demos um abraço.|мы обняли`),
],
air:[
 alt('Ударение на í',['sair и cair: eu saí, caí — с ударением. «Она» — saiu, caiu.'],`
saí · saiu · saímos · saíram|выйти
caí · caiu · caímos · caíram|упасть`),
 alt('Фразы-образцы',['pôr здесь отдельно: eles puseram.'],`
Eu saí cedo.|я вышел рано
Ela caiu em casa.|она упала дома
Eles puseram os casacos.|они надели пальто`),
],
reflexivo:[
 alt('Кто — то и местоимение',['eu → me, você/ele/ela → se, nós → nos, eles → se.'],`
eu me levanto|я встаю
ela se chama|её зовут
nós nos encontramos|мы встречаемся`),
 alt('«Себя»',['Местоимение — это «себя»: поднимаю себя, зову себя. Оно стоит перед глаголом.'],`
Eu me levanto cedo.|я встаю рано
Ela se chama Ana.|её зовут Ана
Ele se queixa do barulho.|он жалуется на шум`),
],
posicao:[
 alt('Порядок слов',['КТО + não/já + me/se/nos + ГЛАГОЛ.'],`
Eu ainda não me vesti.|я ещё не оделся
Nós não nos deitamos tarde.|мы не легли поздно
Eles já se lavaram?|они уже умылись?`),
 alt('Не разрывай пару',['Считай местоимение и глагол одним словом: me-vesti, se-lavaram.'],`
me vesti|оделся
nos deitamos|легли
se lavaram|умылись`),
],
reciproco:[
 alt('Друг друга и себя',['С «мы» — nos, с «ты» — se. В вежливой просьбе местоимение после: Sente-se.'],`
nós nos encontramos|встречаемся
você se esqueceu de|ты забыл о
Sente-se.|садитесь`),
 alt('Готовые фразы',['Запомни целиком.'],`
A que horas nós nos encontramos?|во сколько встречаемся?
Você se esqueceu de mim?|ты забыл обо мне?
É preciso se inscrever.|нужно записаться`),
],
};
