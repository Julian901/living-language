// Standalone interaction bridge. No browser event changes mastery or game data.
const actors=new Map<string,any>();
let talking:string|null=null;
export function registerActor(id:string,event:any){actors.set(id,event);}
export function unregisterActor(id:string,event:any){if(actors.get(id)===event)actors.delete(id);}
export function isTalking(id:string){return talking===id;}
export function focusConversation(id:string|null){
 talking=id;
 if(id)actors.get(id)?.breakRoutes(true);
}
