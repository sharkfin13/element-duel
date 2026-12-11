// ver 2.14: カード効果の記録・発動・スライド表示
let MAC={};try{MAC=JSON.parse(localStorage.getItem('dm_macros')||'{}')}catch(e){}
const saveMac=()=>{try{localStorage.setItem('dm_macros',JSON.stringify(MAC))}catch(e){}};
let REC=null,PLAY=false,FXON=false;
const mkey=c=>c&&c.k&&IMG[c.k]?keyOf(IMG[c.k]):null;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ZJ={deck:'山札',hand:'手札',battle:'バトルゾーン',shield:'シールド',mana:'マナ',grave:'墓地',ex:'超次元など'};
function zoneOf(pi,u){const p=V&&V.p[pi];if(!p)return null;for(const z of Object.keys(ZJ)){if((p[z]||[]).some(c=>c.u===u))return z}return null}
function stepText(s){
 if(s.t==='draw')return '山札から1枚ドロー';
 if(s.t==='shuffle')return '山札をシャッフル';
 if(s.t==='tap')return (s.sel==='this'?'このカード':ZJ[s.from]+'の'+(s.sel==='top'?'一番上':'選んだ1枚'))+'をタップ/アンタップ';
 if(s.t==='flip')return '裏返す';
 if(s.t==='move'){const who=s.sel==='this'?'このカード':ZJ[s.from]+'の'+(s.sel==='top'?'一番上':'選んだ1枚');return who+'を'+ZJ[s.to]+(s.to==='deck'?(s.bottom?'の下':'の上'):'')+'へ'}
 return s.t}
// ---- 記録 ----
const sendB14=send;
send=function(a,pi){
 if(REC&&!PLAY&&a&&typeof a==='object'){
  const p=pi==null?ME:pi;let s=null;
  if(a.t==='draw'||a.t==='shuffle')s={t:a.t};
  else if(a.u&&['move','tap','flip'].includes(a.t)){
   const from=zoneOf(p,a.u);
   if(from){const sel=a.u===REC.u?'this':(from==='deck'&&V.p[p].deck[0]&&V.p[p].deck[0].u===a.u?'top':'ask');
    s={t:a.t,from,sel};if(a.t==='move'){s.to=a.to;if(a.bottom)s.bottom=1}}}
  if(s){REC.steps.push(s);recBar()}
 }
 return sendB14(a,pi)};
function recBar(){
 let b=$('recbar');if(!REC){if(b)b.remove();return}
 if(!b){b=el('div');b.id='recbar';b.style.cssText='position:fixed;left:0;right:0;top:0;z-index:99;background:#7a1020;color:#fff;padding:6px 8px;font-size:13px;display:flex;gap:6px;align-items:center;flex-wrap:wrap';document.body.appendChild(b)}
 b.innerHTML='';b.appendChild(el('span',null,`● 記録中(${REC.steps.length}手)`));
 const ok=el('button','s','停止して保存'),rs=el('button','s','やり直し'),ca=el('button','s','中止');
 ok.onclick=()=>{if(REC.steps.length){MAC[REC.key]=REC.steps;saveMac()}REC=null;recBar();alert('効果を保存しました。カードメニューの「発動」で再生できます')};
 rs.onclick=()=>{REC.steps=[];recBar()};ca.onclick=()=>{REC=null;recBar()};
 b.append(ok,rs,ca)}
// ---- スライド表示(FLIP) ----
const renderB14=render;
render=function(){
 const on=FXON||(V&&V.fx);let before=null;
 if(on){before={};document.querySelectorAll('.c[data-u]').forEach(e=>{const ar=e.closest('.area');before[(ar?ar.dataset.pi:'')+'/'+e.dataset.u]=e.getBoundingClientRect()})}
 renderB14();
 if(!on)return;
 document.querySelectorAll('.c[data-u]').forEach(e=>{
  const ar=e.closest('.area');if(!ar)return;
  let r=before['' +ar.dataset.pi+'/'+e.dataset.u];
  if(!r){const d=document.querySelector('.a-deck[data-pi="'+ar.dataset.pi+'"] .c');if(d&&d!==e)r=d.getBoundingClientRect()}
  if(!r)return;const n=e.getBoundingClientRect(),dx=r.left-n.left,dy=r.top-n.top;
  if(Math.abs(dx)+Math.abs(dy)<3)return;
  e.style.zIndex=30;
  const an=e.animate([{translate:`${dx}px ${dy}px`,scale:'1.15'},{translate:'0 0',scale:'1'}],{duration:650,easing:'ease-in-out'});
  an.onfinish=()=>{e.style.zIndex=''}})};
// 相手の画面でも動かす
const viewB14=view;
view=function(v){const o=viewB14(v);if(S&&S.fx)o.fx=1;return o};
const actB14=act;
act=function(pi,a){if(a&&a.t==='fx'){if(S)S.fx=a.on?1:0;return}return actB14(pi,a)};
// ---- 発動 ----
function pickCard(pi,z,title){return new Promise(res=>{
 const list=V.p[pi][z]||[];if(!list.length){res(null);return}
 modal(b=>{b.appendChild(el('h2',null,title));const g=el('div','grid');
  list.forEach(c=>{const d=el('div','pick'),i=el('img');if(c.k&&IMG[c.k]){i.src=IMG[c.k];d.appendChild(i)}else d.appendChild(cardEl(c));d.onclick=()=>{close();res(c.u)};g.appendChild(d)});b.appendChild(g)});
 const x=$('mbox').lastElementChild;if(x)x.firstChild.onclick=()=>{close();res(null)}})}
function playBar(t){let b=$('playbar');if(t==null){if(b)b.remove();return}
 if(!b){b=el('div');b.id='playbar';b.style.cssText='position:fixed;left:0;right:0;top:0;z-index:99;background:#1b5e8a;color:#fff;padding:6px 8px;font-size:13px;text-align:center';document.body.appendChild(b)}b.textContent=t}
async function playMacro(pi,c){
 const steps=MAC[mkey(c)];if(!steps||PLAY)return;PLAY=true;FXON=true;
 if(mode!=='solo')sendB14({t:'fx',on:1},pi);
 try{
  for(let i=0;i<steps.length;i++){
   const s=steps[i];playBar(`▶ 発動中 ${i+1}/${steps.length}: ${stepText(s)}`);await wait(500);
   let a;
   if(s.t==='draw'||s.t==='shuffle')a={t:s.t};
   else{
    let u=null;
    if(s.sel==='this')u=c.u;
    else if(s.sel==='top'){const l=V.p[pi][s.from]||[];u=l.length?l[0].u:null}
    else{playBar(`▶ 発動中 ${i+1}/${steps.length}: ${ZJ[s.from]}からカードを選んでください`);u=await pickCard(pi,s.from,ZJ[s.from]+'から選ぶ:'+stepText(s))}
    if(u==null){continue}
    a={t:s.t,u};if(s.t==='move'){a.to=s.to;if(s.bottom)a.bottom=1}
   }
   sendB14(a,pi);await wait(900)}
 }finally{PLAY=false;FXON=false;playBar(null);if(mode!=='solo')sendB14({t:'fx',on:0},pi);else{S&&(S.fx=0)}render()}}
// ---- カードメニュー ----
const openB14=openCard;
openCard=function(pi,z,c){openB14(pi,z,c);
 if(!canOp(pi)||z==='big'||!c.k||!IMG[c.k]||REC||PLAY)return;
 const mb=$('mbox'),end=mb.lastElementChild;if(!end)return;
 const k=mkey(c),r=el('div','row');
 if(MAC[k]){const g=el('button',null,'▶ 発動('+MAC[k].length+'手)');g.onclick=()=>{close();playMacro(pi,c)};r.appendChild(g);
  const li=el('button','s','手順を見る');li.onclick=()=>alert(MAC[k].map((s,i)=>(i+1)+'. '+stepText(s)).join('\n'));r.appendChild(li);
  const d=el('button','s','記録を消す');d.onclick=()=>{delete MAC[k];saveMac();close()};r.appendChild(d)}
 const rc=el('button','s',MAC[k]?'効果を記録し直す':'効果を記録');
 rc.onclick=()=>{close();REC={key:k,u:c.u,steps:[]};recBar();alert('これから行う操作(ドロー・カードの移動・タップなど)を記録します。このカード自体の移動は「このカード」として記録され、他のカードは発動時に選べます。終わったら上の「停止して保存」を押してください')};
 r.appendChild(rc);mb.insertBefore(r,end)};
// 画像差し替え時に引き継ぎ
const repB14=replaceCard;
replaceCard=async function(p,file){const before=picks.map(q=>[q,keyOf(q.img)]);await repB14(p,file);
 before.forEach(([q,k])=>{const nk=keyOf(q.img);if(nk!==k&&MAC[k]){MAC[nk]=MAC[k]}});saveMac()};
const _v=$('ver');if(_v)_v.textContent='ver 2.14(2026-12-11更新・効果の記録/発動とスライド表示)';
