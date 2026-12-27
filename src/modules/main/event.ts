import { Move, type EventDefinition } from '@rpgjs/server';
import scene from '../../world/scene.json';
import {planWander} from '../../world/wander.mjs';
import {registerActor,unregisterActor,isTalking} from '../../world/runtime';
const value=(v:any)=>typeof v==='function'?v():v;
export function resident(actor:typeof scene.actors[number]):EventDefinition{
 return {
  onInit(){
   const self=this;this.setGraphic(actor.id);this.setHitbox(24,20);this.speed=actor.learn?1.25:1.65;registerActor(actor.id,this);
   let previous:any,timer:ReturnType<typeof setTimeout>|undefined,disposed=false;
   const dispose=()=>{disposed=true;if(timer)clearTimeout(timer);unregisterActor(actor.id,self);};
   // RPGJS destroys the body when changing maps; the next scheduled tick exits.
   const stroll=async()=>{
    if(disposed)return;const map=self.getCurrentMap();if(!map?.getBody?.(self.id)){dispose();return;}
    const here={x:Number(value(self.x)),y:Number(value(self.y))};
    const approached=map.getPlayers().some(p=>Math.hypot(Number(value(p.x))-here.x,Number(value(p.y))-here.y)<78);
    if(!isTalking(actor.id)&&!approached){
     const step=planWander(scene,actor,here,Math.random,previous);
     if(step){previous=step;try{await self.moveRoutes([Move[step.move](step.count)],{stuckTimeout:450,onStuck:()=>false});}catch{/* A removed event ends its current route. */}}
    }
    if(!disposed)timer=setTimeout(stroll,(actor.learn?900:450)+Math.random()*(actor.learn?2300:1700));
   };
   timer=setTimeout(stroll,250+Math.random()*2100);
   (self as any)._destroy$?.subscribe?.(dispose);
  },
  onAction(){if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('ll:npc',{detail:actor.id}));}
 };
}
