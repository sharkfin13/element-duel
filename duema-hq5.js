'use strict';
$('ver').textContent='ver 2.9(2026-12-08更新・カード名リスト貼り付け・×4を自動展開)';
// ===== ver 2.8: カード名リストをまとめて貼り付け(1行1種類・デッキの表示順。「名前 ×4」の形もOK) =====
function applyNames(cards,text){
 let items=text.split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!/^[#＃]/.test(x)).map(x=>{
  x=x.replace(/^\d+\s*[.:、)）．]\s*/,'');let n=null;const m=x.match(/\s*[×xX＊*]\s*(\d+)\s*$/);if(m){n=+m[1];x=x.slice(0,m.index).trim()}
  if(['?','？','-','ー'].includes(x))x='';return{name:x.slice(0,60),n}});
 const tg=cards.filter(c=>c.n>0);let ok=0;const bad=[];
 if(items.length!==tg.length){const ex=items.flatMap(it=>it.n>1?Array.from({length:it.n},()=>({name:it.name,n:1})):[it]);if(ex.length===tg.length)items=ex}
 tg.forEach((c,i)=>{const it=items[i];if(!it)return;if(it.name){NAMES[keyOf(c.img)]=it.name;ok++}if(it.n!=null&&it.n!==c.n)bad.push(i+1)});
 saveNames();
 alert(`${ok}種類に名前を入れました(デッキ ${tg.length}種類 / リスト ${items.length}行)`+(bad.length?`\n枚数がリストと違うカード: ${bad.join('、')}番目(並びがずれていないか確認してください)`:'')+(items.length!==tg.length?'\n※行数とカードの種類数が違います。並びを確認してください':''))}
function nameImport(getCards){const d=el('details');d.className='nmimp';d.appendChild(el('summary',null,'カード名リストを貼り付け'));
 d.appendChild(el('div','muted','1行に1種類、デッキに表示されている順で貼ります。「名前 ×4」の形でも大丈夫です。'));
 const t=el('textarea');t.rows=6;t.style.cssText='width:100%;background:#111732;color:#e9e2c8;border:1px solid #414d80;border-radius:6px;padding:6px;font:inherit';t.placeholder='例:\nボルシャック・ドラゴン ×4\n…';
 const b=el('button',null,'名前を反映');b.onclick=()=>{if(!t.value.trim())return;applyNames(getCards(),t.value)};d.append(t,b);return d}
const oeB=openEditor;
openEditor=function(i,w){oeB(i,w);const b=$('mbox');if(b&&b.firstElementChild&&!b.querySelector('.nmimp'))b.firstElementChild.after(nameImport(()=>w.cards))};
const dpB=drawPicks;
drawPicks=function(){dpB();if(!$('nmimpImp')){const d=nameImport(()=>picks);d.id='nmimpImp';$('picks').before(d)}};
