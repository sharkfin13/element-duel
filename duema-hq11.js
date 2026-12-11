// ver 2.16: 仮置き場 / 条件つきの効果(操作して記録) / 攻撃・ブロックボタン
ZN.tmp='仮置き場';
// ---- 仮置き場(両者に表向きで見える置き場) ----
const mpB16=mkPlayer;
mkPlayer=function(n,d){const p=mpB16(n,d);p.tmp=[];return p};
const viewB16=view;
view=function(v){const o=viewB16(v);S.p.forEach(p=>{if(!p.tmp)p.tmp=[]});
 o.p.forEach((q,i)=>{q.tmp=S.p[i].tmp.map(c=>({u:c.u,k:c.k,tp:0,under:c.under.map(x=>x.k)}))});return o};
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`.a-tmp{grid-column:1/-1;border-style:dashed}.a-tmp .cards{min-height:calc(var(--ch)*.7)}
#trigbar{position:fixed;left:6px;right:6px;bottom:70px;z-index:98;background:#1b3a5e;color:#fff;border:2px solid #ffd866;border-radius:10px;padding:8px;font-size:13px}
#trigbar img{width:34px;border-radius:3px;vertical-align:middle;margin-right:6px}`}));
const sideB16=side;
side=function(box,pi,flip){sideB16(box,pi,flip);const p=V.p[pi],bt=box.querySelector('.a-battle');if(!bt||!p.tmp)return;
 const a=el('div','area a-tmp');a.dataset.zone='tmp';a.dataset.pi=pi;a.appendChild(el('div','zl','仮置き場(表向き) '+p.tmp.length));
 const r=el('div','cards');p.tmp.forEach(c=>r.appendChild(boardCard(pi,'tmp',c,()=>tapCard(pi,'tmp',c))));a.appendChild(r);flip?bt.before(a):bt.after(a)};
// ---- 条件(トリガー)の検出: 画面の変化から ----
let PREV=null,ATK=new Set(),STRG=new Set(),TQ=[],PROMPT=false,REC=null,tUnt=0,tUndo=0;
const snapV=()=>{const m={};V.p.forEach((p,pi)=>Object.keys(ZJ).forEach(z=>(p[z]||[]).forEach(c=>{m[c.u]={pi,z,tp:c.tp||0,un:c.under?c.under.length:0,brk:!!c.brk}})));return{m,turn:V.turn,tn:V.tn||0}};
const mine=pi=>pi===ME||mode==='solo';
const cardIn=(pi,u)=>{for(const z of Object.keys(ZJ)){const c=(V.p[pi][z]||[]).find(x=>x.u===u);if(c)return c}return null};
function enqueue(pi,c,trig){if(!c)return;const k=mkey(c),e=k&&MAC[k];if(!e||!e[trig]||!e[trig].length)return;TQ.push({pi,c,trig});pump()}
const renderB16=render;
render=function(){renderB16();if(!V)return;
 const cur=snapV(),prev=PREV;PREV=cur;
 if(!prev||REC||PLAY||mode==='spec')return;
 if(Date.now()-tUndo<2500)return;
 const skipUnt=Date.now()-tUnt<2500;const ev=[];
 Object.keys(cur.m).forEach(u=>{const a=prev.m[u],b=cur.m[u];if(!a||!mine(b.pi)||a.pi!==b.pi)return;
  const add=t=>ev.push([b.pi,+u,t]);
  if(a.z!==b.z){
   if(b.z==='battle'){add('etb');if(a.z==='hand'&&STRG.has(+u))add('strig')}
   if(a.z==='battle'){add('leave');if(b.z==='grave')add('destroy')}
   if(b.z==='mana')add('tomana');
   if(b.z==='grave'){add('tograve');if(a.z==='hand'){add('cast');if(STRG.has(+u))add('strig')}}
   if(b.z==='hand'){if(a.z==='shield'&&b.brk)add('broken');add('tohand');if(a.z==='deck')add('draw')}
   STRG.delete(+u)}
  else if(b.z==='battle'){
   if(!a.tp&&b.tp){if(ATK.has(+u)){add('attack');ATK.delete(+u)}else add('tap')}
   if(a.tp&&!b.tp&&!skipUnt)add('untap');
   if(b.un>a.un)add('evolve')}});
 if(prev.turn!==cur.turn||prev.tn!==cur.tn){
  Object.keys(cur.m).forEach(u=>{const b=cur.m[u];if(b.z!=='battle'||!mine(b.pi))return;
   if(b.pi===cur.turn)ev.push([b.pi,+u,'turnstart']);if(b.pi===prev.turn)ev.push([b.pi,+u,'turnend'])})}
 ev.forEach(([pi,u,t])=>enqueue(pi,cardIn(pi,u),t))};
// ---- 確認バー ----
function pump(){if(PROMPT||PLAY||REC||!TQ.length)return;PROMPT=true;const t=TQ[0],k=mkey(t.c),nm=(typeof NAMES!=='undefined'&&NAMES[k])||'カード';
 const tn=(TRIG.find(x=>x[0]===t.trig)||[0,0,t.trig])[2];
 const b=el('div');b.id='trigbar';const im=el('img');im.src=IMG[t.c.k]||'';b.appendChild(im);
 b.appendChild(el('span',null,`【${tn}】${nm}の効果を使いますか?(残り${TQ.length}件) `));
 const go=el('button',null,'発動'),sk=el('button','s','スキップ'),al=el('button','s','全部スキップ');
 const done=()=>{b.remove();PROMPT=false};
 go.onclick=async()=>{const x=TQ.shift();done();await playMacro(x.pi,x.c,x.trig);pump()};
 sk.onclick=()=>{TQ.shift();done();pump()};al.onclick=()=>{TQ=[];done()};
 b.append(go,sk,al);document.body.appendChild(b)}
setInterval(pump,1000);
// ---- 送信の見張り(攻撃の目印・S・トリガー・アンタップ・やり直し・記録) ----
const sendB16=send;
send=function(a,pi){
 if(a&&typeof a==='object'){
  if(a.t==='untap')tUnt=Date.now();
  if(a.t==='undo')tUndo=Date.now();
  if(a.t==='strig'&&a.u)STRG.add(a.u);
  if(REC&&!PLAY){const p=pi==null?ME:pi;let s=null;
   if(a.t==='draw'||a.t==='shuffle'){s={t:a.t};if(p!==REC.me)s.opp=1}
   else if(a.u&&['move','tap','flip'].includes(a.t)){const from=zoneOf(p,a.u);
    if(from){const sel=a.u===REC.u?'this':(from==='deck'&&V.p[p].deck[0]&&V.p[p].deck[0].u===a.u?'top':'ask');
     s={t:a.t,from,sel};if(p!==REC.me)s.opp=1;if(a.t==='move'){s.to=a.to;if(a.bottom)s.bottom=1}}}
   if(s){REC.steps.push(s);recBar()}}}
 return sendB16(a,pi)};
// ---- 記録(デッキ編集から。練習用の一人回しで操作して記録) ----
function recBar(){let b=$('recbar');if(!REC){if(b)b.remove();return}
 if(!b){b=el('div');b.id='recbar';b.style.cssText='position:fixed;left:0;right:0;top:0;z-index:99;background:#7a1020;color:#fff;padding:6px 8px;font-size:13px;display:flex;gap:6px;align-items:center;flex-wrap:wrap';document.body.appendChild(b)}
 b.innerHTML='';const tn=(TRIG.find(x=>x[0]===REC.trig)||[0,0,''])[2];
 b.appendChild(el('span',null,`● 記録中【${tn}】${REC.steps.length}手(ふつうに操作してください)`));
 const ok=el('button','s','停止して保存'),rs=el('button','s','やり直し'),ca=el('button','s','中止');
 ok.onclick=()=>{if(REC.steps.length){const e=MAC[REC.key]||(MAC[REC.key]={});e[REC.trig]=REC.steps;saveMac()}quit()};
 rs.onclick=()=>{REC.steps=[];recBar()};ca.onclick=()=>quit();b.append(ok,rs,ca)}
function startRec(back,key,trig,imgsrc){
 const d={name:back.w.name||'デッキ',cards:back.w.cards.filter(c=>c.n>0).map(c=>({...c}))};if(back.w.sleeve)d.sleeve=back.w.sleeve;
 EDBACK=null;EDCUR=null;$('modal').style.display='none';$('mbox').classList.remove('ed');
 quit();mode='solo';newGame(['自分',withSl(d)],['相手側',withSl(d)]);
 const p=S.p[ME];let f=null;
 for(const z of ['deck','hand','shield','gr','ex','big']){const i=(p[z]||[]).findIndex(c=>IMG[c.k]===imgsrc);if(i>=0){f=p[z].splice(i,1)[0];break}}
 if(f)p.battle.push(f);
 REC={key,trig,u:f?f.u:null,steps:[],back,me:ME};PREV=null;push();recBar()}
const quitB16=quit;
quit=function(){const r=REC;REC=null;PREV=null;TQ=[];const pb=$('trigbar');if(pb)pb.remove();PROMPT=false;recBar();quitB16();if(r)setTimeout(()=>openEditor(r.back.i,r.back.w),0)};
// ---- デッキ編集: 効果の登録 ----
const modalB16=modal;
modal=function(build){modalB16(build);
 if(!EDBACK)return;const b=$('mbox'),im=b.querySelector('img.big');if(!im||b.querySelector('.macbox'))return;
 const key=keyOf(im.src),back=EDBACK;
 const mb=el('div','peel macbox');mb.appendChild(el('div','zl','効果の登録(条件を選んで、自分で操作して記録します。出た時・攻撃した時などは試合中に自動で確認が出ます)'));
 const list=el('div');mb.appendChild(list);
 const draw=()=>{list.innerHTML='';const e=MAC[key]||{};const ks=TRIG.filter(t=>e[t[0]]&&e[t[0]].length);
  if(!ks.length)list.appendChild(el('div','muted','まだ登録がありません'));
  ks.forEach(t=>{const r=el('div','row');r.appendChild(el('span',null,`【${t[2]}】${e[t[0]].length}手`));
   const v=el('button','s','手順'),re=el('button','s','記録し直す'),d=el('button','s','削除');
   v.onclick=()=>alert(e[t[0]].map((s,i)=>(i+1)+'. '+stepText(s)).join('\n'));
   re.onclick=()=>startRec(back,key,t[0],im.src);
   d.onclick=()=>{delete e[t[0]];if(!Object.keys(e).length)delete MAC[key];saveMac();draw()};r.append(v,re,d);list.appendChild(r)})};
 draw();
 const form=el('div','row'),sel=el('select');TRIG.forEach(t=>{const o=el('option',null,t[1]);o.value=t[0];sel.appendChild(o)});
 const go=el('button',null,'操作して記録する');go.onclick=()=>startRec(back,key,sel.value,im.src);
 form.append(sel,go);mb.appendChild(form);b.insertBefore(mb,b.lastElementChild)};
// ---- 試合中: 仮置き場へ / 攻撃 / ブロック ----
const openB16=openCard;
openCard=function(pi,z,c){openB16(pi,z,c);if(!canOp(pi)||PLAY)return;const mb=$('mbox');
 if(['hand','battle','mana','grave','shield','deck','ex'].includes(z)&&!(z==='shield'&&pi!==ME&&mode!=='solo')){
  const x=el('button','s','仮置き場へ');x.onclick=()=>{close();send({t:'move',u:c.u,to:'tmp'},pi)};
  let row=[...mb.querySelectorAll(':scope > .row')].find(r=>[...r.querySelectorAll('button')].some(q=>/へ$/.test(q.textContent)));
  if(!row){row=el('div','row');mb.insertBefore(row,mb.lastElementChild)}row.appendChild(x)}
 if(z==='battle'){const r=el('div','row');
  const at=el('button',null,'⚔ 攻撃する'),bl=el('button','s','🛡 ブロックする');
  at.onclick=()=>{close();if(!c.tp){ATK.add(c.u);setTimeout(()=>ATK.delete(c.u),5000);send({t:'tap',u:c.u},pi)}else enqueue(pi,c,'attack')};
  bl.onclick=()=>{close();enqueue(pi,c,'block')};r.append(at,bl);
  const f=mb.firstElementChild;if(f&&/発動|▶/.test(f.textContent))f.after(r);else mb.prepend(r)}};
const _v16=$('ver');if(_v16)_v16.textContent='ver 2.16(2026-12-12更新・仮置き場/条件つきの効果/攻撃・ブロック)';
