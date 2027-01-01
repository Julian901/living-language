// Which track plays: the story world picks the palette, the scene (or a turning-point beat) picks the mood.
// The same story keeps the same track for a mood, so music changes only when the mood does.
export const MOODS=['calm','joy','romance','mystery','dread','action','sad','wonder','hope','epic'];
export const THEMES=['fantasy','knight','cyber','space','seaside','ocean','jazz','modern','gothic','desert'];
const BASE={
 calm:['fantasy'],joy:['late-night'],romance:['city-of-light'],mystery:['mystery-dark'],dread:['burning','underwater'],
 action:['marrakech'],sad:['autumn','new-dream'],wonder:['flower-fields'],hope:['flower-fields','new-dream'],
 // Reserved for finales and the few moments that should give goosebumps.
 epic:['divine','eternal-flame','strength'],
};
const PALETTES={
 fantasy:{joy:['into-the-wild']},
 knight:{calm:['knight'],joy:['into-the-wild'],wonder:['into-the-wild','flower-fields']},
 cyber:{calm:['scifi','code-unknown','vice-city'],joy:['house','vice-city'],mystery:['code-unknown','dramatic-hiphop'],action:['hiphop','dramatic-hiphop','city-violin'],wonder:['vice-city']},
 space:{calm:['deep-space','space-dream'],joy:['scifi'],mystery:['deep-space','mystery-dark'],action:['code-unknown'],sad:['new-dream'],wonder:['discoveries'],hope:['discoveries']},
 seaside:{calm:['italian','luxury','cafe','lounge'],joy:['bossa','house','bebop'],romance:['city-of-light','italian']},
 ocean:{calm:['space-dream','flower-fields'],mystery:['underwater','mystery-dark']},
 jazz:{calm:['jazz-cafe','jazz-ballad','vinyl','bourbon','brass'],joy:['late-night','bebop','midnight-club','bossa'],romance:['jazz-ballad','city-of-light'],mystery:['bourbon','mystery-dark'],action:['midnight-club','marrakech']},
 modern:{calm:['vice-city','vinyl','city-of-light'],joy:['house','bossa'],mystery:['dramatic-hiphop','marrakech'],action:['city-violin','hiphop','dramatic-hiphop']},
 gothic:{calm:['mystery-dark','deep-space']},
 desert:{calm:['desert-mirage','desert-breath'],joy:['concert-egyptien'],romance:['desert-mirage'],mystery:['desert-voices','desert-mirage'],action:['moroccan-style','marrakech'],wonder:['desert-mirage','desert-voices']},
};
const WORLD_THEMES={isles:'fantasy',neon:'cyber',cafe:'seaside',manor:'jazz',orbit:'space',reef:'ocean',desert:'desert',snow:'gothic',pirates:'knight',forest:'knight',jazz:'jazz',castle:'knight'};
// Custom stories: the writer names the theme; the description is the fallback.
const GUESSES=[[/пустын|бархан|оазис|пирамид|египет/i,'desert'],[/кибер|неон|робот|андроид|хакер|будущ/i,'cyber'],[/космос|космич|планет|звездол|орбит|галакт/i,'space'],[/рыцар|замок|замк|корол|лес|караван|пират|викинг|меч/i,'knight'],[/нуар|детектив|джаз|расследов/i,'jazz'],[/подводн|океан|глубин/i,'ocean'],[/кафе|море|пляж|деревн|пекарн/i,'seaside'],[/город|париж|машин|гонк|улиц|офис|клуб|современ/i,'modern'],[/призрак|вампир|ужас|кладбищ|мистик|проклят/i,'gothic']];
export function themeOf(novel){
 return WORLD_THEMES[novel.worldId]??novel.musicTheme??novel.scene?.theme??GUESSES.find(([pattern])=>pattern.test(novel.setting??''))?.[1]??'fantasy';
}
export function moodOf(novel){
 const scene=novel.scene,beats=scene?.beats??[];
 const index=novel.phase==='story'?novel.beat:beats.length-1;
 const turn=beats.slice(0,index+1).reverse().find(beat=>MOODS.includes(beat.music))?.music;
 return turn??(MOODS.includes(scene?.music)?scene.music:'calm');
}
export function trackFor(novel){
 const theme=themeOf(novel),mood=moodOf(novel),list=PALETTES[theme]?.[mood]??BASE[mood];
 const seed=[...String(novel.storyId??'')+theme].reduce((sum,c)=>(sum*31+c.charCodeAt(0))>>>0,7);
 return list[seed%list.length];
}
