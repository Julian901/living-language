import {startQwen,qwenReady,qwenInstalled,localCharacters} from './qwen.mjs';
import {handleCurriculumImportApi} from './curriculum-import-api.mjs';
import {handlePlayerApi} from './player-store.mjs';
import {handleGenerationApi} from './generation-router.mjs';
import {handleVisualApi} from './scene-media.mjs';
import {handleNovelApi} from './novel-api.mjs';
import {handleSetupApi,ensureGenerator} from './setup-api.mjs';
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';import {fileURLToPath,pathToFileURL} from 'node:url';import {resolve,sep} from 'node:path';
import http from 'node:http';
const dir=process.env.LIVING_LANGUAGE_DATA_DIR?pathToFileURL(resolve(process.env.LIVING_LANGUAGE_DATA_DIR)+sep):new URL('./data/',import.meta.url);
export async function readData(name,fallback){if(!['progress.json','episodes.json'].includes(name))throw Error('Unknown file');try{return JSON.parse(await readFile(new URL(name,dir),'utf8'));}catch{return fallback;}}
let queue=Promise.resolve();export function writeData(name,value){if(!['progress.json','episodes.json'].includes(name))return Promise.reject(Error('Unknown file'));const write=async()=>{await mkdir(dir,{recursive:true});const target=new URL(name,dir),tmp=fileURLToPath(target)+'.tmp';await writeFile(tmp,JSON.stringify(value,null,2));await rename(tmp,target);};queue=queue.then(write,write);return queue;}
export function createGameServer(){const root=resolve(fileURLToPath(new URL('./dist/',import.meta.url)));const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.tmx':'application/xml','.tsx':'application/xml','.webp':'image/webp','.png':'image/png','.ttf':'font/ttf','.wav':'audio/wav','.jpg':'image/jpeg','.svg':'image/svg+xml','.zip':'application/zip','.ogg':'audio/ogg','.mp3':'audio/mpeg','.mp4':'video/mp4','.mjs':'text/javascript; charset=utf-8','.wasm':'application/wasm'};return http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://127.0.0.1');if(req.headers.origin&&!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.origin)){res.writeHead(403);return res.end();}
 if(url.pathname==='/api/qwen/status'&&req.method==='GET'){
  res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});
  return res.end(JSON.stringify({ready:qwenInstalled()||await qwenReady(),characters:true}));
 }
 if(url.pathname==='/api/qwen/characters'&&req.method==='POST'){
  if(!/^application\/json/i.test(req.headers['content-type']??'')){res.writeHead(415);return res.end();}
  let body='';for await(const chunk of req){body+=chunk;if(body.length>60000)throw Error('Too large');}
  try{const characters=await localCharacters(JSON.parse(body));res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});return res.end(JSON.stringify({characters}));}
  catch{res.writeHead(503,{'Content-Type':'application/json'});return res.end('{"error":"Qwen недоступен"}');}
 }
 if(await handleSetupApi(req,res,url))return;
 if(await handleCurriculumImportApi(req,res,url))return;if(await handlePlayerApi(req,res,url))return;if(await handleGenerationApi(req,res,url))return;
 if(await handleVisualApi(req,res,url))return;if(await handleNovelApi(req,res,url))return;
 if(url.pathname.startsWith('/api/')){res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');if(url.pathname==='/api/episodes'&&req.method==='GET')return res.end(JSON.stringify(await readData('episodes.json',[])));if(url.pathname==='/api/progress'&&req.method==='GET')return res.end(JSON.stringify(await readData('progress.json',null)));if(url.pathname==='/api/progress'&&req.method==='POST'){let body='';for await(const chunk of req){body+=chunk;if(body.length>150000)throw Error('Too large');}const p=JSON.parse(body);if(p?.version!==1||!p.skills||!Array.isArray(p.seen))throw Error('Invalid profile');await writeData('progress.json',p);return res.end('{"saved":true}');}res.writeHead(404);return res.end('{}');}
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}const path=resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));if(!path.startsWith(root+sep)){res.writeHead(403);return res.end();}const ext=path.slice(path.lastIndexOf('.'));res.setHeader('Content-Type',mime[ext]||'application/octet-stream');res.setHeader('Cache-Control','no-cache');const content=await readFile(path);res.end(req.method==='HEAD'?undefined:content);
 }catch(error){res.writeHead(error.code==='ENOENT'?404:400);res.end('Unable to serve this request');}});}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){void startQwen();void ensureGenerator().catch(error=>console.warn(error.message));const port=Number(process.env.PORT)||4173;createGameServer().listen(port,'127.0.0.1',()=>console.log(`Living Language · Visual Novel: http://127.0.0.1:${port}/`));}

