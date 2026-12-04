'use strict';
// バージョン表示(更新するたびに上げる)
$('ver').textContent='ver 1.4(2026-12-05更新・高画質保存)';
// 元の画像の解像度のまま切り抜いて保存する(横は最大600px)
function crop(r){const c=document.createElement('canvas'),w=c.width=Math.max(1,Math.min(600,Math.round(r[2]))),h=c.height=Math.round(w*281/207),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,...r,0,0,w,h);return c}
function cutAll(list){picks=list.map(r=>({img:crop(r).toDataURL('image/jpeg',.95),n:1}));$('counts').style.display='block';drawPicks()}
function isCard(r){const c=crop(r),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let dark=0,n=0;for(let i=0;i<d.length;i+=64){n++;if(d[i]+d[i+1]+d[i+2]<690)dark++}return dark/n>.6}
