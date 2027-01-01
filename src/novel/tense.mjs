// Names the tense of a Portuguese reference answer, so that a task never leaves it to guesswork.
const set=s=>new Set(s.split(/\s+/));
const PRESENT=set(`sou é somos são estou está estamos estão tenho tem temos têm vou vai vamos vão venho vem vimos vêm
 faço faz fazemos fazem digo diz dizemos dizem trago traz trazemos trazem sei sabe sabemos sabem posso pode podemos podem
 quero quer queremos querem ponho põe pomos põem vejo vê vemos veem leio lê lemos leem perco perde perdemos perdem
 peço pede pedimos pedem ouço ouve ouvimos ouvem durmo dorme dormimos dormem subo sobe subimos sobem fujo foge fugimos fogem
 rimos riem saio sai saímos saem caio cai caímos caem venho dou dá damos dão falo fala falamos falam moro mora moramos moram
 trabalho trabalha trabalhamos trabalham estudo estuda estudamos estudam gosto gosta gostam precisa preciso precisam prefiro
 custa custam fica fico ficam chove começa começam chega chegamos bebo bebe bebemos como come comemos comem corre late
 canta brincam fecha abre usa usam uso serve funciona falta faltam há atrasa parece espero espera esperamos
 chama chamo encontra encontramos comporta lava levanto lembro deitamos sento sinto sente entendo conheço consigo
 ajudo possuo liga leva aponta relaxa folheia distribuo distribui distribuímos distribuem construo constrói construímos constroem
 atribuo atribui atribuímos atribuem constituo constitui constituímos constituem contribuo contribui contribuímos contribuem
 queixa explica dura descanso tomo volto passa olha bate escreve mia busca cozinha conta guarda visito compra corta ri rio
 destruo destrói destruímos destroem retribuo retribui retribuímos retribuem substituo substitui substituímos substituem`);
const PERFECT=set(`fui foi fomos foram estive esteve estivemos estiveram tive teve tivemos tiveram
 fiz fez fizemos fizeram disse dissemos disseram trouxe trouxemos trouxeram quis quisemos quiseram vi viu viram vim veio viemos vieram
 dei deu demos deram soube soubemos souberam pus pôs pusemos puseram pude pôde pudemos puderam caí caiu caíram saí saiu saíram
 falei comi abri comecei fiquei paguei comprei dormi parti nasci consegui perdi pedi ouvi escrevi esqueci terminei encontrei
 arrumei perguntei reservei plantei passei andei acordei faltei morei tomei pego senti subi voltei li ganhei esperei chegamos almoçamos vesti leu`);
const IMPERFECT=set('era eram éramos tinha tinham estava estavam ia iam');
const IMPERATIVE=set(`abra assine atravesse deixe desculpe desenha desligue diga escreva fale feche fique guarde leve ligue mostre
 pegue pergunte siga sente-se pare use coloque venha seja tenha faça vá lave vista saia`);
const NAMES={
 past:'прошедшее · Pretérito Perfeito',imperfect:'прошедшее · Pretérito Imperfeito',present:'настоящее · Presente do Indicativo',
 near:'будущее · Futuro (ir + infinitivo)',future:'будущее · Futuro do Presente',imperative:'повелительное · Imperativo'};
const AMBIGUOUS=set(`chegamos almoçamos abrimos partimos saímos caímos pedimos ouvimos dormimos subimos jantamos compramos conseguimos
 vimos viajamos sentamos encontramos ficamos superamos falamos`);
const infinitive=w=>/(ar|er|ir|ôr)(-se)?$/.test(w??'')&&!['lugar','mar','jantar','mulher','qualquer'].includes(w);
// These are nouns after an article or a preposition.
const NOUNS=set('trabalho conta passeio cozinha busca guarda');
const DETERMINER=set('o a os as um uma do da de no na ao pelo com meu seu minha sua deu');
const SUBJECT=set('eu não já me nós também');

export function tenseLabel(sentence,ru='',focus=''){
 const words=String(sentence??'').toLocaleLowerCase('pt-BR').match(/\p{L}+(-\p{L}+)*/gu)??[];
 const past=/(^|\s)(вчера|прошл\S+)|[а-яё](ал|ял|ил|ел|ул|ыл|ла|ли|лся|лась|лись)(?![а-яё])/i.test(ru);
 const found=[];
 for(let i=0;i<words.length;i++){
  const w=words[i];let key;
  let next=i+1;while(['não','me','se','te','nos','já'].includes(words[next]))next++;
  if(['vou','vai','vamos','vão'].includes(w)&&infinitive(words[next])){key='near';i=next;}
  // «Como» and «rio» are verbs only next to their subject.
  else if((w==='como'||w==='rio')&&!(i===0?w==='como'&&words.length<3:SUBJECT.has(words[i-1])))continue;
  else if(NOUNS.has(w)&&DETERMINER.has(words[i-1]))continue;
  else if(w==='vista'&&i>0)continue;
  else if(w==='acordo'&&words[i-1]==='eu')key='present';
  else if(AMBIGUOUS.has(w))key=past?'past':'present';
  else if(PERFECT.has(w))key='past';
  else if(IMPERFECT.has(w)||/\p{L}{2,}(ava|avam)$/u.test(w)&&!['palavra','brava'].includes(w))key='imperfect';
  else if(IMPERATIVE.has(w)&&!['que','talvez'].includes(words[i-1]))key='imperative';
  else if(PRESENT.has(w))key='present';
  else if(/\p{L}{2,}(ou|iu|eu|ei|aram|eram|iram)$/u.test(w)&&!['estou','eram','meu','seu','museu','europeu','sei','lei','rei'].includes(w))key='past';
  else if(/\p{L}{2,}(ará|erá|irá|arão|erão|irão)$/u.test(w)&&!['verão'].includes(w))key='future';
  else continue;
  if(focus&&w===focus.toLocaleLowerCase('pt-BR'))return NAMES[key];
  if(!found.includes(key))found.push(key);
 }
 return found.map(key=>NAMES[key]).join(' + ');
}
