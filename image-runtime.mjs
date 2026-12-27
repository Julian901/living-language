import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=fileURLToPath(new URL('./',import.meta.url));
export const HOME=process.env.LIVING_LANGUAGE_IMAGE_HOME||resolve(ROOT,'../Living-Language-Image-Benchmark');
export const PYTHON=process.env.LIVING_LANGUAGE_PYTHON||join(HOME,process.platform==='win32'?'venv':'venv-linux',process.platform==='win32'?'Scripts':'bin',process.platform==='win32'?'python.exe':'python');
