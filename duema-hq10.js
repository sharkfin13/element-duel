// ver 2.15: タグ付け / 必要な操作だけのメニュー / 効果の手順をデッキ編集で作る / デッキコード10分
let TAGS={};try{TAGS=JSON.parse(localStorage.getItem('dm_tags')||'{}')}catch(e){}
const saveTags=()=>{try{localStorage.setItem('dm_tags',JSON.stringify(TAGS))}catch(e){}};
const TAGN=[['cr','クリーチャー'],['sp','呪文'],['ev','進化'],['gr','GR'],['ex','超次元'],['big','大型']];
const EXV={ex:1,gr:2,big:3};
const tagOf=k=>TAGS[k]||'cr';
// ---- デッキ編集: カードを拡大したとき、タグと効果の手順 ----
const modalB15=modal;
modal=function(build){modalB15(build);
 if(!EDBACK)return;const b=$('mbox'),im=b.querySelector('img.big');if(!im||b.querySelector('.tagbox'))return;
 const {w}=EDBACK,c=w.cards.find(x=>x.img===im.src);if(!c)return;
 const key=keyOf(im.src);
 const cur=()=>TAGS[key]||(c.ex===1?'ex':c.ex===2?'gr':c.ex===3?'big':'cr');
 const box=el('div','peel tagbox');box.appendChild(el('div','zl','タグ(カードの種類)'));
 const tr=el('div','row');box.appendChild(tr);
 const drawTags=()=>{tr.innerHTML='';TAGN.forEach(([v,n])=>{const x=el('button',cur()===v?'':'s',n);
  x.onclick=()=>{TAGS[key]=v;saveTags();if(EXV[v])c.ex=EXV[v];else delete c.ex;drawTags()};tr.appendChild(x)})};
 drawTags();
 // 効果の手順
 const mb=el('div','peel macbox');mb.appendChild(el('div','zl','効果の手順(試合中、カードを押すと一番上に「発動」が出ます)'));
 const list=el('div'),form=el('div','row');mb.append(list,form);
 const steps=()=>MAC[key]||(MAC[key]=[]);
 const drawList=()=>{list.innerHTML='';const st=MAC[key]||[];
  if(!st.length)list.appendChild(el('div','muted','まだ手順がありません'));
  st.forEach((s,i)=>{const r=el('div','row');r.appendChild(el('span',null,(i+1)+'. '+stepText(s)));
   const u=el('button','s','↑'),d=el('button','s','削除');
   u.onclick=()=>{if(i>0){[st[i-1],st[i]]=[st[i],st[i-1]];saveMac();drawList()}};
   d.onclick=()=>{st.splice(i,1);if(!st.length)delete MAC[key];saveMac();drawList()};r.append(u,d);list.appendChild(r)})};
 const opt=(arr,def)=>{const s=el('select');arr.forEach(([v,n])=>{const o=el('option',null,n);o.value=v;s.appendChild(o)});if(def)s.value=def;return s};
 const sAct=opt([['move','カードを動かす'],['draw','ドロー'],['shuffle','山札をシャッフル'],['tap','タップ/アンタップ'],['flip','裏返す']]);
 const sSel=opt([['this','このカード'],['top','山札の一番上'],['ask','ゾーンから1枚選ぶ']]);
 const ZS=Object.entries(ZJ);
 const sFrom=opt(ZS,'hand'),sTo=opt([...ZS.filter(([v])=>v!=='deck'),['deck','山札の上'],['deckb','山札の下']],'grave');
 const lab=(t,x)=>{const s=el('span','muted',t);return [s,x]};
 const add=el('button',null,'手順を追加');
 const sync=()=>{const a=sAct.value,card=a==='move'||a==='tap'||a==='flip';sSel.style.display=card?'':'none';
  sFrom.style.display=card&&sSel.value==='ask'?'':'none';sTo.style.display=a==='move'?'':'none'};
 sAct.onchange=sync;sSel.onchange=sync;
 add.onclick=()=>{const a=sAct.value;let s={t:a};
  if(a==='move'||a==='tap'||a==='flip'){s.sel=sSel.value;if(s.sel==='top')s.from='deck';else if(s.sel==='ask')s.from=sFrom.value;
   if(a==='move'){if(sTo.value==='deckb'){s.to='deck';s.bottom=1}else s.to=sTo.value}}
  steps().push(s);saveMac();drawList()};
 form.append(sAct,sSel,...lab('',sFrom),...lab('→',sTo),add);sync();drawList();
 const close_=b.lastElementChild;b.insertBefore(box,close_);b.insertBefore(mb,close_)};
// ---- 試合中のカードメニュー: 必要な操作だけ ----
const ALLOW={
 hand:{cr:['バトルゾーンへ','マナへ','墓地へ','相手に見せる'],ev:['バトルゾーンへ','他のカードに重ねる','マナへ','墓地へ','相手に見せる'],sp:['マナへ','墓地へ','相手に見せる']},
 battle:{_:['タップ','アンタップ','手札へ','マナへ','墓地へ','山札の上へ','山札の下へ']},
 mana:{_:['タップ','アンタップ','手札へ','墓地へ','バトルゾーンへ'],sp:['タップ','アンタップ','手札へ','墓地へ']},
 shield:{_:['ブレイクされた(手札へ)','墓地へ','このシールドをブレイク']},
 grave:{_:['手札へ','バトルゾーンへ','マナへ','山札の上へ','山札の下へ'],sp:['手札へ','マナへ','山札の上へ','山札の下へ']},
 ex:{_:['バトルゾーンへ','墓地へ']},
 deck:{_:['手札へ','マナへ','墓地へ','バトルゾーンへ','シールドへ','山札の上へ','山札の下へ','相手に見せる']}
};
const openB15=openCard;
openCard=function(pi,z,c){openB15(pi,z,c);
 const mb=$('mbox');if(!ALLOW[z]||!canOp(pi)&&z!=='shield')return;
 const ty=c.k&&IMG[c.k]?tagOf(keyOf(IMG[c.k])):'cr',tbl=ALLOW[z],ok=tbl[ty]||tbl._||tbl.cr;
 const extra=[],keepBox=t=>/ブレイクされた|S・トリガー|発動|手順/.test(t);
 // 1) 主な行のボタン
 mb.querySelectorAll(':scope > .row > button, :scope > button').forEach(x=>{
  const t=x.textContent;
  if(t==='閉じる'||keepBox(t)||x.classList.contains('keep'))return;
  if(t==='GRゾーンの一番下へ'){if(ty!=='gr')extra.push(x);return}
  if(t==='大型枠へ'){if(ty!=='big')extra.push(x);return}
  if(!ok.includes(t)&&!/^(⚡|使わない)/.test(t))extra.push(x)});
 // 2) 補助パネル(カウンター・封印)
 mb.querySelectorAll(':scope > .peel').forEach(p=>{const t=(p.firstChild&&p.firstChild.textContent)||'';
  if(/^カウンター|^封印/.test(t))extra.push(p)});
 if(z==='hand'&&ty==='sp')mb.querySelectorAll('button').forEach(x=>{if(x.textContent==='墓地へ')x.textContent='唱える(墓地へ)'});
 if(!extra.length)return;
 const dt=el('details'),sm=el('summary',null,'その他の操作');dt.appendChild(sm);
 const r=el('div','row');dt.appendChild(r);
 extra.forEach(x=>{if(x.tagName==='BUTTON')r.appendChild(x);else dt.appendChild(x)});
 mb.querySelectorAll(':scope > .row').forEach(x=>{if(!x.children.length)x.remove()});
 mb.insertBefore(dt,mb.lastElementChild)};
// ---- デッキコード: 10分で消える ----
let codeT=null,codeI=null;
const mkB15=$('makeCode').onclick;
$('makeCode').onclick=()=>{mkB15();const cp=codePeer;if(!cp)return;const out=$('codeOut'),t0=Date.now();
 clearTimeout(codeT);clearInterval(codeI);
 codeT=setTimeout(()=>{clearInterval(codeI);if(codePeer===cp){try{cp.destroy()}catch(e){}codePeer=null;out.textContent='デッキコードは10分たったので消えました。もう一度発行してください'}},600000);
 codeI=setInterval(()=>{const m=/デッキコード: ([a-z0-9]+)/.exec(out.textContent);if(!m)return;
  const left=Math.max(0,Math.ceil((600000-(Date.now()-t0))/60000));
  out.textContent=`デッキコード: ${m[1]}(あと約${left}分で消えます)`},15000);
 // 発行直後の文言も置き換える
 const fix=setInterval(()=>{if(/このページを開いている間だけ有効/.test(out.textContent)){out.textContent=out.textContent.replace('このページを開いている間だけ有効','10分で消えます');clearInterval(fix)}},200);setTimeout(()=>clearInterval(fix),15000)};
const _v15=$('ver');if(_v15)_v15.textContent='ver 2.15(2026-12-12更新・タグ付け/メニュー整理/効果の手順をデッキ編集で/コード10分)';
