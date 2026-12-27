// Story generation through the local Claude Code CLI, using the sign-in already on this computer.
// The game never reads or stores Claude credentials.
import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {homedir,tmpdir} from 'node:os';
import {join} from 'node:path';

export const CLAUDE_MODELS=[{slug:'sonnet',display_name:'Claude Sonnet'},{slug:'opus',display_name:'Claude Opus'},{slug:'haiku',display_name:'Claude Haiku'}];
const local=join(homedir(),'.local','bin','claude');
const bin=()=>process.env.LIVING_LANGUAGE_CLAUDE_BIN||(existsSync(local)?local:'claude');

function run(args,input,timeout){return new Promise((done,fail)=>{
 // Without these the CLI would bill an API key instead of the subscription.
 const env={...process.env};delete env.ANTHROPIC_API_KEY;delete env.ANTHROPIC_AUTH_TOKEN;
 const child=spawn(bin(),args,{cwd:tmpdir(),env,timeout,stdio:['pipe','pipe','ignore']});
 let out='';child.stdout.setEncoding('utf8');child.stdout.on('data',chunk=>out+=chunk);
 child.on('error',fail);child.on('close',code=>done({code,out}));
 child.stdin.on('error',()=>{});child.stdin.end(input);
});}

export async function claudeStatus(){
 try{const {out}=await run(['auth','status'],'',15000),connected=JSON.parse(out).loggedIn===true;return {connected,models:connected?CLAUDE_MODELS:[]};}
 catch{return {connected:false,models:[]};}
}

export async function claudeText(model,instructions,input){
 if(!CLAUDE_MODELS.some(m=>m.slug===model))throw Error('Неизвестная модель Claude.');
 // Safe mode and no tools: user hooks, CLAUDE.md, plugins and MCP must not affect the story.
 const args=['-p','--safe-mode','--tools','','--no-session-persistence','--output-format','json','--model',model,'--system-prompt',instructions];
 let result;
 try{const {out}=await run(args,input,240000);result=JSON.parse(out);}
 catch{throw Error('Claude не ответил. Проверь, что выполнен вход в Claude Code. Твой ход сохранён.');}
 if(result.is_error||typeof result.result!=='string')throw Error('Claude не завершил запрос. Проверь вход и лимит подписки. Твой ход сохранён.');
 const text=result.result,start=text.indexOf('{'),end=text.lastIndexOf('}');
 return start>=0&&end>start?text.slice(start,end+1):text;
}
