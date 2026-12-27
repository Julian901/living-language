// This policy applies to bitmap artwork, never to dialogue or learning UI.
export const FICTIONAL_ALPHABET = Object.freeze([
 {id:'split-orbit',description:'an incomplete oval orbit with two floating diagonal dots inside',path:'M 76 83 C 18 106 9 30 48 18 C 76 9 98 35 85 57',dots:[[49,45,5],[62,61,5]]},
 {id:'twin-hooks',description:'two opposing curved hooks enclosing a small floating lozenge',path:'M 31 18 C 4 42 13 74 33 82 M 69 18 C 96 42 87 74 67 82 M 50 36 L 61 50 L 50 64 L 39 50 Z'},
 {id:'cradle-tail',description:'a shallow curved cradle holding three uneven dots with a bent dangling tail',path:'M 15 40 Q 50 90 85 40 M 52 66 Q 38 94 66 86',dots:[[34,31,4],[53,22,4],[70,32,4]]},
 {id:'drifting-kite',description:'a hollow tilted kite with a detached curved stem and a floating dot',path:'M 40 18 L 68 42 L 48 65 L 23 45 Z M 77 51 Q 58 80 82 85',dots:[[25,80,5]]},
 {id:'spiral-box',description:'an open spiral hook curling around a floating square above two detached short marks',path:'M 81 59 C 92 10 17 7 16 47 Q 14 74 40 67 M 43 35 L 59 35 L 59 51 L 43 51 Z M 35 86 L 43 80 M 65 86 L 73 80'},
 {id:'offset-rings',description:'two staggered broken rings linked by a short diagonal bridge',path:'M 48 24 C 25 0 2 46 25 57 M 52 76 C 75 100 98 54 75 43 M 39 46 L 61 62'},
 {id:'loop-comet',description:'an asymmetric double loop with a detached tiny triangular satellite',path:'M 48 75 C 0 75 10 20 40 36 C 62 50 78 14 84 39 C 98 74 42 90 48 75 M 20 12 L 33 17 L 22 25 Z'},
 {id:'three-pods',description:'three uneven closed teardrop pods on separate curved stalks',path:'M 45 89 Q 26 60 24 49 C -2 44 8 10 24 28 Q 32 43 24 49 M 48 72 Q 65 61 71 46 C 91 51 97 18 80 22 Q 66 27 71 46 M 49 56 Q 38 31 51 11 C 72 27 67 43 49 56'}
]);
export const IMAGE_TEXT_POLICY = 'Clean full-bleed illustration, textless, unmarked surfaces.';
export const IMAGE_TEXT_NEGATIVE = 'text, readable text, letters, alphabetic lettering, numbers, digits, words, captions, subtitles, speech bubbles, logos, signatures, watermark, typography';
export function imageWritingMode(value='none'){
 if(!['none','fictional'].includes(value))throw Error('Надписи в иллюстрациях: только none или fictional');
 return value;
}
export function imagePrompt(prompt,{writing='none'}={}){
 imageWritingMode(writing);
 // Remove literal quoted strings before they can encourage caption rendering.
 const description=String(prompt).replace(/["“«][^"”»\r\n]{1,500}["”»]/g,'[visual action only]').replace(/\b(?:sign|signboard|label|caption|inscription)\s+(?:reads?|says?)\s+[^.;\n]{1,180}/gi,'blank decorative panel');
 const marks=writing==='fictional'
  ? 'Only where an inscription is necessary, use a short row of decorative invented sigils from this eight-sign vocabulary, never a known writing system: '+FICTIONAL_ALPHABET.map(g=>g.description).join('; ')+'. No other marks. Treat these as abstract ornaments, not real letters.'
  : 'Leave signboards blank.';
 return `${description}\n\n${IMAGE_TEXT_POLICY}\n${marks}`;
}
export function alphabetSvg({ink='#f5cd80',background='#13263a',width=1280,height=240}={}){
 const cells=FICTIONAL_ALPHABET.map((g,i)=>`<g transform="translate(${i*150+48},45) scale(1.05)" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="${g.path}"/>${(g.dots??[]).map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}" stroke="none"/>`).join('')}</g>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1280 240"><rect width="1280" height="240" rx="20" fill="${background}"/>${cells}</svg>`;
}
