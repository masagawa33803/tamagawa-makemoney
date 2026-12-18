function axisView(m,head,boats){
  const lab=e=>{const b=boats.find(b=>b.e===e);return badge(e)+esc(b?b.name:'')};
  let tot=0;const sc={};
  for(const[k,v]of Object.entries(m)){const[a,b,c]=k.split('-').map(Number);if(a!==head)continue;tot+=v;sc[b]=(sc[b]||0)+v;sc[c]=(sc[c]||0)+v}
  const ax=Object.entries(sc).sort((x,y)=>y[1]-x[1])[0];
  if(!tot||!ax)return '<p class="s">該当する展開がありません。</p>';
  const x=+ax[0],others=boats.map(b=>b.e).filter(e=>e!==head&&e!==x);
  const blk=f=>{const a=others.map(j=>[j,m[f(j)]||0]).sort((p,q)=>q[1]-p[1]),mx=a.length&&a[0][1]?a[0][1]/tot:1;
    return a.map(([j,v])=>`<div class="r">${f(j).split('-').map(Number).map(badge).join('')}<span class="g">${bar(v/tot,mx,10,j)}</span><b>${P(v/tot)}</b></div>`).join('')};
  return `<p>軸：${lab(x)}　<span class="s">2・3着に残る率 ${P(ax[1]/tot)}</span></p><h3>${head}-${x}-その他</h3>${blk(j=>`${head}-${x}-${j}`)}<h3>${head}-その他-${x}</h3>${blk(j=>`${head}-${j}-${x}`)}`;
}
function others(boats){
  const rows=[];
  boats.forEach(b=>{
    const q=b.q,n=b.n,x=v=>n?`${P(v/n)} <span class="s">(${v}/${n})</span>${n<10?' <span class="w">⚠</span>':''}`:'<span class="s">実績なし</span>';
    if(b.c===2)rows.push([b,'逃がし率（イン逃げを許した割合）',x(q?q.l[0]:0)]);
    if(b.c===3)rows.push([b,'捲られ率（負けた時の決まり手がまくり）',x(q?q.l[2]:0)]);
    if(b.c===4&&!slow){rows.push([b,'捲り率',x(q?q.t[2]:0)]);rows.push([b,'捲り差し率',x(q?q.t[3]:0)])}
    if(b.c===4&&slow)rows.push([b,'捲られ率',x(q?q.l[2]:0)]);
    if(b.c===5&&slow)rows.push([b,'捲り率',x(q?q.t[2]:0)]);
  });
  return '<table><tr><th>コース</th><th>選手</th><th>指標</th><th>値（回数/走）</th></tr>'+rows.map(([b,l,v])=>`<tr><td>${b.c}</td><td class="l">${badge(b.e)}${esc(b.name)}</td><td class="l">${l}</td><td>${v}</td></tr>`).join('')+'</table>';
}
function tamaTable(){
  if(!TM)return '<p class="s">多摩川の枠別・決まり手の集計は、準備中です。</p>';
  const N=Object.values(TM.m).reduce((s,m)=>s+m.n,0);
  return `<table><tr><th>コース</th><th>1着率</th>${TN.map(t=>`<th>${t}</th>`).join('')}</tr>`+TP.map((a,i)=>{const w=a.reduce((x,y)=>x+y,0);
    return `<tr><td>${i+1}</td><td>${N?P(w/N):'-'}</td>${a.map(v=>`<td>${w?Math.round(v/w*100)+'%':'-'}</td>`).join('')}</tr>`}).join('')+`</table><p class="s">${N}レースの集計。決まり手は、そのコースの1着のうちの割合です。</p>`;
}
function demeView(){
  if(!DM)return '<p class="s">出目の集計は、準備中です。（今は、各選手の2・3着率だけで2着・3着を決めています）</p>';
  return [0,1,2,3].map(t=>{
    const A=DM.a,T=DM.t,sA=A.slice(t*216,t*216+216).reduce((x,y)=>x+y,0)||1,sT=T.slice(t*216,t*216+216).reduce((x,y)=>x+y,0);
    const L=[];for(let k=0;k<216;k++){const i=t*216+k;L.push([(T[i]+20*A[i]/sA)/(sT+20),k])}
    L.sort((x,y)=>y[0]-x[0]);
    return `<h3>${TN[t]}のとき（多摩川${sT}走＋全国）</h3>`+L.slice(0,4).map(([v,k])=>{const c=[Math.floor(k/36)+1,Math.floor(k/6)%6+1,k%6+1];
      return `<div class="r">${c.map(badge).join('')}<span class="g">${bar(v,L[0][0],10,c[0])}</span><b>${P(v)}</b></div>`}).join('');
  }).join('')+'<p class="s">丸の数字は進入コースです（1着-2着-3着）。割合は、その決まり手で決まったレースのうちの割合です。</p>';
}
function draw(){
  const d=D.days[di];
  $('head').innerHTML=D.days.map((x,i)=>`<button class="${i==di?'on':''}" onclick="di=${i};ri=0;draw()">${x.date}</button>`).join('')+
   (d.held===null?'<p>この日の出走表はまだ公開されていません。</p>':d.held===false?'<p><b>多摩川は非開催です。</b></p>':
    '<div>'+d.races.map((r,i)=>`<button class="${i==ri?'on':''}" onclick="ri=${i};draw()">${r.n}R</button>`).join('')+'</div>'+
    `<div class="s">4コース</div><div><button class="${!slow?'on':''}" onclick="slow=false;draw()">ダッシュ</button><button class="${slow?'on':''}" onclick="slow=true;draw()">スロー</button></div>`+
    `<div class="s">スタート</div><div><button class="${sm=='off'?'on':''}" onclick="sm='off';draw()">加味しない</button><button class="${sm=='avg'?'on':''}" onclick="sm='avg';draw()">平均STで加味</button></div>`);
  if(!d.held){$('out').innerHTML='';return}
  const boats=prep(d.races[ri]);
  if(!boats.some(b=>b.c===1)){$('out').innerHTML='<div class="c">1コースの選手が分かりません。</div>';return}
  const B=base(boats,d.date),o=sim(boats,Math.log(B.pf/(1-B.pf))),nm=(o.N-o.nige)||1,pr=o.nige/o.N;
  const i1=boats.findIndex(b=>b.c===1),e1=boats[i1].e;
  const mo=S.tm[d.date.slice(0,7)],monN=mo&&mo.n?mo.nige/mo.n:null;
  const rowW=(i,v)=>{const a=AW[boats[i].c-1];return `<div class="r">${badge(boats[i].e)}<span class="n">${esc(boats[i].name)}</span><span class="g">${barA(v,a,10,boats[i].e)}</span><b>${P(v)}</b>${dif(v,a)}</div>`};
  const stack=`<div class="stk" style="height:18px"><i style="width:${pr*100}%;${fill(e1)}"></i><i style="width:${(1-pr)*100}%;background:#c9ced6"></i><u class="tk" style="left:${Math.min(99,tmAll*100)}%"></u></div>
   <div class="leg"><span><u style="${fill(e1)}"></u>イン逃げ ${P(pr)}</span><span><u style="background:#c9ced6"></u>逃げ以外 ${P(1-pr)}</span></div>
   <p class="s">黒い線は、多摩川の場平均のイン逃げ率 ${P(tmAll)}（差 ${(pr-tmAll>=0?'+':'')+((pr-tmAll)*100).toFixed(1)}）${monN!=null?`。当月は ${P(monN)}`:''}</p>`;
  const tsum=o.t.slice(1).reduce((a,b)=>a+b,0)||1;
  const seg=o.t.slice(1).map((v,k)=>v?`<i style="width:${v/tsum*100}%;background:${TC[k+1]}"></i>`:'').join('');
  const leg=o.t.slice(1).map((v,k)=>`<span><u style="background:${TC[k+1]}"></u>${TN[k+1]} ${Math.round(v/tsum*100)}%</span>`).join('');
  const hdEx=(i,v)=>{const tt=topK(o.ht[i].slice(1),2).filter(x=>x[0]).map(([c,k])=>`${TN[k+1]}${Math.round(c/(v||1)*100)}%`).join(' ');return tt?`　得意な決まり手：${tt}`:''};
  const heads=topK(o.h,2).filter(x=>x[0]);
  $('out').innerHTML=`<div class="c"><h2>イン逃げ確率　${badge(e1)}${esc(boats[i1].name)}</h2><div class="big">${P(pr)}</div>${stack}
   <p class="s">逃げ確率の計算値（ベース）は ${P(B.pf)}${sm=='avg'?'。平均STの差を加えて、1万回再現しました。':'。スタートは加味せず、1万回再現しました。'}${DM?'2着・3着は、決まり手ごとの出目の傾向も反映しています。':''}</p>
   <h3>各艇の1着確率（100%を最大とした棒／黒い線は、そのコースの場平均）</h3>${topK(o.w,6).map(([v,i])=>rowW(i,v/o.N)).join('')}</div>
   <div class="c"><h2>イン逃げのとき　${P(pr)}</h2>${axisView(o.tri,e1,boats)}<p class="s">割合は、イン逃げになった場合の中での割合です。</p></div>
   <div class="c"><h2>イン逃げしないとき　${P(1-pr)}</h2><h3>決まり手（灰色の濃淡）</h3><div class="stk">${seg}</div><div class="leg">${leg}</div>`+
   heads.map(([v,i])=>{const a=AW[boats[i].c-1],g=v/o.N;return `<div class="hd"><h3>頭候補　${badge(boats[i].e)}${esc(boats[i].name)}　<span class="s">逃げない中 ${P(v/nm)}${hdEx(i,v)}</span></h3><div class="r"><span class="g">${barA(g,a,10,boats[i].e)}</span><b>${P(g)}</b>${dif(g,a)}</div>${axisView(o.triB,boats[i].e,boats)}</div>`}).join('')+
   `<p class="s">頭候補の棒は、レース全体に対する割合（100%が最大）です。軸の下の割合は、その艇が頭になった場合の中での割合です。</p></div>
   <div class="c"><h2>そのほか選手の指標（4コース：${slow?'スロー':'ダッシュ'}）</h2>${others(boats)}<p class="s">⚠は母数10走未満。数字は、過去のレースの実績です。</p></div>
   <div class="c"><details><summary>多摩川の枠別の1着率と決まり手</summary>${tamaTable()}</details></div>
   <div class="c"><details><summary>決まり手ごとの出目の特徴</summary>${demeView()}</details></div>
   <p class="s">場平均は、多摩川の過去1年の平均です。軸は、シミュレーションで2着か3着に入った回数が最も多い艇です。進入コースは、展示で進入が分かればそのコース、まだなら枠なりです。1コースの選手が、逃げ以外（抜き・恵まれ）で勝つ場合は、入れていません。</p>`;
}
const J=u=>fetch(u).then(r=>r.ok?r.json():Promise.reject());
Promise.all([J('data/tamagawa.json'),J('data/nige.json'),J('data/st3.json').catch(()=>J('data/st2.json')),J('data/tama.json').catch(()=>null),J('data/deme.json').catch(()=>null)]).then(([a,b,c,e,f])=>{
  D=a;S=b;ST=c;TM=e;DM=f;const G=S.g;
  g0=G.inn[0]?G.inn[1]/G.inn[0]:.5;gc=G.c.map(x=>x[0]?x[1]/x[0]:1/6);
  const tn=Object.values(S.tm).reduce((s,m)=>s+m.n,0);tmAll=tn?Object.values(S.tm).reduce((s,m)=>s+m.nige,0)/tn:g0;
  const cn=Array(6).fill(0),cs=Array(6).fill(0),a2=Array(6).fill(0),a3=Array(6).fill(0),nn=Array(6).fill(0);
  for(const o of Object.values(ST.racers))for(const c in o){cs[c-1]+=o[c].s;cn[c-1]+=o[c].n}
  for(const o of Object.values(S.racers))for(const c in o){a2[c-1]+=o[c].s2;a3[c-1]+=o[c].s3;nn[c-1]+=o[c].n}
  GM=cs.map((s,i)=>cn[i]?s/cn[i]:.16);
  AV2=a2.map((v,i)=>Math.max(.01,nn[i]?v/nn[i]:1/6));AV3=a3.map((v,i)=>Math.max(.01,nn[i]?v/nn[i]:1/6));
  TP=Array.from({length:6},()=>Array(6).fill(0));
  if(TM)Object.values(TM.m).forEach(m=>m.c.forEach((r,i)=>r.forEach((v,t)=>TP[i][t]+=v)));
  const NT=TM?Object.values(TM.m).reduce((s,m)=>s+m.n,0):0;
  AW=TP.map((a,i)=>NT?a.reduce((x,y)=>x+y,0)/NT:gc[i]);
  const U=()=>Array(6).fill(1/6),bl=(ga,gt)=>{const sa=ga.reduce((x,y)=>x+y,0),st=gt.reduce((x,y)=>x+y,0);return ga.map((v,k)=>(gt[k]+20*(v+.5)/(sa+3))/(st+20))};
  M2=Array.from({length:6},()=>Array.from({length:6},U));
  M3=Array.from({length:6},()=>Array.from({length:6},()=>Array.from({length:6},U)));
  if(DM)for(let t=0;t<6;t++)for(let w=0;w<6;w++){
    const g2=Array(6).fill(0),t2=Array(6).fill(0);
    for(let x=0;x<6;x++){
      const g3=[],t3=[];
      for(let y=0;y<6;y++){const i=((t*6+w)*6+x)*6+y;g3.push(DM.a[i]);t3.push(DM.t[i]);g2[x]+=DM.a[i];t2[x]+=DM.t[i]}
      M3[t][w][x]=bl(g3,t3);
    }
    M2[t][w]=bl(g2,t2);
  }
  D.days.length?draw():$('head').textContent='データがまだありません。';
}).catch(e=>{$('head').textContent='データを読み込めませんでした。（'+e+'）'});
var SIMB=1;
