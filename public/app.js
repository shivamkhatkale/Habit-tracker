const $=q=>document.querySelector(q),paths={
Tracker:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 15l3 3 5-5',Insights:'M4 20V10m8 10V4m8 16v-7',
down:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',plus:'M12 4v16M4 12h16',check:'M5 12l5 5 9-10',
goal:'M22 12a10 10 0 1 1-10-10m5 10a5 5 0 1 1-5-5m0 5L22 2m-5 1v4h4',
done:'M22 12a10 10 0 1 1-5-9M7 11l5 5L22 5',
fire:'M12 22C2 22 2 12 7 8q0 4 2 4 4-6 1-10 8 3 7 11l2-4c4 8-1 13-7 13Z',
book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
gym:'M6 3v18M3 7v10M6 12h12m0-9v18m3-14v10',
med:'M12 20Q3 20 2 10q10 1 10 10 9 0 10-10-10 1-10 10ZM8 10q0-4 4-8 4 4 4 8',
water:'M12 2Q5 11 5 15a7 7 0 1 0 14 0q0-4-7-13ZM9 15q0 2 2 3',
sugar:'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10',star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z'}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
function art(i){
const [sun,far,mid,near,dark]=[['#ffac48','#ffda9f','#ffbf79','#f59453','#df713b'],['#ffce7b','#b7dfc7','#83c4a9','#4a9e83','#217359'],['#fffdf8','#d6cdf6','#b6a7e6','#9383ce','#6859ab']][i]
let trees=''
for(let j=0;j<14;j++){let x=82+j*12,h=(j*5%7+3)*(i===1?8:4),y=145-(x-82)*.31;trees+='<path fill="'+dark+'" transform="translate('+x+' '+y+') scale('+h/60+')" d="M0-60L-8-39H-4L-13-22H-7L-17-3H-2V7H2V-3H17L7-22H13L4-39H8Z"/>'}
return `<svg class="art" viewBox="0 0 240 148" preserveAspectRatio="none" aria-hidden="true"><circle cx="148" cy="65" r="26" fill="${sun}"/>${i===2?'<circle cx="158" cy="56" r="23" fill="#f0edff"/><path fill="#9481d6" d="M100 35l2 6 5 2-5 2-2 6-2-6-5-2 5-2ZM201 20l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>':'<path stroke="'+dark+'" fill="none" stroke-width="1.5" d="M87 51q5-1 8 4 2-6 8-6m-1-12q5 0 7 4 3-5 7-5m66 9q6 0 9 4 4-5 9-5"/>'}
<path fill="${far}" d="M0 148L68 101L91 92L124 69L158 93L206 55L240 77V148Z"/>
<path fill="${mid}" d="M12 148Q110 62 162 99L240 60V148Z"/>
<path fill="${near}" d="M0 148Q57 111 91 118T170 99T240 82V148Z"/>
${trees}<path fill="${dark}" d="M50 148Q110 132 153 123T240 90V148Z"/></svg>`
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const original={24312:["Book Reading","1 Hour Gym","Meditation","Drink Water","No Sugar"].map(name=>[name,[]])}; let data={},key=24312,view="Tracker",rows,n,title
const dialog=$('dialog'),form=$('form')
$('.export').innerHTML=icon('down')+'<span>Export CSV</span>';$('.export').title='Export monthly CSV'
function move(k){key=k;render();document.querySelectorAll('.scroll').forEach(el=>el.scrollLeft=0)}
function today(){let t=new Date();view='Tracker';move(t.getFullYear()*12+t.getMonth());$('.today')?.scrollIntoView({inline:'center',block:'nearest'})}
function save(){render();window.persist()}
function toggle(i,d){let a=rows[i][1];a.includes(d)?a.splice(a.indexOf(d),1):a.push(d);save();document.getElementById('d'+i+'-'+d).focus({preventScroll:true})}
function streak(a){let best=0,s=0;for(let d=1;d<=n;d++){s=a.includes(d)?s+1:0;best=Math.max(best,s)}return best}
function badge(name){let i=[/read|book/i,/gym|workout/i,/meditat/i,/water/i,/sugar/i].findIndex(r=>r.test(name));if(i<0)i=5
return '<span class="badge" style="background:'+['#e4efff','#ffeadc','#eee6ff','#dcf5fb','#fce4eb','#e3f3e9'][i]+';color:'+['#436cc7','#cd6529','#8155bd','#178bac','#d14d76','#218260'][i]+'">'+icon(['book','gym','med','water','sugar','star'][i])+'</span>'}
function progress(a){let p=Math.round(a.length/n*100);return `<div class="row progress"><div class=track><div style="width:${p}%"></div></div>${p}%</div>`}
function render(){
let scroll=$('.scroll')?.scrollLeft||0
rows=data[key]??=[];const y=Math.floor(key/12),m=key%12,date=new Date(y,m,1),now=new Date()
title=date.toLocaleString('en-US',{month:'long',year:'numeric'});n=new Date(y,m+1,0).getDate()
const days=Array.from({length:n},(_,i)=>i+1),counts=days.map(d=>rows.filter(r=>r[1].includes(d)).length),total=counts.reduce((a,b)=>a+b,0),max=rows.length*n,best=Math.max(0,...rows.map(r=>streak(r[1]))),scale=Math.max(5,rows.length)
$('nav').innerHTML=['Tracker','Insights'].map(v=>`<button class="${v===view?'active':''}" onclick="view='${v}';render()">${icon(v)+v}</button>`).join('')
$('main').innerHTML=`<div class="heading row"><h1>${title}</h1><button class="btn square" aria-label="Previous month" onclick="move(key-1)">${icon('prev')}</button><button class="btn square" aria-label="Next month" onclick="move(key+1)">${icon('next')}</button><button class=btn onclick="today()">Today</button><button class="btn primary push" onclick="edit()">${icon('plus')}Add habit</button></div>
<div class=cards>${[['Monthly progress','goal',Math.round(total/(max||1)*100)+'%',total+' of '+max+' check-ins','#fff2de','#b55a1e'],['Total completed','done',total,'Across '+rows.length+' habit'+(rows.length===1?'':'s'),'#e5f5ec','#14644e'],['Best streak','fire',best+' day'+(best===1?'':'s'),esc(rows.find(r=>best&&streak(r[1])===best)?.[0]||'This month'),'#f0edff','#6851aa']].map(([name,k,v,sub,bg,c],i)=>`<article style="background:${bg}">${art(i)}<div class=label><span style="color:${c};display:flex">${icon(k)}</span>${name}</div><b>${v}</b><small>${sub}</small></article>`).join('')}</div>
${!rows.length?`<section class=top><h2>No habits for ${title}</h2><p>Add a habit or start with five starter habits.</p><button class=btn onclick="data[key]=original[24312].map(r=>[r[0],[]]);save()">Use starter habits</button></section>`:view==='Tracker'?`
<section><div class="top row"><h2>Habit tracker</h2><div class="legend row push"><i style="background:#268569">${icon('check')}</i>Completed　<i style="background:#f3f5f2;border:1px solid #dee3dd"></i>Unchecked</div></div>
<div class=scroll><div class=grid style="--days:${n}"><div class="line dates"><div class=left>Habit</div>${days.map(d=>`<div class="${now.getFullYear()*12+now.getMonth()===key&&d===now.getDate()?'today':''}"><span>${'SMTWTFS'[(date.getDay()+d-1)%7]}</span>${d}</div>`).join('')}<div>Progress</div></div>
${rows.map(([name,a],i)=>`<div class=line><button title="Edit habit" class=habit onclick="edit(${i})">${badge(name)+esc(name)}</button>${days.map(d=>`<button id="d${i}-${d}" aria-label="${esc(name)}, ${title} day ${d}" aria-pressed="${a.includes(d)}" class="cell ${a.includes(d)?'on':''}" onclick="toggle(${i},${d})">${a.includes(d)?icon('check'):''}</button>`).join('')}${progress(a)}</div>`).join('')}</div></div></section>`:`
<section><h2 class=top>Habit breakdown</h2>${rows.map(([name,a])=>`<div class=ins><div class=row>${badge(name)+esc(name)}</div>${progress(a)}<span>${a.length} / ${n} days</span></div>`).join('')}</section>
<section><h2 class=top>Weekly progress</h2>${Array.from({length:Math.ceil(n/7)},(_,i)=>{let end=Math.min(i*7+7,n),t=counts.slice(7*i,end).reduce((a,b)=>a+b),p=Math.round(t/((end-i*7)*rows.length)*100);return `<div class=ins>Days ${i*7+1}–${end}<div class=track><div style="width:${p}%"></div></div><span>${p}%</span></div>`}).join('')}</section>`}
<section class=bottom><div class="top row"><h2>Daily activity</h2><small class=push>Habits completed</small></div><div class=scroll><div class=plot><div class=axis>${(scale===5?[5,4,3,2,1,0]:[scale,0]).map(v=>'<div>'+v+'</div>').join('')}</div><div class=bars>${counts.map((c,i)=>`<div class=col title="Day ${i+1} · ${c} completed"><div class=well><div style="height:${c/scale*100}%;background:${['#edf3ee','#b6e3cc','#8ed5b5','#5fb996','#359673','#14644e'][Math.ceil(c/scale*5)]}"></div></div>${i+1}</div>`).join('')}</div></div></div></section>`
$('.scroll').scrollLeft=scroll
}
function edit(i){
const row=rows[i]
form.innerHTML=`<h2>${row?'Edit':'Add'} habit</h2><p>Changes apply to ${title} only and are saved to this browser’s tracker.</p><label>Habit name<input required maxlength=36 pattern=".*\\S.*" autofocus value="${esc(row?.[0]||'')}"></label><div class=row>${row?'<button class=danger type=button>Delete</button>':''}<button class="btn push" type=button onclick="dialog.close()">Cancel</button><button class="btn primary">Save habit</button></div>`
form.onsubmit=e=>{e.preventDefault();let name=$('input').value.trim();if(!name)return;if(row)row[0]=name;else rows.push([name,[]]);dialog.close();save()}
if(row)$('.danger').onclick=()=>{form.innerHTML='<h2>Delete '+esc(row[0])+'?</h2><p>This removes its check-ins for '+title+'.</p><div class=row><button type=button class="btn push" onclick="dialog.close()">Cancel</button><button class="btn danger">Delete habit</button></div>';form.onsubmit=e=>{e.preventDefault();rows.splice(i,1);dialog.close();save()}}
dialog.showModal()
}
function downloadCSV(){
const lines=[['Habit',...Array.from({length:n},(_,i)=>i+1),'Completed'],...rows.map(([name,a])=>[/^[=+@-]/.test(name)?"'"+name:name,...Array.from({length:n},(_,i)=>+a.includes(i+1)),a.length])]
const link=document.createElement('a');link.download=title+'.csv';link.href=URL.createObjectURL(new Blob([lines.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
