'use strict';
// バージョン表示(更新するたびに上げる)
$('ver').textContent='ver 1.6(2026-12-05更新・シールドブレイク/ダイレクトアタック)';
// 元の画像の解像度のまま切り抜いて保存する(横は最大600px)
function crop(r){const c=document.createElement('canvas'),w=c.width=Math.max(1,Math.min(600,Math.round(r[2]))),h=c.height=Math.round(w*281/207),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,...r,0,0,w,h);return c}
function cutAll(list){picks=list.map(r=>({img:crop(r).toDataURL('image/jpeg',.95),n:1}));$('counts').style.display='block';drawPicks()}
function isCard(r){const c=crop(r),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let dark=0,n=0;for(let i=0;i<d.length;i+=64){n++;if(d[i]+d[i+1]+d[i+2]<690)dark++}return dark/n>.6}
// カードごとに高画質な画像へ差し替える(同じカードはまとめて差し替わる)
const sig=src=>new Promise(ok=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=12;const g=c.getContext('2d');g.drawImage(i,0,0,12,12);ok(g.getImageData(0,0,12,12).data)};i.src=src});
async function replaceCard(p,file){const u=URL.createObjectURL(file),i=new Image();
 try{await new Promise((ok,ng)=>{i.onload=ok;i.onerror=ng;i.src=u})}catch(e){return alert('画像を読み込めませんでした')}finally{setTimeout(()=>URL.revokeObjectURL(u),1000)}
 const c=document.createElement('canvas');c.width=Math.min(900,i.width);c.height=Math.round(c.width*i.height/i.width);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);
 const next=c.toDataURL('image/jpeg',.95),base=await sig(p.img);let n=0;
 for(const q of picks){const s=await sig(q.img);let d=0;for(let k=0;k<s.length;k++)d+=Math.abs(s[k]-base[k]);if(d/s.length<6){q.img=next;n++}}
 drawPicks();close();alert(n+'枚を差し替えました。「保存」を押してください')}
const drawBase=drawPicks;
drawPicks=function(){drawBase();[...$('picks').children].forEach((d,k)=>{const p=picks[k];d.querySelector('img').onclick=()=>modal(b=>{b.appendChild(big(p.img));
 const l=el('label','btn','高画質な画像に差し替える'),f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.onchange=()=>f.files[0]&&replaceCard(p,f.files[0]);l.appendChild(f);b.appendChild(l)})})};
// ===== ver 1.6: ドラッグでドロー、ダブルタップ、シールドブレイク、ダイレクトアタック =====
$('bDraw').style.display='none';
$('game').firstElementChild.textContent='山札→手札へドラッグでドロー。ダブルタップでタップ切替。相手のシールドを押すとブレイク';
// バトルゾーンとマナは、2回続けて押すとタップ/アンタップ
const tapBase=tapCard;let lastTap=null,tapTimer=null;
tapCard=function(pi,z,c){
 if(pendingStack||!canOp(pi)||(z!=='battle'&&z!=='mana'))return tapBase(pi,z,c);
 clearTimeout(tapTimer);
 if(lastTap===c.u){lastTap=null;send({t:'tap',u:c.u},pi);return}
 lastTap=c.u;tapTimer=setTimeout(()=>{lastTap=null;openCard(pi,z,c)},300)};
// 攻撃する側が、割るシールドを選ぶ
const openBase=openCard;
openCard=function(pi,z,c){openBase(pi,z,c);
 if(z!=='shield'||(pi===ME&&mode!=='solo'))return;
 const b=el('button',null,'このシールドをブレイク');b.onclick=()=>{close();send({t:'break',u:c.u},1-pi)};$('mbox').prepend(b)};
const actBase=act;
act=function(pi,a){
 const me=S.p[pi],op=S.p[1-pi],id=Date.now()+Math.random();
 if(a.t==='break'){const i=op.shield.findIndex(c=>c.u===a.u);if(i<0)return;const c=op.shield.splice(i,1)[0];reset(c);op.hand.push(c,...c.under.splice(0));
  S.note={id,to:1-pi,u:c.u,no:i+1};lg(`${me.name}が${op.name}の左から${i+1}番目のシールドをブレイク`);return}
 if(a.t==='direct'){if(op.shield.length)return;S.direct={id,by:me.name};lg(`${me.name}のダイレクトアタック!`);return}
 actBase(pi,a)};
const viewBase=view;
view=function(v){const o=viewBase(v);o.note=S.note||null;o.direct=S.direct||null;return o};
const bDirect=el('button',null,'⚔ ダイレクトアタック');bDirect.style.cssText='display:none;background:#ff6b5e';$('bar').prepend(bDirect);
const attacker=()=>mode==='solo'?V.turn:ME;
bDirect.onclick=()=>{if(confirm('ダイレクトアタックする?'))send({t:'direct'},attacker())};
let seenNote=0,seenDirect=0;
const renderBase=render;
render=function(){renderBase();if(!V)return;
 document.querySelectorAll('.a-shield').forEach(a=>a.querySelectorAll('.c').forEach((c,i)=>c.appendChild(el('span','n',i+1))));
 bDirect.style.display=V.turn===attacker()&&!V.p[1-attacker()].shield.length?'':'none';
 const n=V.note;if(n&&n.id!==seenNote){seenNote=n.id;const c=n.to===ME&&mode!=='solo'&&V.p[ME].hand.find(x=>x.u===n.u);
  if(c&&IMG[c.k])modal(b=>b.append(el('h2',null,`シールド${n.no}番がブレイクされた(手札に加わりました)`),big(IMG[c.k])))}
 const d=V.direct;if(d&&d.id!==seenDirect){seenDirect=d.id;modal(b=>b.appendChild(el('h2',null,`⚔ ${d.by}のダイレクトアタック!`)))}};
