import {provideClientGlobalConfig,provideClientModules,Presets} from '@rpgjs/client';
import {provideMain} from '../modules/main';import {provideTiledMap} from '@rpgjs/tiledmap/client';import {setupUI,updateUI} from '../ui';
import scene from '../world/scene.json';
export default {providers:[provideTiledMap({basePath:'map'}),provideClientGlobalConfig({projectId:'living-language-rpgjs',keyboardControls:{up:'w',down:'s',left:'a',right:'d',action:'e'}}),provideMain(),provideClientModules([{spritesheets:['hero',...scene.actors.map(a=>a.id)].map(id=>({id,image:`spritesheets/${id}.png`,...Presets.RMSpritesheet(4,4,0)})),engine:{onStart:setupUI,onStep:updateUI}}])]};
