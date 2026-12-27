// One entry point for every AI feature. The model slug tells which connector serves the request.
import {connectionStatus,listPlanModels,planText} from './chatgpt-plan.mjs';
import {claudeStatus,claudeText,CLAUDE_MODELS} from './claude-plan.mjs';

const isClaude=model=>CLAUDE_MODELS.some(m=>m.slug===model);
export async function aiStatus(){
 const [claude,chatgpt]=await Promise.all([claudeStatus(),connectionStatus()]);
 return {sharing:claude.connected||chatgpt.sharing};
}
export async function aiModels(){
 const [claude,chatgpt]=await Promise.all([claudeStatus(),listPlanModels().catch(()=>[])]);
 return [...claude.models,...chatgpt];
}
export const aiText=(model,instructions,input)=>(isClaude(model)?claudeText:planText)(model,instructions,input);
