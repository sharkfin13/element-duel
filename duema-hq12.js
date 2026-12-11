// ver 2.17: 画像のまとめて差し替え(ファイル名=カード名) / 貼り付けで差し替え
const normN=s=>String(s||'').normalize('NFKC').replace(/\.[^.]+$/,'').replace(/\s*[\(（]\d+[\)）]\s*$/,'').replace(/\s+/g,'').toLowerCase();
async function swapWith(w,c,file){const keep=picks;picks=w.cards;const al=window.alert;window.alert=()=>{};
 try{await replaceCard(c,file)}finally{window.alert=al;picks=keep;if(keep.length)drawPicks()}}
// タグも画像差し替えで引き継ぐ
const repB17=replaceCard;
replaceCard=async function(p,file){const before=picks.map(q=>[q,keyOf(q.img)]);await repB17(p,file);
 before.forEach(([q,k])=>{const nk=keyOf(q.img);if(nk!==k&&TAGS[k]){TAGS[nk]=TAGS[k];saveTags()}})};
// ---- デッキ編集の一覧: まとめて差し替え ----
const oeB17=openEditor;
openEditor=function(i,w){oeB17(i,w);const b=$('mbox');if(!b||b.querySelector('.bulk'))return;
 const box=el('div','peel bulk');
 box.appendChild(el('div','zl','画像をまとめて差し替え: ファイル名を「カード名.png」にした画像を選ぶと、同じ名前のカードに自動で入ります(複数選べます)'));
 const l=el('label','btn s','画像を選ぶ(複数可)'),f=el('input');f.type='file';f.accept='image/*';f.multiple=true;f.hidden=true;l.appendChild(f);box.appendChild(l);
 f.onchange=async()=>{const files=[...f.files];if(!files.length)return;
  const byName=new Map();w.cards.forEach(c=>{const n=NAMES[keyOf(c.img)];if(n)byName.set(normN(n),c)});
  if(!byName.size)return alert('まだカード名がありません。先に「カード名リストを貼り付け」で名前をつけてください');
  const done=[],miss=[];
  for(const file of files){const fn=normN(file.name);let c=byName.get(fn);
   if(!c&&fn.length>=3){const hit=[...byName].filter(([n])=>fn.includes(n)||n.includes(fn));if(hit.length===1)c=hit[0][1]}
   if(!c){miss.push(file.name);continue}
   await swapWith(w,c,file);done.push(file.name);
   // 差し替え後は名前の対応表を作り直す
   byName.clear();w.cards.forEach(x=>{const n=NAMES[keyOf(x.img)];if(n)byName.set(normN(n),x)})}
  openEditor(i,w);
  alert(done.length+'枚を差し替えました。「保存する」を押してください'+(miss.length?'\n\n合うカード名がなかったファイル:\n'+miss.join('\n'):''))};
 const hd=b.firstElementChild;(hd?hd.nextSibling:b.firstChild)&&b.insertBefore(box,b.children[2]||null)};
// ---- 拡大画面: 貼り付けで差し替え ----
const modalB17=modal;
modal=function(build){modalB17(build);
 if(!EDBACK)return;const b=$('mbox'),im=b.querySelector('img.big');if(!im||b.querySelector('.pastebtn'))return;
 const {w}=EDBACK,c=w.cards.find(x=>x.img===im.src);if(!c)return;
 const x=el('button','pastebtn s','📋 コピーした画像を貼り付けて差し替え');x.style.cssText='display:block;width:100%;margin:6px 0;padding:12px';
 x.onclick=async()=>{try{const items=await navigator.clipboard.read();
   for(const it of items){const t=it.types.find(t=>t.startsWith('image/'));if(t){const blob=await it.getType(t);return swapWith(w,c,new File([blob],'paste.'+t.split('/')[1],{type:t}))}}
   alert('クリップボードに画像がありません。公式サイトの画像を長押ししてコピーしてから押してください')}
  catch(e){alert('貼り付けできませんでした。ブラウザの許可が必要です。(パソコンならCtrl+Vでも貼れます)')}};
 const sw=b.querySelector('.swbig');(sw||im).after(x)};
document.addEventListener('paste',e=>{if(!EDBACK)return;const b=$('mbox'),im=b&&b.querySelector('img.big');if(!im)return;
 const f=[...(e.clipboardData&&e.clipboardData.files||[])].find(f=>f.type.startsWith('image/'));if(!f)return;
 const c=EDBACK.w.cards.find(x=>x.img===im.src);if(!c)return;e.preventDefault();swapWith(EDBACK.w,c,f)});
const _v17=$('ver');if(_v17)_v17.textContent='ver 2.17(2026-12-12更新・画像のまとめて差し替え/貼り付けで差し替え)';
