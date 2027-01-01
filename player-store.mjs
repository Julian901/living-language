import {readFile,writeFile,mkdir,rename,appendFile,readdir,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=process.env.LIVING_LANGUAGE_DATA_DIR??fileURLToPath(new URL('./data/',import.meta.url));
const valid=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id);
const queues=new Map();
async function serial(id,action){const promise=(queues.get(id)??Promise.resolve()).catch(()=>{}).then(action);queues.set(id,promise);try{return await promise;}finally{if(queues.get(id)===promise)queues.delete(id);}}
async function jsonBody(req,max=8000000){let data='';for await(const chunk of req){data+=chunk;if(data.length>max)throw Error('Слишком большое сохранение');}return JSON.parse(data||'{}');}
// The browser keeps a separate localStorage per origin (port, profile), so the server decides which save is the main one.
async function mainPlayer(){
 let best=null;
 for(const id of await readdir(join(root,'players')).catch(()=>[])){
  if(!valid(id))continue;
  try{const file=join(root,'players',id,'progress.json'),{novel}=JSON.parse(await readFile(file,'utf8'));const rank=[novel?.history?.length??0,(await stat(file)).mtimeMs];
   if(!best||rank[0]>best.rank[0]||rank[0]===best.rank[0]&&rank[1]>best.rank[1])best={id,rank};}catch{}
 }
 const pointer=join(root,'players','current');
 const current=await readFile(pointer,'utf8').then(x=>x.trim(),()=>null);
 if(valid(current))return current;
 if(best)await writeFile(pointer,best.id);
 return best?.id??null;
}
export async function handlePlayerApi(req,res,url){
 if(url.pathname==='/api/player'&&req.method==='GET'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({id:await mainPlayer()}));return true;}
 const player=url.searchParams.get('player');
 if(!url.pathname.startsWith('/api/learning/')&&!(url.pathname==='/api/progress'&&player))return false;
 const send=(value,status=200)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value));};
 try{
  if(!valid(player))throw Error('Неверный профиль игрока');const folder=join(root,'players',player);await mkdir(folder,{recursive:true});
  if(url.pathname==='/api/progress'&&req.method==='GET'){let saved=null;try{saved=JSON.parse(await readFile(join(folder,'progress.json'),'utf8'));}catch{}send(saved);}
  else if(url.pathname==='/api/progress'&&req.method==='POST'){const saved=await jsonBody(req);if(saved.version!==1||!saved.skills||!Array.isArray(saved.seen))throw Error('Неверное сохранение');await serial(player,async()=>{const target=join(folder,'progress.json');await writeFile(target+'.tmp',JSON.stringify(saved));await rename(target+'.tmp',target);await writeFile(join(root,'players','current'),player,{flag:'wx'}).catch(()=>{});});send({saved:true});}
  else if(url.pathname==='/api/learning/history'&&req.method==='GET'){const lines=await readFile(join(folder,'learning-history.jsonl'),'utf8').catch(()=>'');send(lines.split('\n').filter(Boolean).flatMap(x=>{try{const e=JSON.parse(x);return [{...e,at:e.at??e.receivedAt}];}catch{return [];}}));}
  else if(url.pathname==='/api/learning/attempt'&&req.method==='POST'){const event=await jsonBody(req,10000);if(typeof event.answer!=='string'||event.answer.length>300||typeof event.prompt!=='string'||event.prompt.length>500||typeof event.skill!=='string'||typeof event.correct!=='boolean')throw Error('Неверная учебная запись');await serial(player,()=>appendFile(join(folder,'learning-history.jsonl'),JSON.stringify({...event,receivedAt:Date.now()})+'\n'));send({saved:true});}
  else send({error:'Метод недоступен'},405);
 }catch(e){send({error:e.message},400);}return true;
}
