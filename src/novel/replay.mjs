// Finished chapters are kept whole, so they can be played again with the same words, tasks, pictures and music.
import {newArc} from './story-arc.mjs';
export function keepChapter(chapter,novel,scene){
 const {memory,...kept}=scene;
 chapter.replay={scene:structuredClone(kept),chapter:novel.chapter,arc:structuredClone(novel.arc),previousVisualJobId:novel.previousVisualJobId??null,visualJobId:novel.visualJobId??chapter.replay?.visualJobId??null};
}
export function replayNovel(entry,index){
 const chapter=entry.chapters[index],saved=chapter.replay;
 // Chapters saved before replays existed have only their text.
 const scene=saved?structuredClone(saved.scene):{id:chapter.id,title:chapter.title,beats:structuredClone(chapter.beats),background:'station',weather:'clear',mood:chapter.title,tasks:[],choices:[]};
 return {version:1,replayOf:{storyId:entry.id,index},storyId:entry.id,worldId:entry.worldId,setting:entry.setting,musicTheme:entry.musicTheme,
  chapter:saved?.chapter??index,arc:saved?.arc?structuredClone(saved.arc):newArc(),scene:{...scene,storyId:entry.id,storyTitle:entry.title},
  previousVisualJobId:saved?.previousVisualJobId??null,atmosphere:scene.weather,beat:0,phase:'story',completed:0,practiceReplies:[],flags:{},history:[]};
}
export const hasReplays=profile=>!!profile.storyLibrary?.some(entry=>entry.chapters?.some(chapter=>chapter.replay));
// Drops only the replay data; the diary text and the learning progress stay.
export function forgetReplays(profile,active){
 const images=new Set(),keep=new Set(active.flatMap(n=>[n?.visualJobId,n?.previousVisualJobId]).filter(Boolean));
 for(const entry of profile.storyLibrary??[])for(const chapter of entry.chapters??[]){
  for(const id of [chapter.replay?.visualJobId,chapter.replay?.previousVisualJobId])if(id&&!keep.has(id))images.add(id);
  delete chapter.replay;delete chapter.action;
 }
 return {images:[...images],keep:[...keep]};
}
