// ver 2.14: カード効果の記録・発動・スライド表示
let MAC={};try{MAC=JSON.parse(localStorage.getItem('dm_macros')||'{}')}catch(e){}
Object.keys(MAC).forEach(k=>{if(Array.isArray(MAC[k]))MAC[k]={use:MAC[k]}});
const TRIG=[['use','発動ボタンで手動','発動'],['etb','バトルゾーンに出た時','出た時'],['attack','攻撃した時','攻撃時'],['block','ブロックした時','ブロック時'],['tap','攻撃以外でタップした時','タップ時'],['untap','アンタップした時','アンタップ時'],['destroy','破壊された時(バトルゾーン→墓地)','破壊時'],['leave','バトルゾーンを離れた時','離れた時'],['broken','シールドがブレイクされた時','ブレイク時'],['strig','S・トリガーで使った時','S・トリガー'],['cast','唱えた・捨てた時(手札→墓地)','唱えた時'],['draw','引いた時(山札→手札)','引いた時'],['tomana','マナゾーンに置かれた時','マナ時'],['tograve','墓地に置かれた時','墓地時'],['tohand','手札に戻った時','手札時'],['evolve','進化などで下にカードが重なった時','進化時'],['turnstart','自分のターン開始時','ターン開始'],['turnend','自分のターン終了時','ターン終了']];
const saveMac=()=>{try{localStorage.setItem('dm_macros',JSON.stringify(MAC))}catch(e){}};
let PLAY=false,FXON=false;
const mkey=c=>c&&c.k&&IMG[c.k]?keyOf(IMG[c.k]):null;
const sendB14=send;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ZJ={deck:'山札',hand:'手札',battle:'バトルゾーン',shield:'シールド',mana:'マナ',grave:'墓地',ex:'超次元など',tmp:'仮置き場'};
function zoneOf(pi,u){const p=V&&V.p[pi];if(!p)return null;for(const z of Object.keys(ZJ)){if((p[z]||[]).some(c=>c.u===u))return z}return null}
function stepText(s){const o=s.opp?'相手の':'';
 const who=()=>s.sel==='this'?'このカード':o+ZJ[s.from]+'の'+(s.sel==='top'?'一番上':'選んだ1枚');
 if(s.t==='draw')return (s.opp?'相手が':'')+'山札から1枚ドロー';
 if(s.t==='shuffle')return (s.opp?'相手の':'')+'山札をシャッフル';
 if(s.t==='tap')return who()+'をタップ/アンタップ';
 if(s.t==='flip')return who()+'を裏返す';
 if(s.t==='move')return who()+'を'+o+ZJ[s.to]+(s.to==='deck'?(s.bottom?'の下':'の上'):'')+'へ';
 return s.t}
// ---- スライド表示(FLIP) ----
const renderB14=render;
render=function(){
 const on=FXON||(V&&V.fx);let before=null;
 if(on){before={};document.querySelectorAll('.c[data-u]').forEach(e=>{const ar=e.closest('.area');before[(ar?ar.dataset.pi:'')+'/'+e.dataset.u]=e.getBoundingClientRect()})}
 renderB14();
 if(!on)return;
 document.querySelectorAll('.c[data-u]').forEach(e=>{
  const ar=e.closest('.area');if(!ar)return;
  // 持ち主が変わらないので uid だけで探す(相手の山札など)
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
async function playMacro(pi,c,trig){
 trig=trig||'use';const e=MAC[mkey(c)],steps=e&&e[trig];if(!steps||PLAY)return;PLAY=true;FXON=true;
 if(mode!=='solo')sendB14({t:'fx',on:1},pi);
 try{
  for(let i=0;i<steps.length;i++){
   const s=steps[i];const tp=s.opp?(mode==='solo'?1-pi:null):pi;if(tp===null)continue;
   playBar(`▶ 発動中 ${i+1}/${steps.length}: ${stepText(s)}`);await wait(500);
   let a;
   if(s.t==='draw'||s.t==='shuffle')a={t:s.t};
   else{
    let u=null;
    if(s.sel==='this')u=c.u;
    else if(s.sel==='top'){const l=V.p[tp][s.from]||[];u=l.length?l[0].u:null}
    else{playBar(`▶ 発動中 ${i+1}/${steps.length}: ${ZJ[s.from]}からカードを選んでください`);u=await pickCard(tp,s.from,ZJ[s.from]+'から選ぶ:'+stepText(s))}
    if(u==null){continue}
    a={t:s.t,u};if(s.t==='move'){a.to=s.to;if(s.bottom)a.bottom=1}
   }
   sendB14(a,tp);await wait(900)}
 }finally{PLAY=false;FXON=false;playBar(null);if(mode!=='solo')sendB14({t:'fx',on:0},pi);else{S&&(S.fx=0)}render()}}
// ---- カードメニュー(発動は一番上) ----
const openB14=openCard;
openCard=function(pi,z,c){openB14(pi,z,c);
 if(!canOp(pi)||z==='big'||!c.k||!IMG[c.k]||PLAY)return;
 const e=MAC[mkey(c)];if(!e)return;const ks=TRIG.filter(t=>e[t[0]]&&e[t[0]].length);if(!ks.length)return;
 const mb=$('mbox'),r=el('div','row');
 ks.forEach(t=>{const g=el('button',t[0]==='use'?'':'s',t[0]==='use'?'▶ 発動('+e.use.length+'手)':'▶【'+t[2]+'】を実行('+e[t[0]].length+'手)');g.onclick=()=>{close();playMacro(pi,c,t[0])};r.appendChild(g)});
 const li=el('button','s','手順を見る');li.onclick=()=>alert(ks.map(t=>'【'+t[2]+'】\n'+e[t[0]].map((s,i)=>(i+1)+'. '+stepText(s)).join('\n')).join('\n\n'));r.appendChild(li);
 mb.prepend(r)};
// 画像差し替え時に引き継ぎ
const repB14=replaceCard;
replaceCard=async function(p,file){const before=picks.map(q=>[q,keyOf(q.img)]);await repB14(p,file);
 before.forEach(([q,k])=>{const nk=keyOf(q.img);if(nk!==k&&MAC[k]){MAC[nk]=MAC[k]}});saveMac()};
const _v=$('ver');if(_v)_v.textContent='ver 2.14';
