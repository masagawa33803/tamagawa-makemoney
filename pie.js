let LAST=null;
const _sim=sim;sim=function(b,l,n){const o=_sim(b,l,n);LAST={o,boats:b};return o};
const PT=['#1f1f1f','#5a5a5a','#7c7c7c','#9d9d9d','#bdbdbd','#dadada'],TS=['逃','差','捲','捲差','抜','恵'];
function arcP(cx,cy,R,r,a0,a1){
  if(a1-a0>=2*Math.PI-1e-6)a1=a0+2*Math.PI-1e-4;
  const p=(q,a)=>[cx+q*Math.cos(a),cy+q*Math.sin(a)],lg=a1-a0>Math.PI?1:0;
  const [x0,y0]=p(R,a0),[x1,y1]=p(R,a1),[x2,y2]=p(r,a1),[x3,y3]=p(r,a0);
  return `M${x0},${y0}A${R},${R} 0 ${lg} 1 ${x1},${y1}L${x2},${y2}A${r},${r} 0 ${lg} 0 ${x3},${y3}Z`;
}
function ring(items,cx,cy,R,r,fs){
  let a=-Math.PI/2,s='';
  items.forEach(it=>{
    if(!(it.v>0))return;
    const a1=a+it.v*2*Math.PI;
    s+=`<path d="${arcP(cx,cy,R,r,a,a1)}" fill="${it.fill}" stroke="#8889" stroke-width="1"/>`;
    if(it.v>=.06){const m=(a+a1)/2,q=(R+r)/2;s+=`<text x="${(cx+q*Math.cos(m)).toFixed(1)}" y="${(cy+q*Math.sin(m)+4).toFixed(1)}" font-size="${fs}" font-weight="700" text-anchor="middle" fill="${it.tx}">${it.t}</text>`}
    a=a1;
  });
  return s;
}
function pieCard(){
  const o=LAST.o,boats=LAST.boats,N=o.N,pr=o.nige/N;
  const head=boats.map((b,i)=>({v:o.w[i]/N,fill:COL[b.e-1],tx:TXT[b.e-1],t:b.e}));
  const cnt=[o.nige,o.t[1],o.t[2],o.t[3],o.t[4],o.t[5]];
  const tech=cnt.map((c,k)=>({v:c/N,fill:PT[k],tx:k<3?'#fff':'#222',t:TS[k]}));
  const svg=`<svg viewBox="0 0 220 220" width="220" height="220">${ring(head,110,110,104,70,15)}${ring(tech,110,110,64,38,11)}<text x="110" y="104" font-size="11" text-anchor="middle" fill="currentColor">イン逃げ</text><text x="110" y="124" font-size="18" font-weight="700" text-anchor="middle" fill="currentColor">${(pr*100).toFixed(0)}%</text></svg>`;
  const L1=boats.map((b,i)=>`<div class="r">${badge(b.e)}<span class="n">${esc(b.name)}</span><b>${P(o.w[i]/N)}</b></div>`).join('');
  const L2=TN.map((n,k)=>`<span style="display:inline-block;margin:2px 10px 2px 0;font-size:12px"><u style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${PT[k]};margin-right:3px;text-decoration:none"></u>${n} ${P(cnt[k]/N)}</span>`).join('');
  return `<div class="c"><h2>頭（1着）の割合まとめ</h2><div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center"><div style="color:var(--tx)">${svg}</div><div style="flex:1;min-width:200px"><h3 style="margin-top:0">外側の輪：頭になる艇</h3>${L1}<h3>内側の輪：決まり手</h3><div>${L2}</div></div></div><p class="s">外側は各艇が1着になる割合（合計100%）、内側は決まり手の割合です。中央は、イン逃げ確率です。</p></div>`;
}
const drawBase=draw;
draw=function(){
  LAST=null;drawBase();
  if(TAB==='sim'&&LAST){const f=$('out').firstElementChild;if(f)f.insertAdjacentHTML('afterend',pieCard())}
};
if(D)draw();
var PIE=1;
