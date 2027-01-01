// Stops a local model server (ComfyUI or llama-server) after a period without work.
// Runs as a detached process, so it still works when the game or script that started the server is gone.
import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';

export const IDLE_MS=(Number(process.env.LIVING_LANGUAGE_IDLE_SECONDS)||600)*1000;

async function getJson(url,headers){
 const response=await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(5000)});
 if(!response.ok)throw Error('HTTP '+response.status);
 return response.json();
}

// busy: work right now. mark: changes whenever a job ran between two checks.
const ACTIVITY={
 async comfy(origin){
  const queue=await getJson(origin+'/queue'),history=await getJson(origin+'/history?max_items=1');
  return {busy:queue.queue_running.length+queue.queue_pending.length>0,mark:Object.keys(history).join()};
 },
 async qwen(origin,keyFile){
  const slots=await getJson(origin+'/slots',{Authorization:'Bearer '+(await readFile(keyFile,'utf8')).trim()});
  return {busy:slots.some(slot=>slot.is_processing),mark:slots.map(slot=>slot.id_task).join()};
 }
};

export async function watch({activity,alive,stop,limit=IDLE_MS,interval=Math.min(30000,limit/4),now=Date.now,sleep=ms=>new Promise(r=>setTimeout(r,ms))}){
 let last=now(),mark;
 while(alive()){
  await sleep(interval);
  try{
   const state=await activity();
   if(state.busy||(mark!==undefined&&state.mark!==mark))last=now();
   mark=state.mark;
  }catch{/* Not answering (still loading or hung) does not count as work. */}
  if(alive()&&now()-last>=limit){stop();return 'stopped';}
 }
 return 'gone';
}

export function watchIdle(kind,pid,origin,keyFile=''){
 spawn(process.execPath,[fileURLToPath(import.meta.url),kind,String(pid),origin,keyFile],{detached:true,stdio:'ignore',windowsHide:true}).unref();
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [kind,pid,origin,keyFile]=process.argv.slice(2);
 const alive=()=>{try{process.kill(Number(pid),0);return true;}catch{return false;}};
 await watch({activity:()=>ACTIVITY[kind](origin,keyFile),alive,stop:()=>{try{process.kill(Number(pid),'SIGTERM');}catch{}}});
}
