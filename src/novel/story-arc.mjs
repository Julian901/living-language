// Chapter number is one-based for the player. The cap is chosen once per run,
// kept in the save, and cannot be overwritten by a model-generated scene.
export const MIN_STORY_LENGTH=5,MAX_STORY_LENGTH=20,DEFAULT_STORY_LENGTH=10;
// The slider position past the maximum: the story ends when the plot is ready.
export const ENDLESS_LENGTH=21;
// Even an open story has to end, so it never runs longer than this.
export const OPEN_STORY_CAP=30;
export const STORY_LENGTHS=Object.freeze(Array.from({length:ENDLESS_LENGTH-MIN_STORY_LENGTH+1},(_,i)=>MIN_STORY_LENGTH+i));
export const storyLength=value=>STORY_LENGTHS.includes(Number(value))?Number(value):DEFAULT_STORY_LENGTH;
export const newArc=length=>storyLength(length)===ENDLESS_LENGTH?{version:1,total:OPEN_STORY_CAP,open:true}:{version:1,total:storyLength(length)};
// The writer reported that the plot is ready: leave three chapters to finish it.
export function closeArc(arc,chapter,ready){
 if(!ready||!arc.open||arc.closing||chapter<MIN_STORY_LENGTH)return arc;
 return {...arc,closing:true,total:Math.min(arc.total,chapter+3)};
}
export const chapterNumber=novel=>Number.isSafeInteger(novel?.chapter)&&novel.chapter>=0?novel.chapter+1:1;
export function ensureStoryArc(novel,preferred){
 const current=chapterNumber(novel),old=novel.arc?.total,open=novel.arc?.open===true;
 if(!Number.isSafeInteger(old)||old<MIN_STORY_LENGTH||old<current||old>Math.max(open?OPEN_STORY_CAP:MAX_STORY_LENGTH,current+2)){
  // Old endless saves keep their chapter, and get room to settle the ending.
  const arc=newArc(preferred);
  novel.arc={...arc,total:Math.max(arc.total,current+2)};
 }
 return novel.arc;
}
export const finalChapter=novel=>chapterNumber(novel)>=ensureStoryArc(novel).total;
export function arcForTurn(novel,preferred){
 const {total,open,closing}=ensureStoryArc(novel,preferred),chapter=chapterNumber(novel)+1;
 const stage=chapter>=total?'finale':chapter===total-1?'last-choice':chapter>=total-2?'converge':chapter<=2?'setup':'develop';
 return {chapter,total,stage,remaining:Math.max(0,total-chapter),...(open?{open,closing:!!closing}:{})};
}
export const canUseStaticArt=novel=>!!novel?.scene&&(finalChapter(novel)||arcForTurn(novel).stage==='finale');
export function chapterLabel(novel){
 const {total,open}=ensureStoryArc(novel),number=chapterNumber(novel);
 if(open)return (finalChapter(novel)?'Финал · глава ':'Глава ')+number;
 return (finalChapter(novel)?'Финал · ':'Глава ')+number+' из '+total;
}
export function finishStory(novel){
 if(!finalChapter(novel)||novel.phase!=='story'||novel.beat!==novel.scene?.beats?.length-1)throw Error('Сначала дочитай финал.');
 return {...novel,phase:'ended',endingRead:true};
}
