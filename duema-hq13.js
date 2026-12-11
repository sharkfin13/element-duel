// ver 2.18: 画像を順番に集める(名前→公式で探す→貼り付け→次へ)
let CPASTE=null;
document.addEventListener('paste',e=>{if(!CPASTE)return;const f=[...(e.clipboardData&&e.clipboardData.files||[])].find(f=>f.type.startsWith('image/'));if(!f)return;e.preventDefault();CPASTE(f)});
// ---- カード番号 → 公式の画像URLへ直接 ----
let NUMS={};try{NUMS=JSON.parse(localStorage.getItem('dm_nums')||'{}')}catch(e){}
const saveNums=()=>{try{localStorage.setItem('dm_nums',JSON.stringify(NUMS))}catch(e){}};
function cardId(t){t=String(t||'').normalize('NFKC').trim();if(!t)return null;
 let m=/^(dm[a-z0-9]+)-([a-z]*\d+[a-z]?)$/i.exec(t);if(m)return (m[1]+'-'+m[2]).toLowerCase();
 m=/^([a-z]*\d*[a-z]+\d+[a-z]*|[a-z]+\d+)\s*([a-z]*)\s*(\d+)\s*[\/]\s*\w+/i.exec(t.replace(/[()\[\]]/g,' '));
 if(!m)return null;let p=m[1].toLowerCase();if(!p.startsWith('dm'))p='dm'+p;return p+'-'+(m[2]||'').toLowerCase()+m[3].padStart(3,'0')}
function numBox(key){const d=el('div','peel');d.appendChild(el('div','zl','カード番号(カード左下の「RP17 3/95」のような文字)を入れると、公式の画像に直接飛べます'));
 const r=el('div','row'),nm=el('input');nm.placeholder='例: RP17 3/95';nm.value=NUMS[key]||'';nm.style.flex='1';
 nm.oninput=()=>{const v=nm.value.trim();if(v)NUMS[key]=v;else delete NUMS[key];saveNums()};
 const open=(kind)=>{const id=cardId(nm.value);if(!id)return alert('カード番号を「RP17 3/95」の形で入れてください');
  window.open(kind==='img'?'https://dm.takaratomy.co.jp/wp-content/card/cardimage/'+id+'.jpg':'https://dm.takaratomy.co.jp/card/detail/?id='+id,'_blank','noopener')};
 const a=el('button',null,'🖼 画像を開く'),b=el('button','s','カードのページ');a.onclick=()=>open('img');b.onclick=()=>open('page');
 r.append(nm,a,b);d.appendChild(r);d.appendChild(el('div','muted','開いた画像を長押しして「コピー」(または保存)→ 戻って貼り付け'));return d}
function collect(i,w,idx){
 const list=w.cards.filter(c=>c.n>0);if(idx>=list.length){CPASTE=null;alert('最後まで終わりました。「保存する」を押してください');return openEditor(i,w)}
 const c=list[idx],key=keyOf(c.img);
 const next=()=>{CPASTE=null;collect(i,w,idx+1)};
 const put=async f=>{CPASTE=null;await swapWith(w,c,f);collect(i,w,idx+1)};
 modal(b=>{
  b.appendChild(el('h2',null,`画像を集める ${idx+1}/${list.length}`));
  const r=el('div','row');r.style.alignItems='flex-start';
  const im=el('img');im.src=c.img;im.style.cssText='width:38%;border-radius:6px';r.appendChild(im);
  const side=el('div');side.style.flex='1';
  const nm=el('input');nm.placeholder='カード名を入れる';nm.value=NAMES[key]||'';nm.style.width='100%';
  nm.oninput=()=>{const v=nm.value.trim();if(v)NAMES[key]=v;else delete NAMES[key];saveNames()};
  side.append(nm,el('div','muted','番号がわかれば「画像を開く」が早いです'));r.appendChild(side);b.appendChild(r);b.appendChild(numBox(key));
  const g=el('button',null,'🔎 公式で探す');g.style.cssText='display:block;width:100%;margin:6px 0;padding:12px';
  g.onclick=()=>{const v=(nm.value||'').trim();if(!v)return alert('先にカード名を入れてください');window.open('https://www.google.com/search?q='+encodeURIComponent(v+' デュエマ site:dm.takaratomy.co.jp'),'_blank','noopener')};
  const p=el('button',null,'📋 貼り付けて次へ');p.style.cssText='display:block;width:100%;margin:6px 0;padding:12px';
  p.onclick=async()=>{try{const items=await navigator.clipboard.read();
    for(const it of items){const t=it.types.find(t=>t.startsWith('image/'));if(t){const blob=await it.getType(t);return put(new File([blob],'paste.'+t.split('/')[1],{type:t}))}}
    alert('クリップボードに画像がありません。公式サイトの画像を長押ししてコピーしてください')}catch(e){alert('貼り付けできませんでした。ブラウザの許可が必要です')}};
  const fl=el('label','btn s','📁 ファイルから選ぶ'),fi=el('input');fi.type='file';fi.accept='image/*';fi.hidden=true;fi.onchange=()=>{if(fi.files[0])put(fi.files[0])};fl.appendChild(fi);fl.style.cssText='display:block;text-align:center;margin:6px 0;padding:12px';
  const rw=el('div','row'),bk=el('button','s','← 前へ'),sk=el('button','s','スキップ →'),en=el('button','s','終了');
  bk.onclick=()=>{CPASTE=null;collect(i,w,Math.max(0,idx-1))};sk.onclick=next;en.onclick=()=>{CPASTE=null;openEditor(i,w)};
  rw.append(bk,sk,en);b.append(g,p,fl,rw)});
 CPASTE=put}
const modalB18=modal;
modal=function(build){modalB18(build);
 if(!EDBACK)return;const b=$('mbox'),im=b.querySelector('img.big');if(!im||b.querySelector('.numbx'))return;
 const x=numBox(keyOf(im.src));x.classList.add('numbx');(b.querySelector('.pastebtn')||b.querySelector('.swbig')||im).after(x)};
const oeB18=openEditor;
openEditor=function(i,w){oeB18(i,w);const box=$('mbox').querySelector('.bulk');if(!box||box.querySelector('.coll'))return;
 const x=el('button','coll','📥 画像を順番に集める');x.style.cssText='display:block;width:100%;margin:6px 0;padding:12px';x.onclick=()=>{close();collect(i,w,0)};box.appendChild(x)};
const _v18=$('ver');if(_v18)_v18.textContent='ver 2.18(2026-12-12更新・画像を順番に集める)';
