// Four situations per dictionary word; *asterisks* mark the word being trained.
// The first two are shown on the card, the last two are used to fill in the gap.
const DATA=`
# a madeira
A casa é de *madeira*.=Дом из дерева.
Essa *madeira* está molhada.=Эта древесина мокрая.
Comprei uma caixa de *madeira*.=Я купил деревянную коробку.
A porta velha é de *madeira*.=Старая дверь деревянная.
# o vidro
O *vidro* da janela quebrou.=Стекло в окне разбилось.
Cuidado, tem *vidro* no chão.=Осторожно, на полу стекло.
A garrafa é de *vidro*.=Бутылка стеклянная.
Esta mesa é de *vidro*.=Этот стол стеклянный.
# o copo
Quero um *copo* de água.=Я хочу стакан воды.
O *copo* está vazio.=Стакан пустой.
Ela lavou o *copo*.=Она помыла стакан.
Tem um *copo* limpo?=Есть чистый стакан?
# a mesa
O livro está na *mesa*.=Книга на столе.
Vamos sentar à *mesa*.=Давайте сядем за стол.
A chave está em cima da *mesa*.=Ключ лежит на столе.
Reservei uma *mesa* para dois.=Я забронировал столик на двоих.
# o dicionário
Procure a palavra no *dicionário*.=Найди слово в словаре.
Este *dicionário* é muito útil.=Этот словарь очень полезный.
Esqueci o *dicionário* em casa.=Я забыл словарь дома.
Você pode me emprestar o *dicionário*?=Можешь одолжить мне словарь?
# o irmão
Meu *irmão* mora em Lisboa.=Мой брат живёт в Лиссабоне.
Ela tem uma *irmã* mais nova.=У неё есть младшая сестра.
Vou ligar para o meu *irmão*.=Я позвоню брату.
O meu *irmão* é mais alto que eu.=Мой брат выше меня.
# a médica
A *médica* chegou cedo.=Врач пришла рано.
Preciso falar com um *médico*.=Мне нужно поговорить с врачом.
Minha mãe é *médica*.=Моя мама врач.
O *médico* está no hospital.=Врач в больнице.
# o professor
O *professor* explica bem.=Преподаватель хорошо объясняет.
A *professora* está na sala.=Преподавательница в классе.
Perguntei ao *professor*.=Я спросил преподавателя.
Os *professores* têm uma reunião.=У преподавателей собрание.
# o país
O Brasil é um *país* grande.=Бразилия большая страна.
De que *país* você é?=Из какой ты страны?
Quero conhecer outro *país*.=Я хочу увидеть другую страну.
Este é o meu *país*.=Это моя страна.
# a hora
Que *horas* são?=Который час?
A aula dura uma *hora*.=Урок длится час.
Esperei duas *horas*.=Я ждал два часа.
Está na *hora* de sair.=Пора выходить.
# a mala
A *mala* está pesada.=Чемодан тяжёлый.
Vou fazer a *mala* hoje.=Сегодня соберу чемодан.
Perdi a minha *mala* no aeroporto.=Я потерял чемодан в аэропорту.
As *malas* estão no carro.=Чемоданы в машине.
# pesado
O livro grande é *pesado*.=Большая книга тяжёлая.
O meu casaco é *pesado*.=Моя куртка тяжёлая.
O armário é *pesado* demais.=Шкаф слишком тяжёлый.
O saco está *pesado*.=Мешок тяжёлый.
# a quarta-feira
Hoje é *quarta-feira*.=Сегодня среда.
Tenho aula na *quarta-feira*.=В среду у меня урок.
A reunião é *quarta-feira*.=Собрание в среду.
Até *quarta-feira*!=До среды!
# a segunda-feira
A semana começa na *segunda-feira*.=Неделя начинается в понедельник.
Não gosto de *segunda-feira*.=Не люблю понедельники.
Volto ao trabalho na *segunda-feira*.=В понедельник я вернусь на работу.
Ligue na *segunda-feira*.=Позвони в понедельник.
# o sábado
No *sábado* vamos à praia.=В субботу идём на пляж.
Trabalho aos *sábados*.=По субботам я работаю.
A festa é no *sábado*.=Праздник в субботу.
*Sábado* eu acordo tarde.=В субботу я встаю поздно.
# o domingo
No *domingo* eu descanso.=В воскресенье я отдыхаю.
Aos *domingos* almoçamos juntos.=По воскресеньям мы обедаем вместе.
A loja fecha no *domingo*.=Магазин закрыт в воскресенье.
Até *domingo*!=До воскресенья!
# o trem
O *trem* está atrasado.=Поезд опаздывает.
Vou de *trem* para o trabalho.=Я езжу на работу на поезде.
Perdemos o último *trem*.=Мы опоздали на последний поезд.
O *trem* chega às nove.=Поезд прибывает в девять.
# o jornal
Meu avô lê o *jornal*.=Мой дед читает газету.
Vi a notícia no *jornal*.=Я увидел новость в газете.
Comprei o *jornal* de hoje.=Я купил сегодняшнюю газету.
O *jornal* está na cadeira.=Газета на стуле.
# a revista
Ela folheia uma *revista*.=Она листает журнал.
Esta *revista* sai todo mês.=Этот журнал выходит каждый месяц.
Li isso numa *revista*.=Я прочитал это в журнале.
A *revista* tem fotos bonitas.=В журнале красивые фото.
# o café da manhã
O *café da manhã* está pronto.=Завтрак готов.
O que você come no *café da manhã*?=Что ты ешь на завтрак?
O hotel serve *café da manhã*.=В отеле подают завтрак.
Saí sem tomar *café da manhã*.=Я вышел, не позавтракав.
# o almoço
O *almoço* é ao meio-dia.=Обед в полдень.
Depois do *almoço* eu durmo.=После обеда я сплю.
Vamos preparar o *almoço*.=Давайте приготовим обед.
Obrigado pelo *almoço*.=Спасибо за обед.
# a verdade
Diga a *verdade*.=Скажи правду.
Isso é *verdade*?=Это правда?
Ninguém sabe a *verdade*.=Никто не знает правды.
Na *verdade*, eu não fui.=На самом деле я не ходил.
# sempre
Ele *sempre* chega cedo.=Он всегда приходит рано.
*Sempre* tomo café.=Я всегда пью кофе.
Você *sempre* diz isso.=Ты всегда так говоришь.
Vou te amar para *sempre*.=Буду любить тебя всегда.
# nunca
Eu *nunca* fui ao Brasil.=Я никогда не был в Бразилии.
Ela *nunca* se atrasa.=Она никогда не опаздывает.
*Nunca* diga nunca.=Никогда не говори никогда.
Ele *nunca* come carne.=Он никогда не ест мясо.
# já
Eu *já* comi.=Я уже поел.
Você *já* leu o livro?=Ты уже прочитал книгу?
O trem *já* saiu.=Поезд уже ушёл.
*Já* são dez horas.=Уже десять часов.
# ainda
Ele *ainda* dorme.=Он ещё спит.
*Ainda* não terminei.=Я ещё не закончил.
Você *ainda* mora aqui?=Ты всё ещё живёшь здесь?
Temos *ainda* uma hora.=У нас есть ещё час.
# logo
Volto *logo*.=Скоро вернусь.
Até *logo*!=До скорого!
Ela chegou e *logo* saiu.=Она пришла и вскоре ушла.
O jantar fica pronto *logo*.=Ужин скоро будет готов.
# cedo
Acordei muito *cedo*.=Я проснулся очень рано.
É *cedo* demais para sair.=Выходить слишком рано.
Amanhã vou dormir *cedo*.=Завтра лягу рано.
Chegamos *cedo* à estação.=Мы рано приехали на вокзал.
# antes
Lave as mãos *antes* de comer.=Мой руки перед едой.
Cheguei *antes* de você.=Я пришёл раньше тебя.
*Antes* eu morava no sul.=Раньше я жил на юге.
Ligue *antes* de vir.=Позвони, прежде чем прийти.
# demais
Este café está quente *demais*.=Этот кофе слишком горячий.
Você fala rápido *demais*.=Ты говоришь слишком быстро.
Comi *demais*.=Я объелся (съел слишком много).
É caro *demais*.=Это слишком дорого.
# hoje
*Hoje* está frio.=Сегодня холодно.
O que você vai fazer *hoje*?=Что ты будешь делать сегодня?
*Hoje* não posso.=Сегодня не могу.
A loja abre *hoje*.=Магазин открывается сегодня.
# amanhã
*Amanhã* é domingo.=Завтра воскресенье.
Nos vemos *amanhã*.=Увидимся завтра.
Deixe para *amanhã*.=Оставь на завтра.
*Amanhã* vai chover.=Завтра будет дождь.
# ontem
*Ontem* fui ao cinema.=Вчера я ходил в кино.
Ela ligou *ontem*.=Она звонила вчера.
*Ontem* choveu muito.=Вчера сильно лило.
Onde você estava *ontem*?=Где ты был вчера?
# agora
Estou ocupado *agora*.=Я сейчас занят.
E *agora*?=И что теперь?
Vamos sair *agora*.=Пойдём сейчас.
*Agora* eu entendo.=Теперь я понимаю.
# à noite
Eu estudo *à noite*.=Я учусь вечером.
*À noite* faz frio.=Ночью холодно.
Ela trabalha *à noite*.=Она работает по ночам.
Vamos conversar *à noite*.=Поговорим вечером.
# o pão
Comprei *pão* fresco.=Я купил свежий хлеб.
Quer *pão* com manteiga?=Хочешь хлеба с маслом?
O *pão* acabou.=Хлеб закончился.
Ele corta o *pão*.=Он режет хлеб.
# o computador
Meu *computador* é novo.=У меня новый компьютер.
Trabalho no *computador* o dia todo.=Я весь день работаю за компьютером.
O *computador* não liga.=Компьютер не включается.
Desligue o *computador*.=Выключи компьютер.
# o olho
Feche os *olhos*.=Закрой глаза.
Meu *olho* está vermelho.=У меня покраснел глаз.
Ele tem *olhos* verdes.=У него зелёные глаза.
Fique de *olho* na mala.=Приглядывай за чемоданом.
# azul
O céu está *azul*.=Небо голубое.
Ela usa um vestido *azul*.=На ней голубое платье.
Meu carro é *azul*.=Моя машина синяя.
Gosto da camisa *azul*.=Мне нравится голубая рубашка.
# o carro
O *carro* está na garagem.=Машина в гараже.
Vamos de *carro*.=Поедем на машине.
Ele lavou o *carro*.=Он помыл машину.
Quanto custa este *carro*?=Сколько стоит эта машина?
# o ano
Este *ano* vou viajar.=В этом году поеду путешествовать.
Feliz *Ano* Novo!=С Новым годом!
Moro aqui há um *ano*.=Я живу здесь год.
Ela tem cinco *anos*.=Ей пять лет.
# quantos
*Quantos* irmãos você tem?=Сколько у тебя братьев?
*Quantos* dias faltam?=Сколько дней осталось?
*Quantos* copos você quer?=Сколько стаканов ты хочешь?
*Quantos* anos ele tem?=Сколько ему лет?
# o tempo
Não tenho *tempo* hoje.=Сегодня у меня нет времени.
Quanto *tempo* leva?=Сколько времени это займёт?
O *tempo* passa rápido.=Время летит быстро.
Preciso de mais *tempo*.=Мне нужно больше времени.
# saber
Você *sabe* nadar?=Ты умеешь плавать?
Não *sei* a resposta.=Я не знаю ответа.
Nós *sabemos* cozinhar.=Мы умеем готовить.
Eu *sei* dirigir.=Я умею водить.
# poder
*Posso* entrar?=Можно войти?
Você *pode* me ajudar?=Можешь мне помочь?
Hoje não *podemos* sair.=Сегодня мы не можем выйти.
Eles *podem* esperar.=Они могут подождать.
# querer
*Quero* um café.=Я хочу кофе.
Você *quer* ir comigo?=Хочешь пойти со мной?
Nós *queremos* aprender.=Мы хотим научиться.
Elas *querem* dormir.=Они хотят спать.
# ficar
Vou *ficar* em casa.=Я останусь дома.
*Fique* aqui comigo.=Останься здесь со мной.
Nós *ficamos* no hotel.=Мы остановились в отеле.
Ele *ficou* até tarde.=Он остался допоздна.
# a casa
A minha *casa* é pequena.=Мой дом маленький.
Estou em *casa*.=Я дома.
Vamos para *casa*.=Пойдём домой.
Ela saiu de *casa* cedo.=Она рано вышла из дома.
# sair
Vou *sair* agora.=Я сейчас выйду.
*Saio* do trabalho às seis.=Я выхожу с работы в шесть.
Eles *saíram* juntos.=Они ушли вместе.
Ela *sai* todo sábado.=Она гуляет каждую субботу.
# ver
Quero *ver* o mar.=Хочу увидеть море.
Eu não *vejo* nada.=Я ничего не вижу.
Você *viu* a chave?=Ты видел ключ?
Daqui *vemos* a praia.=Отсюда мы видим пляж.
# ler
Gosto de *ler*.=Люблю читать.
Eu *leio* à noite.=Я читаю по вечерам.
Ela *lê* o jornal.=Она читает газету.
Nós *lemos* a carta.=Мы читаем письмо.
# dizer
O que você quer *dizer*?=Что ты хочешь сказать?
Ele *diz* que está bem.=Он говорит, что всё хорошо.
Eu *disse* não.=Я сказал «нет».
Como se *diz* isso?=Как это сказать?
# fazer
O que vamos *fazer*?=Что будем делать?
*Faço* o jantar.=Я готовлю ужин.
Ela *fez* um bolo.=Она испекла пирог.
Eles *fazem* muito barulho.=Они сильно шумят.
# trazer
Pode *trazer* água?=Можешь принести воды?
Eu *trago* o vinho.=Я принесу вино.
Ela *trouxe* flores.=Она принесла цветы.
Ele sempre *traz* o cachorro.=Он всегда приводит собаку.
# ouvir
Gosto de *ouvir* música.=Люблю слушать музыку.
Não *ouço* você.=Я тебя не слышу.
Você *ouve* esse barulho?=Слышишь этот шум?
Nós *ouvimos* a chuva.=Мы слышим дождь.
# pedir
Vou *pedir* a conta.=Я попрошу счёт.
Eu *peço* desculpa.=Я прошу прощения.
Ele *pede* um táxi.=Он заказывает такси.
Ela *pediu* ajuda.=Она попросила помощи.
# perder
Não quero *perder* o ônibus.=Не хочу опоздать на автобус.
Eu sempre *perco* as chaves.=Я вечно теряю ключи.
Ele *perdeu* o telefone.=Он потерял телефон.
Nós *perdemos* o jogo.=Мы проиграли матч.
# pôr
Vou *pôr* a mesa.=Накрою на стол.
Eu *ponho* açúcar no café.=Я кладу сахар в кофе.
Ela *põe* os óculos.=Она надевает очки.
Ele *pôs* a mala no chão.=Он поставил чемодан на пол.
# vir
Você pode *vir* amanhã?=Можешь прийти завтра?
Eu *venho* de ônibus.=Я приезжаю на автобусе.
Ela *vem* da escola.=Она идёт из школы.
Eles *vieram* à festa.=Они пришли на праздник.
# ir
Vou *ir* a pé.=Пойду пешком.
Eu *vou* ao mercado.=Я иду на рынок.
Ela *vai* à praia.=Она идёт на пляж.
*Vamos* juntos.=Пойдём вместе.
# dar
Vou te *dar* um presente.=Я подарю тебе подарок.
Eu *dou* água ao cachorro.=Я даю собаке воду.
Ela *dá* aulas de inglês.=Она даёт уроки английского.
Ele me *deu* a chave.=Он дал мне ключ.
# dormir
Preciso *dormir*.=Мне нужно поспать.
Eu *durmo* oito horas.=Я сплю восемь часов.
O bebê *dorme*.=Малыш спит.
Você *dormiu* bem?=Ты хорошо спал?
# subir
Vamos *subir* a escada.=Поднимемся по лестнице.
Eu *subo* de elevador.=Я поднимаюсь на лифте.
O gato *sobe* na árvore.=Кот лезет на дерево.
Os preços *subiram*.=Цены выросли.
# fugir
O gato tentou *fugir*.=Кот пытался убежать.
Eu não *fujo* do trabalho.=Я не бегу от работы.
Ele *foge* do cachorro.=Он убегает от собаки.
Os ladrões *fugiram*.=Воры сбежали.
# rir
Ele me faz *rir*.=Он меня смешит.
Eu *rio* muito com você.=Я много смеюсь с тобой.
Por que você *ri*?=Почему ты смеёшься?
Nós *rimos* juntos.=Мы смеёмся вместе.
# cair
Cuidado para não *cair*.=Осторожно, не упади.
Eu *caio* muito na neve.=Я часто падаю на снегу.
A folha *cai* da árvore.=Лист падает с дерева.
O copo *caiu* no chão.=Стакан упал на пол.
# começar
A aula vai *começar*.=Урок сейчас начнётся.
Eu *comecei* um curso.=Я начал курс.
O filme *começou*.=Фильм начался.
Eles *começaram* cedo.=Они начали рано.
# comer
Quero *comer* alguma coisa.=Хочу что-нибудь съесть.
Nós *comemos* peixe.=Мы едим рыбу.
Eu já *comi*.=Я уже поел.
Ele *comeu* o bolo todo.=Он съел весь торт.
# comprar
Preciso *comprar* leite.=Мне нужно купить молоко.
Eu *comprei* um casaco.=Я купил куртку.
Ela *comprou* um carro.=Она купила машину.
Nós *compramos* pão aqui.=Мы покупаем хлеб здесь.
# pagar
Posso *pagar* com cartão?=Можно оплатить картой?
Eu *paguei* a conta.=Я оплатил счёт.
Quem *pagou* o jantar?=Кто заплатил за ужин?
Eles *pagaram* caro.=Они дорого заплатили.
# partir
O navio vai *partir*.=Корабль скоро отплывёт.
Eu *parti* de manhã.=Я уехал утром.
O trem *partiu* cedo.=Поезд ушёл рано.
Eles *partiram* ontem.=Они уехали вчера.
# falar
Posso *falar* com você?=Можно с тобой поговорить?
Eu *falo* um pouco de português.=Я немного говорю по-португальски.
Ela *fala* muito rápido.=Она говорит очень быстро.
Ontem *falei* com a minha mãe.=Вчера я говорил с мамой.
# conseguir
Vou *conseguir*!=У меня получится!
Não *consigo* dormir.=Не могу уснуть.
Ele *conseguiu* um emprego.=Он получил работу.
Nós *conseguimos* chegar.=Нам удалось добраться.
# construir
Querem *construir* uma ponte.=Хотят построить мост.
Eu *construo* uma estante.=Я строю стеллаж.
Ele *constrói* barcos.=Он строит лодки.
Eles *constroem* casas.=Они строят дома.
# destruir
O fogo pode *destruir* tudo.=Огонь может всё уничтожить.
Não *destruo* os livros.=Я не порчу книги.
A chuva *destrói* a estrada.=Дождь разрушает дорогу.
As ondas *destroem* o castelo de areia.=Волны разрушают песочный замок.
# contribuir
Todos podem *contribuir*.=Каждый может внести вклад.
Eu *contribuo* com dez reais.=Я вношу десять реалов.
Ela *contribui* muito para o grupo.=Она многое даёт группе.
Eles *contribuem* todo mês.=Они вносят деньги каждый месяц.
# atribuir
Vão *atribuir* um prêmio.=Присудят премию.
Eu *atribuo* isso à sorte.=Я объясняю это удачей.
Ele *atribui* o erro ao cansaço.=Он объясняет ошибку усталостью.
Eles *atribuem* as tarefas.=Они распределяют задания.
# a chave
Onde está a *chave*?=Где ключ?
Perdi a *chave* do carro.=Я потерял ключ от машины.
Esta *chave* abre o portão.=Этот ключ открывает ворота.
Deixe a *chave* na recepção.=Оставь ключ на стойке.
# a cama
A *cama* é confortável.=Кровать удобная.
Vou para a *cama*.=Иду спать (в кровать).
O gato está debaixo da *cama*.=Кот под кроватью.
Arrumei a *cama*.=Я заправил кровать.
# a janela
Abra a *janela*.=Открой окно.
Quero sentar perto da *janela*.=Хочу сесть у окна.
A *janela* está fechada.=Окно закрыто.
Ele olha pela *janela*.=Он смотрит в окно.
# a porta
Feche a *porta*, por favor.=Закрой дверь, пожалуйста.
Alguém bate à *porta*.=Кто-то стучит в дверь.
A *porta* está aberta.=Дверь открыта.
Espero você na *porta*.=Жду тебя у двери.
# o portão
O *portão* do jardim está aberto.=Садовая калитка открыта.
O embarque é no *portão* três.=Посадка у выхода номер три.
Feche o *portão*.=Закрой ворота.
O cachorro espera no *portão*.=Собака ждёт у ворот.
# o livro
Este *livro* é ótimo.=Эта книга отличная.
Estou lendo um *livro*.=Я читаю книгу.
O *livro* está na estante.=Книга на полке.
Ganhei um *livro* de presente.=Мне подарили книгу.
# a caneta
Tem uma *caneta*?=Есть ручка?
A *caneta* não escreve.=Ручка не пишет.
Assine com esta *caneta*.=Подпиши этой ручкой.
Perdi a minha *caneta* azul.=Я потерял синюю ручку.
# o lápis
Escreva com *lápis*.=Пиши карандашом.
O *lápis* quebrou.=Карандаш сломался.
Preciso de um *lápis*.=Мне нужен карандаш.
A criança desenha com o *lápis*.=Ребёнок рисует карандашом.
# a borracha
Use a *borracha*.=Воспользуйся ластиком.
A *borracha* caiu.=Ластик упал.
Pode me dar a *borracha*?=Дашь ластик?
A minha *borracha* é branca.=Мой ластик белый.
# a folha
Pegue uma *folha* de papel.=Возьми лист бумаги.
A *folha* está em branco.=Лист пустой.
As *folhas* caem no outono.=Осенью листья падают.
Escreva o nome na *folha*.=Напиши имя на листе.
# o bilhete
Comprei o *bilhete* do trem.=Я купил билет на поезд.
Ela deixou um *bilhete* na mesa.=Она оставила записку на столе.
Mostre o *bilhete*, por favor.=Покажите билет, пожалуйста.
Perdi o meu *bilhete*.=Я потерял билет.
# a escola
As crianças estão na *escola*.=Дети в школе.
A *escola* fica perto.=Школа рядом.
Ele vai à *escola* a pé.=Он ходит в школу пешком.
Minha mãe trabalha numa *escola*.=Моя мама работает в школе.
# o escritório
Estou no *escritório*.=Я в офисе.
O *escritório* fecha às seis.=Офис закрывается в шесть.
Ela tem um *escritório* em casa.=У неё дома есть кабинет.
Esqueci o casaco no *escritório*.=Я забыл куртку в офисе.
# a escrivaninha
Os papéis estão na *escrivaninha*.=Бумаги на письменном столе.
Comprei uma *escrivaninha* nova.=Я купил новый письменный стол.
A *escrivaninha* fica perto da janela.=Письменный стол стоит у окна.
Ele estuda na *escrivaninha*.=Он занимается за письменным столом.
# o banho
Vou tomar *banho*.=Пойду помоюсь.
O *banho* quente relaxa.=Горячая ванна расслабляет.
Ela está no *banho*.=Она в душе.
Dou *banho* no cachorro.=Я купаю собаку.
# o chuveiro
O *chuveiro* está quebrado.=Душ сломан.
A água do *chuveiro* está fria.=Вода в душе холодная.
Ele canta no *chuveiro*.=Он поёт в душе.
Desligue o *chuveiro*.=Выключи душ.
# o elevador
O *elevador* não funciona.=Лифт не работает.
Vamos pelo *elevador*.=Поедем на лифте.
Esperei o *elevador*.=Я ждал лифт.
O *elevador* está cheio.=Лифт полный.
# as escadas
Subi pelas *escadas*.=Я поднялся по лестнице.
Cuidado nas *escadas*.=Осторожно на лестнице.
As *escadas* são íngremes.=Лестница крутая.
Ele desceu as *escadas* correndo.=Он сбежал по лестнице.
# o quintal
As crianças brincam no *quintal*.=Дети играют во дворе.
O *quintal* tem uma árvore.=Во дворе есть дерево.
O cachorro dorme no *quintal*.=Собака спит во дворе.
Vamos almoçar no *quintal*.=Пообедаем во дворе.
# a rua
Moro nesta *rua*.=Я живу на этой улице.
A *rua* está vazia.=Улица пустая.
Atravesse a *rua* com cuidado.=Переходи улицу осторожно.
Encontrei um amigo na *rua*.=Я встретил друга на улице.
# a avenida
O hotel fica na *avenida* principal.=Отель на главном проспекте.
A *avenida* é muito larga.=Проспект очень широкий.
Siga pela *avenida*.=Идите по проспекту.
Há muito trânsito na *avenida*.=На проспекте большое движение.
# o avião
O *avião* vai decolar.=Самолёт сейчас взлетит.
Viajamos de *avião*.=Мы летим самолётом.
O *avião* chegou atrasado.=Самолёт прилетел с опозданием.
Nunca andei de *avião*.=Я никогда не летал на самолёте.
# o ônibus
O *ônibus* está lotado.=Автобус переполнен.
Vou de *ônibus*.=Поеду на автобусе.
Qual *ônibus* vai ao centro?=Какой автобус идёт в центр?
Esperamos o *ônibus* no ponto.=Мы ждём автобус на остановке.
# o metrô
O *metrô* é rápido.=Метро быстрое.
Pego o *metrô* todo dia.=Я каждый день езжу на метро.
A estação de *metrô* é ali.=Станция метро вон там.
O *metrô* fecha à meia-noite.=Метро закрывается в полночь.
# o dinheiro
Não tenho *dinheiro*.=У меня нет денег.
Quanto *dinheiro* você precisa?=Сколько денег тебе нужно?
Ele guarda *dinheiro* no banco.=Он хранит деньги в банке.
Paguei em *dinheiro*.=Я заплатил наличными.
# a carne
Não como *carne*.=Я не ем мясо.
A *carne* está no forno.=Мясо в духовке.
Comprei *carne* no mercado.=Я купил мясо на рынке.
Esta *carne* está ótima.=Это мясо отличное.
# o bolo
Ela fez um *bolo* de chocolate.=Она испекла шоколадный торт.
Quer um pedaço de *bolo*?=Хочешь кусок торта?
O *bolo* está no forno.=Пирог в духовке.
As crianças comeram o *bolo*.=Дети съели торт.
# o vinho
Uma taça de *vinho*, por favor.=Бокал вина, пожалуйста.
Este *vinho* é português.=Это вино португальское.
Não bebo *vinho*.=Я не пью вино.
Abrimos uma garrafa de *vinho*.=Мы открыли бутылку вина.
# o leite
Café com *leite*, por favor.=Кофе с молоком, пожалуйста.
O *leite* está gelado.=Молоко ледяное.
O gato bebe *leite*.=Кот пьёт молоко.
Acabou o *leite*.=Молоко закончилось.
# o suéter
Vista um *suéter*.=Надень свитер.
O *suéter* é de lã.=Свитер шерстяной.
Este *suéter* está pequeno.=Этот свитер мал.
Ganhei um *suéter* da minha avó.=Бабушка подарила мне свитер.
# o casaco
Leve um *casaco*.=Возьми куртку.
O meu *casaco* é quente.=Моё пальто тёплое.
Ela tirou o *casaco*.=Она сняла куртку.
Os *casacos* estão no armário.=Куртки в шкафу.
# o guarda-chuva
Leve o *guarda-chuva*.=Возьми зонт.
Esqueci o *guarda-chuva* no ônibus.=Я забыл зонт в автобусе.
O *guarda-chuva* está molhado.=Зонт мокрый.
Posso usar o seu *guarda-chuva*?=Можно взять твой зонт?
# o brinquedo
A criança quer um *brinquedo*.=Ребёнок хочет игрушку.
O *brinquedo* quebrou.=Игрушка сломалась.
Guarde o *brinquedo* na caixa.=Убери игрушку в коробку.
Este é o meu *brinquedo* favorito.=Это моя любимая игрушка.
# o cachorro
O *cachorro* late muito.=Собака много лает.
Passeio com o *cachorro*.=Я гуляю с собакой.
Ela tem dois *cachorros*.=У неё две собаки.
O *cachorro* quer comer.=Собака хочет есть.
# o rato
Tem um *rato* na cozinha!=На кухне мышь!
O gato pegou o *rato*.=Кот поймал мышь.
Ela tem medo de *ratos*.=Она боится мышей.
O *rato* comeu o queijo.=Мышь съела сыр.
# o macaco
O *macaco* come banana.=Обезьяна ест банан.
Vimos um *macaco* na árvore.=Мы увидели обезьяну на дереве.
O *macaco* roubou o meu chapéu.=Обезьяна украла мою шляпу.
Que *macaco* esperto!=Какая хитрая обезьяна!
# a árvore
A *árvore* é muito alta.=Дерево очень высокое.
Sentamos debaixo da *árvore*.=Мы сели под деревом.
Plantei uma *árvore*.=Я посадил дерево.
O pássaro está na *árvore*.=Птица на дереве.
# a flor
Que *flor* bonita!=Какой красивый цветок!
Ela recebeu *flores*.=Ей подарили цветы.
A *flor* está no vaso.=Цветок в вазе.
Comprei *flores* para a minha mãe.=Я купил маме цветы.
# a chuva
A *chuva* começou.=Начался дождь.
Gosto do som da *chuva*.=Мне нравится шум дождя.
Não saia na *chuva*.=Не выходи под дождь.
A *chuva* vai parar logo.=Дождь скоро кончится.
# o frio
Estou com *frio*.=Мне холодно.
Que *frio*!=Как холодно!
Não gosto do *frio*.=Не люблю холод.
Hoje faz muito *frio*.=Сегодня очень холодно.
# o calor
Estou com *calor*.=Мне жарко.
Que *calor* hoje!=Какая сегодня жара!
No Rio faz *calor*.=В Рио жарко.
O *calor* está forte.=Жара сильная.
# a fome
Estou com *fome*.=Я голоден.
Você está com *fome*?=Ты голоден?
O gato mia de *fome*.=Кот мяукает от голода.
Depois do trabalho sinto muita *fome*.=После работы я очень хочу есть.
# o medo
Tenho *medo* do escuro.=Я боюсь темноты.
Não tenha *medo*.=Не бойся.
Ela gritou de *medo*.=Она закричала от страха.
O *medo* passou.=Страх прошёл.
# a febre
A criança está com *febre*.=У ребёнка температура.
Ontem tive *febre*.=Вчера у меня был жар.
A *febre* baixou.=Температура спала.
Ele não foi por causa da *febre*.=Он не пошёл из-за температуры.
# a gripe
Estou com *gripe*.=У меня грипп.
A *gripe* passa em uma semana.=Грипп проходит за неделю.
Tomei a vacina contra a *gripe*.=Я сделал прививку от гриппа.
Ela pegou uma *gripe*.=Она подхватила грипп.
# a criança
A *criança* dorme.=Ребёнок спит.
Há muitas *crianças* no parque.=В парке много детей.
Quando eu era *criança*, morava aqui.=В детстве я жил здесь.
Essa *criança* é muito esperta.=Этот ребёнок очень смышлёный.
# o filho
O meu *filho* tem dez anos.=Моему сыну десять лет.
Eles têm dois *filhos*.=У них двое детей.
Ela busca o *filho* na escola.=Она забирает сына из школы.
O *filho* parece com o pai.=Сын похож на отца.
# o pai
O meu *pai* cozinha bem.=Мой отец хорошо готовит.
Os meus *pais* moram longe.=Мои родители живут далеко.
Vou visitar o meu *pai*.=Я навещу отца.
O *pai* dele é engenheiro.=Его отец инженер.
# a mãe
A minha *mãe* ligou.=Мама звонила.
A *mãe* dela é professora.=Её мать учительница.
Comprei um presente para a minha *mãe*.=Я купил маме подарок.
Pergunte à sua *mãe*.=Спроси у мамы.
# a avó
A minha *avó* faz bolos.=Моя бабушка печёт пироги.
A *avó* conta histórias.=Бабушка рассказывает истории.
No domingo visito a minha *avó*.=В воскресенье я навещаю бабушку.
A *avó* tem oitenta anos.=Бабушке восемьдесят лет.
# o vizinho
O meu *vizinho* é simpático.=Мой сосед приятный.
O *vizinho* faz barulho.=Сосед шумит.
Pedi açúcar ao *vizinho*.=Я попросил у соседа сахар.
Conheço o novo *vizinho*.=Я знаком с новым соседом.
# o amigo
Ele é o meu melhor *amigo*.=Он мой лучший друг.
Vou sair com *amigos*.=Пойду гулять с друзьями.
Ela ligou para um *amigo*.=Она позвонила другу.
Um *amigo* me ajudou.=Друг мне помог.
# a festa
A *festa* começa às oito.=Праздник начинается в восемь.
Você vai à *festa*?=Ты идёшь на вечеринку?
A *festa* foi divertida.=Вечеринка была весёлой.
Vamos organizar uma *festa*.=Давай устроим праздник.
# o aniversário
Feliz *aniversário*!=С днём рождения!
O meu *aniversário* é em maio.=У меня день рождения в мае.
Ela fez um bolo de *aniversário*.=Она испекла праздничный торт.
Esqueci o *aniversário* dele.=Я забыл про его день рождения.
# a reunião
A *reunião* é às nove.=Собрание в девять.
Estou numa *reunião*.=Я на совещании.
A *reunião* foi longa.=Собрание было долгим.
Cancelaram a *reunião*.=Встречу отменили.
# a aula
Tenho *aula* de português.=У меня урок португальского.
A *aula* terminou.=Урок закончился.
Faltei à *aula*.=Я пропустил урок.
As *aulas* começam em março.=Занятия начинаются в марте.
# o exame
O *exame* é amanhã.=Экзамен завтра.
Passei no *exame*.=Я сдал экзамен.
O *exame* foi difícil.=Экзамен был трудным.
Estudo para o *exame*.=Я готовлюсь к экзамену.
# a dificuldade
Tenho *dificuldade* com os verbos.=Мне трудно с глаголами.
Ele fala sem *dificuldade*.=Он говорит без труда.
A maior *dificuldade* é a pronúncia.=Самая большая трудность — произношение.
Superamos todas as *dificuldades*.=Мы преодолели все трудности.
# o necessário
Leve só o *necessário*.=Возьми только необходимое.
Fiz o *necessário*.=Я сделал всё нужное.
Não falta o *necessário*.=Необходимого хватает.
Ela compra apenas o *necessário*.=Она покупает только нужное.
# cansado
Estou muito *cansado*.=Я очень устал.
Ele chegou *cansado* do trabalho.=Он пришёл с работы уставшим.
A viagem foi *cansativa*.=Поездка была утомительной.
O meu pai parece *cansado*.=Отец выглядит уставшим.
# doente
Ele está *doente*.=Он болен.
Fiquei *doente* ontem.=Вчера я заболел.
A menina *doente* não foi à escola.=Больная девочка не пошла в школу.
Quem está *doente* precisa descansar.=Тому, кто болен, нужно отдыхать.
# bonito
Que lugar *bonito*!=Какое красивое место!
A casa é muito *bonita*.=Дом очень красивый.
O seu vestido é *bonito*.=У тебя красивое платье.
Vimos praias *bonitas*.=Мы видели красивые пляжи.
# casado
Ele é *casado*.=Он женат.
Ela é *casada* com um médico.=Она замужем за врачом.
Você é *casado*?=Ты женат?
Eles são *casados* há dez anos.=Они женаты десять лет.
# solteiro
O meu irmão é *solteiro*.=Мой брат холост.
Ele ainda está *solteiro*.=Он всё ещё не женат.
Meu vizinho é *solteiro* e mora sozinho.=Мой сосед холост и живёт один.
Prefiro ficar *solteiro*.=Предпочитаю оставаться холостым.
# atrasado
Desculpe, estou *atrasado*.=Извини, я опаздываю.
O voo está *atrasado*.=Рейс задерживается.
Ele sempre chega *atrasado*.=Он вечно опаздывает.
Acordei *atrasado* hoje.=Сегодня я проспал.
# alto
O prédio é muito *alto*.=Здание очень высокое.
O meu pai é *alto*.=Мой отец высокий.
Não fale tão *alto*.=Не говори так громко.
O preço está *alto*.=Цена высокая.
# baixo
O muro é *baixo*.=Стена низкая.
Ele é *baixo* e magro.=Он невысокий и худой.
Fale *baixo*, o bebê dorme.=Говори тише, малыш спит.
O preço está *baixo*.=Цена низкая.
# longe
A praia fica *longe*.=Пляж далеко.
Moro *longe* do centro.=Я живу далеко от центра.
É *longe* daqui?=Это далеко отсюда?
Não vá muito *longe*.=Не уходи слишком далеко.
# o sul
Moro no *sul* do Brasil.=Я живу на юге Бразилии.
Vamos para o *sul*.=Едем на юг.
No *sul* faz mais frio.=На юге холоднее.
O vento vem do *sul*.=Ветер дует с юга.
# o norte
Ela é do *norte*.=Она с севера.
O rio corre para o *norte*.=Река течёт на север.
No *norte* chove muito.=На севере много дождей.
A bússola aponta para o *norte*.=Компас указывает на север.
# a desculpa
Eu peço *desculpa*.=Я прошу прощения.
Essa *desculpa* é ruim.=Это плохая отговорка.
Ele tem uma boa *desculpa*.=У него хорошее оправдание.
Ela aceita a minha *desculpa*.=Она принимает моё извинение.
# o atraso
Desculpe o *atraso*.=Извините за опоздание.
O *atraso* é grande.=Опоздание большое.
O trem chega com *atraso*.=Поезд прибывает с опозданием.
Eu peço desculpa pelo *atraso*.=Я прошу прощения за опоздание.
# o barulho
Eu ouço um *barulho*.=Я слышу шум.
A rua tem muito *barulho*.=На улице много шума.
Que *barulho* é esse?=Что это за шум?
O cachorro faz *barulho*.=Собака шумит.
# os óculos
Onde estão os meus *óculos*?=Где мои очки?
Ele usa *óculos*.=Он носит очки.
Os *óculos* estão na mesa.=Очки на столе.
Eu quero *óculos* novos.=Я хочу новые очки.
# o folheto
Eu leio o *folheto*.=Я читаю листовку.
O *folheto* é azul.=Листовка голубая.
Ela me dá um *folheto*.=Она даёт мне листовку.
Este *folheto* está velho.=Эта листовка старая.
# a sede
Eu estou com *sede*.=Я хочу пить.
Você tem *sede*?=Ты хочешь пить?
A *sede* é grande no deserto.=В пустыне сильная жажда.
Ele bebe água porque tem *sede*.=Он пьёт воду, потому что хочет пить.
# o pé
Nós vamos a *pé*.=Мы идём пешком.
O meu *pé* dói.=У меня болит нога.
Ele está de *pé*.=Он стоит.
A bola está no meu *pé*.=Мяч у моей ноги.
# às vezes
*Às vezes* eu perco o ônibus.=Иногда я опаздываю на автобус.
Eu leio *às vezes*.=Я иногда читаю.
*Às vezes* faz frio.=Иногда бывает холодно.
Ela sai cedo *às vezes*.=Она иногда выходит рано.
`;
export const SENTENCES=Object.fromEntries(DATA.split('\n# ').slice(1).map(block=>{const [pt,...lines]=block.trim().split('\n');return [pt,lines.map(line=>{const [sentence,ru]=line.split('=');return {sentence,ru};})];}));
