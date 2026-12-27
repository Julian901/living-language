import {defineModule} from '@rpgjs/common';import {RpgServer} from '@rpgjs/server';import {player} from './player.ts';import {resident} from './event.ts';import scene from '../../world/scene.json';
export default defineModule<RpgServer>({player,maps:[{id:'aurora',events:scene.actors.map(a=>({id:a.id,x:a.x,y:a.y,event:resident(a)}))}]});
