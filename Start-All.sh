#!/usr/bin/env bash
# Use the same browser origin as the existing Linux save.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
exec node --input-type=module <<'NODE'
import {startQwen} from './qwen.mjs';
import {createGameServer} from './server.mjs';
import {createGeneratorService,engineHealth} from './generator-service.mjs';
import {chooseGenerator} from './generation-router.mjs';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
const host='127.0.0.1';
async function listen(server,port){
  server.listen(port,host);
  await once(server,'listening');
}
try {
  if(!(await chooseGenerator({force:true})).online){
    const health=await engineHealth();
    if(!health.ready) throw Error('Генератор не готов: '+health.missing.join(', '));
    await listen(await createGeneratorService(),4180);
    if(!(await chooseGenerator({force:true})).online) throw Error('Не удалось подключить генератор.');
  }
  const url='http://127.0.0.1:4174/';
  const status=await fetch(url+'api/generation/status',{signal:AbortSignal.timeout(3000)}).then(r=>r.json()).catch(()=>null);
  void startQwen();
  if(!status) await listen(createGameServer(),4174);
  console.log('Living Language · '+url);
  if(process.env.LIVING_LANGUAGE_OPEN) spawn('xdg-open',[url],{detached:true,stdio:'ignore'}).on('error',()=>{}).unref();
} catch(error) {
  console.error(error.message);
  process.exit(1);
}
NODE
