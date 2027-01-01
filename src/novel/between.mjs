// Stories never switch with a jump cut: a veil closes, the screen changes, the veil opens.
export async function curtain(title,change){
 const veil=document.createElement('div');veil.className='world-veil';
 const caption=document.createElement('span');caption.textContent=title;veil.append(caption);
 document.body.append(veil);
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,time=calm?250:900;
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 veil.getBoundingClientRect();veil.classList.add('closed');
 await pause(time+(calm?0:500));
 try{change();}finally{veil.classList.remove('closed');await pause(time);veil.remove();}
}
export const BETWEEN_LINES=[
 'Ты между мирами. Здесь нет ни времени, ни дождя, только двери, и за каждой кто-то уже ждёт своего героя.',
 'Прежняя история осталась позади. Вдохни: следующая начнётся там, куда ты сам укажешь.',
];
