// Browser-side reading: upload never leaves the browser unless semantic analysis is chosen.
import {inferUnit, analyseLocalPage} from './pdf-language.mjs';

export const MAX_PDF_BYTES=20*1024*1024;
export const MAX_PDF_PAGES=32;
async function makeOcr(progress,languages){
 const {createWorker,OEM,PSM}=await import('tesseract.js');
 const origin=location.origin;
 const worker=await createWorker(languages,OEM.LSTM_ONLY,{workerPath:origin+'/ocr/worker.min.js',corePath:origin+'/ocr/tesseract-core-lstm.wasm.js',langPath:origin+'/ocr',gzip:true,cacheMethod:'none',logger:m=>{if(m.status==='recognizing text')progress(m.progress);}});
 await worker.setParameters({tessedit_pageseg_mode:PSM.AUTO});
 return worker;
}
export async function readCurriculumPdf(file,progress=()=>{},{bilingual=false}={}){
 if(!file||!(/\.pdf$/i.test(file.name))||file.size>MAX_PDF_BYTES)throw Error('Выбери PDF до 20 МБ.');
 const buf=await file.arrayBuffer(), bytes=new Uint8Array(buf);
 if(new TextDecoder().decode(bytes.subarray(0,1024)).indexOf('%PDF-')<0)throw Error('Этот файл не похож на PDF.');
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),n=>n.toString(16).padStart(2,'0')).join('');
 const pdf=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {default:workerUrl}=await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url');
 pdf.GlobalWorkerOptions.workerSrc=workerUrl;
 const task=pdf.getDocument({data:bytes,isEvalSupported:false,enableXfa:false,disableFontFace:true});
 let worker=null;
 try{
  const doc=await task.promise;
  if(doc.numPages>MAX_PDF_PAGES)throw Error('Этот PDF длиннее 32 страниц. Раздели его по урокам: страницы не будут обрезаны автоматически.');
  const pages=[];
  for(let i=1;i<=doc.numPages;i++){
   progress(`Читаю страницу ${i} из ${doc.numPages}…`);
   const page=await doc.getPage(i);
   const {items}=await page.getTextContent();
   let raw='',lastY=null;
   for(const item of items){if(typeof item.str!=='string')continue;const y=item.transform?.[5]??null;if(lastY!==null&&y!==null&&Math.abs(y-lastY)>3&&!raw.endsWith('\n'))raw+='\n';raw+=item.str+(item.hasEOL?'\n':' ');lastY=y;}
   raw=raw.replace(/[\x00-\x08\x0e-\x1f]/g,' ').trim();
   let ocr=false,confidence=null, warning='';
   if(raw.replace(/[^\p{L}]/gu,'').length<30){
    try{
     progress(`Распознаю скан ${i} из ${doc.numPages}…`);
     worker??=await makeOcr(n=>progress(`Скан ${i}/${doc.numPages}: ${Math.round(n*100)}%`),bilingual?['por','rus']:['por']);
     const at=page.getViewport({scale:1}), viewport=page.getViewport({scale:Math.min(2.5,2300/Math.max(at.width,at.height))});
     const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
     const ctx=canvas.getContext('2d',{willReadFrequently:true});
     try{await page.render({canvas,canvasContext:ctx,viewport}).promise;const out=await worker.recognize(canvas);raw=out.data.text.trim();confidence=Math.round(out.data.confidence);ocr=true;
      if(confidence<70)warning='Низкая точность OCR: проверь формы и ударения.';}
     finally{canvas.width=0;canvas.height=0;}
    }catch(e){warning='Не удалось распознать скан: '+(e?.message||'ошибка OCR');}
   }
   if(!raw)warning=warning||'Текст не обнаружен.';
   if((raw.match(/[\p{L}\p{N}]/gu)?.length??0)>26000)throw Error(`Страница ${i} слишком плотная для анализа: раздели PDF или упрости эту страницу.`);
   pages.push({page:i,raw,ocr,confidence,warning});page.cleanup();
  }
  const template=inferUnit(file.name,pages,hash);
  return {...template,sources:pages};
 }finally{if(worker)await worker.terminate();await task.destroy();}
}
export async function getSemanticCurriculum(read,analyse,progress=()=>{}){
 const sections=[],items=[];
 for(const source of read.sources){
  if(!source.raw){sections.push(analyseLocalPage(source).page);continue;}
  progress(`Разбираю страницу ${source.page} из ${read.sources.length} через ИИ…`);
  const analysed=await analyse({page:source.page,text:source.raw,title:read.title});
  sections.push({...analysed.page,page:source.page,method:source.ocr?'ocr + chatgpt':'pdf + chatgpt',...(source.warning?{warning:source.warning}:{})});
  items.push(...analysed.items.map(item=>({...item,page:source.page})));
 }
 if(!items.length)throw Error('Модель не нашла упражнений для проверки. Добавь свой пример внизу.');
 return {title:read.title,description:read.description,source:{...read.source,analysis:'chatgpt',method:'Постраничный разбор ИИ'},pages:sections,items};
}
