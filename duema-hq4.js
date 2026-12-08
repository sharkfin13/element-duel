'use strict';
$('ver').textContent='ver 2.7(2026-12-08更新・カード名メモと公式サイト検索)';
// ===== ver 2.7: カード名メモ + 公式サイトを探すボタン(カードの拡大画面に出る) =====
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.nmbox{margin:6px 0;padding:6px;border:1px dashed #ffd866;border-radius:8px}
.nmbox input{width:100%;margin-bottom:4px}
`}));
const keyOf=s=>{s=String(s||'');let h=0;const st=Math.max(1,Math.ceil(s.length/300));for(let i=0;i<s.length;i+=st)h=(h*31+s.charCodeAt(i))|0;return h+':'+s.length};
let NAMES={};try{NAMES=JSON.parse(localStorage.getItem('dm_names')||'{}')||{}}catch(e){NAMES={}}
let nameT=null;const saveNames=()=>{clearTimeout(nameT);nameT=setTimeout(()=>{try{const ks=Object.keys(NAMES);if(ks.length>600)ks.slice(0,ks.length-600).forEach(k=>delete NAMES[k]);localStorage.setItem('dm_names',JSON.stringify(NAMES))}catch(e){}},400)};
const modalB10=modal;
modal=function(build){modalB10(build);const b=$('mbox');if(!b||b.querySelector('.nmbox'))return;
 const im=[...b.children].find(x=>x.tagName==='IMG'&&x.classList.contains('big'));if(!im||!im.src)return;
 const key=keyOf(im.src),bx=el('div','nmbox'),inp=el('input');inp.placeholder='カード名を入れる(一度入れると覚えます)';inp.maxLength=60;inp.value=NAMES[key]||'';
 inp.oninput=()=>{const v=inp.value.trim();if(v)NAMES[key]=v;else delete NAMES[key];saveNames()};
 const r=el('div','row'),nm=()=>{const v=inp.value.trim();if(!v)alert('先にカード名を入れてください');return v};
 const g=el('button','s','公式サイトで探す');g.onclick=()=>{const v=nm();if(v)window.open('https://www.google.com/search?q='+encodeURIComponent(v+' デュエマ site:dm.takaratomy.co.jp'),'_blank','noopener')};
 const c=el('button','s','名前をコピーして公式検索へ');c.onclick=async()=>{const v=nm();if(!v)return;try{await navigator.clipboard.writeText(v)}catch(e){}window.open('https://dm.takaratomy.co.jp/card/','_blank','noopener')};
 r.append(g,c);bx.append(inp,r);im.after(bx)};
// 高画質に差し替えても名前を引き継ぐ
const repB10=replaceCard;
replaceCard=async function(p,file){const before=picks.map(q=>[q,keyOf(q.img)]);await repB10(p,file);
 before.forEach(([q,k])=>{const nk=keyOf(q.img);if(nk!==k&&NAMES[k]){NAMES[nk]=NAMES[k]}});saveNames()};
