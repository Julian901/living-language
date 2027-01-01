import {SOUND_GAIN,SOUND_IDS,SURFACE_SOUNDS} from './sound-catalog.mjs';
// Background music sits well under the effects and rests for a moment between repeats.
// Local tracks are all normalized to -22 LUFS; `gain` evens out the one that is streamed.
export const MUSIC={
 // Streamed by link on purpose: the track is copyrighted and must not be committed to the repository.
 between:{url:'https://vgmtreasurechest.com/soundtracks/spore-2008/qdvqspwn/01.%20Main%20Menu.mp3',gain:.81},
 rains:'between-rains',
};
// Effects and ambience share one bus and stay a little under the music.
const EFFECTS_LEVEL=.65,MUSIC_LEVEL=.34,MUSIC_PAUSE=180000,FADE_STEPS=24,FADE_STEP=100;
export class SoundBank{
 constructor(){this.context=null;this.buffers=new Map();this.loops=new Map();this.volume=.45;this.muted=false;this.events=[];this.epoch=0;this.resting=new Map();}
 beginBeat(){this.epoch++;}
 async prepare(ids){await Promise.all([...new Set(ids)].map(id=>this.buffer(id)));}
 async unlock(){if(!this.context){this.context=new AudioContext();this.master=this.context.createGain();this.master.gain.value=this.muted?0:this.volume*EFFECTS_LEVEL;this.master.connect(this.context.destination);}await this.context.resume();}
 async buffer(id){if(!this.context)return null;if(!this.buffers.has(id))this.buffers.set(id,fetch(`/audio/${id}.wav`).then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer();}).then(b=>this.context.decodeAudioData(b)).catch(()=>null));return this.buffers.get(id);}
 async play(id,{loop=false,gain=SOUND_GAIN[id]??.6}={}){if(!this.context||!SOUND_IDS.includes(id))return;const epoch=this.epoch,buffer=await this.buffer(id);if(!buffer||!loop&&epoch!==this.epoch||loop&&(this.loops.has(id)||(id==='rain'?!this.rain:this.bed!==id)))return;const source=this.context.createBufferSource(),level=this.context.createGain();source.buffer=buffer;source.loop=loop;if(loop&&id==='rain')gain=this.rain;level.gain.value=loop?0:gain;source.connect(level);if(loop){const filter=this.context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=4500;level.connect(filter);filter.connect(this.master);level.gain.setTargetAtTime(gain,this.context.currentTime,1.2);}else level.connect(this.master);source.start();if(loop)this.loops.set(id,{source,level});this.events.push({id,at:Date.now()});this.events=this.events.slice(-30);document.body.dataset.sound=JSON.stringify(this.events);return source;}
 stop(id){const item=this.loops.get(id);if(item){item.level.gain.setTargetAtTime(0,this.context.currentTime,.3);setTimeout(()=>{try{item.source.stop();}catch{}},1200);this.loops.delete(id);}}
 // The wanted rain level is remembered: the sound may finish loading after the scene has already changed.
 weather(value){this.rain=value==='rain'?.22:value==='drizzle'?.10:0;if(!this.rain)this.stop('rain');else if(this.loops.has('rain'))this.loops.get('rain').level.gain.setTargetAtTime(this.rain,this.context.currentTime,.5);else this.play('rain',{loop:true});}
 ambience(id){if(this.bed===id)return;if(this.bed)this.stop(this.bed);this.bed=id;if(id)this.play(id,{loop:true});}
 // A track that has just sounded rests before it is heard again, even after a short detour to another mood.
 music(track){
  const url=!track?null:typeof track==='string'?`/music/${track}.mp3`:track.url;
  if(this.track===url)return;this.track=url;clearTimeout(this.rest);
  const old=this.player;this.player=null;
  if(old){if(old.element.currentTime>20&&!old.element.ended)this.resting.set(old.url,Date.now()+MUSIC_PAUSE);this.fade(old,0,()=>old.element.pause());}
  if(!url)return;
  const element=new Audio(url),player=this.player={element,url,gain:track.gain??1,level:0};
  element.volume=0;element.onended=()=>{this.resting.set(url,Date.now()+MUSIC_PAUSE);this.start(player);};
  this.start(player);
 }
 start(player){
  const wait=(this.resting.get(player.url)??0)-Date.now();player.waiting=wait>0;
  const begin=()=>{if(this.player!==player)return;player.waiting=false;player.level=0;this.apply(player);void player.element.play().catch(()=>{});this.fade(player,1);};
  if(player.waiting)this.rest=setTimeout(begin,wait);else begin();
 }
 // Tracks cross-fade, so a change of mood never cuts the previous one off.
 fade(player,target,done){clearInterval(player.timer);const step=(target-player.level)/FADE_STEPS;let left=FADE_STEPS;player.timer=setInterval(()=>{player.level=--left?player.level+step:target;this.apply(player);if(!left){clearInterval(player.timer);done?.();}},FADE_STEP);}
 apply(player){player.element.volume=Math.max(0,Math.min(1,this.muted?0:this.volume*MUSIC_LEVEL*player.gain*player.level));}
 hidden(value){const element=this.player?.element;if(!element||element.ended||this.player.waiting)return;if(value)element.pause();else void element.play().catch(()=>{});}
 setVolume(v){this.volume=Math.max(0,Math.min(1,v));if(this.player)this.apply(this.player);if(this.master)this.master.gain.setTargetAtTime(this.muted?0:this.volume*EFFECTS_LEVEL,this.context.currentTime,.08);}
 footsteps(surface='concrete'){return this.play(SURFACE_SOUNDS[surface]??'steps');}
 toggle(){this.muted=!this.muted;this.setVolume(this.volume);return this.muted;}
}
