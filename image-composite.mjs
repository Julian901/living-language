import {PYTHON} from './image-runtime.mjs';
import {spawn} from 'node:child_process';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateRegions} from './src/novel/regions.mjs';
const ROOT=fileURLToPath(new URL('./',import.meta.url));
export async function compositeScene({source,candidate,output,regions,protectedRegions=[],normalize=false,maskOnly=false,blend='generated'}){
 if(!normalize)validateRegions(regions);if(protectedRegions.length>32)throw Error('Слишком много защищённых областей');for(const poly of protectedRegions)validateRegions([poly]);
 const home=process.env.LIVING_LANGUAGE_IMAGE_HOME||resolve(ROOT,'../Living-Language-Image-Benchmark');
 await new Promise((done,fail)=>{
  const child=spawn(PYTHON,[join(ROOT,'scripts','composite_scene.py')],{windowsHide:true,stdio:['pipe','pipe','pipe']});let errors='';child.stdout.on('data',()=>{});child.stderr.on('data',b=>errors=(errors+b).slice(-3000));child.on('error',fail);child.on('exit',code=>code===0?done():fail(Error('Кадр не прошёл проверку маски: '+errors)));child.stdin.end(JSON.stringify({source,candidate,output,regions,protectedRegions,normalize,maskOnly,blend}));
 });
}
