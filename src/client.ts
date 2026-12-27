// Reserved for a future multiplayer deployment. The current build is standalone.
import {startGame,provideMmorpg} from '@rpgjs/client';import config from './config/config.client';import {mergeConfig} from '@signe/di';startGame(mergeConfig(config,{providers:[provideMmorpg({})]}));
