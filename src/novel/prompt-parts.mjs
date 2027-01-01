// Only the phrase is translated. The story situation and technical notes are shown apart from it.
export function promptParts(task){
 let phrase=String(task.prompt??''),note='';
 const hint=/\s*((?:Используй|Скажи через)\s[^А-Яа-яЁё]*[A-Za-zÀ-ÿ-]+[^.]*\.)\s*$/u.exec(phrase);
 if(hint&&hint.index){note=hint[1];phrase=phrase.slice(0,hint.index);}
 return {situation:task.situation??'',phrase,note};
}
// Chapters saved earlier have the situation glued to the front of the exercise text.
export function splitSituation(task,original){
 if(!original||task.situation||task.prompt===original||!task.prompt?.endsWith(original))return false;
 task.situation=task.prompt.slice(0,-original.length).trim();task.prompt=original;return true;
}
