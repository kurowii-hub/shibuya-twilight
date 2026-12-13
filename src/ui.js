export const $=s=>document.getElementById(s)
const paths={
 turn:'M20 10a8 8 0 1 1-4-5 M20 3v7h-7',
 play:'M5 3 20 12 5 21Z',fast:'M3 5l7 7-7 7 M13 5l7 7-7 7',
 wave:'M2 10v4 M6 6v12 M10 2v20 M14 8v8 M18 5v14 M22 10v4',
 sound:'M3 9h4l5-5v16l-5-5H3Z M16 8q4 4 0 8 M19 4q7 8 0 16',
 mute:'M3 9h4l5-5v16l-5-5H3Z M17 9l6 6m0-6-6 6',
 shirt:'M8 3q4 6 8 0l7 4-3 6-3-2v10H7V11l-3 2-3-6Z',
 book:'M12 7Q8 3 2 5v14q6-2 10 2 4-4 10-2V5q-6-2-10 2v14',
 full:'M3 9V3h6 M15 3h6v6 M3 15v6h6 M21 15v6h-6',
 pause:'M7 5h2v14H7Z M15 5h2v14h-2Z',
 jump:'M4 12l8-8 8 8 M4 20l8-8 8 8',
 dash:'M2 6h8 M0 12h7 M2 18h6 M15 3l-5 9h5l-3 9 10-12h-6l3-6Z',
 camera:'M2 7h5l2-3h6l2 3h5v13H2Z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 clock:'M21 13a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 8v5l3 2 M9 1h6',
 note:'M9 4 21 2v14a4 3 0 1 1-2-2.6V7L11 9v9a4 3 0 1 1-2-2.6Z',
 flower:'M12 8C8-1 2 3 6 9c-9 0-6 9 1 6-5 9 5 10 5 3 1 7 10 5 5-3 8 3 10-6 1-6 4-7-4-9-6-1Z M11 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0',
 back:'M10 4l-8 8 8 8 M2 12h20',
 eye:'M1 12Q12-4 23 12Q12 28 1 12Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 rotate:'M9 4h12v16H9Z M2 6v6h5 M2 12l4-6',
 lock:'M5 10h14v11H5Z M8 10V7a4 4 0 1 1 8 0v3',
 check:'M3 13l6 6L21 5'
}
export const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['flower','play','note','pause'].includes(name)?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
const glyphs={
 S:[76,'M76 0V22H26V38H62L76 51V86L62 100H0V77H50V60H14L0 47V14L14 0Z'],
 H:[78,'M0 0H26V38H52V0H78V100H52V61H26V100H0Z'],
 I:[26,'M0 0H26V100H0Z'],
 B:[78,'M0 0H63L76 13V41L67 49L78 59V86L64 100H0Z M26 21V39H50V21Z M26 60V79H51V60Z'],
 U:[78,'M0 0H26V77H52V0H78V85L63 100H15L0 85Z'],
 Y:[82,'M0 0H27L41 36L55 0H82L54 61V100H28V61Z'],
 A:[84,'M0 100L24 0H61L84 100H57L54 82H30L26 100Z M33 62H50L42 23Z'],
 T:[76,'M0 0H76V23H51V100H25V23H0Z'],
 W:[108,'M0 0H25L32 62L44 0H65L77 62L84 0H108L92 100H66L54 47L43 100H16Z'],
 L:[68,'M0 0H26V77H68V100H0Z'],
 G:[79,'M79 0V23H26V77H54V61H39V41H79V100H15L0 85V15L15 0Z']
}
function word(s,y,w,fill){
 let x=0
 const p=[...s].map(l=>{
   let [size,d]=glyphs[l],o=x;x+=size+6
   return '<path fill-rule="evenodd" transform="translate('+o+')" d="'+d+'"/>'
 }).join('')
 return '<g transform="translate(0 '+y+') scale('+w/(x-6)+' 1)" fill="'+fill+'">'+p+'</g>'
}
export function ui(){
 document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
 $('brand').innerHTML=`<svg viewBox="0 0 623 227" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff59a"/><stop offset=".48" stop-color="#ffdb56"/><stop offset="1" stop-color="#ff9859"/></linearGradient>
 <path id="spark" d="M0 -31Q2 -3 22 0 Q2 3 0 31Q-2 3 -22 0Q-2 -3 0 -31" fill="#ffeda8"/></defs>
 <g transform="translate(50 3) skewX(-13)">
 ${word('SHIBUYA',6,532,'#ed246d')}${word('TWILIGHT',115,570,'#e92b61')}
 ${word('SHIBUYA',0,532,'#fffdf5')}${word('TWILIGHT',108,570,'url(#sun)')}
 <path d="M-5 222H564L134 231H-46Z" fill="#ff4078"/>
 <path d="M-27 112H-6V120H-46Z M-21 125H-5V130H-31Z M492 -10H580L564 -5H489Z" fill="#ff6288"/>
 </g>
 <use href="#spark" transform="translate(580 59)"/><use href="#spark" transform="translate(601 33) scale(.45)"/>
 <use href="#spark" transform="translate(7 69) scale(.67)"/>
 </svg>`
}
