// Hand-drawn vector medallions. All coordinates inside a 100 × 100 cameo.
let serial=0
function cameo(i){
 const ink='#182237',ivory='#fff0cd',gold='#e4ac52',red='#933024',blue='#355e75'
 const path=(d,f='none',c=ink,w=1.4)=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`
 const oval=(x,y,rx,ry,f,c=ink,w=1.3)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`
 const mirror=a=>a+`<g transform="translate(100 0) scale(-1 1)">${a}</g>`
 const repeat=(n,f)=>Array.from({length:n},(_,k)=>f(k)).join('')
 const star=(x,y,s)=>path(`M${x} ${y-s}l${s*.22} ${s*.77} ${s*.78} ${s*.23} -${s*.78} ${s*.23} -${s*.22} ${s*.77} -${s*.22} -${s*.77} -${s*.78} -${s*.23} ${s*.78} -${s*.23}Z`,gold,'none')
 if(i===12)return mirror(path('M49 60Q22 49 6 11Q2 35 19 45L9 41Q14 55 29 58L17 58Q26 69 47 69L37 83L50 74',red)+path('M42 59Q23 47 13 31M42 63L22 53M40 66L29 64','none',gold,2))+path('M39 95C52 68 34 54 48 38Q60 24 48 12L61 22L60 14L69 31L80 39L67 40C45 46 71 74 52 93L53 76Z','#de6b2e')+oval(62,33,2,2,ink)+path('M51 68Q45 45 56 39M47 87L51 74','none',gold,2)
 if(i===15)return path('M29 62C-6 92 90 99 85 68C83 60 77 59 72 64','none',red,3)+oval(42,55,30,23,'#8e98a2')+oval(51,37,12,13,'#cc8870')+path('M42 66Q49 37 65 41Q75 41 90 65Q83 72 65 70L56 76L51 68','#afadb0')+oval(69,55,4,4,ink)+oval(68,54,1.5,1.5,ivory,'none')+oval(89,65,3,3,red)+path('M78 64L96 56M78 66L95 74M29 66L24 73L36 75M59 68L73 67')
 if([18,19].includes(i)){
 let body='M37 32C5 6 94 3 67 43C50 61 19 44 23 70C27 98 91 82 78 61Q74 54 64 59'
 return path(body,'none',ink,16)+path(body,'none',i===18?blue:'#883331',12)+path(body,'none',gold,2)+`<path d="${body}" stroke="${ivory}" stroke-width="8" stroke-dasharray="1 7" fill="none" opacity=".55"/>`+(i===18?path('M50 20Q7 12 7 37Q8 55 37 59L60 42Q79 8 50 20',red)+mirror(path('M16 28L32 38L18 44','none',gold,2)):'')+path('M31 32L42 23L56 26L62 41L53 50L41 46Z',i===18?'#407762':'#ba5034')+path('M41 34L46 40L40 39ZM56 31L53 38L58 35Z',gold)+path('M54 48L58 56L66 58M58 56L57 63','none',red,2)+path('M42 47L45 57L47 48M56 47L60 53L59 44',ivory)}
 if(i===23)return mirror(path('M50 26Q33 17 9 21L8 75Q35 73 50 82Z',red)+path('M49 29Q30 16 13 16L15 70Q31 68 49 79Z',ivory)+repeat(7,k=>path(`M20 ${28+k*5}q13 1 23 7`,'none','#825530',.9)))+path('M39 69Q60 27 79 9Q83 26 69 40L72 31Q58 52 50 48Z',gold)+path('M78 12Q55 37 38 71')
 if(i===24)return path('M17 31Q38 4 74 28Q99 40 79 61Q68 73 44 67L20 82L26 64Q2 58 17 31Z',ink)+path('M24 44Q50 27 76 44Q50 65 24 44Z',gold)+oval(50,44,10,10,ink)+star(50,44,7)+path('M30 31L35 34M50 23V29M70 31L65 34','none',gold,2)
 if(i===25)return mirror(path('M50 8Q21 10 19 43L8 82L44 92L50 80',ink)+path('M45 15Q26 33 26 50L16 79L41 86','none',gold))+path('M50 19Q20 40 33 61L43 71L45 80H55L57 71L67 61Q80 40 50 19Z',ivory)+mirror(path('M33 42Q37 60 47 48Z',ink)+path('M38 58L45 62L41 66M47 73V80M32 37L44 42'))+path('M50 54L46 63H54Z',ink)+star(50,34,8)
 const female=[1,3,7,17].includes(i),young=[1,2,7,9,10,14].includes(i),beard=[0,11].includes(i),long=[0,1,4,6,7,11,17,20,21].includes(i),curly=[0,1,4,17].includes(i),bald=[13,22].includes(i)
 const hair=['#563126','#8b492c','#c45926','#494557','#352736','#87614b','#202538','#f5d591','#998371','#483131','#212337','#f7e6bd','',null,'#f0d69f','','#da993f','#251f30','','','#d7ccae','#f4ddaf'][i]||ink
 const skin=i===22?'#e5e3d5':i===13?'#c6ac80':i===8?'#d19a71':'#f5c69c',shade=i===22?'#a9a3a0':'#bc7551',coat=i>=17?'#462136':[3,14,6].includes(i)?'#22493f':blue
 let out=long?path('M13 86Q22 67 20 43Q16 7 50 7Q84 7 80 43Q82 67 90 87Z',hair):''
 if(curly)out+=mirror(repeat(6,j=>oval(24-5*Math.sin(j*.8),26+j*9,10+j%3,12,hair,hair)))
 out+=path('M4 102Q10 81 38 74V63H62V74Q90 80 96 102',coat)+path('M38 64L62 64L65 80L50 94L35 80Z',skin)+mirror(path('M37 70L50 88L38 94L29 76Z',ivory)+path('M32 73L44 101L20 84Z',coat)+path('M29 79L38 95L23 85','none',gold))
 out+=young?path('M50 86L55 90L52 95L56 101H44L48 95L45 90Z',i===14?blue:red)+path('M47 93L54 90M47 99L53 96','none',gold,2):oval(50,90,4,5,gold)
 out+=mirror(i===13?path('M33 36Q16 20 0 31Q5 59 34 64Z',skin)+path('M27 42Q14 32 7 34L27 56',shade):oval(26,48,5,8,skin))
 let jaw=i===9||i===0?32:38
 out+=path(`M25 40Q24 12 50 12Q76 12 75 40L71 60Q${100-jaw} 74 50 76Q${jaw} 74 29 60Z`,skin)+path('M68 28L59 39L64 51L60 57L65 60L51 74L69 61L74 36Z',shade,'none')+path('M29 43L40 39L45 44L36 52L31 51ZM54 44L67 40L70 49L60 52Z',shade,'none')
 let angry=[6,8,14,17,19,20,21,22].includes(i)
 out+=mirror(path(angry?'M30 37L45 42L45 40L32 36Z':'M30 40Q36 34 45 39L44 41Q36 37 30 40',hair,ink,.9)+path('M31 46Q37 40 44 46Q38 51 31 46Z',ivory)+oval(38,46,i===13?5:2.6,i===13?6:3,i===22?red:ink)+oval(37,45,.9,.9,ivory,'none')+(female?path('M30 43L34 46L37 43','none',ink,1.6):''))
 out+=i===22?path('M48 52L45 58M52 52L55 58','none',ink,2):path(i===13?'M48 47L39 64Q48 67 53 56':i===6?'M49 44L43 58L52 59':'M49 47L46 56L51 57',skin,ink,1.1)
 out+=path(angry?'M42 64Q50 61 58 64':i===16?'M40 61Q50 64 61 60Q51 74 40 61Z':'M43 62Q50 66 57 62',i===16?ivory:'none',female?red:ink,1.7)
 if(!young)out+=path('M32 51L41 52M68 51L62 52M40 57L37 62M57 57L62 62M43 33H56','none',shade,1)
 if(i===2||i===9)out+=mirror(repeat(5,j=>oval(32+2*j,52+(j*3)%4,.8,.8,'#9f5126','none')))
 if(beard)out+=path('M26 47Q37 64 50 59Q64 62 74 45L80 70L75 68Q79 88 64 89L64 83L50 101L36 85L37 91Q20 86 22 68L19 71Z',hair)+mirror(path('M29 63Q26 76 35 81M35 68L43 84M43 69L49 91','none',i===11?'#ad8751':'#c48b58',1.3))
 if([0,4,5,11,20].includes(i))out+=mirror(path(beard?'M50 58Q35 55 30 69L50 62Z':'M50 59Q42 55 37 65L50 61Z',hair))+(i===4?path('M40 70L50 73L61 69L51 79Z',hair):'')
 if(!bald){
 let fringe=curly?'M23 51Q13 30 26 19Q26 8 43 10Q53 1 65 12Q82 10 77 47Q58 35 56 23Q49 35 32 37L34 29Z':long?'M24 68C14 30 23 5 49 9Q81 4 76 71L65 32L53 19Q36 34 31 38L30 66L25 47Z':i===10?'M25 50L15 32L23 34L18 19L29 22L30 10L42 14L51 4L56 12L76 10L72 20L84 29L76 31L74 48L65 29L59 39L53 26L42 37L43 27L32 35L32 29Z':i===14||i===20?'M25 45Q14 24 32 15Q47 -2 73 13L68 18Q81 22 74 44L65 28L38 30L30 27Z':'M25 48Q13 22 31 18Q40 4 68 10L63 14Q79 15 74 46L65 27Q52 37 40 35L47 29L32 34Z'
 out+=path(fringe,hair)+path('M28 28Q31 15 48 14M36 28Q41 18 55 15M60 17Q70 20 71 28','none',i===14||i===11||i===7?'#b07a37':'#c89467',1.3)
 if(curly)out+=mirror(path('M23 25C9 33 29 43 17 52S21 65 15 75M24 49Q16 58 23 62','none',i===17?'#957292':'#dd9860',1.4))
 }
 if(i===3)out+=path('M3 35Q14 27 26 25L48 2L74 8L56 11L72 24L96 32Q52 26 3 35Z',coat)+path('M27 25L70 22','none',gold,3)
 if(i===11)out+=path('M23 26Q24 4 51 5Q76 4 77 26Q50 18 23 26Z','#67456b')+path('M24 23Q50 15 76 23','none',gold,3)+star(50,14,6)
 if([3,10,11].includes(i))out+=mirror(oval(38,47,10,i===10?10:5,'none',i===11?'#ac7627':ink,2))+path('M48 46Q50 44 52 46')
 if(i===10)out+=path('M37 31L34 36L39 35L37 40','none',red,1.5)
 if(i===8)out+=path('M27 33L76 46M63 48L70 62','none',ink,4)+oval(62,45,13,13,gold)+oval(62,45,9,9,'#8ed6de')+oval(59,45,4,5,ink)+star(65,42,3)
 if(i===7)out+=mirror(star(24,62,7))
 if(i===5||i===8)out+=path('M33 30L42 55M36 32L44 54','none',red,.8)
 if(i===17)out+=path('M32 12Q25 16 29 27M36 10Q30 15 33 23','none',ivory,2)
 if(i===21)out+=path('M17 87V41Q7 32 15 28L23 31L15 36L25 39Q20 48 17 87Z',gold)
 return out
}
function medal(id,size,inscription){
 const r=roles[id],u='m'+(++serial),name=inscription??r?.name??'',c=['#174a70','#22635f','#92263a','#551d38'][r?.g]||'#734932'
 const len=Math.min(130,name.length*7.1),type=name.length>20?9.3:11
 return `<span class="medal" style="${size?'--size:'+size+'px;':''}--rim:${c}"><svg viewBox="0 0 100 100" role="img" aria-label="${esc(name||'Место')}"><defs><path id="${u}" d="M10 34a43 43 0 1 0 80 0"/><clipPath id="${u}c"><circle cx="50" cy="40" r="32"/></clipPath></defs>
 <circle cx="50" cy="50" r="48.3" stroke="#f9da86" stroke-width="1.5" fill="${c}"/><circle cx="50" cy="50" r="46.6" stroke="#cf9950" stroke-width=".7" fill="none"/>
 <circle cx="50" cy="40" r="33" stroke="#d8a153" stroke-width="1.6" fill="#ffedbe"/>
 <g clip-path="url(#${u}c)"><g transform="translate(17 7) scale(.66)" stroke-linejoin="round" stroke-linecap="round">${r?cameo(id):'<path d="M50 7L58 41L87 49L58 56L50 90L42 56L13 49L42 41Z" fill="#975b21"/>'}</g></g>
 <path d="M10 36l1.5 5 3 1-3 1-1.5 5-1.5-5-3-1 3-1ZM90 36l1.5 5 3 1-3 1-1.5 5-1.5-5-3-1 3-1Z" fill="#ffdf99"/>
 ${name?`<text fill="#ffefc4" font-family="Georgia,serif" font-size="${type}" font-weight="bold" text-anchor="middle"><textPath href="#${u}" startOffset="50%" textLength="${len}" lengthAdjust="spacingAndGlyphs">${esc(name).replaceAll(' ','   ')}</textPath></text>`:''}</svg></span>`
}
