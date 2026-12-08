'use strict';
$('ver').textContent='ver 2.11(2026-12-09更新・名前の自動保存/デッキコードをデッキタブへ)';
// ===== ver 2.11: プレイヤー名を自動で覚える / デッキコードの渡す・受け取るをデッキタブへ =====
(()=>{const n=$('name');try{const v=localStorage.getItem('dm_pname');if(v)n.value=v}catch(e){}
 n.addEventListener('input',()=>{try{localStorage.setItem('dm_pname',n.value)}catch(e){}});
 const sec=codeBox.parentElement;dlist.appendChild(codeBox);if(sec&&sec!==dlist&&!sec.children.length)sec.remove()})();
