'use strict';
// ===== ver 2.2: 封印 =====
$('ver').textContent='ver 2.2(2026-12-08更新・封印)';
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.c .sl{position:absolute;left:0;bottom:0;background:#5a2fd0;color:#ffe9a8;font-size:10px;font-weight:800;padding:0 3px;border-radius:0 4px 0 0}
`}));
// 封印: 裏向きのカードをバトルゾーンのカードの上に置く。カードが離れると、封印は持ち主の墓地へ
const actBase7=act;
act=function(pi,a){const p=S.p[pi];if(!p)return;
 if(a.t==='seal'||a.t==='unseal'){const before=snapOf(),own=a.opp?S.p[1-pi]:p;
  if(a.t==='seal'){const g=find(own,a.on);if(g&&g[0]==='battle'){const t=g[2];let c=null;
    if(a.top)c=p.deck.shift();else{const f=find(p,a.u);if(f&&f[2]!==t){c=f[2];p[f[0]].splice(f[1],1)}}
    if(c){p.grave.push(...c.under.splice(0));c.fd=1;c.tp=0;c.by=S.p.indexOf(p);t.seal=[...(t.seal||[]),c];
     lg(`${p.name}が${own===p?'':own.name+'の'}バトルゾーンのカードに封印を置いた(計${t.seal.length}枚)`)}}}
  else{const g=find(own,a.u);if(g&&g[2].seal&&g[2].seal.length){const c=g[2].seal.shift();c.fd=0;S.p[c.by==null?S.p.indexOf(own):c.by].grave.push(c);
    lg(`${p.name}が${own.name}のカードの封印を1枚外した(残り${g[2].seal.length}枚)`)}}
  S.p.forEach(q=>{const u=new Set(q.lookU||[]),n=[];for(const c of q.deck){if(u.has(c.u))n.push(c.u);else break}q.lookU=n});
  if(snapOf()!==before){HIST.push({s:before,pi});if(HIST.length>40)HIST.shift()}return}
 const f0=a.u&&['move','peel','stack'].includes(a.t)?find(p,a.u):null,tg=a.t==='stack'?find(p,a.on):null,ts=tg&&tg[2].seal&&tg[2].seal.length?tg[2].seal:null;
 actBase7(pi,a);
 if(ts&&f0&&!find(p,a.on)){f0[2].seal=[...(f0[2].seal||[]),...ts];tg[2].seal=[]}
 if(f0&&f0[2].seal&&f0[2].seal.length){const f1=find(p,a.u);if(!f1||f1[0]!=='battle'){f0[2].seal.forEach(x=>{x.fd=0;S.p[x.by==null?S.p.indexOf(p):x.by].grave.push(x)});f0[2].seal=[];lg(`${p.name}: 封印されていたカードが墓地へ`)}}};
const viewB3=view;
view=function(v){const o=viewB3(v);o.p.forEach((q,i)=>q.battle.forEach((c,j)=>{const s=S.p[i].battle[j];if(s&&s.seal&&s.seal.length)c.sl=s.seal.length}));return o};
// 重ねるときに「封印する」を選べる(ドラッグでも、メニューの「他のカードに重ねる」でも)
const dropB=drop;
drop=function(pi,from,u,to,on){
 if(to==='battle'&&on&&on!==u){const list=[['重ねる(進化など)',()=>send({t:'stack',u,on},pi)],['封印する(裏向きで上に置く)',()=>send({t:'seal',u,on},pi)]];
  if(from!=='battle')list.push(['横に出す',()=>send({t:'move',u,to},pi)]);choose('どう出す?',list);return}
 dropB(pi,from,u,to,on)};
const tapB3=tapCard;
tapCard=function(pi,z,c){
 if(pendingStack&&z==='battle'&&pendingStack.pi===pi&&c.u!==pendingStack.u){const s=pendingStack;pendingStack=null;render();
  choose('どうする?',[['重ねる(進化など)',()=>send({t:'stack',u:s.u,on:c.u},pi)],['封印する(裏向きで上に置く)',()=>send({t:'seal',u:s.u,on:c.u},pi)]]);return}
 tapB3(pi,z,c)};
// バトルゾーンのカード(相手のも)のメニュー: 山札の上から封印を置く / 封印を外す
const openBase6=openCard;
openCard=function(pi,z,c){openBase6(pi,z,c);if(z!=='battle')return;
 const mb=$('mbox'),end=mb.lastElementChild,opp=pi!==ME;
 const box=el('div','peel');box.appendChild(el('div','zl','封印'+(c.sl?`(いま${c.sl}枚)`:'')));const r=el('div','row');
 const b1=el('button','s','封印を置く(山札の上から)');b1.onclick=()=>{close();send({t:'seal',on:c.u,top:1,opp},ME)};r.appendChild(b1);
 if(c.sl){const b2=el('button','s','封印を1枚外す(墓地へ)');b2.onclick=()=>{close();send({t:'unseal',u:c.u,opp},ME)};r.appendChild(b2)}
 box.appendChild(r);mb.insertBefore(box,end)};
const renderB6=render;
render=function(){renderB6();if(!V)return;const m={};V.p.forEach(p=>p.battle.forEach(c=>{if(c.sl)m[c.u]=c.sl}));
 document.querySelectorAll('.c[data-u]').forEach(e=>{const n=m[e.dataset.u];if(n)e.appendChild(el('span','sl','封'+n))})};
