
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
function medal(id,size){let r=roles[id];return `<span class="medal" style="${size?'--size:'+size+'px;':''}${r?'--pos:'+((r.x-34.5)/843*100)+'% '+((r.y-34.5)/1211*100)+'%':''}">${r?'<i></i>':'✦'}</span>`}
const logo=`<header><div class="logo" aria-label="Harry Potter"></div><div class="sub">Карманный гримуар</div></header>`
function toast(t){let el=$('#toast');(modal.open?modal:document.body).append(el);el.textContent=t;clearTimeout(timer);timer=setTimeout(()=>el.textContent='',3000)}
function pop(t,html){document.body.append($('#toast'));modal.innerHTML=`<div class="split"><h2>${t}</h2>${B('×','shut()','circle','aria-label="Закрыть"')}</div>`+html;if(!modal.open)modal.showModal();modal.scrollTop=0}
function shut(){modal.close();document.body.append($('#toast'));modal.innerHTML=''}
function go(i){page=i;shut();render();scrollTo(0,0)}
function render(){
 if(room||passing)return
 if(!s.id||hostReady)save()
 book.innerHTML=logo+`<nav>${join(['Подготовка','Гримуар','Порядок ночи','Ещё'],(t,i)=>B(icon(i)+t,`go(${i})`,page===i?'on':''))}</nav><main>${[setup,board,night,more][page]()}</main>`
 if(page===1)bindSeats()
 if(page===2)swipe()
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
 ${active?'<p>Состав зафиксирован до новой игры.</p>':''}
 ${join(groups,(t,g)=>`<h2 class="section g${g}"><i class="dot"></i>${t}</h2><div class="cards">${join(roles.filter(r=>r.g===g),r=>`<div class="choice g${g} ${has(r.id)?'selected':''}">${B(`<span class="tick">${has(r.id)?'✓':''}</span>${medal(r.id)}<span><b>${r.name}</b><small>${r.id===25?'Вариант без Демона':r.time}</small></span>`,`toggle(${r.id})`,'choose bare',`aria-pressed="${has(r.id)}"`)}${B('<span>i</span>',`info(${r.id})`,'info bare','aria-label="Способность '+r.name+'"')}</div>`)}</div>`)}
 </section></div>`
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
function info(i){pop(types[roles[i].g],detail(roles[i]))}
function catalog(){pop('Список ролей',B('Открыть исходный лист',"window.open('roles.jpg','_blank')",'full')+join(groups,(t,g)=>`<h2 class="section g${g}">${t}</h2>`+join(roles.filter(r=>r.g===g),detail)))}
const options=(a,current)=>join(a,i=>`<option value="${i}" ${i===current?'selected':''}>${roles[i].name}</option>`)
function prepare(){
 let err=issues();if(count()!==s.n)err.unshift('Нужно выбрать ровно '+s.n+' ролей. Сейчас выбрано '+count()+'.')
 if(err.length)return pop('Проверьте состав',join(err,t=>'<p>'+t+'</p>'))
 let diff=targets().some((v,g)=>s.pick.filter(i=>i!==25&&roles[i].g===g).length!==v)
 pop('Раздача ролей',`<p>${s.n} игроков получат по одной случайной роли. Номера мест идут по часовой стрелке.</p>${diff?'<p class="warn">Состав отличается от рекомендуемого. Выбранные роли сохранятся.</p>':''}
 ${has(16)?`<label>Какую роль показать Локонсу<select id="fake">${options(roles.filter(r=>!r.g&&!has(r.id)).map(r=>r.id))}</select></label>`:''}
 ${has(25)?`<label>Злой Горожанин<select id="evil">${options(s.pick.filter(i=>i<13))}</select></label>`:''}
 ${has(22)?'<p>Нагайну и Гарри отмечу Крестражами. Остальных выберу случайно. Метки можно менять.</p>':''}
 ${B('Перемешать и раздать','deal()','primary')}`)
}
function deal(){
 s.id=uuid();s.fake=Number($('#fake')?.value??-1);s.evil=Number($('#evil')?.value??-1)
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
async function copyLink(){try{await navigator.clipboard.writeText(link());toast('Ссылка скопирована')}catch{$('#url').select();document.execCommand('copy')}}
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
 if(!passing&&page===1)render()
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
function pass(n){let p=s.players[n-1];passing=true;shut();window.scrollTo(0,0);book.innerHTML=logo+`<div class="letter"><div class="envelope"><div class="seal">H</div></div><h1>Место № ${n}</h1><p>Передайте телефон игроку</p>${B('Показать роль',`localShow(${n})`,'primary')}${B('Вернуть ведущему','backHost()','full bare')}</div>`}
function localShow(n){let p=s.players[n-1];p.key||='local';save();reveal(ticket(p))}
function backHost(){passing=false;go(1)}
function envelope(){return '<div class="envelope"><div class="seal">H</div></div>'}
function guest(){
 let old=JSON.parse(localStorage.getItem('seat-'+room)||'{}')
 book.innerHTML=logo+`<section class="letter">${envelope()}<h1>Ваше письмо</h1><p>${old.n?'Ваша роль уже ждёт вас.':'Укажите номер места за столом.'}</p>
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
 let r=roles[d.r];window.scrollTo(0,0)
 book.innerHTML=logo+`<div class="opening">${envelope()}</div><section class="letter reveal g${r.g}"><div class="sub">Место № ${d.n}</div>${medal(r.id,122)}<div class="sub">${types[r.g]}${d.evil?' · злой':''}</div><h1>${r.name}</h1><div class="line"></div><b>${r.time}</b><p>${r.desc}</p>${B('Скрыть роль','hideRole()','primary')}</section>`+arr(52,i=>`<span class="spark" style="--dx:${Math.sin(i*2.4)*(15+Math.random()*43)}vw;--dy:${Math.cos(i*2.4)*(15+Math.random()*47)}vh;animation-delay:${0.6+Math.random()*.45}s">✦</span>`)
}
function hideRole(){if(room)return guest();book.innerHTML=logo+`<div class="letter">${envelope()}<h2>Роль скрыта</h2><p>Верните телефон ведущему</p>${B('Я ведущий','backHost()','primary')}</div>`}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&$('.reveal'))hideRole()})
window.addEventListener('hashchange',()=>location.reload())


function empty(){return `<div class="letter">${envelope()}<h2>Гримуар пока пуст</h2><p>Выберите роли и начните раздачу.</p>${B('Подготовка','go(0)','primary')}</div>`}
function pname(p){return esc(p.name)||'Игрок '+p.n}
function markIcon([i,t],size=23){return i>=0?medal(i,size):`<span class="medal" style="--size:${size}px;font:${size*.7}px/${size}px Book">${t==='Пьяный'?'П':t==='Отравленный'?'Я':'!'}</span>`}
function board(){
 if(!s.id)return empty()
 let size=Math.min(15,150/s.n)*s.scale
 return `<section class="compact"><div class="split"><h1>Гримуар</h1>${B(icon(4)+progress(),'invite()')}</div>
 <div class="board"><div class="ring"></div><div class="hub">${icon(7)}<h2>${s.players.filter(p=>!p.dead).length} из ${s.n}</h2><small>в живых</small>${B('Ночь '+s.night,'go(2)')}</div>
 ${join(s.players,(p,i)=>{
 let a=2*Math.PI*((s.reverse?-i:i)+(s.turn||0))/s.n,x=p.x??50+40*Math.sin(a),y=p.y??48-39*Math.cos(a),r=roles[p.r]
 return `<button data-seat="${i}" class="seat ${p.dead?'dead':''} ${p.key?'g'+r.g:''}" style="--size:${size}cqw;--x:${x}%;--y:${y}%" aria-label="${pname(p)} ${p.key?r.name:'Ожидает'}">${medal(p.key?p.r:-1)}<span class="num">${p.n}</span><label>${p.dead?'† ':''}${p.name?esc(p.name):p.key?r.name.split(' ').at(-1):'Место '+p.n}</label><span class="markers">${join(p.marks.slice(-3),m=>markIcon(m,s.n>11?16:21))}</span></button>`
 })}</div><div class="actions">${B('Раздать вручную','localMenu()')}${B('Расстановка','layout()')}</div>
 <div class="line"></div><div class="split"><h2>Маски Демона</h2>${B(icon(5)+'Показать','showBluffs()')}</div>
 <div class="row bluffs">${arr(3,i=>B(medal(s.bluffs[i],52)+(roles[s.bluffs[i]]?.name||'Выбрать'),`bluff(${i})`,'bare'))}</div>
 ${B(icon(2)+'Порядок ночных действий','go(2)','primary pad')}</section>`
}
function bindSeats(){
 document.querySelectorAll('.seat').forEach(el=>{
 let i=+el.dataset.seat,p=s.players[i],start,moved
 el.onpointerdown=e=>{start=e;moved=false;el.setPointerCapture(e.pointerId);el.style.zIndex=3}
 el.onpointermove=e=>{
 if(!start||(!moved&&Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)<6))return
 moved=true;let box=el.parentNode.getBoundingClientRect()
 p.x=Math.max(9,Math.min(91,(e.clientX-box.left)*100/box.width));p.y=Math.max(8,Math.min(88,(e.clientY-box.top)*100/box.height))
 el.style.left=p.x+'%';el.style.top=p.y+'%'
 }
 el.onpointerup=el.onpointercancel=()=>{start=null;el.style.zIndex='';save()}
 el.onclick=e=>{if(!moved||e.detail===0)seat(i)}
 })
}
function seat(i){
 let p=s.players[i],r=roles[p.r]
 pop('Место № '+p.n,`<div class="item g${r.g}">${medal(p.r,60)}<div><b>${r.name}</b><br>${p.evil?'Зло':'Добро'} · ${p.key?'Роль выдана':'Ожидает'}${p.r===16?' · видит '+roles[s.fake].name:''}</div></div>
 <input aria-label="Имя игрока" placeholder="Имя игрока" maxlength="22" value="${esc(p.name)}" oninput="s.players[${i}].name=this.value;save();render()">
 ${B(icon(5)+'Показать роль',`pass(${i+1})`,'primary')}
 <div class="actions">${B(p.dead?'Оживить':'Отметить смерть',`change(${i},'dead')`)}${B('Напоминания',`marks(${i})`)}${p.dead?B(p.used?'Вернуть голос':'Потратить голос',`change(${i},'used')`):''}</div>
 ${join(p.marks,([id,t],j)=>B(markIcon([id,t],30)+esc(t)+' ×',`removeMark(${i},${j})`,'full bare'))}
 <details><summary>Изменить игрока</summary><div class="stack pad">${B('Сменить сторону',`change(${i},'evil')`)}${B('Заменить роль',`replaceRole(${i})`)}${B('Освободить место для повторной выдачи',`freeSeat(${i})`)}</div></details>`)
}
function freeSeat(i){pop('Освободить место?',`<p>Роль останется на месте № ${i+1}. Её можно будет получить заново с другого устройства.</p>${B('Освободить',`delete s.players[${i}].key;shut();render()`,'primary')}`)}
function replaceRole(i){pop('Заменить роль',`<select id="replacement">${options(roles.filter(r=>!has(r.id)&&![16,25,s.fake].includes(r.id)).map(r=>r.id))}</select>${B('Заменить',`replaceWith(${i},+$('#replacement').value)`,'primary')}`)}
function replaceWith(i,r){let p=s.players[i];s.pick[s.pick.indexOf(p.r)]=r;p.r=r;p.evil=roles[r].g>1;s.bluffs=s.bluffs.filter(x=>x!==r);if(s.bluffs.length<3){let a=roles.find(x=>x.g<2&&!has(x.id)&&!s.bluffs.includes(x.id)&&s.fake!==x.id);if(a)s.bluffs.push(a.id)}render();seat(i)}
function change(i,k){let p=s.players[i];p[k]=!p[k];if(k==='dead')p.used=false;render();seat(i)}
function removeMark(i,j){s.players[i].marks.splice(j,1);render();seat(i)}
function marks(i){
 pop('Напоминания',`<h3>${pname(s.players[i])}</h3><div class="actions">${B('Пьяный',`addMark(${i},-1,'Пьяный')`)}${B('Отравленный',`addMark(${i},-1,'Отравленный')`)}</div>
 <form class="row" onsubmit="addMark(${i},-1,this.note.value);return false"><input name="note" maxlength="60" placeholder="Своя метка" required>${B('+','')}</form>
 ${join([...roles].sort((a,b)=>Number(has(b.id))-Number(has(a.id))),r=>`<div class="item g${r.g}">${medal(r.id,40)}<div><b>${r.name}</b><div class="actions">${join(r.marks,(m,j)=>B(m,`addMark(${i},${r.id},roles[${r.id}].marks[${j}])`))}</div></div></div>`)}`)
}
function addMark(i,id,t){let p=s.players[i];if(!p.marks.some(m=>m[0]===id&&m[1]===t))p.marks.push([id,t]);render();seat(i)}
function bluff(i){pop('Маска Демона',join(roles.filter(r=>r.g<2&&!has(r.id)&&!s.bluffs.includes(r.id)&&r.id!==s.fake),r=>B(medal(r.id,40)+r.name,`s.bluffs[${i}]=${r.id};shut();render()`,'full bare')))}
function showBluffs(){if(s.bluffs.filter(x=>roles[x]).length!==3)return toast('Выберите три маски');passing=true;shut();scrollTo(0,0);book.innerHTML=logo+`<div class="letter"><h1>Маски Демона</h1>${join(s.bluffs,i=>`<div class="row g${roles[i].g}">${medal(i,70)}<h2>${roles[i].name}</h2></div>`)}${B('Скрыть','hideRole()','primary')}</div>`}
function arrange(d=0,rev=false,reset=false){s.turn=reset?0:(s.turn||0)+d;s.reverse=reset?false:rev?!s.reverse:s.reverse;s.players.forEach(p=>{delete p.x;delete p.y});if(reset)s.scale=1;render();shut()}
function layout(){pop('Расстановка',`<p>Перетаскивайте жетоны пальцем. Номер остаётся у игрока.</p><label>Размер жетонов<input type="range" min=".65" max="1.3" step=".05" value="${s.scale}" oninput="s.scale=+this.value;render()"></label><div class="actions">${B('↶ Влево','arrange(-1)')}${B('Вправо ↷','arrange(1)')}${B('В обратном порядке','arrange(0,true)')}${B('Восстановить круг','arrange(0,false,true)')}</div>`)}


function nightRows(){
 return order.map(([phase,id,tag,hint],i)=>({phase,id,tag,hint,i})).filter(({phase,id,tag})=>{
 if(phase!=='*'&&phase!==(later?'n':'f'))return false
 if(id<0)return id!==-2||all||s.n>=7
 if(all||s.copies.includes(id))return true
 if(!has(id))return false
 return showDead||!by(id)?.dead||[11,12,15].includes(id)||id===4&&tag.includes('смерти')
 })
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
 return `<div class="item ${r?'g'+r.g:''} ${ok?'done':''}">${r?B(medal(id,40),`info(${id})`,'bare','aria-label="'+r.name+'"'):icon(2)}<div><b>${k+1}. ${r?r.name:tag}</b>${r?`<br><small>${p?'№ '+p.n+' '+esc(p.name)+(p.dead?' †':'')+' · ':''}${tag}${s.copies.includes(id)?' · копия':''}</small>`:''}<p>${hint}</p></div><input type="checkbox" aria-label="Шаг ${k+1}" ${ok?'checked':''} onchange="check(${i})"></div>`
 })}
 <div class="actions">${B('Снять отметки','s.checks=[];render()')}${B('Перейти к ночи '+(s.night+1),'advance()','primary')}</div>
 <h2>Дневные способности</h2>${join([1,7,8,9,13,15,16,17,24].filter(i=>all||has(i)),i=>detail(roles[i]))}</section>`
}
function switchNight(v){later=v;render()}
function check(i){let y=scrollY;s.checks=s.checks.includes(i)?s.checks.filter(x=>x!==i):[...s.checks,i];render();scrollTo(0,y)}
function advance(){s.night++;s.checks=[];s.copies=[];later=true;go(2)}
function swipe(){let a,el=$('#night');el.ontouchstart=e=>a=e.touches[0];el.ontouchend=e=>{let b=e.changedTouches[0],dx=b.clientX-a.clientX;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(b.clientY-a.clientY)*1.5)switchNight(dx<0)}}
function more(){return `<section class="compact"><h1>Инструменты</h1><div class="actions">${B('Список ролей','catalog()')}${B('Таблички','signs()')}${B('Все жетоны','tokens()')}${B('Добавить жетон','extraToken()')}${B('Экспорт игры','exportGame()')}${B('Новая игра','resetAsk()')}</div>
 <h2>Заметки рассказчика</h2><textarea placeholder="Тайное слово, выбор Минервы, сроки эффектов…" oninput="s.notes=this.value;save()">${esc(s.notes)}</textarea>
 ${join(s.extra,(t,i)=>B(esc(t)+' ×',`s.extra.splice(${i},1);render()`,'full'))}
 <p>Состояние сохраняется в этом браузере. Экспорт содержит секретные роли. Показывайте игрокам только экран их места или отдельную табличку.</p>
 <div class="line"></div><small>Фанатский карманный гримуар · Harry Potter, сценарий 1.2 из предоставленного листа. Независимый помощник рассказчика. Иллюстрации и персонажи принадлежат их правообладателям.</small></section>`}
function extraToken(){pop('Дополнительный жетон',`<select id="kind"><option>Странник</option><option>Миф</option><option>Напоминание</option></select><input id="custom" maxlength="100" placeholder="Название и эффект">${B('Добавить',"if($('#custom').value){s.extra.push($('#kind').value+' · '+$('#custom').value);shut();render()}",'primary')}`)}
function tokens(){pop('Жетоны',join(s.players,(p,i)=>B(medal(p.r,40)+pname(p)+' · '+roles[p.r].name+(p.dead?' †':''),`seat(${i})`,'full bare'))+join(s.extra,t=>'<p>'+esc(t)+'</p>')||'Жетонов пока нет')}
const signsList=['Да','Нет','Вы добрый','Вы злой','Вы отравлены','Вы пьяны','Вы умерли','Вы не просыпаетесь','Выберите игрока','Закройте глаза',...types]
function signs(){pop('Таблички',`<input id="message" maxlength="120" placeholder="Свой текст">${B('Показать',"sign($('#message').value)",'full')}<div class="actions">${join(signsList,(t,i)=>B(t,`sign(signsList[${i}])`))}</div>`)}
function sign(t){if(!t)return;passing=true;shut();book.innerHTML=logo+`<div class="letter"><h1 style="overflow-wrap:anywhere">${esc(t)}</h1>${B('Скрыть','hideRole()','primary')}</div>`;scrollTo(0,0)}
function exportGame(){let a=document.createElement('a'),data={...s,id:undefined,players:s.players.map(p=>({...p,key:undefined,role:roles[p.r].name}))};a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='grimoire.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function resetAsk(){pop('Новая игра','<p>Текущая ссылка перестанет работать. Все места, роли и заметки этой партии будут очищены.</p>'+B('Начать заново','restart()','primary'))}
function restart(){s=fresh();channel?.close();peer?.destroy();release?.();peer=null;channel=null;hostReady=online=later=all=showDead=false;go(0)}
if(room)guest()
else{render();if(s.id)host()}

