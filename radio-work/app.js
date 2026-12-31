'use strict';
{
const $=i=>document.getElementById(i);
/* h`` экранирует всё, кроме вложенных h`` */
class H{constructor(s){this.s=s}toString(){return this.s}}
const esc=v=>v==null||v===false?'':v instanceof H?v.s:Array.isArray(v)?v.map(esc).join(''):String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const h=(t,...v)=>new H(t.reduce((a,x,i)=>a+esc(v[i-1])+x));
const put=(el,x)=>{el.innerHTML=esc(x)};

const URL0='https://tuknrzldicrevmvsuwea.supabase.co',KEY='sb_publishable_U9BKX-9j1AllW6WdYYeE8w_K_GC8Ypv';
const sb=supabase.createClient(URL0,KEY);
/* должности лежат в базе, права там же и проверяются */
const RIGHTS=[['tasks_all','Видит задачи всех сотрудников'],['money_see','Видит все заявки, приход и расход'],['pay','Выдаёт одобренные деньги, записывает приход и расход'],['posts','Видит рекламу и посты, готовит новые'],['publish','Отмечает выход любой одобренной публикации'],['prices','Видит всю рекламу с суммами, тарифами и договорами'],['ideas','Одобряет предложения сотрудников, снимает их с эфира и возвращает'],['pick','Отбирает посты до директора и админа']];
const rdef=k=>D.roles.find(r=>r.key===k);
const rn=k=>rdef(k)?.name||'Сотрудник';
const low=t=>t[0].toLowerCase()+t.slice(1);
const can=p=>!!rdef(role)?.perms.includes(p);
const APPR=['director','admin'],AN={director:'Директор',admin:'Админ'},OK={director:'ok_director',admin:'ok_admin'};
const PAY=['Касса','Банк','Карта Хумо','Подотчёт'];
const CAT={in:['Реклама','Спонсорство','Возврат долга','Возврат подотчёта','Начальный остаток','Прочее'],out:['Офис','Зарплата','Аренда','Коммунальные услуги','Связь и интернет','Реклама и SMM','Программы и гости','Техника','Музыка и права','Транспорт','Налоги','Прочее']};
const CHAN=['Instagram','Telegram','Эфир','Сайт'];

const D={roles:[],profiles:[],people_info:[],birthdays:[],settings:[],tasks:[],requests:[],posts:[],ad_money:[],ideas:[],ops:[],deals:[],deal_items:[],deal_moves:[],log:[],notices:[]};
let me=null,role=null,uid=null,tab='home',seg='',plan=null,sheet=null,ready=false,chan=null;
const urls={};
const two=n=>String(n).padStart(2,'0');
const day=(d=new Date())=>d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate());
const money=n=>(+n||0).toLocaleString('ru-RU',{maximumFractionDigits:2})+' сом.';
const fd=s=>{if(!s)return'';const d=s.length===10?new Date(s+'T00:00'):new Date(s);return isNaN(d)?'':d.toLocaleDateString('ru-RU',{day:'numeric',month:'long'})};
const ft=s=>{const d=new Date(s);return isNaN(d)?'':fd(s)+', '+two(d.getHours())+':'+two(d.getMinutes())};
const cfg=()=>D.settings[0]||{};
const who=id=>D.profiles.find(p=>p.id===id);
const nm=id=>{const p=who(id);return p?p.name+' ('+low(rn(p.role))+')':'Сотрудник'};
const by=(a,f,dir=-1)=>[...a].sort((x,y)=>(x[f]||'')<(y[f]||'')?-dir:dir);
const boss=()=>APPR.includes(role);
const books=()=>can('money_see');
const num=v=>Math.round(parseFloat(String(v).replace(/\s/g,'').replace(',','.'))*100)/100;

/* сервер: права и порядок согласования проверяются там */
const fail=e=>{const m=e?.msg||e?.message||'';throw{msg:/[а-яё]/i.test(m)?m:/fetch|network|load failed/i.test(m)?'Нет связи. Проверьте интернет и нажмите ещё раз.':'Не сохранилось. Проверьте поля и попробуйте ещё раз.',raw:e}};
async function api(action,b={}){
 const{data}=await sb.auth.getSession();let r,j;
 try{r=await fetch(URL0+'/functions/v1/api',{method:'POST',headers:{apikey:KEY,'content-type':'application/json',...(data.session?{Authorization:'Bearer '+data.session.access_token}:{})},body:JSON.stringify({...b,action})});j=await r.json()}catch(e){fail({message:'network'})}
 if(!r.ok)fail({message:j?.error});return j}
async function rpc(fn,args){const{data,error}=await sb.rpc(fn,args);if(error)fail(error);api('flush').catch(()=>{});await loadAll();return data}
const LIM={log:500,notices:100};
async function load(t){
 let out=[];const key=t==='roles'?'key':t==='ad_money'?'post':t==='log'||t==='notices'||t==='settings'||t==='profiles'||t==='people_info'||t==='birthdays'?'id':'at';
 for(let i=0;;i+=1000){let q=sb.from(t).select('*').order(key,{ascending:false});if(key==='at')q=q.order('id');q=LIM[t]?q.limit(LIM[t]):q.range(i,i+999);const{data,error}=await q;if(error)throw error;out=out.concat(data);if(LIM[t]||data.length<1000)break}
 D[t]=out}
const need4=()=>Object.keys(D).filter(t=>(!['log','people_info'].includes(t)||role==='admin')&&(!/^(ops|deal)/.test(t)||books()));
async function loadAll(){try{if(!D.roles.length)await load('roles');await Promise.all(need4().map(load));logKey='';$('note').hidden=true}catch(e){console.error(e);off('Не удалось обновить данные. Проверьте интернет.')}
 const p=who(uid);if(p){me=p;role=p.role}else if($('note').hidden&&!p)return A.out();render()}
const off=t=>{$('note').textContent=t;$('note').hidden=false};
let tt;const toast=t=>{$('toast').textContent=t;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,3200)};

/* согласование */
const okd=r=>r.ok_director?.v===false||r.ok_admin?.v===false?false:
 r.ok_director?.v&&r.ok_admin?.v?true:!!(r.one&&APPR.some(a=>r[OK[a]]?.v&&r[OK[a]].who!==r.by));
const rej=r=>r.ok_program?.v===false||r.ok_director?.v===false||r.ok_admin?.v===false;
const st=r=>rej(r)?'rejected':!okd(r)?'pending':r.closed?'closed':r.paid?(r.files?.length?'report':'paid'):'approved';
const toPick=p=>p.kind==='Пост'&&p.screen&&!p.ok_program&&!p.ok_director&&!p.ok_admin&&!rej(p)&&D.profiles.some(u=>u.active&&u.id!==p.by&&rdef(u.role)?.perms.includes('pick'));
const mayPick=p=>can('pick')&&p.by!==uid&&toPick(p);
const pst=p=>rej(p)?'rejected':toPick(p)?'pick':!okd(p)?'pending':p.published?'closed':'approved';
const RL={pending:['На согласовании','wait'],rejected:['Отклонено','no'],approved:['К выплате','ok'],paid:['Ждём чек','wait'],report:['Чек на проверке','wait'],closed:['Закрыто','end']};
const PL={pick:['На отборе','wait'],pending:['На согласовании','wait'],rejected:['Отклонено','no'],approved:['Можно публиковать','ok'],closed:['Опубликовано','end']};
const TL={new:['Новая','wait'],doing:['В работе','ok'],done:['Готово','end']};
const tag=x=>h`<span class="tag ${x[1]}">${x[0]}</span>`;
const mayAct=r=>boss()&&!toPick(r)&&!r[OK[role]]&&!okd(r)&&!rej(r);
function chain(r,post){
 const a=APPR.map(k=>{const o=r[OK[k]];return[AN[k],o?(o.v?'y':'n'):okd(r)?'x':rej(r)?'':'w']});
 const s=post?pst(r):st(r);
 const tail=post?[['Публикация',s==='closed'?'y':s==='approved'?'w':'']]:[['Выплата',r.paid?'y':s==='approved'?'w':''],['Чек',s==='closed'?'y':s==='paid'||s==='report'?'w':'']];
 const word={y:'готово',n:'отказ',w:'ожидает',x:'не требуется'};
 return h`<ol class="chain">${[[post?'Материал':'Заявка','y'],...(post&&r.screen&&(r.ok_program||toPick(r))?[['Отбор',r.ok_program?(r.ok_program.v?'y':'n'):'w']]:[]),...a.map(x=>post&&toPick(r)&&x[1]==='w'?[x[0],'']:x),...tail].map(([t,c])=>h`<li class="${c}" title="${word[c]||'позже'}">${t}</li>`)}</ol>`;
}

/* карточки */
const decide=(col,r)=>col==='posts'&&mayPick(r)?h`<div class="row"><button class="btn g" data-a="pick" data-id="${r.id}">Пропустить дальше</button><button class="btn r" data-a="form" data-f="no" data-c="posts" data-v="pick" data-id="${r.id}">Отклонить</button></div>`:mayAct(r)?h`<div class="row"><button class="btn g" data-a="yes" data-c="${col}" data-id="${r.id}">Одобрить</button><button class="btn r" data-a="form" data-f="no" data-c="${col}" data-id="${r.id}">Отклонить</button></div>`:'';
const reqCard=r=>h`<article class="it"><div class="h"><button class="open" data-a="open" data-c="requests" data-id="${r.id}">№ ${r.n}. ${r.title}</button><span class="sum">${money(r.sum)}</span></div>
<div class="row sp"><small>${nm(r.by)}, ${fd(r.at)}${r.cat?', '+r.cat:''}</small>${tag(RL[st(r)])}</div><p>${r.why}</p>${chain(r)}${decide('requests',r)}
${st(r)==='approved'&&can('pay')?h`<div><button class="btn p" data-a="form" data-f="pay" data-id="${r.id}">Выплатить</button></div>`:''}
${st(r)==='paid'&&r.by===uid?h`<div><button class="btn p" data-a="open" data-c="requests" data-id="${r.id}">Приложить чек</button></div>`:''}
${st(r)==='report'&&can('pay')?h`<div><button class="btn p" data-a="open" data-c="requests" data-id="${r.id}">Проверить чек</button></div>`:''}</article>`;
const postCard=p=>h`<article class="it"><div class="h"><button class="open" data-a="open" data-c="posts" data-id="${p.id}">${p.title}</button>${tag(PL[pst(p)])}</div>
<small>${p.kind}, ${p.chan}, ${p.ends?'':'выход '+fd(p.date)+'. '}${p.ends?h`${span(p)}, ${termNote(p)}. `:''}${nm(p.by)}${p.client?', клиент: '+p.client:''}</small>${price(p)?h`<p><b>${money(price(p).sum)}</b>, тариф: ${price(p).tariff}</p>`:''}<p>${p.includes||p.why}</p>${chain(p,1)}${decide('posts',p)}
${pst(p)==='approved'&&canPub(p)?h`<div><button class="btn p" data-a="form" data-f="pub" data-id="${p.id}">Отметить публикацию</button></div>`:''}</article>`;
const price=p=>D.ad_money.find(m=>m.post===p.id);
const span=p=>fd(p.starts)+' – '+fd(p.ends)+(p.ends.slice(0,4)!==day().slice(0,4)?' '+p.ends.slice(0,4):'');
const daysLeft=p=>Math.round((new Date(p.ends+'T00:00')-new Date(day()+'T00:00'))/864e5);
const running=p=>p.kind==='Реклама'&&p.ends&&pst(p)==='closed'&&daysLeft(p)>=0;
const ddays=n=>n+' '+(n%10===1&&n%100!==11?'день':n%10>1&&n%10<5&&(n%100<10||n%100>20)?'дня':'дней');
const termNote=p=>{const n=daysLeft(p);return p.starts>day()?h`ещё не началась`:n<0?h`<span class="late">срок закончился</span>`:n===0?h`<span class="late">последний день</span>`:n<=3?h`<span class="late">осталось ${ddays(n)}</span>`:h`осталось ${ddays(n)}`};
const IL={pending:['На рассмотрении','wait'],rejected:['Отклонено','no'],on:['Одобрено','ok'],off:['Снято с эфира','end']};
const IK=['Трек','Рубрика','Программа','Гость','Джингл','Другое'];
const ideaAct=i=>i.st==='pending'&&can('ideas')&&i.by!==uid;
const ideaBtns=i=>!can('ideas')?'':i.st==='on'?h`<div class="row"><button class="btn r" data-a="form" data-f="ino" data-v="off" data-id="${i.id}">Снять с эфира</button></div>`:i.by===uid?'':h`<div class="row"><button class="btn g" data-a="iyes" data-id="${i.id}">${i.st==='off'?'Вернуть в эфир':'Одобрить'}</button>${i.st==='pending'?h`<button class="btn r" data-a="form" data-f="ino" data-v="rejected" data-id="${i.id}">Отклонить</button>`:''}</div>`;
const ideaCard=i=>h`<article class="it"><div class="h"><button class="open" data-a="open" data-c="ideas" data-id="${i.id}">${i.title}</button>${tag(IL[i.st])}</div>
<small>${i.kind}, ${nm(i.by)}, ${fd(i.at)}</small><p>${i.why}</p>${i.decided?.why?h`<small>${i.st==='on'?'Комментарий':'Причина'}: ${i.decided.why}</small>`:''}${ideaBtns(i)}</article>`;
const bdays=()=>{const y=+day().slice(0,4),t=new Date(day()+'T00:00');return D.birthdays.filter(b=>who(b.id)?.active&&b.id!==uid).map(b=>{const[m,d]=b.md.split('-').map(Number);let x=new Date(y,m-1,d);if(x<t)x=new Date(y+1,m-1,d);return{id:b.id,x,n:Math.round((x-t)/864e5)}}).filter(b=>b.n<=30).sort((a,b)=>a.n-b.n)};
const bdayBox=()=>{const a=bdays();return a.length?h`<section><h2>Дни рождения</h2><div class="list">${a.map(b=>h`<div class="it"><div class="h"><b>${who(b.id).name}</b><span class="tag ${b.n?'end':'ok'}">${b.n===0?'сегодня':b.n===1?'завтра':fd(day(b.x))}</span></div></div>`)}</div></section>`:''};
const pinfo=id=>D.people_info.find(x=>x.id===id);
const info=id=>{const i=pinfo(id);return[i?.sex&&'Пол: '+low(i.sex),i?.born&&'дата рождения: '+new Date(i.born+'T00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})].filter(Boolean).join(', ').replace(/^д/,'Д')};
const canPub=p=>p.by===uid||can('publish');
const taskCard=t=>h`<article class="it"><div class="h"><button class="open" data-a="open" data-c="tasks" data-id="${t.id}">${t.title}</button>${tag(TL[t.st])}</div>
<small>${t.to===uid?'От: '+nm(t.by):'Кому: '+nm(t.to)}${t.due?h`, <span class="${t.st!=='done'&&t.due<day()?'late':''}">до ${fd(t.due)}</span>`:''}${t.urgent?h`, <span class="late">срочно</span>`:''}</small>
${t.to===uid&&t.st!=='done'?h`<div class="row">${t.st==='new'?h`<button class="btn" data-a="tst" data-v="doing" data-id="${t.id}">Взять в работу</button>`:''}<button class="btn g" data-a="tst" data-v="done" data-id="${t.id}">Готово</button>${t.buy&&!D.requests.some(r=>r.task===t.id)?h`<button class="btn p" data-a="form" data-f="req" data-task="${t.id}">Сделать заявку на деньги</button>`:''}</div>`:''}</article>`;
const list=(a,f,e)=>h`<div class="list">${a.length?a.map(f):h`<p class="empty">${e}</p>`}</div>`;

/* что видит роль */
const myReq=()=>books()?D.requests:D.requests.filter(r=>r.by===uid);
const myPosts=()=>D.posts;
const myTasks=()=>boss()?D.tasks:D.tasks;
const TABS=()=>[['home','Сегодня'],['tasks','Задачи'],['money','Деньги'],...(can('posts')||can('prices')?[['posts','Реклама']]:[]),['ideas','Идеи'],...(role==='admin'?[['staff','Люди'],['log','Журнал']]:[])];
function waiting(){
 const o={idea:D.ideas.filter(ideaAct),req:[],post:[],task:D.tasks.filter(t=>t.to===uid&&t.st!=='done')};
 for(const r of D.requests){const s=st(r);if(mayAct(r)||(can('pay')&&(s==='approved'||s==='report'))||(r.by===uid&&(s==='rejected'||s==='paid')))o.req.push(r)}
 for(const p of D.posts){const s=pst(p);if(mayAct(p)||mayPick(p)||(p.by===uid&&(s==='rejected'||s==='approved')))o.post.push(p)}
 return o}
const live=()=>D.ops.filter(o=>!o.void);
const tot=(a,t)=>a.filter(o=>o.type===t).reduce((s,o)=>s+(+o.sum||0),0);
const hit=(...f)=>{const q=$('q').value.trim().toLowerCase();return !q||f.join(' ').toLowerCase().includes(q)};
const nums=a=>h`<div class="nums"><div><small>Приход</small><b class="in">${money(tot(a,'in'))}</b></div><div><small>Расход</small><b>${money(tot(a,'out'))}</b></div><div><small>Разница</small><b>${money(tot(a,'in')-tot(a,'out'))}</b></div></div>`;
const bars=a=>{const m=Math.max(1,...a.map(x=>x[1]));return h`<div class="bars">${a.map(([n,v,t])=>h`<div><span>${n}</span><b>${t??v}</b><u><i style="width:${v/m*100}%"></i></u></div>`)}</div>`};
/* период: у каждого списка свой, пока сайт открыт */
const PK=[['all','Всё время'],['day','День'],['week','Неделя'],['month','Месяц'],['year','Год'],['range','Свои даты']],PER={};
const per=()=>PER[tab+seg]??={k:tab==='money'&&seg==='ops'?'month':'all',d:day(),from:day().slice(0,8)+'01',to:day()};
const dt=s=>new Date(s+'T00:00');
const addDays=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return day(d)};
function span2(p=per()){const d=p.d;if(p.k==='all')return['0000','9999'];if(p.k==='day')return[d,d];if(p.k==='week'){const a=addDays(d,-((dt(d).getDay()+6)%7));return[a,addDays(a,6)]}
 if(p.k==='month'){const x=dt(d);return[d.slice(0,8)+'01',day(new Date(x.getFullYear(),x.getMonth()+1,0))]}if(p.k==='year')return[d.slice(0,4)+'-01-01',d.slice(0,4)+'-12-31'];return p.from<=p.to?[p.from,p.to]:[p.to,p.from]}
const ld=s=>!s?'':s.length===10?s:day(new Date(s));
const inP=(a,b=a)=>{const[f,t]=span2();if(f==='0000')return true;return !!a&&ld(a)<=t&&ld(b||a)>=f};
const fy=s=>dt(s).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});
const perName=()=>{const p=per(),[f,t]=span2();return p.k==='all'?'всё время':p.k==='day'?fy(f):p.k==='month'?mname(f.slice(0,7)):p.k==='year'?f.slice(0,4)+' год':(f.slice(0,4)===t.slice(0,4)?fd(f):fy(f))+' – '+fy(t)};
const perBar=()=>{const p=per(),mv=['day','week','month','year'].includes(p.k);return h`<div class="seg">${PK.map(([k,t])=>h`<button data-a="per" data-v="${k}" aria-pressed="${k===p.k}">${t}</button>`)}</div>
 ${mv?h`<div class="step"><button class="btn" data-a="perstep" data-v="-1" aria-label="Раньше">‹</button><b>${perName()}</b><button class="btn" data-a="perstep" data-v="1" aria-label="Позже">›</button></div><input class="f" type="date" id="pday" value="${p.d}" aria-label="Выбрать дату">`:p.k==='range'?h`<label>с <input class="f" type="date" id="pfrom" value="${p.from}"></label><label>по <input class="f" type="date" id="pto" value="${p.to}"></label>`:''}`};
let logP=null,logKey='',logFor='';
async function loadLog(){const[f,t]=span2(),key=f+t;if(f==='0000'){logP=null;logKey='';return}if(key===logKey)return;logKey=key;if(key!==logFor)logP=null;logFor=key;
 try{const{data,error}=await sb.from('log').select('*').gte('at',dt(f).toISOString()).lt('at',dt(addDays(t,1)).toISOString()).order('id',{ascending:false}).limit(1000);if(error)throw error;if(logKey===key){logP=data;render()}}catch(e){console.error(e);if(logKey===key)logKey='';toast('Не удалось загрузить журнал за этот период')}}
const mname=m=>new Date(m+'-01T00:00').toLocaleDateString('ru-RU',{month:'long',year:'numeric'});

const V={
home(){
 const w=waiting(),n=w.req.length+w.post.length+w.task.length+w.idea.length;
 const main=h`${w.req.length?h`<section><h2>Деньги: нужны ваши действия</h2>${list(by(w.req,'at'),reqCard)}</section>`:''}
 ${w.post.length?h`<section><h2>Реклама и посты: нужны ваши действия</h2>${list(by(w.post,'at'),postCard)}</section>`:''}
 ${w.idea.length?h`<section><h2>Предложения: нужно ваше решение</h2>${list(by(w.idea,'at'),ideaCard)}</section>`:''}
 ${w.task.length?h`<section><h2>Ваши задачи</h2>${list(by(w.task,'at'),taskCard)}</section>`:''}
 ${n?'':h`<section><div class="list"><p class="empty">Сейчас от вас ничего не ждут.</p></div></section>`}`;
 if(!books())return h`${main}${bdayBox()}${notifyHint()}`;
 const m=live().filter(o=>o.date.slice(0,7)===day().slice(0,7)),open=D.tasks.filter(t=>t.st!=='done');
 const load=D.profiles.map(p=>[p.name,open.filter(t=>t.to===p.id).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 const late=open.filter(t=>t.due&&t.due<day());
 return h`<div class="cols"><div>${main}${bdayBox()}${notifyHint()}</div><div><section><h2>Деньги, ${mname(day().slice(0,7))}</h2>${nums(m)}</section><section><h2>Остаток сейчас</h2>${rest()}</section>${debtsBox()}
 ${boss()?h`<section><h2>Открытые задачи у сотрудников</h2>${load.length?bars(load):h`<p class="s">Открытых задач нет.</p>`}${late.length?h`<p class="late" style="margin-top:12px">Просрочено: ${late.length}</p>`:''}</section>`:''}</div></div>`},
tasks(){let a=myTasks().filter(t=>hit(t.title,t.note,nm(t.to)));
 a=a.filter(t=>seg==='done'?inP(t.done_at||t.at):inP(t.at));a=seg==='done'?a.filter(t=>t.st==='done'):seg==='mine'?a.filter(t=>t.by===uid):a.filter(t=>t.st!=='done');
 return list(by(a,'at'),taskCard,'Здесь пока нет задач.')},
money(){
 if(seg==='debts')return debtsView();if(seg==='barter')return barterView();
 if(seg==='ops'){
  const a=D.ops.filter(o=>inP(o.date)&&hit(o.who,o.what,o.cat,o.doc,o.goal,o.method)),l=a.filter(o=>!o.void),[,end]=span2(),old=end<day();
  const grp=(t,k)=>{const c={};l.filter(o=>o.type===t).forEach(o=>c[o[k]]=(c[o[k]]||0)+ +o.sum);return Object.entries(c).sort((x,y)=>y[1]-x[1])};
  const rep=(t,a,e)=>h`<section><h2>${t}</h2>${a.length?bars(a.map(([k,v])=>[k,v,money(v)])):h`<p class="s">${e}</p>`}</section>`;
  return h`<div class="row" style="margin-bottom:18px"><button class="btn" data-a="copy">Скопировать таблицу</button></div>${nums(l)}
  <div class="cols"><section><h2>Операции</h2>${list(by(a,'date'),o=>h`<article class="it"><div class="h ${o.void?'void':''}"><button class="open" data-a="open" data-c="ops" data-id="${o.id}">${o.what}</button><span class="sum ${o.type}">${o.type==='in'?'+':'−'}${money(o.sum)}</span></div><small>${fd(o.date)}, ${o.type==='in'?'от кого':'кому'}: ${o.who}. ${o.cat}, ${o.method}${o.type==='out'&&!o.req?h`, <span class="late">без заявки</span>`:''}${o.nodoc?h`, <span class="late">без документа</span>`:''}${o.void?', отменено':''}</small>${o.goal?h`<p>${o.goal}</p>`:''}</article>`,'За этот период операций нет.')}</section>
  <div><section><h2>${old?'Остаток на '+fy(end):'Остаток сейчас'}</h2>${rest(old?end:'9999')}</section>${rep('На что ушли деньги',grp('out','cat'),'Расходов нет.')}${rep('Откуда пришли деньги',grp('in','cat'),'Приходов нет.')}${rep('Кому заплатили больше всего',grp('out','who').slice(0,7),'Расходов нет.')}</div></div>`}
 let a=myReq().filter(r=>inP(r.at)&&hit(r.title,r.why,nm(r.by),'№ '+r.n));
 a=seg==='closed'?a.filter(r=>['closed','rejected'].includes(st(r))):a.filter(r=>!['closed','rejected'].includes(st(r)));
 return list(by(a,'at'),reqCard,'Здесь пока нет заявок.')},
posts(){let a=myPosts().filter(p=>(p.ends?inP(p.starts,p.ends):inP(p.date))&&hit(p.title,p.text,p.client,p.contract,p.chan,p.kind,p.includes));
 if(seg==='run')return list(by(a.filter(running),'ends',1),postCard,'Сейчас нет вышедшей рекламы с действующим сроком.');
 a=seg==='closed'?a.filter(p=>['closed','rejected'].includes(pst(p))):a.filter(p=>!['closed','rejected'].includes(pst(p)));
 return list(by(a,'date',1),postCard,'Здесь пока нет материалов.')},
ideas(){const a=D.ideas.filter(i=>inP(i.at)&&hit(i.title,i.why,i.kind,nm(i.by))&&(seg==='mine'?i.by===uid:seg==='on'?i.st==='on':seg==='no'?['rejected','off'].includes(i.st):i.st==='pending'));
 return list(by(a,'at'),ideaCard,seg==='on'?'Одобренных предложений пока нет.':seg==='no'?'Здесь пусто.':'Новых предложений нет. Предложите трек, рубрику или гостя.')},
log(){loadLog();if(per().k!=='all'&&!logP)return h`<p class="empty">Загружаю данные…</p>`;const a=(per().k==='all'?D.log:logP).filter(l=>(!seg||l.who===seg)&&hit(l.text,nm(l.who)));
 return h`${(per().k==='all'?D.log.length>=500:logP.length>=1000)?h`<p class="s">Показаны последние записи. Чтобы увидеть более ранние, выберите период короче.</p>`:''}${list(a,l=>h`<article class="it" style="gap:2px"><h3>${l.text}</h3><small>${nm(l.who)}, ${ft(l.at)}</small></article>`,'Записей нет.')}`},
staff(){if(seg==='roles')return list([...D.roles].filter(r=>hit(r.name,r.about)).sort(rsort),r=>h`<article class="it"><div class="h">${r.base?h`<h3>${r.name}</h3>`:h`<button class="open" data-a="form" data-f="role" data-id="${r.key}">${r.name}</button>`}<small>${D.profiles.filter(p=>p.role===r.key&&p.active).length} чел.</small></div>${r.about?h`<p>${r.about}</p>`:''}<small>${rights(r)}</small></article>`,'Ничего не найдено.');
 return list([...D.profiles].filter(p=>hit(p.name,p.login,rn(p.role))).sort((a,b)=>b.active-a.active||a.name.localeCompare(b.name,'ru')),p=>h`<article class="it"><div class="h"><button class="open" data-a="form" data-f="user" data-id="${p.id}">${p.name}</button>${p.active?h`<span class="tag ok">Вход включён</span>`:h`<span class="tag no">Вход отключён</span>`}</div><small>${rn(p.role)}, логин: ${p.login}</small>${info(p.id)?h`<small>${info(p.id)}</small>`:''}</article>`,'Сотрудников нет.')},
notices(){return list(D.notices,n=>h`<article class="it ${n.read_at?'':'new'}" style="gap:2px"><button class="open" data-a="go" data-t="${n.tab}" data-r="${n.ref}">${n.title}</button><p>${n.body}</p><small>${ft(n.at)}</small></article>`,'Уведомлений пока нет.')}};
/* долги и взаиморасчёты */
const KIND=['Споты','Джинглы','Рубрики','Посты','Товар','Услуги','Деньги','Другое'];
const cnt=n=>(+n).toLocaleString('ru-RU',{maximumFractionDigits:2});
const doneOf=i=>D.deal_moves.filter(m=>m.item===i.id&&!m.void).reduce((a,m)=>a+ +m.qty,0);
const leftOf=i=>Math.round((i.qty-doneOf(i))*100)/100;
const amt=(i,n)=>i.kind==='Деньги'?money(n):cnt(n);
const itemsOf=(d,side)=>D.deal_items.filter(i=>i.deal===d.id&&(!side||i.side===side)).sort((a,b)=>a.at<b.at?-1:1);
const liveDeal=d=>d&&!d.void;
const closedDeal=d=>itemsOf(d).every(i=>leftOf(i)<=0);
const dealLate=d=>d.due&&d.due<day();
const openItems=side=>D.deal_items.filter(i=>i.side===side&&liveDeal(get('deals',i.deal))&&leftOf(i)>0);
const owe=side=>openItems(side).filter(i=>i.kind==='Деньги').reduce((a,i)=>a+leftOf(i),0);
const itemReq=i=>D.requests.find(r=>r.item===i.id&&!r.paid&&!rej(r));
const iname=i=>i.kind+(i.what?': '+i.what:'');
const itemBtn=i=>{const d=get('deals',i.deal);if(d.void||leftOf(i)<=0)return'';if(i.kind==='Деньги'&&i.side==='us'){const q=itemReq(i);return q?h`<div><button class="link" data-a="open" data-c="requests" data-id="${q.id}">Заявка № ${q.n}: ${low(RL[st(q)][0])}</button></div>`:h`<div><button class="btn" data-a="form" data-f="req" data-item="${i.id}">Сделать заявку на выплату</button></div>`}
 return can('ops')?h`<div><button class="btn" data-a="form" data-f="move" data-id="${i.id}">${i.kind==='Деньги'?'Записать оплату':i.side==='us'?'Отметить, что отдали':'Отметить, что получили'}</button></div>`:''};
const itemRow=i=>h`<div class="prog"><div class="row sp"><b>${iname(i)}</b><span>${leftOf(i)>0?h`осталось <b>${amt(i,leftOf(i))}</b>`:h`<span class="tag ok">Выполнено</span>`}</span></div><u><i style="width:${Math.min(100,doneOf(i)/i.qty*100)}%"></i></u><small>${i.side==='us'?'Отдали':'Получили'} ${amt(i,doneOf(i))} из ${amt(i,i.qty)}${i.kind!=='Деньги'&&+i.worth?', всего на '+money(i.worth):''}</small></div>`;
const dueTxt=d=>d.due?h`, <span class="${dealLate(d)&&!closedDeal(d)?'late':''}">до ${fd(d.due)}</span>`:'';
const debtCard=i=>{const d=get('deals',i.deal);return h`<article class="it"><div class="h"><button class="open" data-a="open" data-c="deals" data-id="${d.id}">${d.party}</button><span class="sum">${money(leftOf(i))}</span></div><small>${doneOf(i)?'из '+money(i.qty)+', ':''}${d.type==='Долг'?d.note||'долг':'по взаиморасчёту'}${dueTxt(d)}</small>${itemBtn(i)}</article>`};
function debtsView(){
 const f=side=>openItems(side).filter(i=>i.kind==='Деньги').filter(i=>{const d=get('deals',i.deal);return inP(d.at)&&hit(d.party,d.note,d.doc)}).sort((a,b)=>(get('deals',a.deal).due||'9')<(get('deals',b.deal).due||'9')?-1:1);
 const sm=a=>a.reduce((x,i)=>x+leftOf(i),0),T=f('them'),U=f('us'),old=D.deals.filter(d=>inP(d.at)&&d.type==='Долг'&&(d.void||closedDeal(d))&&hit(d.party,d.note,d.doc));
 return h`<div class="half"><section><h2>Нам должны</h2><p class="big in">${money(sm(T))}</p>${list(T,debtCard,'Нам никто не должен.')}</section><section><h2>Мы должны</h2><p class="big">${money(sm(U))}</p>${list(U,debtCard,'Мы никому не должны.')}</section></div>${moved(i=>i.kind==='Деньги')}${past(old)}`}
const moved=ok=>{if(per().k==='all')return'';const a=D.deal_moves.filter(m=>!m.void&&inP(m.date)&&ok(get('deal_items',m.item)));return h`<section><h2>Отдали и получили за период</h2>${list(by(a,'date'),m=>{const i=get('deal_items',m.item),d=get('deals',i.deal);return h`<article class="it"><div class="h"><button class="open" data-a="open" data-c="deals" data-id="${d.id}">${d.party}</button><span class="sum ${i.side==='us'?'':'in'}">${i.side==='us'?'−':'+'}${amt(i,m.qty)}</span></div><small>${fd(m.date)}, ${i.side==='us'?'мы отдали':'нам отдали'}: ${iname(i)}</small></article>`},'За этот период ничего не отдавали и не получали.')}</section>`};
const past=a=>a.length?h`<details class="past"><summary>Закрытые и отменённые: ${a.length}</summary>${list(a,d=>h`<article class="it"><div class="h ${d.void?'void':''}"><button class="open" data-a="open" data-c="deals" data-id="${d.id}">${d.party}</button><small>${d.void?'Отменено':'Закрыто'}</small></div><small>${d.note||d.type}, ${fd(d.at)}</small></article>`)}</details>`:'';
const sides=d=>h`<div class="half in2"><div><h3>Мы даём</h3>${itemsOf(d,'us').map(itemRow)}</div><div><h3>Нам дают</h3>${itemsOf(d,'them').map(itemRow)}</div></div>`;
function barterView(){
 const a=D.deals.filter(d=>d.type==='Взаиморасчёт'&&inP(d.at)&&hit(d.party,d.note,d.doc,...itemsOf(d).map(iname))),o=a.filter(d=>!d.void&&!closedDeal(d));
 const sum=side=>{const c={};openItems(side).filter(i=>{const d=get('deals',i.deal);return d.type==='Взаиморасчёт'&&inP(d.at)}).forEach(i=>c[i.kind]=(c[i.kind]||0)+leftOf(i));const e=Object.entries(c);return e.length?h`<dl>${e.map(([k,v])=>h`<dt>${k}</dt><dd class="sum">${k==='Деньги'?money(v):cnt(v)}</dd>`)}</dl>`:h`<p class="s">Ничего.</p>`};
 return h`<div class="half"><section><h2>Нам осталось отдать</h2>${sum('us')}</section><section><h2>Нам осталось получить</h2>${sum('them')}</section></div><section><h2>По партнёрам</h2>${list(o,d=>h`<article class="it"><div class="h"><button class="open" data-a="open" data-c="deals" data-id="${d.id}">${d.party}</button>${d.doc?'':h`<span class="tag no">Без договора</span>`}</div><small>${d.doc?'Договор '+d.doc:d.note||'Взаиморасчёт'}${dueTxt(d)}</small>${sides(d)}</article>`,'Открытых взаиморасчётов нет.')}</section>${moved(i=>get('deals',i.deal).type==='Взаиморасчёт')}${past(a.filter(d=>d.void||closedDeal(d)))}`}
const debtsBox=()=>{const n=D.deals.filter(d=>!d.void&&dealLate(d)&&!closedDeal(d)).length;return h`<section><h2>Долги</h2><dl><dt>Нам должны</dt><dd class="sum">${money(owe('them'))}</dd><dt>Мы должны</dt><dd class="sum">${money(owe('us'))}</dd></dl>${n?h`<p class="late" style="margin-top:10px">Просрочено: ${n}</p>`:''}<p style="margin-top:8px"><button class="link" data-a="go" data-t="deals">Открыть долги</button></p></section>`};
const rsort=(a,b)=>b.base-a.base||a.name.localeCompare(b.name,'ru');
const rights=r=>[...(APPR.includes(r.key)?['Одобряет деньги, рекламу и посты']:[]),...RIGHTS.filter(([k])=>r.perms.includes(k)).map(x=>x[1]),...(r.key==='admin'?['Записывает приход и расход','Создаёт входы и должности, видит журнал']:[])].map(t=>t+'. ').join('')||'Свои задачи и свои заявки на деньги.';
const rest=(end='9999')=>{const a=PAY.map(m=>[m,live().filter(o=>o.method===m&&o.date<=end).reduce((s,o)=>s+(o.type==='in'?1:-1)*o.sum,0)]).filter(x=>x[1]);return a.length?h`<dl>${a.map(([m,v])=>h`<dt>${m}</dt><dd class="sum ${v<0?'late':''}">${money(v)}</dd>`)}</dl>`:h`<p class="s">Записей ещё нет. Начните с прихода «Начальный остаток».</p>`};
const canPush=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
const ios=()=>/iPhone|iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const pushOn=()=>canPush()&&Notification.permission==='granted'&&localStorage.getItem('push')===uid;
const notifyHint=()=>pushOn()?'':h`<section><h2>Уведомления на это устройство</h2>${canPush()?h`<p>Новые задачи и заявки будут приходить, даже когда сайт закрыт.</p><p style="margin-top:10px"><button class="btn" data-a="push">Включить уведомления</button></p>`:ios()?h`<ol class="steps"><li>Откройте этот сайт в Safari и нажмите «Поделиться».</li><li>Выберите «На экран Домой».</li><li>Откройте сайт с появившейся иконки, войдите и включите уведомления.</li></ol>`:h`<p>Этот браузер не поддерживает уведомления. Откройте сайт в Chrome.</p>`}</section>`;
const SEG={tasks:()=>[['','Открытые'],['done','Готовые'],['mine','Поставил я']],
 money:()=>[['','Заявки'],['closed','Закрытые'],...(books()?[['ops','Приход и расход'],['debts','Долги'],['barter','Взаиморасчёты']]:[])],
 posts:()=>[['','В работе'],['run','Действует сейчас'],['closed','Вышли и отклонены']],
 ideas:()=>[['','На рассмотрении'],['on','Одобрено'],['no','Отклонено и снято'],['mine','Мои']],
 log:()=>[['','Все'],...D.profiles.map(p=>[p.id,p.name])],staff:()=>[['','Сотрудники'],['roles','Должности']],notices:()=>[['','Последние']]};
const ACT={home:()=>[['req','Заявка на деньги'],['idea','Предложить идею']],tasks:()=>[['task','Новая задача']],
 money:()=>seg==='ops'?(can('ops')?[['in','Записать приход'],['out','Записать расход']]:[]):seg==='debts'?(can('ops')?[['debt','Записать долг']]:[]):seg==='barter'?(can('ops')?[['barter','Новый взаиморасчёт']]:[]):[['req','Заявка на деньги']],
 posts:()=>can('posts')?[['post','Новый материал']]:[],ideas:()=>[['idea','Предложить']],log:()=>[],staff:()=>seg==='roles'?[['role','Добавить должность']]:[['user','Добавить сотрудника']],notices:()=>[]};

function render(){
 $('gate').hidden=!!role;$('app').hidden=!role;if(!role)return;
 const T=TABS();if(tab!=='notices'&&!T.some(t=>t[0]===tab))tab='home';
 const w=waiting(),cnt={tasks:w.task.length,money:w.req.length,posts:w.post.length,ideas:w.idea.length};
 put($('nav'),T.map(([k,t])=>h`<button data-a="tab" data-v="${k}" ${k===tab?new H('aria-current="page"'):''}>${t}${cnt[k]?h`<i>${cnt[k]}</i>`:''}</button>`));
 put($('who'),h`<small>Вы вошли как</small><b>${me.name}</b>`);
 $('title').textContent={home:'Сегодня, '+fd(day()),tasks:'Задачи',money:'Деньги',posts:'Реклама и посты',ideas:'Идеи для эфира',log:'Журнал действий',staff:'Сотрудники',notices:'Уведомления'}[tab];
 const un=D.notices.filter(n=>!n.read_at).length;
 put($('acts'),[tab==='notices'?'':h`<button class="btn bell" data-a="tab" data-v="notices">Уведомления${un?h`<i>${un}</i>`:''}</button>`,...(ACT[tab]()).map(([f,t],i)=>h`<button class="btn ${tab==='home'?'':'p'}" data-a="form" data-f="${f}">${t}</button>`),role==='admin'&&tab==='home'?h`<button class="btn" data-a="form" data-f="set">Настройки</button>`:'']);
 $('brief').hidden=!(tab==='home'&&boss());
 $('tools').hidden=tab==='home'||tab==='notices';
 if(!$('tools').hidden)put($('seg'),SEG[tab]().map(([k,t])=>h`<button data-a="seg" data-v="${k}" aria-pressed="${k===seg}">${t}</button>`));
 $('per').hidden=$('tools').hidden||tab==='staff';if(!$('per').hidden&&!$('per').contains(document.activeElement?.closest?.('input')))put($('per'),perBar());
 put($('view'),ready?V[tab]():h`<p class="empty">Загружаю данные…</p>`);
 if(sheet?.c&&$('sheet').open)detail();
}

/* окна */
const pics=a=>{if(!a?.length)return'';const miss=a.filter(f=>!urls[f.path]);if(miss.length)sign(miss);
 return h`<div class="pics">${a.map(f=>{const u=urls[f.path];return h`<a ${u&&u!=='-'?h`href="${u}"`:''} target="_blank" rel="noopener">${String(f.type).startsWith('image')&&u&&u!=='-'?h`<img src="${u}" alt="${f.name}">`:f.name}</a>`})}</div>`};
async function sign(a){a.forEach(f=>urls[f.path]='-');const{data}=await sb.storage.from('files').createSignedUrls(a.map(f=>f.path),3600);(data||[]).forEach(x=>{if(x.signedUrl)urls[x.path]=x.signedUrl});setTimeout(()=>a.forEach(f=>delete urls[f.path]),3.4e6);if(sheet?.c)detail()}
const hd=t=>h`<div class="hd"><h2>${t}</h2><button type="button" data-a="close" aria-label="Закрыть">×</button></div>`;
const dl=a=>h`<dl>${a.filter(x=>x[1]).map(([k,v])=>h`<dt>${k}</dt><dd>${v}</dd>`)}</dl>`;
const dec=r=>APPR.map(a=>[r[OK[a]]?nm(r[OK[a]].who):AN[a],r[OK[a]]&&(r[OK[a]].v?'Одобрено':'Отклонено: '+r[OK[a]].why)+', '+ft(r[OK[a]].at)]);
const upl=(t='Фото или PDF чека',id='ffile',req,more='')=>h`<label class="fld">${t}<input class="f" type="file" id="${id}" accept="image/jpeg,image/png,image/webp,application/pdf${more}" multiple ${req?new H('required'):''}></label>`;
function detail(){
 const {c,id}=sheet,r=D[c].find(x=>x.id===id);if(!r)return close();
 if($('ffile')?.files.length)return;
 const X={
 requests:()=>{const s=st(r);return h`${hd('Заявка № '+r.n)}<div class="row sp"><h3>${r.title}</h3><span class="sum">${money(r.sum)}</span></div>${chain(r)}
 ${dl([['Состояние',RL[s][0]],['Кто просит',nm(r.by)+', '+ft(r.at)],['Вид',r.kind],['Статья',r.cat],['Откуда',r.rfrom],['Куда',r.rto],['Цель',r.why],['Кому платить',r.pay_to],['Касса или счёт',r.method],['Нужно к',fd(r.due)],['Долг',r.item&&books()&&get('deals',get('deal_items',r.item)?.deal)?.party],['Правило',r.one&&'Достаточно одного одобрения'],...dec(r),['Выплачено',r.paid&&money(r.paid.sum)+', '+r.paid.who+', '+r.paid.method+(r.paid.doc?', документ '+r.paid.doc:'')+', '+ft(r.paid.at)],['Отчёт принят',r.closed&&ft(r.closed)]])}
 ${pics(r.files)}${decide('requests',r)}
 ${(s==='paid'||s==='report')&&(r.by===uid||can('pay'))?h`${upl()}<button class="btn" data-a="attach" data-id="${id}">Приложить</button>`:''}
 ${s==='approved'&&can('pay')?h`<button class="btn p" data-a="form" data-f="pay" data-id="${id}">Выплатить</button>`:''}
 ${s==='report'&&can('pay')?h`<button class="btn p" data-a="accept" data-id="${id}">Принять отчёт и закрыть</button>`:''}
 ${s==='rejected'&&r.by===uid?h`<button class="btn p" data-a="form" data-f="req" data-id="${id}">Исправить и отправить снова</button>`:''}`},
 posts:()=>{const s=pst(r);return h`${hd(r.title)}${chain(r,1)}${dl([['Состояние',PL[s][0]],['Где выйдет',r.chan],['Когда',!r.ends&&fd(r.date)],['Автор',nm(r.by)],['Вид',r.kind],['Клиент',r.client],['Договор',r.contract],['Куплена',r.bought&&fd(r.bought)],['Срок действия',r.ends&&h`${span(r)}, ${termNote(r)}`],['Сумма',price(r)&&money(price(r).sum)],['Тариф',price(r)?.tariff],['Что входит',r.includes],['Текст',r.text],['Обоснование',r.why],[r.ok_program&&nm(r.ok_program.who),r.ok_program&&(r.ok_program.v?'Отобрано':'Отклонено: '+r.ok_program.why)+', '+ft(r.ok_program.at)],...dec(r),['Вышло',r.published&&ft(r.published.at)]])}
 ${r.published?.link?h`<a href="${r.published.link}" target="_blank" rel="noopener">Открыть публикацию</a>`:''}${pics(r.files)}${r.contract_files?.length&&(can('prices')||r.by===uid)?h`<h3>Договор</h3>${pics(r.contract_files)}`:''}${decide('posts',r)}
 ${s==='approved'&&canPub(r)?h`<button class="btn p" data-a="form" data-f="pub" data-id="${id}">Отметить публикацию</button>`:''}
 ${s==='rejected'&&r.by===uid?h`<button class="btn p" data-a="form" data-f="post" data-id="${id}">Исправить и отправить снова</button>`:''}`},
 ideas:()=>h`${hd(r.title)}${dl([['Состояние',IL[r.st][0]],['Вид',r.kind],['Предлагает',nm(r.by)+', '+ft(r.at)],['Зачем эфиру',r.why],['Решение',r.decided&&nm(r.decided.who)+', '+ft(r.decided.at)],[r.st==='on'?'Комментарий':'Причина',r.decided?.why]])}
 ${r.link?h`<a href="${r.link}" target="_blank" rel="noopener">Открыть ссылку</a>`:''}${pics(r.files)}${r.files.filter(f=>f.type==='audio/mpeg'&&urls[f.path]&&urls[f.path]!=='-').map(f=>h`<audio controls preload="none" src="${urls[f.path]}" style="width:100%" aria-label="${f.name}"></audio>`)}${ideaBtns(r)}
 ${can('ideas')&&r.by===uid&&r.st!=='on'?h`<p class="s">По своему предложению решает другой человек.</p>`:''}
 ${r.by===uid&&['pending','rejected'].includes(r.st)?h`<button class="btn" data-a="form" data-f="idea" data-id="${id}">${r.st==='rejected'?'Исправить и отправить снова':'Исправить'}</button>`:''}`,
 tasks:()=>{const q=D.requests.find(x=>x.task===id);return h`${hd(r.title)}${dl([['Состояние',TL[r.st][0]],['Кому',nm(r.to)],['Поставил',nm(r.by)+', '+ft(r.at)],['Срок',fd(r.due)],['Подробности',r.note],['Готово',r.done_at&&ft(r.done_at)]])}
 ${q?h`<button class="link" data-a="open" data-c="requests" data-id="${q.id}">Заявка № ${q.n} на ${money(q.sum)}</button>`:''}
 ${r.to===uid&&r.st==='done'?h`<button class="btn" data-a="tst" data-v="doing" data-id="${id}">Вернуть в работу</button>`:''}
 ${(r.by===uid||boss())&&r.st!=='done'?h`<button class="btn" data-a="form" data-f="task" data-id="${id}">Изменить задачу</button>`:''}`},
 deals:()=>{const its=itemsOf(r),ids=its.map(i=>i.id),mv=D.deal_moves.filter(m=>ids.includes(m.item)),ot=D.deals.filter(d=>d.id!==id&&!d.void&&d.party.trim().toLowerCase()===r.party.trim().toLowerCase());return h`${hd(r.party)}${dl([['Вид',r.type==='Долг'?(its[0]?.side==='us'?'Мы должны':'Нам должны'):r.type],['Договор',r.doc||(r.type==='Взаиморасчёт'&&'Не указан')],['За что',r.note],['Срок',fd(r.due)],['Записал',nm(r.by)+', '+ft(r.at)],['Отменено',r.void&&r.void.why+', '+nm(r.void.who)+', '+ft(r.void.at)]])}${pics(r.files)}
 ${its.map(i=>h`<div class="line"><small>${i.side==='us'?'Мы даём':'Нам дают'}</small>${itemRow(i)}${itemBtn(i)}</div>`)}
 ${mv.length?h`<h3>Что уже сделано</h3>${mv.map(m=>{const i=its.find(x=>x.id===m.item);return h`<div class="line ${m.void?'void':''}"><div class="row sp"><b>${i.side==='us'?'Отдали':'Получили'}: ${i.kind}, ${amt(i,m.qty)}</b><small>${fd(m.date)}</small></div><small>${m.note?m.note+'. ':''}${nm(m.by)}${m.void?'. Отменено: '+m.void.why:''}</small>${pics(m.files)}${m.op?h`<button class="link" data-a="open" data-c="ops" data-id="${m.op}">Открыть запись о деньгах</button>`:!m.void&&!r.void&&can('ops')?h`<button class="link" data-a="form" data-f="mvoid" data-id="${m.id}">Отменить отметку</button>`:''}</div>`})}`:''}
 ${ot.length?h`<h3>Другие записи с этим партнёром</h3>${ot.map(d=>h`<button class="link" data-a="open" data-c="deals" data-id="${d.id}">${d.type}, ${closedDeal(d)?'закрыт':'открыт'}, ${fd(d.at)}</button>`)}`:''}
 ${!r.void&&can('ops')?h`<button class="btn r" data-a="form" data-f="dvoid" data-id="${id}">Отменить запись</button>`:''}`},
 ops:()=>h`${hd(r.type==='in'?'Приход':'Расход')}<div class="row sp"><h3>${r.what}</h3><span class="sum ${r.type}">${money(r.sum)}</span></div>${dl([[r.type==='in'?'От кого':'Кому',r.who],['Дата',fd(r.date)],['Статья',r.cat],[r.type==='in'?'Основание':'Цель',r.goal],['Касса или счёт',r.method],['Документ',r.doc||(r.nodoc&&'Нет. '+r.nodoc)],['Записал',nm(r.by)+', '+ft(r.at)],['Отменено',r.void&&r.void.why+', '+ft(r.void.at)]])}${pics(r.files)}
 ${r.req?h`<button class="link" data-a="open" data-c="requests" data-id="${r.req}">Открыть заявку</button>`:''}
 ${!r.void&&can('ops')?h`<button class="btn r" data-a="form" data-f="void" data-id="${id}">Отменить запись</button>`:''}`};
 put($('sheet'),h`<div class="view">${X[c]()}</div>`);
}
const inp=(id,l,v,o={})=>h`<label class="fld">${l}<input class="f" id="${id}" value="${v??''}" type="${o.t||'text'}" ${o.opt?'':new H('required')} ${o.t==='text'||!o.t?new H('maxlength="300"'):''} ${o.m?new H('inputmode="decimal"'):''} placeholder="${o.p||''}">${o.s?h`<small>${o.s}</small>`:''}</label>`;
const area=(id,l,v,o={})=>h`<label class="fld">${l}<textarea class="f" id="${id}" maxlength="3000" ${o.opt?'':new H('required')} placeholder="${o.p||''}">${v??''}</textarea></label>`;
const sel=(id,l,a,v)=>h`<label class="fld">${l}<select class="f" id="${id}">${a.map(x=>{const [k,t]=Array.isArray(x)?x:[x,x];return h`<option value="${k}" ${k===v?new H('selected'):''}>${t}</option>`})}</select></label>`;
const people=()=>D.profiles.filter(p=>p.active).sort((a,b)=>a.name.localeCompare(b.name,'ru')).map(p=>[p.id,nm(p.id)]);
const pick=(id,l,a,v)=>h`<label class="fld">${l}<select class="f" id="${id}" required><option value="">Выберите</option>${a.map(x=>h`<option ${x===v?new H('selected'):''}>${x}</option>`)}</select></label>`;
const docs=()=>h`<div class="two">${inp('fdoc','Номер документа',null,{opt:1,p:'Чек, накладная, ордер'})}${inp('fnodoc','Если документа нет, почему',null,{opt:1,p:'Например, расписка без номера'})}</div>`;
const docOk=()=>need(val('fdoc')||val('fnodoc').length>=5,'Укажите номер документа или напишите, почему его нет');
const goalOk=()=>need(val('fwhy').length>=5,'Напишите цель: зачем это радио');
const val=i=>($(i)?.value||'').trim();
const need=(c,t)=>{if(!c)throw{msg:t}};
const sumOf=i=>{const n=num(val(i));need(n>0,'Укажите сумму числом больше нуля');return n};
const get=(c,id)=>D[c].find(x=>x.id===id);
const orNull=v=>v||null;
const party=()=>h`<label class="fld">Партнёр<input class="f" id="fparty" required maxlength="200" list="parties" autocomplete="off" placeholder="Компания или человек"><datalist id="parties">${[...new Set(D.deals.map(d=>d.party))].map(x=>h`<option value="${x}">`)}</datalist></label>`;
const line=k=>h`<div class="li"><select class="f" data-l="kind" aria-label="Что">${KIND.map(x=>h`<option ${x===k?new H('selected'):''}>${x}</option>`)}</select><input class="f" data-l="what" maxlength="300" placeholder="Подробнее" aria-label="Подробнее"><input class="f" data-l="qty" inputmode="decimal" placeholder="Сколько" aria-label="Сколько" required><input class="f" data-l="worth" inputmode="decimal" placeholder="Цена за всё, сом." aria-label="Цена за всё, сомони"><button type="button" data-a="ldel" aria-label="Убрать строку">×</button></div>`;

/* формы: [заголовок, поля, кнопка, сохранение] */
const F={
req(s){const r=get('requests',s.id),t=get('tasks',s.task),it=get('deal_items',r?.item||s.item),dd=it&&get('deals',it.deal),lim=+cfg().one_under||0;return['Заявка на деньги',h`${sel('fkind','Вид',['Расход','Передвижение'],r?.kind)}<div id="trip" class="two" ${r?.kind==='Передвижение'?'':new H('hidden')}>${inp('ffrom','Откуда',r?.rfrom,{opt:1,p:'Студия'})}${inp('fdest','Куда',r?.rto,{opt:1,p:'Адрес или место'})}</div>${inp('ftitle','На что нужны деньги',r?.title??t?.title??(dd&&'Долг: '+dd.party),{p:'Бумага А4, освежитель'})}
 <div class="two">${inp('fsum','Сумма, сомони',r?.sum??(it&&leftOf(it)),{m:1})}${inp('fdue','Нужно к дате',r?.due??t?.due??day(),{t:'date'})}</div>${pick('fcat','Статья расхода',CAT.out,r?.cat)}${area('fwhy','Цель: зачем это радио',r?.why??t?.note??dd?.note,{p:'Обоснование увидят те, кто одобряет'})}
 <div class="two">${inp('fto','Кому платить',r?.pay_to??dd?.party,{p:'Магазин, поставщик, человек'})}${pick('fmethod','Из какой кассы или счёта',PAY,r?.method)}</div>${lim?h`<p class="s">До ${money(lim)} достаточно одного одобрения.</p>`:''}`,'Отправить на согласование',async()=>{
  const trip=val('fkind')==='Передвижение';need(!trip||(val('ffrom')&&val('fdest')),'Укажите, откуда и куда едете');goalOk();
  await rpc('request_save',{p_cat:val('fcat'),p_from:trip?val('ffrom'):'',p_to:trip?val('fdest'):'',p_id:orNull(r?.id),p_kind:val('fkind'),p_title:val('ftitle'),p_sum:sumOf('fsum'),p_due:orNull(val('fdue')),p_why:val('fwhy'),p_pay_to:val('fto'),p_method:val('fmethod'),p_task:orNull(r?.task||t?.id),...(it?{p_item:it.id}:{})});return'Заявка отправлена'}]},
idea(s){const i=get('ideas',s.id);return['Предложение для эфира',h`${sel('fkind','Что предлагаете',IK,i?.kind)}${inp('ftitle','Название',i?.title,{p:'Исполнитель и песня, название рубрики, имя гостя'})}${inp('flink','Ссылка',i?.link,{opt:1,p:'https://'})}${area('fwhy','Зачем это эфиру',i?.why,{p:'Почему это понравится слушателям'})}${pics(i?.files)}${upl('Файл: MP3, фото или PDF','ffile',0,',audio/mpeg')}`,'Отправить',async()=>{
  const l=val('flink');need(!l||/^https?:\/\/\S+$/i.test(l),'Ссылка должна начинаться с https://');
  await rpc('idea_save',{p_id:orNull(i?.id),p_kind:val('fkind'),p_title:val('ftitle'),p_link:l,p_why:val('fwhy'),p_files:[...(i?.files||[]),...await upload('ideas')]});return'Предложение отправлено'}]},
ino(s){const i=get('ideas',s.id),o=s.v==='off';return[(o?'Снять с эфира: ':'Отклонить: ')+i.title,area('fwhy','Причина',null,{p:'Автор её увидит'}),o?'Снять с эфира':'Отклонить',async()=>{await rpc('idea_decide',{p_id:i.id,p_st:s.v,p_why:val('fwhy')});return o?'Снято с эфира':'Отклонено'}]},
no(s){const r=get(s.c,s.id);return['Отклонить: '+r.title,area('fwhy','Причина',null,{p:'Автор увидит её и сможет исправить'}),'Отклонить',async()=>{await(s.v==='pick'?rpc('post_pick',{p_id:s.id,p_ok:false,p_why:val('fwhy')}):rpc('decide',{p_kind:s.c,p_id:s.id,p_ok:false,p_why:val('fwhy')}));return'Отклонено'}]},
pay(s){const r=get('requests',s.id);return['Выплата по заявке № '+r.n,h`<p>${r.title}</p>${inp('fwho','Кому выдали',r.pay_to||nm(r.by))}<div class="two">${inp('fsum','Сумма, сомони',r.sum,{m:1})}${pick('fmethod','Из какой кассы или счёта',PAY,r.method)}</div>${pick('fcat','Статья расхода',CAT.out,r.cat)}<p class="s">Цель из заявки: ${r.why}</p>${docs()}`,'Записать выплату',async()=>{
  docOk();await rpc('request_pay',{p_nodoc:val('fnodoc'),p_id:r.id,p_sum:sumOf('fsum'),p_who:val('fwho'),p_method:val('fmethod'),p_cat:val('fcat'),p_doc:val('fdoc')});return'Выплата записана в расход'}]},
op(s){const i=s.f==='in';return[i?'Записать приход':'Записать расход',h`<div class="two">${inp('fsum','Сумма, сомони',null,{m:1})}${inp('fdate','Дата',day(),{t:'date'})}</div>${inp('fwho',i?'От кого':'Кому заплатили',null,{p:'Компания или человек'})}${inp('fwhat',i?'За что':'На что',null,{p:i?'Ролик на январь, спонсорство программы':'Картридж, ремонт микрофона'})}<div class="two">${pick('fcat',i?'Статья прихода':'Статья расхода',CAT[s.f])}${pick('fmethod',i?'В какую кассу или на какой счёт':'Из какой кассы или счёта',PAY)}</div>${area('fwhy',i?'Основание: откуда и почему пришли деньги':'Цель: зачем это радио',null)}${docs()}${upl(i?'Чек или квитанция':'Чек или квитанция, обязательно','ffile',!i)}${i?'':h`<p class="s">Расход без заявки сразу увидят директор и админ с пометкой «без заявки».</p>`}`,'Записать',async()=>{
  const sum=sumOf('fsum');need(val('fwhy').length>=5,s.f==='in'?'Напишите, откуда и почему пришли деньги':'Напишите цель: зачем это радио');docOk();await rpc('op_add',{p_goal:val('fwhy'),p_nodoc:val('fnodoc'),p_type:s.f,p_sum:sum,p_who:val('fwho'),p_what:val('fwhat'),p_cat:val('fcat'),p_method:val('fmethod'),p_doc:val('fdoc'),p_date:val('fdate'),p_files:await upload('money')});return'Записано'}]},
void(s){const o=get('ops',s.id);return['Отменить запись',h`<p>${o.what}, ${money(o.sum)}</p>${area('fwhy','Причина отмены')}<p class="s">Запись останется в списке зачёркнутой и не войдёт в суммы.</p>`,'Отменить запись',async()=>{
  await rpc('op_void',{p_id:o.id,p_why:val('fwhy')});return'Запись отменена'}]},
post(s){const p=get('posts',s.id),ad0=p?.kind==='Реклама',pm=p&&price(p);return['Реклама или пост',h`${sel('fkind','Вид',[['Пост','Пост'],['Реклама','Реклама: нужен договор']],p?.kind)}${inp('ftitle','Название',p?.title,{p:'Акция для АЗС, пост в ленту'})}<div class="two">${sel('fchan','Где выйдет',CHAN,p?.chan)}<div id="pdate" ${ad0?new H('hidden'):''}>${inp('fdate','Дата выхода',p?.date??day(),{t:'date'})}</div></div><div id="adv" ${p?.kind==='Реклама'?'':new H('hidden')} style="display:grid;gap:16px"><div class="two">${inp('fclient','Клиент',p?.client,{opt:1})}${inp('fcontract','Номер договора',p?.contract,{opt:1})}</div>${pics(p?.contract_files)}${upl('Файл договора','fdog')}<div class="two">${inp('fbought','Дата покупки',p?.bought??day(),{t:'date',opt:1})}${inp('fadsum','Сумма, сомони',pm?.sum,{m:1,opt:1})}</div><div class="two">${inp('fstarts','Действует с',p?.starts,{t:'date',opt:1})}${inp('fends','Действует по',p?.ends,{t:'date',opt:1})}</div>${inp('ftariff','Тариф',pm?.tariff,{opt:1,p:'Стандарт, 40 сомони за выход'})}${area('fincl','Что входит',p?.includes,{opt:1,p:'60 выходов ролика по 30 секунд, 2 поста в Instagram'})}</div>${area('ftext','Текст поста или ролика',p?.text)}${area('fwhy','Обоснование: зачем и что это даст',p?.why)}${pics(p?.files)}${upl('Макет, фото')}`,'Отправить на согласование',async()=>{
  const ad=val('fkind')==='Реклама';need(!ad||(val('fclient')&&val('fcontract')&&(p?.contract_files?.length||$('fdog').files.length)),'Для рекламы нужны клиент, номер договора и файл договора');
  let sum=null;if(ad){need(val('fbought')&&val('fstarts')&&val('fends'),'Укажите дату покупки и срок действия');need(val('fends')>=val('fstarts'),'Срок действия заканчивается раньше, чем начинается');need(val('fadsum')!==''&&num(val('fadsum'))>=0,'Укажите сумму рекламы числом');need(val('ftariff')&&val('fincl'),'Укажите тариф и что входит в рекламу');sum=num(val('fadsum'))}
  await rpc('post_save',{p_id:orNull(p?.id),p_kind:val('fkind'),p_title:val('ftitle'),p_chan:val('fchan'),p_date:ad?val('fstarts'):val('fdate'),p_bought:ad?val('fbought'):null,p_starts:ad?val('fstarts'):null,p_ends:ad?val('fends'):null,p_includes:ad?val('fincl'):'',p_sum:sum,p_tariff:ad?val('ftariff'):'',p_client:ad?val('fclient'):'',p_contract:ad?val('fcontract'):'',p_text:val('ftext'),p_why:val('fwhy'),p_files:[...(p?.files||[]),...await upload('posts')],p_contract_files:ad?[...(p?.contract_files||[]),...await upload('contracts','fdog')]:[]});return'Отправлено на согласование'}]},
pub(s){const p=get('posts',s.id);return['Публикация: '+p.title,inp('flink',p.chan==='Эфир'?'Ссылка, если есть':'Ссылка на публикацию',null,{opt:p.chan==='Эфир',p:'https://'}),'Отметить публикацию',async()=>{await rpc('post_publish',{p_id:p.id,p_link:val('flink')});return'Отмечено'}]},
task(s){const t=get('tasks',s.id);return[t?'Изменить задачу':'Новая задача',h`${inp('ftitle','Что сделать',t?.title)}${area('fnote','Подробности',t?.note,{opt:1})}<div class="two">${sel('fto','Кому',people(),t?.to)}${inp('fdue','Срок',t?.due,{t:'date',opt:1})}</div>${sel('fbuy','Нужны деньги?',[['','Нет'],['1','Да, понадобится заявка']],t?.buy?'1':'')}`,t?'Сохранить':'Отправить задачу',async()=>{
  await rpc('task_save',{p_id:orNull(t?.id),p_title:val('ftitle'),p_note:val('fnote'),p_to:val('fto'),p_due:orNull(val('fdue')),p_buy:!!val('fbuy'),p_urgent:!!t?.urgent});return t?'Сохранено':'Задача отправлена'}]},
set(){return['Настройки',inp('flim','Одного одобрения достаточно до суммы, сомони',cfg().one_under||0,{m:1,s:'0 означает, что всегда нужны оба: директор и админ. Для рекламы и постов всегда нужны оба.'}),'Сохранить',async()=>{const l=num(val('flim')||0);need(l>=0,'Укажите сумму числом');await rpc('settings_save',{p_one_under:l});return'Настройки сохранены'}]},
user(s){const u=who(s.id),self=u?.id===uid;return[u?u.name:'Новый сотрудник',h`${inp('fname','Имя',u?.name,{p:'Имя и фамилия'})}${u?h`<p>Логин: <b>${u.login}</b></p>`:h`<label class="fld">Логин<input class="f" id="flogin" required autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="30" placeholder="например, office"><small>Латинские буквы и цифры</small></label>`}
 ${self?'':sel('frole','Должность',[...D.roles].sort(rsort).map(r=>[r.key,r.name]),u?.role||'office')}
 <div class="two">${sel('fsex','Пол',[['','Не указан'],['Женский','Женский'],['Мужской','Мужской']],pinfo(u?.id)?.sex||'')}${inp('fborn','Дата рождения',pinfo(u?.id)?.born,{t:'date',opt:1})}</div>
 <label class="fld">${u?'Новый пароль, если нужно сменить':'Пароль'}<input class="f" id="fpass" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" minlength="8" maxlength="72" ${u?'':new H('required')}><small>Не короче 8 знаков. Передайте его сотруднику лично, потом увидеть пароль нельзя, только сменить.</small></label>
 <div><button class="btn" type="button" data-a="gen">Придумать пароль</button></div>
 ${u&&!self?sel('factive','Вход на сайт',[['1','Включён'],['','Отключён']],u.active?'1':''):''}`,u?'Сохранить':'Создать вход',async()=>{
  const d={name:val('fname'),role:self?role:val('frole'),password:$('fpass').value};
  const born=orNull(val('fborn'));need(!born||(born<=day()&&born>='1920-01-01'),'Проверьте дату рождения');let nid=u?.id;
  if(u)await api('user_edit',{...d,id:u.id,active:self||!!val('factive')});else nid=(await api('user_add',{...d,login:val('flogin')})).id;
  if(u||born||val('fsex'))try{await rpc('person_save',{p_id:nid,p_sex:orNull(val('fsex')),p_born:born})}catch(e){if(u)throw e;await loadAll();return'Вход создан, но пол и дата рождения не сохранились. Добавьте их в карточке сотрудника.'}
  await loadAll();return u?'Сохранено':'Вход создан'}]},
debt(){return['Записать долг',h`${sel('fside','Кто кому должен',[['them','Нам должны'],['us','Мы должны']])}${party()}<div class="two">${inp('fsum','Сумма, сомони',null,{m:1})}${inp('fdue','Вернуть до',null,{t:'date',opt:1})}</div>${area('fnote','За что',null,{p:'Реклама за ноябрь, аренда, ремонт'})}${inp('fdoc','Договор или накладная',null,{opt:1})}${upl('Документ, если есть')}`,'Записать',async()=>{
  const sum=sumOf('fsum');await rpc('deal_save',{p_type:'Долг',p_party:val('fparty'),p_doc:val('fdoc'),p_note:val('fnote'),p_due:orNull(val('fdue')),p_items:[{side:val('fside'),kind:'Деньги',what:'',qty:sum}],p_files:await upload('money')});return'Долг записан'}]},
barter(){return['Новый взаиморасчёт',h`${party()}<div class="two">${inp('fdoc','Номер договора',null,{opt:1})}${inp('fdue','Рассчитаться до',null,{t:'date',opt:1})}</div>
 ${[['us','Мы даём','Споты'],['them','Нам дают','Товар']].map(([k,t,d])=>h`<fieldset class="lines"><legend>${t}</legend><div id="l_${k}">${line(d)}</div><button class="btn" type="button" data-a="ladd" data-k="${k}">Добавить строку</button></fieldset>`)}
 <p class="s">Цена нужна, чтобы сравнить, равный ли обмен. Можно не указывать.</p>${area('fnote','Условия',null,{opt:1})}${upl('Договор, если есть')}`,'Записать',async()=>{
  const it=[];for(const k of['us','them'])for(const e of $('l_'+k).children){const v=n=>e.querySelector('[data-l='+n+']').value.trim(),q=num(v('qty'));need(q>0,'Укажите количество больше нуля в каждой строке');const w=v('worth')?num(v('worth')):0;need(w>=0,'Цена указана неверно');it.push({side:k,kind:v('kind'),what:v('what'),qty:q,worth:w})}
  need(['us','them'].every(k=>it.some(x=>x.side===k)),'Укажите обе стороны: что даём мы и что дают нам');
  await rpc('deal_save',{p_type:'Взаиморасчёт',p_party:val('fparty'),p_doc:val('fdoc'),p_note:val('fnote'),p_due:orNull(val('fdue')),p_items:it,p_files:await upload('money')});return'Взаиморасчёт записан'}]},
move(s){const i=get('deal_items',s.id),d=get('deals',i.deal),m=i.kind==='Деньги';return[(m?'Оплата: ':i.side==='us'?'Мы отдали: ':'Нам отдали: ')+d.party,h`<p>${iname(i)}, осталось ${amt(i,leftOf(i))}</p><div class="two">${inp('fsum',m?'Сумма, сомони':'Сколько',m?leftOf(i):null,{m:1})}${inp('fdate','Дата',day(),{t:'date'})}</div>${m?h`<div class="two">${pick('fcat','Статья прихода',CAT.in,'Возврат долга')}${pick('fmethod','В какую кассу или на какой счёт',PAY)}</div>${docs()}<p class="s">Сумма сразу попадёт в приход.</p>`:''}${inp('fnote','Примечание',null,{opt:1,p:m?'':'Когда вышло, в какой программе'})}${upl('Чек, акт или фото')}`,'Записать',async()=>{
  const q=sumOf('fsum');need(q<=leftOf(i),'Осталось только '+amt(i,leftOf(i)));if(m)docOk();await rpc('deal_move',{p_nodoc:val('fnodoc'),p_item:i.id,p_qty:q,p_date:val('fdate'),p_note:val('fnote'),p_method:val('fmethod'),p_cat:val('fcat'),p_doc:val('fdoc'),p_files:await upload('money')});return'Записано'}]},
mvoid(s){return['Отменить отметку',area('fwhy','Причина отмены'),'Отменить отметку',async()=>{await rpc('deal_move_void',{p_id:s.id,p_why:val('fwhy')});return'Отметка отменена'}]},
dvoid(s){return['Отменить запись: '+get('deals',s.id).party,h`${area('fwhy','Причина отмены')}<p class="s">Запись останется в списке отменённых и не войдёт в суммы.</p>`,'Отменить запись',async()=>{await rpc('deal_void',{p_id:s.id,p_why:val('fwhy')});return'Запись отменена'}]},
role(s){const r=rdef(s.id),used=D.profiles.filter(p=>p.role===s.id);return[r?r.name:'Новая должность',h`${inp('fname','Название',r?.name,{p:'Например, водитель'})}${area('fabout','Чем занимается',r?.about,{opt:1,p:'Например: поездки, доставка, машина'})}<p class="s">По этому описанию помощник поймёт, какие поручения отдавать.</p>
 <fieldset class="chk"><legend>Что доступно</legend><p class="s">Свои задачи и свои заявки на деньги есть у каждого.</p>${RIGHTS.map(([k,t])=>h`<label><input type="checkbox" id="fr_${k}" ${r?.perms.includes(k)?new H('checked'):''}>${t}</label>`)}</fieldset>
 <p class="s">Одобряют деньги, рекламу и посты только директор и админ. Другой должности это право не дать.</p>
 ${r?used.length?h`<p class="s">Удалить нельзя, пока должность у кого-то стоит: ${used.map(p=>p.name).join(', ')}.</p>`:h`<div><button class="btn r" type="button" data-a="rdel" data-id="${r.key}">Удалить должность</button></div>`:''}`,r?'Сохранить':'Создать должность',async()=>{
  await rpc('role_save',{p_key:orNull(r?.key),p_name:val('fname'),p_about:val('fabout'),p_perms:RIGHTS.map(x=>x[0]).filter(k=>$('fr_'+k).checked)});return r?'Сохранено':'Должность создана'}]},
me(){return[me.name,h`<p>${rn(role)}, логин: ${me.login}</p>${pushOn()?h`<p>Уведомления на этом устройстве включены.</p>`:notifyHint()}
 <label class="fld">Новый пароль<input class="f" id="fpass" type="password" autocomplete="new-password" minlength="8" maxlength="72" required><small>Не короче 8 знаков</small></label>`,'Сменить пароль',async()=>{const{error}=await sb.auth.updateUser({password:$('fpass').value});if(error)throw{msg:/different|same/i.test(error.message)?'Новый пароль совпадает со старым':'Не удалось сменить пароль. Попробуйте другой, посложнее.'};return'Пароль изменён'}]}};
F.in=F.out=F.op;
function form(s){sheet={...s};const[t,b,go]=F[s.f](s);put($('sheet'),h`<form id="form">${hd(t)}${b}<p class="err" id="ferr" role="alert" hidden></p><button class="btn p" id="fgo">${go}</button>${s.f==='me'?h`<button class="btn" type="button" data-a="out">Выйти</button>`:''}</form>`);if(!$('sheet').open)$('sheet').showModal();$('sheet').scrollTop=0}
const close=()=>{sheet=null;$('sheet').close()};
$('sheet').addEventListener('close',()=>{sheet=null});
$('sheet').addEventListener('submit',async e=>{e.preventDefault();const b=$('fgo'),er=$('ferr');if(b.disabled)return;b.disabled=true;er.hidden=true;
 try{const m=await F[sheet.f](sheet)[3]();close();toast(m)}catch(x){er.textContent=x?.msg||'Не сохранилось. Проверьте связь и нажмите ещё раз.';er.hidden=false;b.disabled=false;console.error(x)}});

async function shrink(f){if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size<6e5)return f;try{const b=await createImageBitmap(f),k=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(x=>r(x||f),'image/jpeg',.82))}catch{return f}}
const EXT={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf','audio/mpeg':'mp3'};
async function upload(dir,id='ffile'){const o=[];for(const f0 of $(id)?.files||[]){const f=await shrink(f0);need(EXT[f.type]&&(dir==='ideas'||f.type!=='audio/mpeg'),'Файл «'+f0.name+'» не подходит. Нужны '+(dir==='ideas'?'MP3, фото или PDF':'фото или PDF'));need(f.size<=15728640,'Файл «'+f0.name+'» больше 15 МБ');
 const path=dir+'/'+uid+'/'+crypto.randomUUID()+'.'+EXT[f.type],{error}=await sb.storage.from('files').upload(path,f,{contentType:f.type});if(error)throw{msg:'Файл «'+f0.name+'» не загрузился. Попробуйте ещё раз.'};o.push({path,type:f.type,name:f0.name.slice(0,60)})}return o}

/* помощник */
const KEYS=[['audio',/плейлист|песн|музык|трек|джингл|монтаж|звук|аудио/i],['sales',/реклам|спонсор|клиент|договор|ролик|прайс/i],['accountant',/зарплат|налог|счёт|счет|оплат|бухгалт|отч[её]т по ден/i],['host',/сценари|интервью|гост/i],['program',/сетк|рубрик|программ|передач[аиу]|(график|расписани).*(эфир|ведущ)/i],['host',/эфир|гост|ведущ|программ|сценари|интервью/i],['office',/.*/]];
const BUY=/куп|закуп|заказ|приобре/i;
const stems=t=>(t.toLowerCase().match(/[а-яёa-z]{4,}/g)||[]).filter(w=>!/^(друг|разн|работ|новы|радио|котор|чтобы|делае|заним|отвеч|помощ|менедж)/.test(w)).map(w=>w.slice(0,5));
const ownRole=p=>{const w=stems(p);return D.roles.find(r=>!r.base&&r.key!=='program'&&stems(r.name+' '+r.about).some(x=>w.includes(x)))?.key};
function rules(text){const out=[];let buying=false;
 for(let p of text.split(/[\n;,.]+|\s+и\s+(?=\p{L}+ть\s)/u)){p=p.trim().replace(/^(и|а также|ещ[её]|потом|надо|нужно)\s+/i,'').replace(/^(и|надо|нужно)\s+/i,'');if(p.length<3)continue;
  const verb=/^\p{L}+(ть|ти|чь)(ся)?\b/iu.test(p)||/\p{L}+ть\s/u.test(p);let to=ownRole(p)||KEYS.find(k=>k[1].test(p)&&(k[0]!=='program'||rdef('program')))[0];
  if(BUY.test(p)){buying=true;out.push({role:'office',title:p,buy:true})}
  else if(buying&&!verb&&to==='office')out[out.length-1].title+=', '+p;
  else{buying=false;out.push({role:to,title:p,buy:false})}}
 return out.map(t=>({...t,title:t.title[0].toUpperCase()+t.title.slice(1)}))}
async function split(){
 const text=$('btext').value.trim();if(!text)return toast('Напишите, что нужно сделать');
 const b=$('bgo');b.disabled=true;b.textContent='Разбираю…';let a=null,ai=false;
 try{const r=await api('split',{text,today:day()+', '+new Date().toLocaleDateString('ru-RU',{weekday:'long'})});if(r.tasks?.length){ai=true;a=r.tasks.map(t=>({...t,due:/^\d{4}-\d\d-\d\d$/.test(t.due)?t.due:''}))}}catch(e){console.error(e)}
 if(!ai)a=rules(text);
 a=a.map(t=>({...t,to:(D.profiles.find(p=>p.active&&p.role===t.role)||{}).id||''}));
 b.disabled=false;plan=a;$('bnote').textContent=ai?'Проверьте, кому что уйдёт, и отправьте.':'Разобрано по ключевым словам. Проверьте, кому что уйдёт.';drawPlan()}
function drawPlan(){const on=!!plan?.length;put($('plan'),(plan||[]).map((t,i)=>h`<div><input id="pt${i}" data-p="title" data-i="${i}" value="${t.title}" aria-label="Задача"><select id="pr${i}" data-p="to" data-i="${i}" aria-label="Кому">${[['','Кому?'],...people()].map(([k,n])=>h`<option value="${k}" ${k===t.to?new H('selected'):''}>${n}</option>`)}</select><input id="pd${i}" type="date" data-p="due" data-i="${i}" value="${t.due||''}" aria-label="Срок"><button data-a="pdel" data-i="${i}" aria-label="Убрать задачу">×</button></div>`));
 $('bsend').hidden=!on;$('bgo').textContent=on?'Разобрать заново':'Разобрать по сотрудникам';$('bgo').className=on?'btn':'btn p';$('bgo').style.cssText=on?'background:none;color:#fff;border-color:#8f7fce':''}
$('plan').addEventListener('input',e=>{const d=e.target.dataset;if(d.p)plan[d.i][d.p]=e.target.value});

/* действия */
const A={
out:async()=>{const s=canPush()&&await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();if(s){await sb.rpc('push_drop',{p_endpoint:s.endpoint});await s.unsubscribe().catch(()=>{})}localStorage.removeItem('push');await sb.auth.signOut({scope:'local'});location.reload()},
gen:()=>{const a='abcdefghjkmnpqrstuvwxyz23456789',b=crypto.getRandomValues(new Uint32Array(10));$('fpass').value=[...b].map(x=>a[x%a.length]).join('')},
push:async()=>{const p=await Notification.requestPermission();if(p!=='granted')return toast('Уведомления запрещены в настройках браузера');const{key}=await api('push_key');try{await navigator.serviceWorker.register('sw.js')}catch{throw{msg:'Этот браузер не разрешает уведомления. Откройте сайт в Chrome.'}}const reg=await navigator.serviceWorker.ready;
 const raw=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));let s=await reg.pushManager.getSubscription();if(s)await s.unsubscribe();s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:raw});
 const j=s.toJSON();await api('push_on',{endpoint:j.endpoint,keys:j.keys,test:true});localStorage.setItem('push',uid);await loadAll();if(sheet?.f==='me')close();toast('Уведомления включены')},
go:d=>go(d.t,d.r),
tab:d=>{tab=d.v;seg='';$('q').value='';scrollTo(0,0);render();if(tab==='notices'&&D.notices.some(n=>!n.read_at))sb.rpc('notices_read').then(()=>{})},seg:d=>{seg=d.v;render()},
open:d=>{sheet={c:d.c,id:d.id};put($('sheet'),'');detail();if(!$('sheet').open)$('sheet').showModal();$('sheet').scrollTop=0},
close,form:d=>form({f:d.f,c:d.c,id:d.id,task:d.task,item:d.item,v:d.v}),split,
send:async()=>{const l=plan.filter(t=>t.title.trim());need(l.every(t=>t.to),'Выберите сотрудника для каждой задачи');while(l.length){const t=l[0];await rpc('task_save',{p_id:null,p_title:t.title.trim(),p_note:t.note||'',p_to:t.to,p_due:orNull(t.due),p_buy:!!t.buy,p_urgent:!!t.urgent});l.shift();plan=[...l]}plan=null;$('btext').value='';drawPlan();$('bnote').textContent=HINT;toast('Задачи отправлены')},
rdel:async d=>{await rpc('role_drop',{p_key:d.id});close();toast('Должность удалена')},
ladd:d=>$('l_'+d.k).insertAdjacentHTML('beforeend',esc(line(d.k==='us'?'Споты':'Товар'))),
ldel:(d,b)=>b.closest('.li').remove(),
pdel:d=>{plan.splice(+d.i,1);drawPlan()},
yes:async d=>{await rpc('decide',{p_kind:d.c,p_id:d.id,p_ok:true});toast('Одобрено')},
per:d=>{const p=per();p.k=d.v;render()},
perstep:d=>{const p=per(),n=+d.v,x=dt(p.d);if(p.k==='day'||p.k==='week')p.d=addDays(p.d,n*(p.k==='day'?1:7));else p.d=day(p.k==='month'?new Date(x.getFullYear(),x.getMonth()+n,1):new Date(x.getFullYear()+n,0,1));render()},
pick:async d=>{await rpc('post_pick',{p_id:d.id,p_ok:true,p_why:''});toast('Передано директору и админу')},
iyes:async d=>{await rpc('idea_decide',{p_id:d.id,p_st:'on',p_why:''});toast('Одобрено')},
tst:async d=>{await rpc('task_status',{p_id:d.id,p_st:d.v});toast(d.v==='done'?'Готово':'В работе')},
attach:async d=>{if(!$('ffile').files.length)return toast('Выберите файл чека');const f=await upload('money');$('ffile').value='';await rpc('request_files',{p_id:d.id,p_files:f});toast('Чек приложен')},
accept:async d=>{await rpc('request_accept',{p_id:d.id});close();toast('Заявка закрыта')},
copy:async()=>{const a=by(D.ops.filter(o=>inP(o.date)&&!o.void),'date',1),t=[['Дата','Тип','Сумма','Кому или от кого','За что','Статья','Цель или основание','Касса или счёт','Документ','Почему нет документа','Заявка','Кто записал'],...a.map(o=>[o.date,o.type==='in'?'Приход':'Расход',String(o.sum).replace('.',','),o.who,o.what,o.cat,o.goal,o.method,o.doc,o.nodoc,o.req?'№ '+(get('requests',o.req)?.n??''):'Без заявки',who(o.by)?.name])].map(r=>r.map(x=>{x=String(x??'').replace(/[\t\n]/g,' ');return /^[=+@-]/.test(x)?"'"+x:x}).join('\t')).join('\n');try{await navigator.clipboard.writeText(t);toast('Скопировано, можно вставить в Excel')}catch{toast('Не удалось скопировать')}}};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const f=A[b.dataset.a];if(!f)return;const r=f(b.dataset,b);if(r?.then){if(b.dataset.a!=='split')b.disabled=true;try{await r}catch(x){console.error(x);toast(x?.msg||'Не сохранилось. Проверьте связь и попробуйте ещё раз.')}finally{if(b.dataset.a!=='split')b.disabled=false}}});
document.addEventListener('change',e=>{if(e.target.checked&&e.target.id==='fr_pay')$('fr_money_see').checked=true;if(e.target.checked&&['fr_publish','fr_pick'].includes(e.target.id))$('fr_posts').checked=true;if(e.target.id==='fkind'&&$('adv'))$('pdate').hidden=!($('adv').hidden=e.target.value!=='Реклама');if(e.target.id==='fkind'&&$('trip'))$('trip').hidden=e.target.value!=='Передвижение';if(e.target.value>='2000'&&['pday','pfrom','pto'].includes(e.target.id)){per()[{pday:'d',pfrom:'from',pto:'to'}[e.target.id]]=e.target.value;e.target.blur();render()}});
$('q').addEventListener('input',render);


/* вход и запуск */
const HINT='Помощник разделит текст на задачи и предложит, кому их отдать. Перед отправкой всё можно поправить.';
const TO={tasks:'tasks',money:'requests',posts:'posts',ideas:'ideas',ops:'ops',deals:'deals'};
function go(t,ref){tab=t==='ops'||t==='deals'?'money':TO[t]?t:'home';seg=t==='ideas'?({on:'on',off:'no',rejected:'no'}[get('ideas',ref)?.st]||''):t==='ops'?'ops':t==='deals'?(get('deals',ref)?.type==='Взаиморасчёт'?'barter':'debts'):'';render();if(TO[t]&&ref&&get(TO[t],ref))A.open({c:TO[t],id:ref})}
function byHash(x){const m=/^#go-([a-z]+)(?:-([0-9a-f-]{36}))?$/.exec(x||'');if(m&&ready){history.replaceState(null,'',location.pathname);go(m[1],m[2])}}
const pass=(l,ac)=>h`<label class="fld">${l}<input class="f" id="gpass" type="password" autocomplete="${ac}" required minlength="${ac==='new-password'?8:1}" maxlength="72"></label>`;
const login=h`<label class="fld">Логин<input class="f" id="glogin" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="30"></label>`;
async function gate(msg){
 role=null;render();let empty=false;try{empty=(await api('state')).empty}catch(e){msg=e.msg}
 $('gtitle').textContent=empty?'Первый вход администратора':'Новое Радио: работа';
 put($('gform'),empty?h`<form id="gf" data-k="setup"><p>Придумайте себе логин и пароль. После этого вы сможете создать входы сотрудникам.</p>${inp('gcode','Код из сообщения',null)}${inp('gname','Ваше имя',null)}${login}${pass('Пароль, не короче 8 знаков','new-password')}<p class="err" id="gerr" role="alert">${msg||''}</p><button class="btn p">Создать вход</button></form>`
 :h`<form id="gf" data-k="login">${login}${pass('Пароль','current-password')}<p class="err" id="gerr" role="alert">${msg||''}</p><button class="btn p">Войти</button><p>Нет логина или забыли пароль? Обратитесь к администратору.</p></form>`)}
$('gform').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true;$('gerr').textContent='';
 try{const l=val('glogin').toLowerCase(),password=$('gpass').value;if(f.dataset.k==='setup')await api('setup',{code:val('gcode'),name:val('gname'),login:l,password});
  const{error}=await sb.auth.signInWithPassword({email:l+'@staff.novoe-radio.invalid',password});if(error)throw{msg:/fetch|network/i.test(error.message)?'Нет связи. Проверьте интернет.':error.status===429?'Слишком много попыток. Подождите несколько минут.':/ban/i.test(error.message)?'Вход отключён. Обратитесь к администратору':'Неверный логин или пароль'};
  await enter()}catch(x){console.error(x);if($('gerr'))$('gerr').textContent=x?.msg||'Не получилось войти. Попробуйте ещё раз.';b.disabled=false}});
async function enter(){
 const{data}=await sb.auth.getSession();if(!data.session)return gate();uid=data.session.user.id;
 const{data:p,error}=await sb.from('profiles').select('*').eq('id',uid).maybeSingle();if(error)return gate('Нет связи с сервером. Обновите страницу.');
 if(!p||!p.active){await sb.auth.signOut({scope:'local'});return gate('Вход отключён. Обратитесь к администратору')}
 me=p;role=p.role;$('bnote').textContent=HINT;render();await loadAll();ready=true;render();byHash(location.hash);
 if(chan)sb.removeChannel(chan);chan=sb.channel('all').on('postgres_changes',{event:'*',schema:'public'},soon).subscribe();
}
let tm;const soon=()=>{clearTimeout(tm);tm=setTimeout(()=>{if(role)loadAll()},400)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)soon()});
if('serviceWorker'in navigator){navigator.serviceWorker.register('sw.js').catch(console.error);navigator.serviceWorker.addEventListener('message',e=>byHash(e.data?.go))}
addEventListener('hashchange',()=>byHash(location.hash));
sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'&&role)location.reload()});
enter();
}
