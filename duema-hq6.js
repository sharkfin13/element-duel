'use strict';
$('ver').textContent='ver 2.10(2026-12-09更新・デッキ編集のカード拡大から戻る)';
// ===== ver 2.10: デッキ編集でカードを拡大して閉じたら、編集画面に戻る =====
let EDCUR=null,EDBACK=null;
const oeB6=openEditor;
openEditor=function(i,w){EDBACK=null;EDCUR={i,w};oeB6(i,w)};
const modalB6=modal;
modal=function(build){const b=$('mbox'),fromEd=!!(EDCUR&&b&&b.querySelector('.nmimp')&&b.classList.contains('ed'));
 modalB6(build);
 if(fromEd&&!$('mbox').querySelector('.nmimp')&&$('mbox').querySelector('img.big'))EDBACK=EDCUR};
const closeB6=close;
close=function(){const back=EDBACK;EDBACK=null;closeB6();if(back){EDCUR=null;openEditor(back.i,back.w)}};
