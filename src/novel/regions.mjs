// Include the complete muzzle, chin and collar. A seam through the mouth or
// cloak fastening cannot be repaired by blur when the model shifts a contour.
export const STATION_FACE=[[.713,.278],[.744,.251],[.798,.251],[.842,.284],[.868,.348],[.869,.439],[.859,.493],[.817,.533],[.769,.533],[.725,.496],[.708,.425],[.704,.348]];
// Both the old and new paw silhouettes must fit, with padding around the fist.
export const STATION_PAW=[[.646,.422],[.685,.418],[.729,.459],[.775,.49],[.805,.568],[.802,.7],[.687,.7],[.68,.602],[.653,.539]];
export const STATION_DOOR=[[.012,.333],[.033,.293],[.066,.27],[.105,.281],[.143,.33],[.145,.655],[.011,.696]];
export function regionsFor(type){return type==='door'?[STATION_DOOR]:type==='gesture'?[STATION_FACE,STATION_PAW]:[STATION_FACE];}
export function validateRegions(regions){
 if(!Array.isArray(regions)||regions.length<1||regions.length>4)throw Error('Нужна явная маска области изменений');
 let total=0;const result=regions.map(poly=>{
  if(!Array.isArray(poly)||poly.length<3||poly.length>16||poly.some(p=>!Array.isArray(p)||p.length!==2||p.some(n=>!Number.isFinite(n)||n<0||n>1)))throw Error('Неверная маска');
  let area=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];area+=a[0]*b[1]-b[0]*a[1];}area=Math.abs(area)/2;if(area<.0001||area>.35)throw Error('Маска должна выделять локальную область');total+=area;return poly.map(p=>[...p]);
 });if(total>.4)throw Error('Маска слишком большая для точечной правки');return result;
}

export const STATION_PATCHES=Object.freeze({'station-door-open':{file:'station-canonical-open.png',blend:'reference'},'station-door-closed':{file:'station-canonical-closed.png',blend:'reference'},'station-nox-shout':{file:'station-nox-shout.png',blend:'generated'},'station-nox-radio':{file:'station-nox-radio.png',blend:'generated'}});
