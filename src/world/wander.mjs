// Pure route planning shared by the live NPCs and navigation tests.
// A step is a native RPGJS tile move; the physics engine still owns collisions.
export const directions=[{dx:0,dy:-1,move:'tileUp'},{dx:1,dy:0,move:'tileRight'},{dx:0,dy:1,move:'tileDown'},{dx:-1,dy:0,move:'tileLeft'}];
export function openCell(scene,x,y){return x>=0&&y>=0&&x<scene.columns&&y<scene.rows&&scene.walkable[y*scene.columns+x]===true;}
export function planWander(scene,actor,position,random=Math.random,previous){
 const size=scene.tileSize,x=Math.floor(position.x/size),y=Math.floor(position.y/size),[left,top,right,bottom]=actor.zone;
 let options=directions.filter(d=>x+d.dx>=left&&x+d.dx<right&&y+d.dy>=top&&y+d.dy<bottom&&openCell(scene,x+d.dx,y+d.dy));
 // If a body was displaced outside its area, take a safe step toward its area.
 if(!options.length)options=directions.filter(d=>openCell(scene,x+d.dx,y+d.dy));
 if(!options.length)return null;
 const forward=options.filter(d=>!previous||d.dx!==-previous.dx||d.dy!==-previous.dy);if(forward.length&&random()<.76)options=forward;
 const d=options[Math.floor(random()*options.length)%options.length];let count=1;
 if(random()<.45){const nx=x+d.dx*2,ny=y+d.dy*2;if(nx>=left&&nx<right&&ny>=top&&ny<bottom&&openCell(scene,nx,ny))count=2;}
 return {...d,count,target:{x:(x+d.dx*count)*size+12,y:(y+d.dy*count)*size+12}};
}
