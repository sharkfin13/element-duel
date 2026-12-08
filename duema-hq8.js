'use strict';
$('ver').textContent='ver 2.13(2026-12-09更新・「高画質」の文字を削除)';
// ===== ver 2.12: 画像差し替えボタンはカードを拡大したときに大きく表示 =====
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.ed .pick label.sw{display:none}
.swbig{display:block;text-align:center;margin:8px 0;padding:14px 10px;font-size:15px}
`}));
const modalB8=modal;
modal=function(build){modalB8(build);
 [...$('mbox').querySelectorAll('label.btn')].forEach(l=>{const t=l.firstChild;if(t&&t.nodeType===3&&t.textContent.includes('高画質'))t.textContent='画像を差し替える'});
 if(!EDBACK)return;const b=$('mbox'),im=b.querySelector('img.big');if(!im||b.querySelector('.swbig'))return;
 const {i,w}=EDBACK,c=w.cards.find(x=>x.img===im.src);if(!c)return;
 const l=el('label','btn swbig','画像を差し替える'),f=el('input');f.type='file';f.accept='image/*';f.hidden=true;
 f.onchange=async()=>{if(!f.files[0])return;const keep=picks;picks=w.cards;try{await replaceCard(c,f.files[0])}finally{picks=keep;if(keep.length)drawPicks()}};
 l.appendChild(f);const nb=b.querySelector('.nmbox');(nb||im).after(l)};
