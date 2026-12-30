
const $=s=>document.querySelector(s),book=$('#book'),modal=$('dialog'),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const key='hogwarts.v1',room=location.hash.slice(1),uuid=()=>crypto.randomUUID(),fresh=()=>({n:8,pick:[0,1,2,10,11,13,19,22],players:[],bluffs:[],notes:'',checks:[],night:1,scale:1,extra:[],copies:[]})
let s=JSON.parse(localStorage.getItem(key)||'null')||fresh(),page=s.id?1:0,later=s.night>1,all=false,showDead=false,peer,online=false,timer,guestPeer
const save=()=>localStorage.setItem(key,JSON.stringify(s)),has=id=>s.pick.includes(id),count=()=>s.pick.filter(i=>i!==25).length,arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),join=(a,f)=>a.map(f).join(''),by=id=>s.players.find(p=>p.r===id)
const paths=[
'M4 4h16v16H4z M8 2v5m8-5v5M8 13l3 3 5-6',
'M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14',
'M20 15A9 9 0 0 1 9 3a9.2 9.2 0 1 0 11 12M17 3v6m-3-3h6',
'M3 12h.2m8.7 0h.2m8.7 0h.2',
'M3 5h18v14H3z M3 5l9 8 9-8',
'M2 12Q12 -2 22 12Q12 26 2 12z M15 12a3 3 0 1 0-6 0a3 3 0 1 0 6 0',
'M4 20L18 6l2 2L6 22zM8 3v6M5 6h6M18 15v6m-3-3h6',
'M12 2L2 21h20L12 2v19m6-6a6 6 0 1 1-12 0a6 6 0 1 1 12 0'
]
const icon=i=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${i===3?4:1.6}"><path d="${paths[i]}"/></svg>`
const B=(t,c,cl='',attr='')=>`<button class="${cl}" onclick="${c}" ${attr}>${t}</button>`
const logo='<header><div class="logo">Harry Potter</div><div class="sub">Карманный гримуар</div></header>'
function toast(t){let el=$('#toast');(modal.open?modal:document.body).append(el);el.textContent=t;clearTimeout(timer);timer=setTimeout(()=>el.textContent='',3000)}
function pop(t,html){modal.className='';document.body.append($('#toast'));modal.innerHTML=`<div class="split"><h2>${t}</h2>${B('×','shut()','circle','aria-label="Закрыть"')}</div>`+html;if(!modal.open)modal.showModal();modal.scrollTop=0}
function shut(){modal.close();modal.className="";document.body.append($('#toast'));modal.innerHTML=''}

function go(i){page=i;shut();render();if(i===0)scrollTo(0,0);else $('#part'+i)?.scrollIntoView()}
function render(){
 if(room||passing)return
 if(!s.id||hostReady)save()
 let opened=[...document.querySelectorAll('main details')].map(el=>el.open)
 let prep=s.id?`<details class="prep"><summary>Подготовка · ${s.n} игроков</summary>${setup()}</details>`:setup()
 book.innerHTML=logo+`<main><section id="part0">${prep}</section><section id="part1">${board()}</section><section id="part2">${night()}</section><section id="part3">${more()}</section></main>`
 document.querySelectorAll('main details').forEach((el,i)=>el.open=!!opened[i])
 bindSeats();swipe();if(s.id&&hostReady)save()
}
function largeRole(id){
 shut()
 modal.className='single'
 modal.innerHTML=B(medal(id),'shut()','alone','aria-label="Скрыть жетон"')
 modal.showModal()
}
function introText(){
 let minions=s.players.filter(p=>roles[p.r].g===2).map(p=>'№ '+p.n).join(', ')
 let lord=s.players.find(p=>roles[p.r].g===3)
 return `Разбудите Приспешников${minions?' ('+minions+')':''}. Покажите их друг другу. `+(has(25)?'В игре Пожиратели Смерти. Демона нет. Подтвердите, что Приспешники действуют вместе, и усыпите их.':`Укажите им на Тёмного Лорда${lord?' № '+lord.n:''} и усыпите их. Разбудите Лорда, покажите ему Приспешников и три блефа. Усыпите Лорда.`)
}
function board(){
 if(!s.id)return empty()
 let n=s.n,w=Math.min(26,Math.max(17.2,230/(n+1.4)))*s.scale
 let h=Math.max(114,71+n*6.9)*(s.height||1)
 const grid=s.layout?gridLayout(n,s.layout):null
 if(grid){h=grid.height;w=grid.width}
 return `<section class="play"><div class="split"><h1>Гримуар</h1>${B(icon(4)+progress(),'invite()')}</div>
 <div class="board ${grid?'lined':''}" style="--ms:${s.mscale||1};--tall:${h};--token:${w}cqw"><div class="ring"></div>
 <div class="hub">${icon(7)}<h2>${s.players.filter(p=>!p.dead).length} из ${n}</h2><small>в живых</small>${B('Ночь '+s.night,'go(2)')}</div>
 ${join(s.players,(p,i)=>{
 let a=2*Math.PI*((s.reverse?-i:i)+(s.turn||0))/n
 let offset=n>=11?.106:n>=9?.06:0
 a+=offset*Math.sin(2*a)
 let x=p.x??50+(49-w/2)*Math.sin(a),y=p.y??48+(46-w*.5*100/h)*-Math.cos(a)
 if(grid){let point=grid.point(i);x=p.x??point[0];y=p.y??point[1]}
 let r=roles[p.r]
 return `<button data-seat="${i}" class="seat ${p.dead?'dead':''} ${p.key?'g'+r.g:''}" style="--x:${x}%;--y:${y}%;--spin:${p.angle||0}deg" aria-label="${pname(p)} ${p.key?r.name:'Ожидает'}">${medal(p.key?p.r:-1,0,p.key?r.name:'Место '+p.n)}<span class="num">${p.n}</span><label>${p.dead?(p.used?'† ':'† ◈ '):''}${pname(p)}</label>${s.badges&&p.key?nightBadge(p):''}</button>
 ${join(p.marks,(m,j)=>{
 let angle=a+Math.PI+(j%2?-1:1)*Math.ceil(j/2)*.9+(Math.cos(a)>.88?.46:0)
 let tx=m[2]??x+Math.sin(angle)*(w/2+4),ty=m[3]??y-Math.cos(angle)*(w/2+6)*100/h
 return `<button class="charm" data-mark="${i}-${j}" style="--x:${tx}%;--y:${ty}%" title="${esc(m[1])} · ${pname(p)}" aria-label="${esc(m[1])} у игрока ${p.n}">${markIcon(m)}<sup>${p.n}</sup></button>`
 })}`
 })}
 ${join(s.extra,(t,j)=>`<button data-extra="${j}" class="extra" style="--x:${s.extraXY?.[j]?.[0]??(20+j%4*20)}%;--y:${s.extraXY?.[j]?.[1]??(35+Math.floor(j/4)*8)%85}%">${t.startsWith("Роль · ")&&roles.find(r=>r.name===t.slice(7))?medal(roles.find(r=>r.name===t.slice(7)).id,62):esc(t)}</button>`)}
 </div>
 <div class="actions">${B('Раздать вручную','localMenu()')}${B('Расстановка','layout()')}${B('Напоминание','chooseTarget()')}</div>
 <div class="line"></div><div class="split"><h2>Маски Демона</h2>${B(icon(5)+'Показать','showBluffs()')}</div>
 <div class="row bluffs">${arr(3,i=>B(medal(s.bluffs[i])+(roles[s.bluffs[i]]?.name||'Выбрать'),`bluff(${i})`,'bare'))}</div></section>`
}
function nightBadge(p){
 let get=f=>order.map((v,i)=>[...v,i]).sort((a,b)=>(a[1]===-2?2.5:a[4])-(b[1]===-2?2.5:b[4])).filter(([a,id])=>(a===f||a==='*')&&(id<0||has(id))).findIndex(x=>x[1]===p.r)+1
 return `<span class="badge">${get('f')||'–'} / ${get('n')||'–'}</span>`
}
function chooseTarget(){pop('Кому добавить метку?',join(s.players,(p,i)=>B(p.n+' · '+pname(p),`marks(${i})`,'full bare')))}
function inspectMark(i,j){
 let m=s.players[i].marks[j]
 pop(esc(m[1]),`<div class="center">${markIcon(m,74)}<p>${roles[m[0]]?.name||'Напоминание'}</p></div>
 <label>У игрока<select onchange="moveMark(${i},${j},+this.value)">${join(s.players,(p,k)=>`<option value="${k}" ${k===i?'selected':''}>${k+1} · ${pname(p)}</option>`)}</select></label>
 ${B('Снять жетон',`s.players[${i}].marks.splice(${j},1);shut();render()`,'primary')}`)
}
function moveMark(i,j,k,x,y){
 let m=s.players[i].marks.splice(j,1)[0]
 s.players[k].marks.push(x===undefined?m.slice(0,2):[m[0],m[1],x,y]);shut();render()
}
function bindSeats(){
 const field=$('.board')
 if(!field)return
 let parts=field.querySelectorAll('[data-seat], [data-mark], [data-extra]')
 const clamp=(n,g)=>Math.max(g,Math.min(100-g,n))
 function place(el,x,y){
 let a=el.offsetWidth/field.clientWidth*50+.4,b=el.offsetHeight/field.clientHeight*50+.4
 let pos=[clamp(x,a),clamp(y,b+(el.hasAttribute('data-seat')?3:0))]
 el.style.left=pos[0]+'%';el.style.top=pos[1]+'%';return pos
 }
 const busy=[...field.querySelectorAll('.seat,.seat label,.hub button,.hub h2')].map(el=>el.getBoundingClientRect())
 const bounds=field.getBoundingClientRect()
 function positionMark(el,i,j){
  const p=s.players[i],m=p.marks[j],seat=field.querySelector('[data-seat="'+i+'"]'),r=el.offsetWidth/2
  if(m.length<4){
   let best=Infinity,chosen
   for(let step=0;step<96;step++){
    const a=step*Math.PI/12,d=seat.offsetWidth*.5+r+3+Math.floor(step/24)*r*.95
    const x=seat.offsetLeft+Math.sin(a)*d,y=seat.offsetTop+Math.cos(a)*d
    if(x<r+3||y<r+3||x>bounds.width-r-3||y>bounds.height-r-3)continue
    let score=d+Math.hypot(x-bounds.width/2,y-bounds.height/2)*.24
    for(let rect of busy){
     const dx=Math.max(0,rect.left-bounds.x-x,x+bounds.x-rect.right),dy=Math.max(0,rect.top-bounds.y-y,y+bounds.y-rect.bottom)
     score+=Math.max(0,r+3-Math.hypot(dx,dy))*8
    }
    if(score<best){best=score;chosen=[100*x/bounds.width,100*y/bounds.height]}
   }
   if(chosen){place(el,...chosen);m.push(...chosen)}
  }
  busy.push(el.getBoundingClientRect())
 }
 parts.forEach(el=>{
 const {seat:index,mark,extra}=el.dataset
 let [i,j]=mark?mark.split('-').map(Number):[+index],start,dragged=false,pos
 place(el,parseFloat(el.style.getPropertyValue('--x')),parseFloat(el.style.getPropertyValue('--y')))
 if(mark)positionMark(el,i,j)
 el.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 start={x:e.clientX,y:e.clientY,cx:el.offsetLeft,cy:el.offsetTop,id:e.pointerId};dragged=false;el.setPointerCapture(e.pointerId);el.style.zIndex=9
 }
 el.onpointermove=e=>{
 if(start?.id!==e.pointerId||(!dragged&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<5))return
 dragged=true
 pos=place(el,(start.cx+e.clientX-start.x)*100/field.clientWidth,(start.cy+e.clientY-start.y)*100/field.clientHeight)
 }
 el.onpointerup=el.onpointercancel=e=>{
 if(start?.id!==e.pointerId)return
 start=null;el.style.zIndex=''
 if(!dragged)return
 if(mark){
 let to=i
 field.querySelectorAll('[data-seat]').forEach(u=>{if(Math.hypot(pos[0]*field.clientWidth/100-u.offsetLeft,pos[1]*field.clientHeight/100-u.offsetTop)<u.offsetWidth*.56)to=+u.dataset.seat})
 if(to!==i){moveMark(i,j,to);return}
 s.players[i].marks[j].splice(2,2,...pos)
 }else if(extra!==undefined){(s.extraXY??=[])[+extra]=pos}
 else [s.players[i].x,s.players[i].y]=pos
 save()
 }
 el.onclick=e=>{if(dragged&&e.detail)return
 if(mark)inspectMark(i,j);else if(extra!==undefined)editExtra(+extra);else seat(i)}
 })
}
function editExtra(i){pop('Жетон',`<input id="edit" maxlength="100" value="${esc(s.extra[i])}">${B('Сохранить',`s.extra[${i}]=$('#edit').value;shut();render()`,'full')}${B('Убрать',`dropExtra(${i})`,'full bare')}`)}
function dropExtra(i){s.extra.splice(i,1);s.extraXY?.splice(i,1);shut();render()}
function markIcon([i,t],size){
 if(i>=0)return medal(i,size,t)
 return `<span class="statusmark" style="${size?'width:'+size+'px;':''}">${t==='Пьяный'?'⚗':t==='Отравленный'?'☠':'✦'}<small>${esc(t)}</small></span>`
}
function showBluffs(){
 if(s.bluffs.filter(x=>roles[x]).length!==3)return toast('Выберите три маски')
 shut();modal.className='single';modal.innerHTML=B(join(s.bluffs,i=>medal(i)),'shut()','alone trio','aria-label="Скрыть блефы"');modal.showModal()
}
function spy(){
 shut();modal.className='single'
 modal.innerHTML=`<div class="spy" onclick="shut()">${board()}<p>${join(s.players,p=>p.marks.length?`№ ${p.n} · ${p.marks.map(m=>esc(m[1])).join(', ')}<br>`:'')}</p></div>`
 modal.showModal()
}
function layout(){
 pop('Расстановка',`<p>Перетаскивайте жетоны и метки отдельно. Чтобы сменить цель, положите метку прямо на другого игрока.</p>${layoutMenu(true)}
 <label>Размер ролей<input type="range" min=".65" max="1.38" step=".01" value="${s.scale}" oninput="s.scale=+this.value;render()"></label>
 <label>Высота поля<input type="range" min=".75" max="1.7" step=".05" value="${s.height||1}" oninput="s.height=+this.value;render()"></label>
 <label>Размер напоминаний<input type="range" min=".7" max="1.6" step=".05" value="${s.mscale||1}" oninput="s.mscale=+this.value;render()"></label>
 <label class="row"><input type="checkbox" ${s.badges?'checked':''} onchange="s.badges=this.checked;render()">Порядок пробуждений на ролях</label>
 <div class="actions">${B('↶ Влево','arrange(-1)')}${B('Вправо ↷','arrange(1)')}${B('Отразить','arrange(0,true)')}${B('Сбросить высоту','s.height=1;shut();render()')}${B('Восстановить круг','chooseLayout(0)')}</div>${B('Готово','shut()','primary')}`)
}

function targets(){
 let n=s.n,min=1+(n>=10)+(n>=13),out=n<7?n-5:(n-7)%3
 out=Math.max(0,out+Number(has(23))+Number(has(21))-Number(has(20)))
 return [n-min-out-Number(!has(25)),out,min,has(25)?0:1]
}
function issues(){
 let a=[]
 if(has(0)&&![1,2,9,10].some(has))a.push('Хагриду нужен Рон, Гермиона, Гарри или Невилл.')
 if(has(22)&&!has(19))a.push('Волан-де-Морту нужна Нагайна.')
 if(has(21)&&!has(14))a.push('Люциусу нужен Драко.')
 if(s.pick.filter(i=>i>=22).length!==1)a.push('Выберите одного Лорда или Пожирателей Смерти.')
 if(has(25)&&!s.pick.some(i=>i<13))a.push("Для Пожирателей нужен Горожанин.")
 if(has(25)&&!s.pick.some(i=>roles[i].g===2))a.push('Выберите Приспешника.')
 if(roles.filter(r=>r.g<2&&!has(r.id)).length<3+Number(has(16)))a.push("Оставьте три свободные добрые роли для блефов и отдельную роль для Локонса, если он в игре.")
 if(has(16)&&!roles.some(r=>!r.g&&!has(r.id)))a.push('Оставьте свободного Горожанина для Локонса.')
 return a
}
function setup(){
 const tar=targets(),n=count(),active=!!s.id
 return `<div class="grid"><aside class="panel"><h2>Число игроков</h2><div class="count">${B('−','resizeGame(-1)','',active||s.n<=5?'disabled':'')}<strong>${s.n}</strong>${B('+','resizeGame(1)','',active||s.n>=15?'disabled':'')}</div>
 <div class="summary">${join(groups,(t,i)=>`<div class="split g${i}" data-short="${['Горожане','Изгои','Приспеш.','Лорды'][i]}"><span>${t}</span><b>${s.pick.filter(j=>j!==25&&roles[j].g===i).length} / ${tar[i]}</b></div>`)}</div>
 <div class="stack">${active?B('Новая игра','resetAsk()'):B(icon(6)+'Подобрать роли','autoPick()','bare')+B('Снять выбор','s.pick=[];render()','bare')}</div>
 <div class="dock"><b>${n} из ${s.n} ролей</b>${B(icon(4)+(active?'Открыть раздачу':'Начать раздачу'),active?'invite()':'prepare()','primary')}</div>
 ${active?'':`<div class="warn">${issues().join(' ')}</div>`}</aside>
 <section><div class="split"><h1>Выбор ролей</h1>${B('Список ролей','catalog()')}</div>
  <label class="row skills"><input type="checkbox" ${s.abilities?"checked":""} onchange="s.abilities=this.checked;render()">Показать способности ролей</label>
 ${active?'<p>Состав зафиксирован до новой игры.</p>':''}
 ${join(groups,(t,g)=>`<h2 class="section g${g}"><i class="dot"></i>${t}</h2><div class="cards">${join(roles.filter(r=>r.g===g),r=>`<div class="choice g${g} ${has(r.id)?'selected':''}">${B(`<span class="tick">${has(r.id)?'✓':''}</span>${medal(r.id)}<span><b>${r.name}</b><small>${r.id===25?'Вариант без Демона':r.time}${s.abilities?' · '+r.desc:''}</small></span>`,`toggle(${r.id})`,'choose bare',`aria-pressed="${has(r.id)}"`)}${B('<span>i</span>',`info(${r.id})`,'info bare','aria-label="Способность '+r.name+'"')}</div>`)}</div>`)}
 </section><div class="mobileDock"><b>${n} из ${s.n} ролей</b>${B(icon(4)+(active?'Открыть раздачу':'Начать раздачу'),active?'invite()':'prepare()','primary')}</div></div>`
}
function resizeGame(d){s.n+=d;render()}
function toggle(i){if(s.id)return info(i);if(has(i))s.pick=s.pick.filter(x=>x!==i);else{if(i>=22)s.pick=s.pick.filter(j=>j<22);s.pick.push(i)}render()}
function shuffled(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/2**32*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function autoPick(){
 for(let j=0;j<200;j++){
 s.pick=[shuffled([22,23,24])[0]]
 let m=targets()[2];if(has(22))s.pick.push(19),m--
 s.pick.push(...shuffled([17,18,19,20,21].filter(i=>!has(i))).slice(0,m))
 let [town,out]=targets()
 if(has(21))s.pick.push(14),out--
 s.pick.push(...shuffled([13,14,15,16].filter(i=>!has(i))).slice(0,Math.max(0,out)),...shuffled(roles.slice(0,13).map(r=>r.id)).slice(0,town))
 if(count()===s.n&&!issues().length)break
 }render()
}
const detail=r=>`<div class="item g${r.g}">${medal(r.id)}<div><b>${r.name}</b><p>${r.time}. ${r.desc}</p></div></div>`
function info(i){pop(types[roles[i].g],detail(roles[i]) + B('Показать жетон',`largeRole(${i})`,'full pad'))}

const options=(a,current)=>join(a,i=>`<option value="${i}" ${i===current?'selected':''}>${roles[i].name}</option>`)
function prepare(){
 let err=issues();if(count()!==s.n)err.unshift('Нужно выбрать ровно '+s.n+' ролей. Сейчас выбрано '+count()+'.')
 if(err.length)return pop('Проверьте состав',join(err,t=>'<p>'+t+'</p>'))
 let diff=targets().some((v,g)=>s.pick.filter(i=>i!==25&&roles[i].g===g).length!==v)
 pop('Раздача ролей',`<p>${s.n} игроков получат по одной случайной роли. Первое место на эллипсе расположено сверху, остальные идут по часовой стрелке.</p>${layoutMenu(false)}${diff?'<p class="warn">Состав отличается от рекомендуемого. Выбранные роли сохранятся.</p>':''}
 ${has(16)?`<label>Какую роль показать Локонсу<select id="fake">${options(roles.filter(r=>!r.g&&!has(r.id)).map(r=>r.id))}</select></label>`:''}
 ${has(25)?`<label>Злой Горожанин<select id="evil">${options(s.pick.filter(i=>i<13))}</select></label>`:''}
 ${has(22)?'<p>Нагайну и Гарри отмечу Крестражами. Остальных выберу случайно. Метки можно менять.</p>':''}
 ${B('Перемешать и раздать','deal()','primary')}`)
}
function deal(){
 s.layout=Number($("#formation")?.value||0);s.id=uuid();s.fake=Number($('#fake')?.value??-1);s.evil=Number($('#evil')?.value??-1)
 s.players=shuffled(s.pick.filter(i=>i!==25)).map((r,i)=>({r,name:'',n:i+1,marks:[],evil:roles[r].g>1||r===s.evil}))
 if(has(22)){
 let hs=[19,10].filter(has);hs.push(...shuffled(s.pick.filter(i=>![19,10,22].includes(i))).slice(0,3-hs.length));for(let r of hs)by(r).marks.push([22,'Крестраж'])
 }
 if(by(s.evil))by(s.evil).marks.push([25,'Злой Горожанин'])
 s.bluffs=shuffled(roles.filter(r=>r.g<2&&!has(r.id)&&r.id!==s.fake).map(r=>r.id)).slice(0,3)
 save();go(1);invite();host()
}


let passing=false,channel,release,hostReady=false
function link(){return location.href.split('#')[0]+'#'+s.id}
function invite(){
 let qr=qrcode(0,'M');qr.addData(link());qr.make()
 pop('Раздача ролей',`<div class="center"><div class="qr">${qr.createSvgTag(4,4)}</div><b id="progress">${progress()}</b><p id="status">${statusText()}</p></div><input readonly id="url" value="${esc(link())}" onclick="this.select()">
 ${B('Копировать ссылку','copyLink()','primary')}<p><small>Оставьте гримуар открытым на этом устройстве. Отправьте ссылку только своим игрокам. Номер занимает тот, кто первым его укажет.</small></p>${B('Передать свой телефон','localMenu()','full')}${B('К игровому полю','go(1)','bare full')}`)
}
async function copyLink(){try{await navigator.clipboard.writeText($('#url').value);toast('Ссылка скопирована')}catch{$('#url').select();document.execCommand('copy')}}
function progress(){return 'Получили роль · '+s.players.filter(p=>p.key).length+' из '+s.n}
function statusText(){return online?'● Приём игроков открыт':hostReady?'Соединяемся с сетью… Можно раздать на этом телефоне.':'Ожидание ведущего. Если открыты две вкладки гримуара, закройте вторую.'}
function updateStatus(v){online=v;if($('#status'))$('#status').textContent=statusText()}
function claim(d){
 if(!d||!Number.isInteger(d.n)||typeof d.key!=='string'||!/^[a-f0-9-]{36}$/.test(d.key))return {error:'Неверный запрос'}
 let p=s.players[d.n-1]
 if(!p)return {error:'Такого места нет. Проверьте номер.'}
 let old=s.players.find(x=>x.key===d.key)
 if(old&&old!==p)return {error:'Вы уже получили место № '+old.n}
 if(p.key&&p.key!==d.key)return {error:'Место занято. Уточните номер у ведущего.'}
 if(!p.key){p.name=typeof d.name==='string'?d.name.trim().slice(0,22):'';p.key=d.key;save()
 if(!passing){
 const before=$('.board')
 if(before){let part=$('#part1');part.innerHTML=board();bindSeats()}
 else render()
 }
 if($('#progress'))$('#progress').textContent=progress()}
 return ticket(p)
}
function ticket(p){return {n:p.n,r:p.r===16?s.fake:p.r,evil:p.evil&&p.r<17}}
function host(){
 let id=s.id
 if(!id||room)return
 const run=()=>new Promise(resolve=>{
 release=resolve;hostReady=true;updateStatus(false)
 if(window.BroadcastChannel){channel=new BroadcastChannel(id);channel.onmessage=e=>{if(e.data?.ask&&s.id===id)channel.postMessage({to:e.data.ask.key,...claim(e.data.ask)})}}
 function start(){
 if(s.id!==id||!window.Peer)return
 let h=peer=new Peer('hogwarts-'+id)
 h.on('open',()=>updateStatus(true))
 h.on('connection',c=>c.on('data',d=>{if(s.id===id&&c.open)c.send(claim(d))}))
 h.on('disconnected',()=>{if(h===peer){updateStatus(false);setTimeout(()=>{if(h===peer&&!h.destroyed)h.reconnect()},1800)}})
 h.on('error',e=>{if(['peer-unavailable','webrtc'].includes(e.type)||h!==peer)return;updateStatus(false);peer=null;h.destroy();setTimeout(start,5500)})
 }start()
 })
 if(navigator.locks)navigator.locks.request('host-'+id,{ifAvailable:true},async lock=>{if(!lock){book.innerHTML=logo+'<div class="letter"><h2>Гримуар открыт в другой вкладке</h2><p>Продолжите там или закройте её и обновите эту страницу.</p>'+B('Обновить','location.reload()','primary')+'</div>';shut();return}return (async()=>{if(s.id===id){let latest=JSON.parse(localStorage.getItem(key));if(latest?.id===id){s=latest;render();await run()}}})()})
 else run()
}
function localMenu(){pop('Выберите место',`<p>Нажмите номер и передайте телефон игроку. Галочкой отмечены выданные роли.</p><div class="numbers">${join(s.players,p=>B(p.n+(p.key?' ✓':''),`pass(${p.n})`))}</div>`)}
function pass(n){let p=s.players[n-1];passing=true;shut();window.scrollTo(0,0);book.innerHTML=logo+`<div class="letter">${fan()}<h1>Место № ${n}</h1><p>Передайте телефон игроку</p>${B('Показать роль',`localShow(${n})`,'primary')}${B('Вернуть ведущему','backHost()','full bare')}</div>`}
function localShow(n){let p=s.players[n-1];p.key||='local';save();reveal(ticket(p))}
function backHost(){passing=false;go(1)}
function envelope(){return '<div class="envelope"><div class="seal">H</div></div>'}
function fan(){return '<div class="invitation" aria-hidden="true"><i></i><i></i><i></i></div>'}
function guest(){scrollTo(0,0);
 let old=JSON.parse(localStorage.getItem('seat-'+room)||'{}')
 book.innerHTML=logo+`<section class="letter">${fan()}<h1>Ваша карта</h1><p>${old.n?'Ваша роль уже ждёт вас.':'Укажите номер места за столом.'}</p>
 <form onsubmit="receiveTicket();return false"><label>Номер места<input required type="number" id="seat" inputmode="numeric" min="1" max="15" placeholder="От 1 до 15" value="${old.n||''}" ${old.n?'readonly':''}></label>
 ${old.n?'':'<label>Имя <small>· по желанию</small><input id="name" maxlength="22" placeholder="Как вас называть?"></label>'}
 <button class="primary" id="receive">${icon(4)}Показать роль</button><p id="error" role="status"></p></form></section>`
}
function receiveTicket(){
 let id=localStorage.getItem('token-'+room)||uuid();localStorage.setItem('token-'+room,id)
 const ask={n:Number($('#seat').value),name:$('#name')?.value,key:id}
 $('#receive').disabled=true;$('#error').textContent='Ищем ведущего…'
 let done=false,bc=window.BroadcastChannel?new BroadcastChannel(room):null,h
 const finish=d=>{
 if(done)return;done=true;bc?.close();h?.destroy()
 if(d.error){$('#error').textContent=d.error;$('#receive').disabled=false;return}
 if(!roles[d.r]||d.n!==ask.n)return guest()
 localStorage.setItem('seat-'+room,JSON.stringify({n:d.n}));reveal(d)
 }
 if(bc){bc.onmessage=e=>{if(e.data?.to===id)finish(e.data)};bc.postMessage({ask})}
 setTimeout(()=>{if(done||!window.Peer)return
 h=guestPeer=new Peer();h.on('open',()=>{let c=h.connect('hogwarts-'+room,{reliable:true});c.on('open',()=>c.send(ask));c.on('data',finish)})
 h.on('error',()=>finish({error:'Ведущий недоступен. Проверьте, открыта ли раздача, и попробуйте снова.'}))
 },180)
 setTimeout(()=>finish({error:'Не удалось связаться с ведущим. Попробуйте другую сеть или телефон ведущего.'}),16000)
}

function reveal(d){
 const r=roles[d.r]
 window.scrollTo(0,0)
 if(document.hidden)return hideRole()
 book.innerHTML=`<div class="ritual"><canvas aria-hidden="true"></canvas>
 <div class="deck" aria-hidden="true">${[-2,2,-1,1,0].map(k=>`<i style="--a:${k*17}deg;--side:${k*26}vw;--z:${Math.abs(k)*12}px"></i>`).join('')}</div>
 <section class="reveal g${r.g}"><div class="sub">Место № ${d.n}</div>
 ${medal(r.id)}<div class="sub">${types[r.g]}${d.evil?' · злой':''}</div>
 <h1>${r.name}</h1><div class="orn">✦</div><b>${r.time}</b><p>${r.desc}</p>
 ${B('Скрыть роль','hideRole()','primary')}</section></div>`
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)magic($('.ritual canvas'))
}
function magic(canvas){
 const ctx=canvas.getContext('2d'),w=innerWidth,h=innerHeight,k=Math.min(devicePixelRatio,2)
 canvas.width=w*k;canvas.height=h*k;ctx.scale(k,k);ctx.translate(w/2,h/2)
 let radius=Math.min(w*.48,h*.37)
 const dust=Array.from({length:420},(_,j)=>({a:j*2.4,s:Math.random(),v:.45+Math.random()*.9,b:Math.random()*7}))
 let start=performance.now()
 function frame(now){
 if(!canvas.isConnected)return
 let t=(now-start)/1000
 ctx.clearRect(-w/2,-h/2,w,h)
 let flash=Math.exp(-((t-1.98)**2)*26),g=ctx.createRadialGradient(0,0,0,0,0,radius*1.9)
 g.addColorStop(0,'#fff9cb');g.addColorStop(.43,'#fac681');g.addColorStop(1,'#ab530000')
 ctx.globalAlpha=.15+flash*.85;ctx.fillStyle=g;ctx.fillRect(-w/2,-h/2,w,h)
 ctx.globalCompositeOperation='lighter'
 for(let j=0;j<10;j++){
 ctx.beginPath()
 for(let m=0;m<=68;m++){
 let u=m/68,a=j*.628+t*1.45+u*.94+Math.sin(u*9+t*5)*.05
 let r=radius*(.6+u*1.35)*(Math.min(1,t)*.45+.55)
 ctx.lineTo(Math.sin(a)*r,Math.cos(a)*r)
 }
 ctx.strokeStyle='#ffc064';ctx.lineWidth=1.25;ctx.globalAlpha=Math.min(.62,t*.7)*Math.max(0,1-t/2.8);ctx.stroke()
 }
 dust.forEach(({a,s,v,b},i)=>{
 let burst=Math.max(0,t-1.84),angle=a+Math.min(t,2.35)*v*.9
 let r=radius*(.18+s*1.7+(i%4?1:0)*burst*v*1.05)
 let x=r*Math.cos(angle),y=r*Math.sin(angle)-t*8
 let size=(.4+s*1.45)*(1+flash*2)
 ctx.fillStyle=i%3?'#fbb851':'#fff7df'
 ctx.globalAlpha=(.58+.41*Math.sin(b+t*5))*Math.min(1,t*2)*Math.min(1,(6-t)/2)
 ctx.fillRect(x,y,size,size)
 if(i%13===0){ctx.fillRect(x-size*2,y,size*5,.7);ctx.fillRect(x,y-size*3,.8,size*7)}
 })
 if(t<6)requestAnimationFrame(frame);else canvas.remove()
 }
 requestAnimationFrame(frame)
}

function hideRole(){scrollTo(0,0);if(room)return guest();book.innerHTML=logo+`<div class="letter">${envelope()}<h2>Роль скрыта</h2><p>Верните телефон ведущему</p>${B('Я ведущий','backHost()','primary')}</div>`}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&$('.reveal'))hideRole()})
window.addEventListener('hashchange',()=>location.reload())


function empty(){return `<div class="letter">${envelope()}<h2>Гримуар пока пуст</h2><p>Выберите роли и начните раздачу.</p>${B('Подготовка','go(0)','primary')}</div>`}
function pname(p){return esc(p.name)||'Игрок '+p.n}

function renameSeat(i,value){
 let p=s.players[i];p.name=value;save()
 let label=document.querySelectorAll('.seat label')[i];if(label)label.textContent=(p.dead?(p.used?'† ':'† ◈ '):'')+(value||'Игрок '+p.n)
}
function seat(i){
 let p=s.players[i],r=roles[p.r]
 pop('Место № '+p.n,`<div class="item g${r.g}">${medal(p.r,60)}<div><b>${r.name}</b><br>${p.evil?'Зло':'Добро'} · ${p.key?'Роль выдана':'Ожидает'}${p.r===16?' · видит '+roles[s.fake].name:''}</div></div>
 <input aria-label="Имя игрока" placeholder="Имя игрока" maxlength="22" value="${esc(p.name)}" oninput="renameSeat(${i},this.value)">
 ${B(icon(5)+'Показать роль',`largeRole(${p.r})`,'primary')}
 <div class="actions">${B(p.dead?'Оживить':'Отметить смерть',`change(${i},'dead')`)}${B('Напоминания',`marks(${i})`)}${p.dead?B(p.used?'Вернуть голос':'Потратить голос',`change(${i},'used')`):''}</div>
 ${B("Повернуть жетон на 90°",`rotateOne(${i})`,"full")}
 ${join(p.marks,([id,t],j)=>B(markIcon([id,t],30)+esc(t)+' ×',`removeMark(${i},${j})`,'full bare'))}
 <details><summary>Изменить игрока</summary><div class="stack pad">${B('Сменить сторону',`change(${i},'evil')`)}${B('Поменять роли местами',`switchPlayers(${i})`)}${B('Заменить роль',`replaceRole(${i})`)}${B('Освободить место для повторной выдачи',`freeSeat(${i})`)}</div></details>`)
}
function freeSeat(i){pop('Освободить место?',`<p>Роль останется на месте № ${i+1}. Её можно будет получить заново с другого устройства.</p>${B('Освободить',`delete s.players[${i}].key;shut();render()`,'primary')}`)}
function replaceRole(i){pop('Заменить роль',`<select id="replacement">${options(roles.filter(r=>!has(r.id)&&![16,25,s.fake].includes(r.id)).map(r=>r.id))}</select>${B('Заменить',`replaceWith(${i},+$('#replacement').value)`,'primary')}`)}
function replaceWith(i,r){let p=s.players[i];s.pick[s.pick.indexOf(p.r)]=r;s.reserve=s.reserve?.filter(x=>x!==r);p.r=r;p.evil=roles[r].g>1;s.bluffs=s.bluffs.filter(x=>x!==r);if(s.bluffs.length<3){let a=roles.find(x=>x.g<2&&!has(x.id)&&!s.bluffs.includes(x.id)&&s.fake!==x.id);if(a)s.bluffs.push(a.id);s.reserve=s.reserve?.filter(x=>!s.bluffs.includes(x))}render();seat(i)}
function change(i,k){let p=s.players[i];p[k]=!p[k];if(k==='dead')p.used=false;render();seat(i)}
function removeMark(i,j){s.players[i].marks.splice(j,1);render();seat(i)}
function marks(i){
 pop('Напоминания',`<h3>${pname(s.players[i])}</h3><div class="actions">${B('Пьяный',`addMark(${i},-1,'Пьяный')`)}${B('Отравленный',`addMark(${i},-1,'Отравленный')`)}</div>
 ${B("Добавить несколько",`multiMark(${i})`,"full")}${recentMarks(i)}
 <form class="row" onsubmit="addMark(${i},-1,this.note.value);return false"><input name="note" maxlength="60" placeholder="Своя метка" required>${B('+','')}</form>
 ${join([...roles].sort((a,b)=>Number(has(b.id))-Number(has(a.id))),r=>`<div class="item g${r.g}">${medal(r.id,40)}<div><b>${r.name}</b><div class="actions">${join(r.marks,(m,j)=>B(m,`addMark(${i},${r.id},roles[${r.id}].marks[${j}])`))}</div></div></div>`)}`)
}

function bluff(i){pop('Маска Демона',join([0,1],g=>'<h3>'+groups[g]+'</h3>'+ (join(roles.filter(r=>r.g===g&&!has(r.id)&&!s.bluffs.includes(r.id)&&r.id!==s.fake),r=>B(medal(r.id,52)+r.name,`s.bluffs[${i}]=${r.id};s.reserve=s.reserve?.filter(x=>x!==${r.id});shut();render()`,'full bare'))||'<p>Все роли заняты</p>')))}

function arrange(d=0,rev=false,reset=false){s.turn=reset?0:(s.turn||0)+d;s.reverse=reset?false:rev?!s.reverse:s.reverse;s.players.forEach(p=>{delete p.x;delete p.y});s.players.forEach(p=>p.marks.forEach(m=>m.length=2));if(reset){s.scale=1;s.height=1;s.mscale=1};render();shut()}

function nightRows(){
 return order.map(([phase,id,tag,hint],i)=>({phase,id,tag:id===-2&&has(25)?'Знакомство Приспешников':tag,hint:id===-2?introText():hint,i})).filter(({phase,id,tag})=>{
 if(phase!=='*'&&phase!==(later?'n':'f'))return false
 if(id<0)return true
 if(all||s.copies.includes(id))return true
 if(!has(id))return false
 return showDead||!by(id)?.dead||[11,12,15].includes(id)||id===4&&tag.includes('смерти')
 }).sort((a,b)=>(a.id===-2?2.5:a.i)-(b.id===-2?2.5:b.i))
}
function night(){
 let rows=nightRows(),done=rows.filter(r=>s.checks.includes(r.i)).length
 return `<section class="compact" id="night"><div class="split"><h1>Порядок ночи</h1><b>${done} / ${rows.length}</b></div>
 <div class="actions">${B('Первая ночь','switchNight(false)',!later?'on':'')}${B('Другие ночи','switchNight(true)',later?'on':'')}</div>
 <div class="split"><label class="row"><input type="checkbox" ${all?'checked':''} onchange="all=this.checked;render()">Все роли</label><label class="row"><input type="checkbox" ${showDead?'checked':''} onchange="showDead=this.checked;render()">Мёртвые</label></div>
 <details><summary>Как вести ночь · копирование и спорные шаги</summary>
 <p>Это предложенный порядок для листа 1.2. Условные шаги выполняйте только при срабатывании. В первую ночь нет плановых атак, но реакции на смерть остаются. Сначала яд, затем копирование, защита и атаки. Цели Василиска проверяйте по всей ночи, включая уже проснувшихся. Ограничение Люпина учитывайте до фиксации смертей. Рон получает информацию последним.</p>
 <p>Для Минервы и Геллерта добавьте роль на эту ночь. Уже прошедший шаг проведите сразу, дневные способности не требуют пробуждения.</p>
 <select onchange="if(this.value){s.copies.push(+this.value);render()}"><option value="">Добавить скопированную роль</option>${options(roles.filter(r=>r.id!==25&&!s.copies.includes(r.id)).map(r=>r.id))}</select></details>
 ${join(s.copies,(id,i)=>B(roles[id].name+' ×',`s.copies.splice(${i},1);render()`))}
 ${join(rows,({id,tag,hint,i},k)=>{
 let r=roles[id],p=by(id),ok=s.checks.includes(i)
 return `<div id="step${i}" class="item ${r?'g'+r.g:''} ${ok?'done':''}">${r?B(medal(id,56),`info(${id})`,'bare','aria-label="'+r.name+'"'):icon(2)}<div><b>${k+1}. ${r?r.name:tag}</b>${r?`<br><small>${p?'№ '+p.n+' '+esc(p.name)+(p.dead?' †':'')+' · ':''}${tag}${s.copies.includes(id)?' · копия':''}</small>`:''}<p>${hint}</p>${id===-2&&s.id&&!has(25)?B("Показать блефы","showBluffs()"):""}</div><input type="checkbox" aria-label="Шаг ${k+1}" ${ok?'checked':''} onchange="check(${i})"></div>`
 })}
 <div class="actions">${B('Снять отметки','s.checks=[];render()')}${B('Перейти к ночи '+(s.night+1),'advance()','primary')}</div>
 <h2>Дневные способности</h2>${join([1,7,8,9,13,15,16,17,24].filter(i=>all||has(i)),i=>detail(roles[i]))}</section>`
}
function switchNight(v){if(later===v)return;later=v;render();if($('#night').getBoundingClientRect().top < -120)$('#night').scrollIntoView()}
function check(i){s.checks=s.checks.includes(i)?s.checks.filter(x=>x!==i):[...s.checks,i];save();let row=$('#step'+i);row.classList.toggle('done',s.checks.includes(i));let rows=nightRows();$('#night .split b').textContent=rows.filter(r=>s.checks.includes(r.i)).length+' / '+rows.length}
function advance(){s.night++;s.checks=[];s.copies=[];later=true;go(2)}
function swipe(){let a,el=$('#night');el.ontouchstart=e=>a=e.touches[0];el.ontouchend=e=>{let b=e.changedTouches[0],dx=b.clientX-a.clientX;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(b.clientY-a.clientY)*1.5)switchNight(dx<0)}}
function more(){return `<section class="compact"><h1>Инструменты</h1><div class="actions">${B('Список ролей','catalog()')}${B('Таблички','signs()')}${B('Все жетоны','tokens()')}${B('Добавить жетон','tokenLibrary()')}${B('Странник',`extraToken(0)`)}${B('Миф',`extraToken(1)`)}${s.id?B('Имена игроков','showRoster()')+B('Несколько напоминаний','multiMark(0)')+B('Вид Шпиона','spy()')+B('Добавить блеф','reserve()')+B('Напоминание','chooseTarget()')+B('Настройки жетонов','layout()'):''}${B('Экспорт игры','exportGame()')}${B('Новая игра','resetAsk()')}</div>
 <div class="split"><h2>Заметки рассказчика</h2>${B("Очистить","clearNotes()","bare")}</div><textarea placeholder="Тайное слово, выбор Минервы, сроки эффектов…" oninput="s.notes=this.value;save()">${esc(s.notes)}</textarea>
 ${join(s.extra,(t,i)=>B(esc(t)+' ×',`dropExtra(${i})`,'full'))}
 <p>Состояние сохраняется в этом браузере. Экспорт содержит секретные роли. Показывайте игрокам только экран их места или отдельную табличку.</p>
 <div class="line"></div><small>Фанатский карманный гримуар · Harry Potter, сценарий 1.2 из предоставленного листа. Независимый помощник рассказчика. Иллюстрации и персонажи принадлежат их правообладателям.</small></section>`}
function tokenLibrary(){
 pop('Добавить жетон',B('Произвольный жетон','extraToken()','full')+join(roles,r=>B(medal(r.id,56)+r.name,`s.extra.push('Роль · '+roles[${r.id}].name);go(1)`,'full bare')))
}
function reserve(){
 const pool=roles.filter(r=>r.g<2&&!has(r.id)&&r.id!==s.fake&&!s.bluffs.includes(r.id)&&!s.reserve?.includes(r.id))
 pop('Запасные блефы','<p>Нажмите запасной блеф, чтобы поменять его местами с одной из трёх масок.</p>'+join(s.reserve||[],(id,j)=>B(medal(id,56)+roles[id].name,`swapReserve(${j})`,'full bare'))+'<h3>Добавить блеф</h3>'+join(pool,r=>B(medal(r.id,52)+r.name,`(s.reserve??=[]).push(${r.id});save();reserve()`,'full bare')))
}
function swapReserve(j){
 pop('Какую маску заменить?',join(s.bluffs,(id,i)=>B(medal(id,56)+roles[id].name,`[s.bluffs[${i}],s.reserve[${j}]]=[s.reserve[${j}],s.bluffs[${i}]];shut();render()`,'full bare'))+B('Убрать из запаса',`s.reserve.splice(${j},1);save();reserve()`,'full'))
}
function extraToken(k=2){pop('Дополнительный жетон',`<select id="kind"><option>Странник</option><option>Миф</option><option>Напоминание</option></select><input id="custom" maxlength="100" placeholder="Название и эффект">${B('Добавить',"if($('#custom').value){s.extra.push($('#kind').value+' · '+$('#custom').value);go(1)}",'primary')}`);$('#kind').selectedIndex=k}
function tokens(){pop('Жетоны',join(s.players,(p,i)=>B(medal(p.r,40)+pname(p)+' · '+roles[p.r].name+(p.dead?' †':''),`seat(${i})`,'full bare'))+join(s.extra,t=>'<p>'+esc(t)+'</p>')||'Жетонов пока нет')}
const signsList=['Да','Нет','Вы добрый','Вы злой','Вы отравлены','Вы пьяны','Вы умерли','Вы не просыпаетесь','Выберите игрока','Закройте глаза','Это ваш Демон','Это ваши Приспешники','Этот персонаж выбрал вас','Ваша новая роль','Применить способность?','Сделайте выбор','Вы выдвигали сегодня?','Вы голосовали сегодня?','Эти роли вне игры',...types]

function sign(t){if(!t)return;shut();modal.className='single';modal.innerHTML=B('<h1>'+esc(t)+'</h1>','shut()','alone');modal.showModal()}
function exportGame(){let a=document.createElement('a'),data={...s,id:undefined,players:s.players.map(p=>({...p,key:undefined,role:roles[p.r].name}))};a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='grimoire.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}

const layouts=['Эллипс','Диагональ','Горизонтальный','Вертикальный']
function layoutMenu(inGame){
 return `<label>Расположение жетонов<select id="formation" ${inGame?'onchange="chooseLayout(+this.value)"':''}>${join(layouts,(label,i)=>`<option value="${i}" ${i===(s.layout||0)?'selected':''}>${label}</option>`)}</select></label>`
}
function chooseLayout(k){s.layout=k;arrange(0,false,true)}
function gridLayout(n,kind){
 const columns=kind===3?(n>10?3:2):kind===1?3:n>9?4:3
 const rows=Math.ceil(n/columns),step=100/(columns+(kind===1?.45:0)),height=step*(rows*1.27+.3)*(s.height||1)
 return {height,width:step*.75*s.scale,point(i){
 const j=((s.reverse?-i:i)+(s.turn||0)+n*20)%n
 let x=kind===3?Math.floor(j/rows):j%columns,y=kind===3?j%rows:Math.floor(j/columns)
 let left=step*(x+.5+(kind===1&&y%2?.45:0)),top=(y+.48+(kind===1?x*.10:0))*100/(rows+.24)
 return [left,top]
 }}
}
function rotateOne(i){
 const p=s.players[i];p.angle=((p.angle||0)+90)%360
 render();shut()
}
function switchPlayers(i){
 pop('Поменять роли',`<p>Роли и стороны поменяются местами. Имена, статусы, напоминания и номера останутся у игроков.</p><select id="other">${join(s.players,(p,j)=>i===j?'':`<option value="${j}">№ ${p.n} · ${pname(p)} · ${roles[p.r].name}</option>`)}</select>${B('Поменять',`swapRoles(${i},+$('#other').value)`,'primary')}`)
}
function swapRoles(i,j){
 const a=s.players[i],b=s.players[j]
 ;[a.r,b.r]=[b.r,a.r];[a.evil,b.evil]=[b.evil,a.evil]
 shut();render()
}
function referencePage(){
 return `<div class="compact reference"><div class="split"><h1>Список ролей</h1>${B('Исходный лист',"window.open('roles.jpg','_blank')")}</div>
 <input type="search" aria-label="Поиск по ролям" placeholder="Имя или способность" oninput="searchRoles(this)">
 ${join(groups,(t,g)=>`<section><h2 class="section g${g}">${t}</h2>${join(roles.filter(r=>r.g===g),detail)}</section>`)}</div>`
}
function searchRoles(input){
 const q=input.value.trim().toLowerCase().replaceAll('ё','е')
 for(const group of input.closest('.reference').querySelectorAll('section')){
 let any=false
 for(const it of group.querySelectorAll('.item')){
 it.hidden=!it.textContent.toLowerCase().replaceAll('ё','е').includes(q)
 if(!it.hidden)any=true
 }
 group.hidden=!any
 }
}
function roleQR(){
 const url=location.href.split('#')[0]+'#roles',qr=qrcode(0,'M')
 qr.addData(url);qr.make()
 pop('Список для игроков',`<div class="qr">${qr.createSvgTag(4,4)}</div><p>Откроется описание всех персонажей без состава партии и имён игроков.</p><input id="url" readonly value="${esc(url)}" onclick="this.select()">${B('Скопировать ссылку','copyLink()','primary')}${B('Открыть список',"window.open('#roles','_blank')",'full bare')}`)
}
function catalog(){
 pop('Справочник',B('QR-код и ссылка для игроков','roleQR()','primary pad')+referencePage())
}
function recentMarks(i){
 const list=(s.recent||[]).filter(([id,t])=>!s.players[i].marks.some(m=>m[0]===id&&m[1]===t))
 if(!list.length)return ''
 return `<div class="last"><small>Недавние напоминания</small><div class="actions">${join(list,m=>B(markIcon(m,34)+esc(m[1]),`reuseMark(${i},${s.recent.indexOf(m)})`))}</div></div>`
}
function reuseMark(i,j){const m=s.recent[j];addMark(i,m[0],m[1])}
function putMark(p,id,t){
 if(!t||p.marks.some(m=>m[0]===id&&m[1]===t))return
 p.marks.push([id,t])
 s.recent=[[id,t],...(s.recent||[]).filter(m=>m[0]!==id||m[1]!==t)].slice(0,4)
}
function addMark(i,id,t){putMark(s.players[i],id,t.trim());shut();render()}
function multiMark(i){
 const list=[[-1,'Пьяный'],[-1,'Отравленный'],...[...roles].sort((a,b)=>Number(has(b.id))-Number(has(a.id))).flatMap(r=>r.marks.map(m=>[r.id,m]))]
 pop('Добавить несколько',`<p>Выберите игроков и метки. Каждую выбранную метку получат все отмеченные игроки.</p>
 <div class="actions">${B('Выбрать всех',"selectTargets(true)")}${B('Снять выбор',"selectTargets(false)")}</div>
 <div class="targets">${join(s.players,(p,k)=>`<label><input type="checkbox" name="target" value="${k}" ${i===k?'checked':''}>${p.n} · ${pname(p)}</label>`)}</div>
 <div class="groupActions">${B('Добавить выбранные','applyMarks()','primary')}<input type="search" placeholder="Найти метку или роль" oninput="filterMarks(this.value)"></div>
 ${join(list,([id,t],k)=>`<label class="row multi"><input type="checkbox" name="tag" value="${k}">${markIcon([id,t],48)}<span>${esc(t)}<br><small>${roles[id]?.name||'Состояние'}</small></span></label>`)}`)
 modal.available=list
}
function selectTargets(flag){for(let el of modal.querySelectorAll('[name=target]'))el.checked=flag}
function filterMarks(q){for(let el of modal.querySelectorAll('.multi'))el.hidden=!el.textContent.toLowerCase().includes(q.toLowerCase().trim())}
function applyMarks(){
 const targets=[...modal.querySelectorAll('[name=target]:checked')],tags=[...modal.querySelectorAll('[name=tag]:checked')]
 if(!targets.length||!tags.length)return toast('Выберите игрока и напоминание')
 for(const el of targets)for(const tag of tags)putMark(s.players[+el.value],...modal.available[+tag.value])
 shut();render()
}
function savedSigns(){return JSON.parse(localStorage.getItem('hogwarts.signs')||'[]')}
function storeSign(text){
 const val=text.trim();if(!val)return
 localStorage.setItem('hogwarts.signs',JSON.stringify([val,...savedSigns().filter(v=>v!==val)]));signs()
}
function deleteSign(i){let list=savedSigns();list.splice(i,1);localStorage.setItem('hogwarts.signs',JSON.stringify(list));signs()}
function signs(){
 pop('Таблички',`<input id="message" maxlength="120" placeholder="Свой текст"><div class="actions">${B('Показать',"sign($('#message').value)")}${B('Сохранить',"storeSign($('#message').value)")}</div>
 ${join(savedSigns(),(t,i)=>`<div class="row pad">${B(esc(t),`sign(savedSigns()[${i}])`,'full')}${B('×',`deleteSign(${i})`,'circle','aria-label="Удалить табличку"')}</div>`)}
 <div class="actions">${join(signsList,(t,i)=>B(t,`sign(signsList[${i}])`))}</div>`)
}
function clearNotes(){pop('Очистить заметки?',B('Очистить только заметки',"s.notes='';shut();render()",'primary'))}
function showRoster(){
 pop('Имена игроков',`<form onsubmit="saveNames(this);return false">${join(s.players,(p,i)=>`<label class="row"><b>${p.n}</b><input name="player" maxlength="22" value="${esc(p.name)}" placeholder="Игрок ${p.n}"></label>`)}<button class="primary">Сохранить имена</button></form>`)
}
function saveNames(form){
 form.querySelectorAll('input').forEach((el,i)=>{s.players[i].name=el.value.trim()})
 shut();render()
}


function resetAsk(){pop('Новая игра','<p>Текущая ссылка перестанет работать. Все места, роли и заметки этой партии будут очищены.</p>'+B('Начать заново','restart()','primary'))}
function restart(){s=fresh();channel?.close();peer?.destroy();release?.();peer=null;channel=null;hostReady=online=later=all=showDead=false;go(0)}
if(room==='roles')book.innerHTML=logo+referencePage()
else if(room)guest()
else{render();if(s.id){host();$('#part1').scrollIntoView()}}
modal.addEventListener('cancel',e=>{e.preventDefault();shut()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&modal.classList.contains('single'))shut()})

