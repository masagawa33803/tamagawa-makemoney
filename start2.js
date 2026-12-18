function viewSt(r){
  const date=D.days[di].date,mm=date.slice(5,7),off=stOff(mm),NS=10000;
  const rows=r.racers.slice().sort((a,b)=>a.e-b.e).map(x=>{const c=x.c||x.e;return{x,c,sp:mkSmp(x.no,c,off),h:Array(31).fill(0),sum:0,top:0,n:ST.racers[x.no]?.[c]?.n||0}});
  for(let k=0;k<NS;k++){
    const v=rows.map(r=>r.sp()),mn=Math.min(...v);
    v.forEach((t,i)=>{rows[i].h[Math.min(30,Math.round(t*100))]++;rows[i].sum+=t;if(t===mn)rows[i].top++});
  }
  rows.forEach(r=>{r.mode=r.h.indexOf(Math.max(...r.h));r.p={n:r.n,s:r.mode/100*r.n,h:r.h}});
  const body=rows.map(r=>{
    const kept=r.h.map((v,i)=>v?i:-1).filter(i=>i>=0),lo=kept[0],hi=kept[kept.length-1];
    return `<tr><td>${badge(r.x.e)}</td><td class="l">${esc(r.x.name)}</td><td>${r.c}</td><td>${(r.mode/100).toFixed(2)}</td><td>${(r.sum/NS).toFixed(3)}</td><td>${(lo/100).toFixed(2)}〜${(hi/100).toFixed(2)}</td><td>${P(r.top/NS)}</td><td>${r.n}${r.n<10?' <span class="w">⚠10未満</span>':''}</td></tr>`}).join('');
  let trend='<p class="s">月ごとの平均STは、集計が終わると表示されます。</p>';
  if(STM){const ks=Object.keys(STM.mt).sort().slice(-24);
    trend='<table><tr><th>月</th><th>多摩川の平均ST（走数）</th><th>全国の平均ST</th></tr>'+ks.map(k=>{const a=STM.mt[k],b=STM.ma[k];return `<tr><td>${k}</td><td>${(a.s/a.n).toFixed(3)}（${a.n}）</td><td>${b?(b.s/b.n).toFixed(3):'-'}</td></tr>`}).join('')+'</table><p class="s">多摩川では、2026年4月から新燃料（E30ガソリン）が使われています。</p>'}
  return `<div class="pnl">${stChart(rows.map(r=>({x:r.x,c:r.c,p:r.p})))}</div>
   <div class="c"><table><tr><th>号艇</th><th>選手</th><th>進入</th><th>最頻ST</th><th>平均ST</th><th>ST範囲</th><th>スタート最速の確率</th><th>母数</th></tr>${body}</table>
   <p class="s">各艇のSTを、その選手の過去の分布から1万回引いた結果です。出現率5%未満の範囲と、0.28以上は、除いています。矢印が、いちばん濃い（出やすい）位置です。<br>補正：多摩川の${mm}月・新燃料を考慮して ${off>=0?'+':''}${off.toFixed(3)}秒（${STM?'月別の平均STから計算':'集計待ちのため補正なし'}）。進入コースは、展示で進入が分かればそのコース、まだなら枠なりです。</p>
   <details><summary>月ごとの平均ST（新燃料前後の確認）</summary>${trend}</details></div>`;
}
var STT=1;
