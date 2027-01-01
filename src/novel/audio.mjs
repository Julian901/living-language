import {SOUND_GAIN,SOUND_IDS,SURFACE_SOUNDS} from './sound-catalog.mjs';
// Background music sits well under the effects and rests for a moment between repeats.
export const MUSIC={
 // Streamed by link on purpose: the track is copyrighted and must not be committed to the repository.
 between:'https://vgmtreasurechest.com/soundtracks/spore-2008/qdvqspwn/01.%20Main%20Menu.mp3',
 rains:'/music/between-rains.mp3',
};
const MUSIC_LEVEL=.3,MUSIC_PAUSE=4000;
export class SoundBank{
 constructor(){this.context=null;this.buffers=new Map();this.loops=new Map();this.volume=.45;this.muted=false;this.events=[];this.epoch=0;}
 beginBeat(){this.epoch++;}
 async prepare(ids){await Promise.all([...new Set(ids)].map(id=>this.buffer(id)));}
 async unlock(){if(!this.context){this.context=new AudioContext();this.master=this.context.createGain();this.master.gain.value=this.muted?0:this.volume;this.master.connect(this.context.destination);}await this.context.resume();}
 async buffer(id){if(!this.context)return null;if(!this.buffers.has(id))this.buffers.set(id,fetch(`/audio/${id}.wav`).then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer();}).then(b=>this.context.decodeAudioData(b)).catch(()=>null));return this.buffers.get(id);}
 async play(id,{loop=false,gain=SOUND_GAIN[id]??.6}={}){if(!this.context||!SOUND_IDS.includes(id))return;const epoch=this.epoch,buffer=await this.buffer(id);if(!buffer||!loop&&epoch!==this.epoch||loop&&(this.loops.has(id)||id!=='rain'&&this.bed!==id))return;const source=this.context.createBufferSource(),level=this.context.createGain();source.buffer=buffer;source.loop=loop;level.gain.value=loop?0:gain;source.connect(level);if(loop){const filter=this.context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=4500;level.connect(filter);filter.connect(this.master);level.gain.setTargetAtTime(gain,this.context.currentTime,1.2);}else level.connect(this.master);source.start();if(loop)this.loops.set(id,{source,level});this.events.push({id,at:Date.now()});this.events=this.events.slice(-30);document.body.dataset.sound=JSON.stringify(this.events);return source;}
 stop(id){const item=this.loops.get(id);if(item){item.level.gain.setTargetAtTime(0,this.context.currentTime,.3);setTimeout(()=>{try{item.source.stop();}catch{}},1200);this.loops.delete(id);}}
 weather(value){if(!['rain','drizzle'].includes(value))this.stop('rain');else if(this.loops.has('rain'))this.loops.get('rain').level.gain.setTargetAtTime(value==='drizzle'?.10:.22,this.context.currentTime,.5);else this.play('rain',{loop:true,gain:value==='drizzle'?.10:.22});}
 ambience(id){if(this.bed===id)return;if(this.bed)this.stop(this.bed);this.bed=id;if(id)this.play(id,{loop:true});}
 music(url){if(this.track===url)return;this.track=url;const old=this.player;this.player=null;clearTimeout(this.rest);old?.pause();if(!url)return;const player=this.player=new Audio(url);player.volume=this.musicVolume();player.onended=()=>{this.rest=setTimeout(()=>{if(this.player===player)void player.play().catch(()=>{});},MUSIC_PAUSE);};void player.play().catch(()=>{});}
 musicVolume(){return this.muted?0:this.volume*MUSIC_LEVEL;}
 hidden(value){if(!this.player||this.player.ended)return;if(value)this.player.pause();else void this.player.play().catch(()=>{});}
 setVolume(v){this.volume=Math.max(0,Math.min(1,v));if(this.player)this.player.volume=this.musicVolume();if(this.master)this.master.gain.setTargetAtTime(this.muted?0:this.volume,this.context.currentTime,.08);}
 footsteps(surface='concrete'){return this.play(SURFACE_SOUNDS[surface]??'steps');}
 toggle(){this.muted=!this.muted;this.setVolume(this.volume);return this.muted;}
}
