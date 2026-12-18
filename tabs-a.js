const stX=st=>104+(0.28-Math.min(.28,Math.max(0,st)))/0.28*300;
const pc=(a,n)=>n?Math.round(a/n*100)+'%':'-';
const rkL=x=>/^[AB][12]$/.test(x)?x:(['','A1','A2','B1','B2'][x]||'-');
const f2=(v,d=2)=>v==null?'-':Number(v).toFixed(d);
function stChart(rows){
  const H=30+rows.length*56;
  let s=`<svg viewBox="0 0 460 ${H}" font-family="system-ui,sans-serif">`;
  s+=`<text x="104" y="16" font-size="12" fill="#9fb8d0">← 遅い</text><text x="${stX(0)}" y="16" font-size="12" text-anchor="middle" fill="#fff">スリット</text>`;
  for(let k=5;k<=25;k+=5)s+=`<line x1="${stX(k/100)}" x2="${stX(k/100)}" y1="22" y2="${H-4}" stroke="#fff" stroke-opacity=".15"/><text x="${stX(k/100)}" y="${H}" font-size="11" text-anchor="middle" fill="#9fb8d0">${(k/100).toFixed(2)}</text>`;
  s+=`<line x1="${stX(0)}" x2="${stX(0)}" y1="22" y2="${H-4}" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 4"/>`;
  rows.forEach((r,i)=>{
    const t=26+i*56,cy=t+28,p=r.p,e=r.x.e,n=p?p.n:0;
    s+=`<line x1="0" x2="460" y1="${t}" y2="${t}" stroke="#fff" stroke-opacity=".12"/>`;
    s+=`<circle cx="18" cy="${cy}" r="13" fill="${COL[e-1]}" stroke="#fff" stroke-opacity=".7"/><text x="18" y="${cy+6}" font-size="16" font-weight="700" text-anchor="middle" fill="${TXT[e-1]}">${e}</text>`;
    s+=`<text x="38" y="${cy+5}" font-size="13" fill="#dbe7f3">${esc(String(r.x.name||'').replace(/\s/g,'').slice(0,4))}</text>`;
    if(!n)return;
    const mean=p.s/n,mx=stX(mean),m=Math.max(...p.h,1);
    p.h.forEach((c,b)=>{if(c)s+=`<rect x="${(stX(b/100)-5.4).toFixed(1)}" y="${cy-17}" width="10.8" height="34" rx="3" fill="#fff" fill-opacity="${(.04+.55*c/m).toFixed(2)}"/>`});
    s+=`<g opacity="${n<10?.5:1}"><polygon points="${mx-62},${cy-9} ${mx-24},${cy-9} ${mx},${cy} ${mx-24},${cy+9} ${mx-62},${cy+9}" fill="${COL[e-1]}" stroke="#fff" stroke-opacity=".7"/></g>`;
    s+=`<text x="${mx+7}" y="${cy+7}" font-size="19" font-weight="700" fill="#fff">${mean.toFixed(2)}${n<10?'⚠':''}</text>`;
  });
  return s+'</svg>';
}
function stTable(rows){
  return '<table><tr><th>号艇</th><th>選手</th><th>進入</th><th>平均ST</th><th>平均ST順位</th><th>安定率</th><th>出遅れ率</th><th>母数</th></tr>'+rows.map(r=>{
    const p=r.p,n=p?p.n:0;
    return `<tr><td>${badge(r.x.e)}</td><td class="l">${esc(r.x.name)}</td><td>${r.c}</td>`+(n?
      `<td>${(p.s/n).toFixed(3)}</td><td>${p.r!=null?(p.r/n).toFixed(1)+'位':'-'}</td><td>${pc(p.ok,n)}</td><td>${pc(p.late,n)}</td><td>${n}${n<10?' <span class="w">⚠10未満</span>':''}</td>`:
      '<td colspan="5" class="s">この進入コースの実績なし</td>')+'</tr>';
  }).join('')+'</table>';
}
function viewSt(r){
  const rows=r.racers.slice().sort((a,b)=>a.e-b.e).map(x=>{const c=x.c||x.e;return{x,c,p:ST.racers[x.no]?.[c]}});
  return `<div class="pnl">${stChart(rows)}</div><div class="c">${stTable(rows)}
   <p class="s">矢印が平均ST、背後の濃淡が過去のSTの出やすさ（濃いほど多い）。過去1年・全国の、その進入コースでの実績です。<br>安定率＝過去の各レースで、ST最速の選手との差が0.04秒以内だった割合／出遅れ率＝同じく0.08秒以上遅れた割合。進入コースは、展示で進入が分かればそのコース、まだなら枠なりです。</p></div>`;
}
function viewCard(r){
  return '<div class="c"><table><tr><th>号艇</th><th>選手</th><th>級</th><th>全国勝率</th><th>当地勝率</th><th>モーター2連率</th><th>平均ST</th><th>展示</th><th>進入</th></tr>'+
   r.racers.slice().sort((a,b)=>a.e-b.e).map(x=>`<tr><td>${badge(x.e)}</td><td class="l">${esc(x.name)}</td><td>${rkL(x.rank)}</td><td>${f2(x.nw)}</td><td>${f2(x.lw)}</td><td>${f2(x.m2,1)}</td><td>${f2(x.st)}</td><td>${f2(x.ex)}</td><td>${x.c||x.e}</td></tr>`).join('')+
   `</table><p class="s">${esc(r.title||'')}　締切 ${esc((r.closed||'').slice(11,16))}。展示と進入は、直前情報が出ると表示されます。</p></div>`;
}
var TABA=1;
