// ver 2.18: 画像を順番に集める(名前→公式で探す→貼り付け→次へ)
let CPASTE=null;
document.addEventListener('paste',e=>{if(!CPASTE)return;const f=[...(e.clipboardData&&e.clipboardData.files||[])].find(f=>f.type.startsWith('image/'));if(!f)return;e.preventDefault();CPASTE(f)});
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
  side.append(nm,el('div','muted','①「公式で探す」→ ②画像を長押しでコピー → ③ここに戻って「貼り付けて次へ」'));r.appendChild(side);b.appendChild(r);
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
const oeB18=openEditor;
openEditor=function(i,w){oeB18(i,w);const box=$('mbox').querySelector('.bulk');if(!box||box.querySelector('.coll'))return;
 const x=el('button','coll','📥 画像を順番に集める');x.style.cssText='display:block;width:100%;margin:6px 0;padding:12px';x.onclick=()=>{close();collect(i,w,0)};box.appendChild(x)};
const _v18=$('ver');if(_v18)_v18.textContent='ver 2.18(2026-12-12更新・画像を順番に集める)';
