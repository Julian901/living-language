// Local stdio MCP adapter, explicitly pinned to the legacy 2025-11-25 protocol.
// stdout is exclusively JSON-RPC; content is data and can never execute code.
import readline from 'node:readline';
import {readData,writeData} from '../server.mjs';
import {validateEpisode,freshState} from '../src/learning.js';
const definitions=[
 {name:'get_learning_profile',description:'Read local progress, due skills and preferences. Never infer mastery from hover labels.',inputSchema:{type:'object',properties:{},additionalProperties:false}},
 {name:'list_episodes',description:'Read proposed episodes. Learner must accept each episode inside the game.',inputSchema:{type:'object',properties:{},additionalProperties:false}},
 {name:'propose_episode',description:'Queue a short Brazilian Portuguese episode. Use existing vocabulary, at most two skills; no code, URLs or HTML. Does not change mastery or activate the episode.',inputSchema:{type:'object',properties:{episode:{type:'object',properties:{id:{type:'string',pattern:'^[-a-z0-9]{1,60}$'},title:{type:'string',maxLength:120},npc:{enum:['marina','joao','bia']},skills:{type:'array',minItems:1,maxItems:2,items:{enum:['aqui','ai','comigo','quero','juntos']}},tasks:{type:'array',minItems:1,maxItems:5,items:{type:'object',properties:{skill:{enum:['aqui','ai','comigo','quero','juntos']},prompt:{type:'string'},answers:{type:'array',items:{type:'string'}},hint:{type:'string'},explanation:{type:'string'}},required:['skill','prompt','answers','hint','explanation'],additionalProperties:false}}},required:['id','title','npc','skills','tasks'],additionalProperties:false}},required:['episode'],additionalProperties:false}}
];
let initialized=false;
async function handle(m){if(m.method==='notifications/initialized'){initialized=true;return;}if(m.id===undefined)return;let result;
 if(m.method==='initialize'){result={protocolVersion:'2025-11-25',capabilities:{tools:{}},serverInfo:{name:'living-language',version:'0.1.0'}};}
 else if(m.method==='ping')result={};
 else if(!initialized)throw Object.assign(Error('Initialize first'),{code:-32000});
 else if(m.method==='tools/list')result={tools:definitions};
 else if(m.method==='tools/call'){
  let value;try{const name=m.params?.name,args=m.params?.arguments||{};
   if(name==='get_learning_profile')value=await readData('progress.json',freshState());
   else if(name==='list_episodes')value=await readData('episodes.json',[]);
   else if(name==='propose_episode'){const e=validateEpisode(args.episode),list=await readData('episodes.json',[]);if(list.some(x=>x.id===e.id))throw Error('Episode id already exists');if(list.length>=50)throw Error('Inbox limit reached');list.push(e);await writeData('episodes.json',list);value={queued:true,id:e.id,requiresLearnerAcceptance:true};}
   else throw Error('Unknown tool');result={content:[{type:'text',text:JSON.stringify(value)}]};
  }catch(e){result={isError:true,content:[{type:'text',text:e.message}]};}
 }else throw Object.assign(Error('Method not found'),{code:-32601});
 process.stdout.write(JSON.stringify({jsonrpc:'2.0',id:m.id,result})+'\n');
}
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
for await(const line of rl){let m;try{if(line.length>1000000)throw Error('Message too large');m=JSON.parse(line);if(m.jsonrpc!=='2.0'||typeof m.method!=='string')throw Error('Invalid request');await handle(m);}catch(e){process.stdout.write(JSON.stringify({jsonrpc:'2.0',id:m?.id??null,error:{code:e.code||-32600,message:e.message}})+'\n');}}
