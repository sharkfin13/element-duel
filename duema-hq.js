'use strict';
// バージョン表示(更新するたびに上げる)
$('ver').textContent='ver 1.5(2026-12-05更新・カード画像の差し替え)';
// 元の画像の解像度のまま切り抜いて保存する(横は最大600px)
function crop(r){const c=document.createElement('canvas'),w=c.width=Math.max(1,Math.min(600,Math.round(r[2]))),h=c.height=Math.round(w*281/207),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,...r,0,0,w,h);return c}
function cutAll(list){picks=list.map(r=>({img:crop(r).toDataURL('image/jpeg',.95),n:1}));$('counts').style.display='block';drawPicks()}
function isCard(r){const c=crop(r),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let dark=0,n=0;for(let i=0;i<d.length;i+=64){n++;if(d[i]+d[i+1]+d[i+2]<690)dark++}return dark/n>.6}
// カードごとに高画質な画像へ差し替える(同じカードはまとめて差し替わる)
const sig=src=>new Promise(ok=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=12;const g=c.getContext('2d');g.drawImage(i,0,0,12,12);ok(g.getImageData(0,0,12,12).data)};i.src=src});
async function replaceCard(p,file){const u=URL.createObjectURL(file),i=new Image();
 try{await new Promise((ok,ng)=>{i.onload=ok;i.onerror=ng;i.src=u})}catch(e){return alert('画像を読み込めませんでした')}finally{setTimeout(()=>URL.revokeObjectURL(u),1000)}
 const c=document.createElement('canvas');c.width=Math.min(900,i.width);c.height=Math.round(c.width*i.height/i.width);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);
 const next=c.toDataURL('image/jpeg',.95),base=await sig(p.img);let n=0;
 for(const q of picks){const s=await sig(q.img);let d=0;for(let k=0;k<s.length;k++)d+=Math.abs(s[k]-base[k]);if(d/s.length<6){q.img=next;n++}}
 drawPicks();close();alert(n+'枚を差し替えました。「保存」を押してください')}
const drawBase=drawPicks;
drawPicks=function(){drawBase();[...$('picks').children].forEach((d,k)=>{const p=picks[k];d.querySelector('img').onclick=()=>modal(b=>{b.appendChild(big(p.img));
 const l=el('label','btn','高画質な画像に差し替える'),f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.onchange=()=>f.files[0]&&replaceCard(p,f.files[0]);l.appendChild(f);b.appendChild(l)})})};
