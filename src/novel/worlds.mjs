export const worlds=[
 ['isles','Острова в небе','Фэнтези','Над облаками дрейфуют города. Твой дом сорвался с якоря.','lush floating islands with waterfalls, white hillside town, golden airship sailing above clouds at sunrise'],
 ['neon','Последний эфир','Киберпанк','В ночном Сан-Паулу пиратское радио передаёт твои мысли.','rainy futuristic Sao Paulo at night, neon coral street market, dense high rises, turquoise lights, elevated train'],
 ['cafe','Кафе у моря','Повседневность','Тебе досталось кафе во Флорианополисе. До открытия один день.','cozy sunlit blue seaside cafe terrace, red flowers, coffee on a table, Brazilian beach and sailboats'],
 ['manor','Дом на утёсе','Детектив','В старом особняке пропал хозяин. За ужином кто-то отвечает его голосом.','gothic manor on a sea cliff in mist, one glowing window, purple twilight, cypress trees'],
 ['orbit','Дальний свет','Космическая фантастика','У колец Сатурна твой корабль ловит сигнал с давно погибшей экспедиции.','white exploration spacecraft flying above immense golden rings of Saturn, starfield, deep space'],
 ['reef','Город под водой','Приключения','У берегов Ресифи из глубины поднялся колокол. Под водой всё ещё звонят.','underwater ancient submerged stone arches, sun rays, huge sea turtle, red coral reef, turquoise water'],
 ['desert','Караван теней','Восточная сказка','Караван везёт на рынок чужие сны. В последнем сундуке лежит твой.','golden domed desert palace in an oasis, small camel caravan on orange sand dunes at sunset'],
 ['snow','Полярная ночь','Мистика','В заснеженном посёлке все часы остановились за минуту до рассвета.','warm wooden cabins among snow covered pines, green aurora borealis over frozen lake'],
 ['pirates','Чёрный парус','Морская авантюра','Команда выбрала тебя капитаном. Карту сокровищ забрал бывший штурман.','majestic black sail pirate galleon in dramatic waves, orange sunset, tropical rocky arch'],
 ['forest','Хранители леса','Сказка','Лес Амазонии заговорил с тобой. Первым делом он попросил спрятать реку.','gigantic enchanted rainforest trees, glowing golden fireflies, hanging vines, emerald jungle river, small canoe'],
 ['jazz','Синяя нота','Нуар','В Рио 1958 года трубач оставил тебе пластинку с записью завтрашнего концерта.','1950s Rio de Janeiro night jazz club interior, golden saxophone, velvet red curtains, moody blue stage lights'],
 ['castle','Пепел короны','Историческая драма','В день коронации тебе поручили доставить письмо, которое меняет наследника.','medieval Portuguese stone castle overlooking terracotta rooftops and valleys, scarlet banners, morning mist']
].map(([id,name,genre,hook,art])=>({id,name,genre,hook,art}));

export const worldById=id=>worlds.find(w=>w.id===id);
// The player's own setting lives in the save (novel.setting), not in the list above.
export const CUSTOM_ID='custom',SETTING_MIN=10,SETTING_MAX=1000;
export function worldOf(novel,id=novel?.worldId){
 if(id!==CUSTOM_ID)return worldById(id);
 const hook=String(novel?.setting??'').trim().slice(0,SETTING_MAX);
 if(hook.length<SETTING_MIN)return undefined;
 return {id,name:'Своя история',genre:'Свой сеттинг',hook,art:'atmospheric storybook scene matching the player setting'};
}
export const isIntro=n=>!n.worldId&&n.chapter===0&&/^arrival(?:-live-v\d+)?$/.test(n.scene.id);
export const isDeparture=n=>['farewell','worlds'].includes(n.phase);
export const preview=w=>w.id===CUSTOM_ID?'/novel/station-storm.png':'/novel/worlds/'+w.id+'.webp';
