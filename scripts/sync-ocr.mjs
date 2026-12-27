import { copyFile, mkdir } from 'node:fs/promises';
const root=new URL('../',import.meta.url), dest=new URL('public/ocr/',root);
await mkdir(dest,{recursive:true});
for(const [from,to] of [
 ['tesseract.js/dist/worker.min.js','worker.min.js'],
 ['tesseract.js/dist/worker.min.js.LICENSE.txt','worker.min.js.LICENSE.txt'],
 ['tesseract.js/LICENSE.md','Tesseract-LICENSE.txt'],
 ['tesseract.js-core/LICENSE','Tesseract-Core-LICENSE.txt'],
 ['tesseract.js-core/tesseract-core-lstm.wasm.js','tesseract-core-lstm.wasm.js'],
 ['tesseract.js-core/tesseract-core-lstm.wasm','tesseract-core-lstm.wasm'],
 ['@tesseract.js-data/por/4.0.0_best_int/por.traineddata.gz','por.traineddata.gz'],
 ['@tesseract.js-data/rus/4.0.0_best_int/rus.traineddata.gz','rus.traineddata.gz'],
 ['pdfjs-dist/LICENSE','PDFjs-LICENSE.txt']
])await copyFile(new URL('node_modules/'+from,root),new URL(to,dest));
