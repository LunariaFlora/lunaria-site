// Original pen drawings. All coordinates are local to their paper object.
export const ink = '#304b78', blue = '#c0d5e1', paper = '#f8f2e3', peach = '#e8bc9c';
export const path = (d, fill = 'none', more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const times = (n, f) => Array.from({length:n}, (_, i) => f(i)).join('');
const group = (transform, children) => `<g transform="${transform}">${children}</g>`;
const oval = (x,y,rx,ry,fill='none') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const line = (d) => path(d,'none','stroke-width=".85"');
const star = (x,y,s) => group(`translate(${x} ${y}) scale(${s})`,path('M0 -8Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -8Z',paper));
export function sprig() {
  let a = path('M0 0Q16 -26 13 -60T32 -136');
  const pods=[[7,-18,-54,1],[13,-34,38,.98],[14,-50,-48,.9],[14,-63,50,.8],[15,-78,-38,.77],[20,-96,45,.7],[24,-108,-27,.62],[29,-124,22,.47]];
  for(const [x,y,r,s] of pods) a+=group(`translate(${x} ${y}) rotate(${r}) scale(${s})`,path('M0 0Q0 -7 1 -11')+path('M1 -10C-15 -18 -13 -35 0 -43C12 -38 17 -21 1 -10Z',paper)+line('M1 -11Q-2 -26 0 -42M0 -20L-7 -27M0 -29L6 -34'));
  return a;
}
function landscape(){
  return oval(104,117,55,70,paper)+oval(104,117,51,66)+path('M57 136L79 108 89 117 108 90 126 117 134 110 151 133Q146 171 110 180Q72 183 57 136Z',blue)+path('M59 142L78 124 84 128 108 92 98 123 103 116 124 143M91 120L80 140M126 118L119 128')+path('M69 154Q89 144 101 151T140 148M79 161Q99 157 122 161M91 168L113 168')+times(8,i=>line(`M${116+i*2} ${108+i*2.3}l-7 12`))+path('M83 78C66 82 68 103 85 105C74 97 75 86 83 78Z',peach)+star(113,74,.36)+star(136,99,.35)+star(96,87,.25);
}
function bookDrawing() {
  const leaf=path('M14 10Q18 5 25 6L196 8Q203 9 203 16L202 249Q201 256 193 257L18 256Q13 255 13 250Z');
  return path('M10 10L194 10 204 20 205 257 17 263 7 254Z','#779bb3')+
    path('M17 246L199 238 202 254Q199 258 194 258L18 259Z',paper)+
    times(5,i=>line(`M18 ${248+i*2}Q115 ${250+i} 201 ${244+i*2}`))+
    path('M10 3Q15 -1 23 0L189 0Q197 1 198 9L198 239Q197 247 189 248L15 249Q8 249 8 241Z','url(#cover-wash)')+
    group('translate(3 2) scale(.93 .94)',leaf)+
    times(30,i=>line(`M${39+i*4.7} 235l2.1 -2.6`))+
    times(15,i=>line(`M187 ${15+i*15}l3 -3`))+
    path('M28 1L29 248M33 4L34 245')+
    times(35,i=>line(`M${36+(i*43)%145} ${9+(i*27)%221}l${2+i%6} -1`))+
    landscape()+path('M156 0Q160 108 156 247L168 246Q173 112 168 0Z','#6b90ad')+
    times(47,i=>line(`M158 ${3+i*5}l8 -3`))+
    times(10,i=>group(`translate(10 ${13+i*24})`,oval(2,0,3.6,4.5,ink)+path('M2 0C-1 -10 -13 -12 -14 -4Q-14 1 -8 3','none','stroke-width="3"')+line('M1 -2C-2 -10 -10 -10 -12 -6')))+
    path('M109 248L109 269 116 262 125 267 124 247Z',peach);
}
export function pen() {
  return group('rotate(8)',path('M-4 4Q0 -2 5 4L6 94 3 113 -2 113 -5 94Z','#7497b2')+
    path('M-3 112L3 112 6 122 1 142 -5 122Z',paper)+line('M1 142L0 122M-3 116L3 116M-4 87L5 87M-4 91L5 91M-1 8L0 81')+oval(0,121,1.2,1.6,ink)+path('M4 8Q9 13 8 45L5 47','none','stroke-width="2"'));
}
export function hero() {
  const shadows=times(26,i=>path(`M${79+i*4} ${291+i*1.6}q${50+i*1.8} 4 ${116+i*1.8} -14`,'none','stroke="#adafa2" stroke-width="1" opacity=".45"'));
  const bottom=group('matrix(.99 .1 -.29 .76 152 105)',path('M-12 3L196 0 199 247 -15 250Z','#829eb2')+path('M-12 3L192 0 195 239 -14 242Z',paper)+times(4,i=>line(`M-12 ${239+i*2}L197 ${236+i*2}`))+path('M-15 -8L191 -10 193 230 -16 233Z','#e9d9b9')+path('M-8 -3L182 -5 184 222 -10 226ZM-1 -4L-4 225')+times(24,i=>line(`M${2+i*6} 228l3 -3`)));
  const materials='<defs><linearGradient id="cover-wash" x2="1" y2=".75" gradientUnits="objectBoundingBox"><stop stop-color="#d9e5e7"/><stop offset=".38" stop-color="#abc8d8"/><stop offset=".67" stop-color="#c3d9df"/><stop offset="1" stop-color="#aac5d5"/></linearGradient><filter id="dry-ink" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale=".9"/></filter></defs>';
  return svg('0 0 540 365',materials+'<g filter="url(#dry-ink)">'+shadows+bottom+group('matrix(1.03 -.24 .27 .89 120 92)',bookDrawing())+
    group('translate(338 206) rotate(15) scale(.91)',sprig())+
    group('translate(381 194) rotate(48) scale(.99)',pen())+
    group('rotate(-12 86 220)',path('M82 213C65 200 59 212 64 223Q72 231 83 219C93 211 91 202 83 205Q78 207 82 213Z',peach)+line('M80 217l-15 -4M81 216l5 -9M80 215l-6 9'))+
    star(86,143,.8)+star(72,160,.37)+star(397,137,.61)+
    path('M418 231q36 -6 24 -33q-5 -9 -12 -3q-12 14 12 18q18 3 30 -15','none','stroke-dasharray="3 5" stroke-width="1.2"')+'</g>');
}
export function sketch(type){
  let drawing;
  if(type==='work') drawing = path('M11 58L44 51 64 59 30 69Z',blue)+path('M12 57L12 62 30 73 63 63 64 58M30 68v5')+
    path('M27 54L27 46 40 40 47 45 46 55 35 60Z',paper)+path('M32 46L20 28 25 21 43 38 42 46Z',blue)+path('M20 28L18 21 36 7 42 12 26 26Z',paper)+oval(23,24,5,5,peach)+oval(39,44,6,6,blue)+oval(39,44,2,2)+path('M36 7L43 5 53 14 59 13 63 18 53 21 42 12Z',blue)+line('M54 14l2 -7 5 1M16 59l11 6M22 21L35 11');
  else if(type==='writing') drawing=path('M12 46Q21 42 30 47L33 48 36 67Q23 76 8 66L10 49Z',blue)+oval(21,46,11,4,paper)+oval(21,46,8,2,ink)+path('M15 54Q21 57 30 53L31 63Q23 67 14 62Z',paper)+path('M27 46C30 34 27 22 40 12Q49 5 65 3Q62 14 57 20L48 23 53 24Q47 34 34 37Z',paper)+line('M26 49Q40 23 60 8M39 29l1 -10M45 23l10 -5M12 68l5 2');
  else drawing=path('M6 26L25 17 44 23 63 14 69 51 48 62 28 54 11 64Z',paper)+path('M25 17L28 54 48 62 44 23Z',blue)+path('M10 43q11 -12 15 -11t13 9q7 7 14 0t14 -11','none','stroke-width="2" stroke-dasharray="3 3"')+path('M46 24Q40 15 45 10Q50 4 55 9Q62 15 49 27Z',peach)+oval(50,13,2.4,2.4,paper)+line('M13 52l4 -6 5 5M30 28l3 -5 5 7M54 50l6 -5M57 52l7 -5');
  return svg('0 0 78 78',drawing);
}
export function svg(box, body) {
  return `<svg aria-hidden="true" viewBox="${box}" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="${ink}" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
}
export const mark = svg('0 0 52 48',path('M9 14C17 10 21 12 26 17Q35 10 45 12L43 34Q34 32 24 39Q17 33 6 35Z',paper)+path('M26 17L24 38M5 18L2 38Q14 36 23 42Q32 36 45 38L48 16M13 18l6 1M12 23l7 1M30 22l9 -4')+star(33,6,.52));

