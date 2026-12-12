(function(){
var R=9,C=9,M=14,T0=60000,sz=1;
var sT=0,fp=0,daily=false,bon=false,pname="",ranked=false,pre=false,pf=null,tdelta=0,cdT=0,tsel=60,hl=[3,3],hk=-1,hs=false,hintSafe=false,lang="th",snOn=true,AC=null,ls=-1;
var XF='<svg viewBox="0 0 24 24" width="62%" height="62%"><path d="M6 3v18" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".45"/><path d="M7 4l12 4.5L7 13z" fill="#f472b6" opacity=".4"/><path d="M4 4l16 16M20 4L4 20" stroke="#ff4d6a" stroke-width="3" stroke-linecap="round"/></svg>';
var USR='<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function beep(f,d,ty,v,sl){
  if(!snOn)return;
  try{
    if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();
    if(AC.state==="suspended")AC.resume();
    var o=AC.createOscillator(),gn=AC.createGain(),t0=AC.currentTime;
    o.type=ty||"sine";o.frequency.setValueAtTime(f,t0);
    if(sl)o.frequency.exponentialRampToValueAtTime(sl,t0+d);
    gn.gain.setValueAtTime(v||0.12,t0);gn.gain.exponentialRampToValueAtTime(0.0001,t0+d);
    o.connect(gn);gn.connect(AC.destination);o.start(t0);o.stop(t0+d);
  }catch(e){}
}
var SZ=[{r:7,c:7,m:6,t:60000,f:22,n:"เล็ก"},{r:9,c:9,m:11,t:90000,f:20,n:"กลาง"},{r:12,c:12,m:20,t:120000,f:15,n:"ใหญ่"}];
var LV=["มือใหม่","ง่าย","ปานกลาง","เก่ง","เซียน"];
var SK=[0,0.5,0.8,0.95,1];
var DL=[[2.5,4.5],[2,3.5],[1.2,2.5],[0.7,1.6],[0.3,0.9]];
var FLAG='<svg viewBox="0 0 24 24" width="62%" height="62%"><path d="M6 3v18" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M7 4l12 4.5L7 13z" fill="#f472b6"/></svg>';
var MINE='<svg viewBox="0 0 24 24" width="68%" height="68%"><g stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/></g><circle cx="12" cy="12" r="6" fill="#fff"/></svg>';
var pkT=0,g,turn,t,ts,over=true,first,flagOn=false,claimed,turns,last,raf,botT,mode="bot",lv=2,NM=["ผู้เล่น 1","ผู้เล่น 2"];
var $=function(i){return document.getElementById(i)};
var bd=$("bd"),ov=$("ov"),cd=$("cd");
function fmt(ms){return (Math.max(ms,0)/1000).toFixed(2)}
function vw(){return mode==="bot"?0:turn}
function rnd(a){return a[Math.floor(Math.random()*a.length)]}
function nb(i){var r=Math.floor(i/C),c=i%C,a=[];for(var y=-1;y<=1;y++)for(var x=-1;x<=1;x++){if(!x&&!y)continue;var rr=r+y,cc=c+x;if(rr>=0&&rr<R&&cc>=0&&cc<C)a.push(rr*C+cc)}return a}
function build(){
  bd.innerHTML="";g=[];
  for(var i=0;i<R*C;i++){
    g.push({m:0,n:0,o:0,f:[0,0],w:-1});
    var b=document.createElement("button");b.type="button";b.className="c";b.setAttribute("aria-label","ช่อง "+(i+1));
    (function(k){
      var tm=null,fired=false,cn=function(){clearTimeout(tm)};
      b.onpointerdown=function(){fired=false;clearTimeout(tm);tm=setTimeout(function(){fired=true;longp(k)},420)};
      b.onpointerup=cn;b.onpointerleave=cn;b.onpointercancel=cn;
      b.oncontextmenu=function(e){e.preventDefault()};
      b.onclick=function(){if(fired){fired=false;return}tap(k,false)};
    })(i);
    bd.appendChild(b);
  }
}
function area(s){var seen={},q=[s],cnt=0;seen[s]=1;while(q.length){var i=q.pop();cnt++;if(g[i].n===0)nb(i).forEach(function(j){if(!seen[j]&&!g[j].m){seen[j]=1;q.push(j)}})}return cnt}
function place(safe){
  var ban={};ban[safe]=1;nb(safe).forEach(function(x){ban[x]=1});
  var lim=Math.max(12,Math.round(R*C*0.25)),tries=0,n,k;do{g.forEach(function(c){c.m=0});n=0;while(n<M){k=Math.floor(Math.random()*R*C);if(!ban[k]&&!g[k].m){g[k].m=1;n++}}g.forEach(function(c,i){c.n=nb(i).filter(function(j){return g[j].m}).length})}while(area(safe)>lim&&++tries<300);
  g.forEach(function(c,i){c.n=nb(i).filter(function(j){return g[j].m}).length});
}
function draw(){
  var cs=bd.children,fc=0;
  g.forEach(function(c){if(c.f[vw()])fc++});
  $("mc").textContent="ระเบิด "+Math.max(M-fc,0);
  for(var i=0;i<g.length;i++){
    var c=g[i],e=cs[i],cl="c",h="";
    if(c.o){cl+=" o w"+c.w+" rip";if(!e._r){e._r=1;e.style.animationDelay=(c.rd||0)+"ms"}if(c.n){cl+=" n"+c.n;h=""+c.n}}
    else if(c.bomb){cl+=i===last?" bomb pop":" bomb2 pop";h=MINE}
    else if(c.f[vw()])h=c.wx?XF:FLAG;
    if(i===last)cl+=" last";if(i===hk&&!c.o)cl+=hs?" hs":" hg";
    if(e._h!==h){e.innerHTML=h;e._h=h}
    if(e.className!==cl)e.className=cl;
  }
}
function flood(s,cap){
  var q=[s],cnt=0;
  while(q.length){var i=cap?q.shift():q.pop(),c=g[i];if(c.o||c.f[turn])continue;if(cap&&cnt>=cap)break;c.o=1;c.w=turn;c.rd=Math.min(500,(Math.abs(Math.floor(i/C)-Math.floor(s/C))+Math.abs(i%C-s%C))*45);cnt++;if(c.n===0)nb(i).forEach(function(j){if(!g[j].o&&!g[j].m)q.push(j)})}
  return cnt;
}
function botPick(force){hintSafe=false;
  var un=[],i;
  for(i=0;i<g.length;i++)if(!g[i].o)un.push(i);
  if(first)return rnd(un);
  if(!force&&Math.random()>SK[lv])return rnd(un);
  var mine={},safe={},ch=true,it=0;
  while(ch&&it++<12){
    ch=false;
    for(i=0;i<g.length;i++){
      var c=g[i];if(!c.o||!c.n)continue;
      var U=nb(i).filter(function(j){return !g[j].o});
      var km=U.filter(function(j){return mine[j]}).length;
      if(U.length===c.n){U.forEach(function(j){if(!mine[j]){mine[j]=1;ch=true}})}
      else if(km===c.n){U.forEach(function(j){if(!mine[j]&&!safe[j]){safe[j]=1;ch=true}})}
    }
  }
  var sl=un.filter(function(j){return safe[j]});
  hintSafe=sl.length>0;
  if(sl.length){
    if(lv<3||force)return rnd(sl);
    var bsc=-1,bl2=[];
    sl.forEach(function(s){var km2=0,uo=0;nb(s).forEach(function(j){if(mine[j])km2++;else if(!g[j].o)uo++});var sc=km2?0:Math.pow(0.86,uo)*uo;if(sc>bsc+1e-9){bsc=sc;bl2=[s]}else if(Math.abs(sc-bsc)<1e-9)bl2.push(s)});
    return rnd(bl2);
  }
  var prob={},mc=0,unk=0;
  for(i=0;i<un.length;i++){if(mine[un[i]])mc++;else unk++}
  for(i=0;i<g.length;i++){
    var d=g[i];if(!d.o||!d.n)continue;
    var V=nb(i).filter(function(j){return !g[j].o&&!mine[j]});
    var kk=nb(i).filter(function(j){return mine[j]}).length;
    if(!V.length)continue;
    var p=(d.n-kk)/V.length;
    V.forEach(function(j){if(prob[j]===undefined||p>prob[j])prob[j]=p});
  }
  var dens=unk?(M-mc)/unk:1,best=2,bl=[];
  un.forEach(function(j){
    if(mine[j])return;
    var p=prob[j]!==undefined?prob[j]:dens;
    if(p<best-1e-9){best=p;bl=[j]}else if(Math.abs(p-best)<1e-9)bl.push(j);
  });
  return bl.length?rnd(bl):rnd(un);
}
function botTurn(){
  var d=DL[lv],ms=(d[0]+Math.random()*(d[1]-d[0]))*1000;
  botT=setTimeout(function(){if(!over&&turn===1)tap(botPick(),true)},ms);
}
function hint(){
  if(over||first)return;
  if(mode==="bot"&&turn===1)return;
  if(mode!=="solo"&&hl[turn]<=0)return;
  var k=botPick(true);
  if(mode!=="solo")hl[turn]--;
  hk=k;hs=hintSafe;draw();
  $("hc").textContent=mode==="solo"?"∞":hl[vw()];
  $("bn").textContent=hs?"ช่องนี้ปลอดภัยแน่นอน":"ไม่มีช่องที่แน่ใจ ช่องนี้เสี่ยงน้อยสุด";
  beep(760,0.08);
}
function longp(k){
  if(over||g[k].o)return;
  if(mode==="bot"&&turn===1)return;
  g[k].f[turn]=g[k].f[turn]?0:1;draw();beep(420,0.05,"square",0.05);
  if(navigator.vibrate)navigator.vibrate(15);
}
function chord(i){
  var fc=0,tg=[];
  nb(i).forEach(function(j){if(g[j].f[turn])fc++;else if(!g[j].o)tg.push(j)});
  if(fc!==g[i].n||!tg.length)return;
  var now=performance.now(),el=now-ts;
  if(mode!=="solo"){t[turn]-=el;if(t[turn]<=0){t[turn]=0;return finish(1-turn,"timeout",turn)}}
  turns[turn].push(el);
  $("i"+turn).textContent="ตาล่าสุด "+(el/1000).toFixed(2)+" วิ";
  last=i;
  if(tg.some(function(j){return g[j].m})){return finish(1-turn,"bomb",turn)}
  tg.forEach(function(j){if(!g[j].o)claimed[turn]+=flood(j)});
  var left=g.filter(function(c){return !c.m&&!c.o}).length;draw();
  if(!left){var w=mode==="solo"?0:(t[0]===t[1]?(claimed[0]>=claimed[1]?0:1):(t[0]>t[1]?0:1));return finish(w,"clear",turn)}
  if(mode!=="solo")turn=1-turn;ts=performance.now();ui();
  if(mode==="bot"&&turn===1)botTurn();
}
function tap(i,byBot){
  if(over)return;
  if(g[i].o){if(g[i].n&&!flagOn&&!(mode==="bot"&&turn===1&&!byBot))chord(i);return}
  if(mode==="bot"&&turn===1&&!byBot)return;
  if(flagOn&&!byBot){g[i].f[turn]=g[i].f[turn]?0:1;draw();beep(420,0.05,"square",0.05);return}
  if(g[i].f[turn]&&!byBot)return;
  var now=performance.now(),el=now-ts;
  if(mode!=="solo")t[turn]-=el;
  if(t[turn]<=0){t[turn]=0;return finish(1-turn,"timeout",turn)}
  turns[turn].push(el);
  $("i"+turn).textContent="ตาล่าสุด "+(el/1000).toFixed(2)+" วิ";
  var fm=first;if(first){place(i);first=false}
  last=i;g[i].f=[0,0];
  if(g[i].m){return finish(1-turn,"bomb",turn)}
  var got=flood(i,0);claimed[turn]+=got;beep(turn===0?640:480,0.07);if(got>=3){for(var rq=1;rq<=3;rq++)(function(z){setTimeout(function(){beep(640+z*140,0.04,"sine",0.06)},z*70)})(rq);if(navigator.vibrate&&!(mode==="bot"&&turn===1))navigator.vibrate(10)}
  if(bon&&!ranked&&!fm&&mode!=="solo"&&got>=3){var bb=Math.min(4000,got*300);t[turn]+=bb;$("i"+turn).textContent+="  +"+(bb/1000).toFixed(1)+" วิ"}
  var left=g.filter(function(c){return !c.m&&!c.o}).length;
  draw();
  if(!left){
    var w=mode==="solo"?0:t[0]===t[1]?(claimed[0]>=claimed[1]?0:1):(t[0]>t[1]?0:1);
    return finish(w,"clear",turn);
  }
  if(mode!=="solo")turn=1-turn;ts=performance.now();ui();
  if(mode==="bot"&&turn===1)botTurn();
}
function ui(){
  document.body.className="t"+turn;
  $("p0").classList.toggle("on",turn===0);$("p1").classList.toggle("on",turn===1);
  var b=$("bn");b.className="banner b"+turn;
  b.textContent=first&&mode!=="solo"&&!(mode==="bot"&&turn===1)?(mode==="friend"?NM[turn]+" · ตาแรกปลอดภัยเสมอ":"ตาแรกปลอดภัยเสมอ เปิดได้เลย!"):mode==="solo"?(daily?"ภารกิจวันนี้ เปิดให้ครบ ระวังระเบิด":"ซ้อมมือ เปิดให้ครบ ระวังระเบิด"):mode==="bot"?(turn===0?"ตาของคุณ! เปิดช่องเลย":"บอทกำลังคิด..."):"ตา"+NM[turn]+"! เปิดช่องเลย";
  hk=-1;ls=-1;$("hc").textContent=mode==="solo"?"∞":hl[vw()];
  $("st").textContent=mode==="solo"?"เปิดแล้ว "+claimed[0]+" ช่อง":claimed[0]+" : "+claimed[1]+" ช่อง";
  draw();
}
function loop(){
  if(over)return;
  var now=performance.now(),rem=t[turn]-(now-ts);
  if(mode==="solo"){$("k0").textContent=fmt(now-sT);$("b0").style.width="100%";raf=requestAnimationFrame(loop);return}
  for(var p=0;p<2;p++){
    var r=p===turn?rem:t[p];
    $("k"+p).textContent=fmt(r);
    $("b"+p).style.width=Math.min(100,Math.max(r,0)/T0*100)+"%";
    $("p"+p).classList.toggle("low",r<5000);
  }
  var hw=rem>0&&rem<5000&&!(mode==="bot"&&turn===1);document.body.classList.toggle("warn",hw);if(rem>0&&rem<5000){var sc=Math.ceil(rem/1000);if(sc!==ls){ls=sc;beep(900,0.04,"square",0.05);if(hw&&navigator.vibrate)navigator.vibrate(sc<=2?[70,40,70]:30)}}
  if(rem<=0){t[turn]=0;return finish(1-turn,"timeout",turn)}
  raf=requestAnimationFrame(loop);
}
function stat(p){
  var a=turns[p];if(!a.length)return["-","-","-"];
  var s=a.reduce(function(x,y){return x+y},0);
  return[(Math.min.apply(null,a)/1000).toFixed(2),(Math.max.apply(null,a)/1000).toFixed(2),(s/a.length/1000).toFixed(2)];
}
var ZN=[{n:"สนามฝึกหัด",m:0,a:0,b:1},{n:"สนามเหล็ก",m:300,a:1,b:2},{n:"สนามทอง",m:700,a:2,b:3},{n:"สนามเพชร",m:1200,a:3,b:4},{n:"สนามตำนาน",m:1900,a:4,b:4}];
function zone(t){var z=ZN[0];ZN.forEach(function(q){if(t>=q.m)z=q});return z}
function pickLv(z){return z.a+(Math.random()<(z.a===0?0.6:0.5)?0:z.b-z.a)}
function ldP(){try{return JSON.parse(localStorage.getItem("ds_pf")||"null")}catch(e){return null}}
function svP(){try{localStorage.setItem("ds_pf",JSON.stringify(pf))}catch(e){}}
function liUpd(){
  var b=$("hli");if(!b)return;
  if(pf&&pf.n){b.textContent=Array.from(pf.n)[0].toUpperCase();b.classList.add("in")}
  else{b.innerHTML=USR;b.classList.remove("in")}
}
function pfCard(){
  liUpd();
  var b=$("pfc");if(!b)return;
  b.textContent=pf?pf.n+" · "+zone(pf.tr).n+" · "+pf.tr+" ถ้วย":"สร้างโปรไฟล์";
}
function pfScreen(go){
  $("hud").style.display="none";
  cd.innerHTML='<h2 style="color:var(--p0)">'+(pf?"โปรไฟล์":"ล็อกอิน")+'</h2><p>ใส่ชื่อของคุณ</p><input id="pn" class="inp" maxlength="12" autocomplete="off"><button class="nb" id="sv" type="button">บันทึก</button><button class="nb gh" id="bk" type="button">กลับ</button>';
  var e=$("pn");e.value=pf?pf.n:"";
  $("sv").onclick=function(){
    var n=e.value.replace(/[<>&"']/g,"").trim();if(!n)return;
    if(!pf)pf={n:n,tr:0,w:0,l:0};else pf.n=n;
    pname=n;svP();
    if(go===true)match();else main();
  };
  $("bk").onclick=main;
}
function match(){
  var z=zone(pf.tr);
  $("hud").style.display="none";
  lv=pickLv(z);sz=1;mode="bot";
  cd.innerHTML='<h2 style="color:var(--p0)">กำลังหาคู่แข่ง...</h2><p>'+z.n+'</p>';
  setTimeout(function(){
    cd.innerHTML='<h2 style="color:var(--p1)">พบคู่แข่ง</h2><p>บอท '+LV[lv]+'</p>';
    setTimeout(function(){pre=true;start()},1100);
  },1200);
}
function pick(cb){
  if(mode==="solo"){cb();return}
  var e=$("cdn"),idx=Math.random()<0.5?0:1,dl=60;
  e.style.display="flex";
  function step(){
    var fin=dl>340&&idx===turn;
    e.innerHTML='<span>'+(fin?"ได้เริ่มก่อน!":"ใครเริ่มก่อน?")+'</span><b style="font-size:52px;color:var(--p'+idx+')">'+NM[idx]+'</b>';
    if(fin){beep(660,0.12);setTimeout(function(){beep(880,0.2)},120);pkT=setTimeout(cb,1100);return}
    beep(idx?300:420,0.04,"square",0.05);
    idx=1-idx;dl*=1.14;pkT=setTimeout(step,dl);
  }
  step();
}
function go5(cb){
  var n=3,e=$("cdn");clearInterval(cdT);
  function sh(){e.innerHTML='<span>เตรียมตัว</span><b>'+n+'</b>';beep(n>1?500:800,0.08)}
  e.style.display="flex";sh();
  cdT=setInterval(function(){n--;if(n<=0){clearInterval(cdT);e.style.display="none";cb();return}sh()},1000);
}
function dkey(){var d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function ldS(){var z={w:[0,0,0,0,0],l:[0,0,0,0,0],b:[0,0,0],d:{}};try{return JSON.parse(localStorage.getItem("ds_st")||"null")||z}catch(e){return z}}
function rec(w,why){
  var s=ldS(),ms=performance.now()-sT;
  if(mode==="bot"){if(w===0)s.w[lv]++;else s.l[lv]++;if(ranked&&pf){tdelta=w===0?22+lv*4:-Math.max(pf.tr<300?4:8,16-lv*2);var nt=Math.max(0,pf.tr+tdelta);tdelta=nt-pf.tr;pf.tr=nt;if(w===0)pf.w++;else pf.l++;svP()}}
  else if(mode==="solo"&&why==="clear"){
    if(daily){var k=dkey();if(!s.d[k]||ms<s.d[k])s.d[k]=ms}
    else if(!s.b[sz]||ms<s.b[sz])s.b[sz]=ms;
  }
  try{localStorage.setItem("ds_st",JSON.stringify(s))}catch(e){}
}
function dailyInit(){
  var s=dkey(),c=Math.floor(R*C/2),ban={},n=0;
  function rn(){s|=0;s=s+0x6D2B79F5|0;var q=Math.imul(s^s>>>15,1|s);q=q+Math.imul(q^q>>>7,61|q)^q;return((q^q>>>14)>>>0)/4294967296}
  ban[c]=1;nb(c).forEach(function(x){ban[x]=1});
  while(n<M){var k=Math.floor(rn()*R*C);if(!ban[k]&&!g[k].m){g[k].m=1;n++}}
  g.forEach(function(q,i){q.n=nb(i).filter(function(j){return g[j].m}).length});
  first=false;claimed[0]+=flood(c);draw();
}
function stats(){
  $("hud").style.display="none";
  var s=ldS(),i,h='<h2 style="color:var(--p0)">สถิติ</h2><table><tr><th></th><th class="a">ชนะ</th><th class="b">แพ้</th></tr>';
  for(i=0;i<5;i++)h+='<tr><td>'+LV[i]+'</td><td>'+s.w[i]+'</td><td>'+s.l[i]+'</td></tr>';
  h+='</table><table><tr><th colspan="2">ซ้อมมือที่เร็วที่สุด (วินาที)</th></tr>';
  for(i=0;i<3;i++)h+='<tr><td>'+SZ[i].n+'</td><td>'+(s.b[i]?(s.b[i]/1000).toFixed(2):"-")+'</td></tr>';
  var dv=s.d[dkey()];
  h+='<tr><td>ภารกิจวันนี้</td><td>'+(dv?(dv/1000).toFixed(2):"-")+'</td></tr></table><button class="nb gh" id="bk" type="button">กลับ</button>';
  cd.innerHTML=h;$("bk").onclick=main;
}
function reveal(){
  var G=g,o=(last>=0&&G[last]&&G[last].m)?last:-1,ms=[],d=0;
  G.forEach(function(c,i){if(c.m&&!c.f[vw()])ms.push(i)});
  function ds(i){return o<0?i:Math.abs(Math.floor(i/C)-Math.floor(o/C))+Math.abs(i%C-o%C)}
  ms.sort(function(a,b){return ds(a)-ds(b)});
  ms.forEach(function(i,k){
    d=i===o?0:(o<0?0:350)+k*60;
    setTimeout(function(){G[i].bomb=1;if(G===g){draw();if(i!==o)beep(300+(k%6)*40,0.05,"triangle",0.05)}},d);
  });
  setTimeout(function(){G.forEach(function(c){if(c.f[vw()]&&!c.m)c.wx=1});if(G===g)draw()},d+300);
  if(o>=0){bd.classList.add("shake");setTimeout(function(){bd.classList.remove("shake")},600)}
}
function finish(w,why,loser){
  over=true;cancelAnimationFrame(raf);clearTimeout(botT);document.body.classList.remove("warn");rec(w,why);
  if(why==="bomb")beep(170,0.6,"sawtooth",0.2,40);else if(why==="timeout")beep(220,0.5,"triangle",0.15,90);else{beep(660,0.12);setTimeout(function(){beep(880,0.25)},130)}
  reveal();
  if(mode==="solo"){var ok=why==="clear";cd.innerHTML='<h2 style="color:var(--p'+(ok?0:1)+')">'+(ok?"เคลียร์ครบแล้ว!":"เปิดโดนระเบิด")+'</h2><p>ใช้เวลา '+fmt(performance.now()-sT)+' วินาที · เปิดได้ '+claimed[0]+' ช่อง</p><button class="nb" id="again" type="button">เล่นอีกรอบ</button><button class="nb gh" id="home" type="button">กลับเมนู</button>';ov.className="ov";$("again").onclick=start;$("home").onclick=main;return}
  $("k"+loser).textContent=fmt(t[loser]);
  var msg=(ranked?(tdelta>=0?"+":"")+tdelta+" ถ้วย · ":"")+(why==="bomb"?NM[loser]+" เปิดโดนระเบิด":why==="timeout"?"เวลาของ "+NM[loser]+" หมด":"เปิดช่องปลอดภัยครบแล้ว ใครเหลือเวลามากกว่าชนะ");
  var a=stat(0),b=stat(1);
  var title=mode==="bot"?(w===0?"คุณชนะ!":"บอทชนะ"):NM[w]+" ชนะ!";
  cd.innerHTML='<h2 style="color:var(--p'+w+')">'+title+'</h2><p>'+msg+'</p>'+
  '<table><tr><th></th><th class="a">'+NM[0]+'</th><th class="b">'+NM[1]+'</th></tr>'+
  '<tr><td>ช่องที่เปิดได้</td><td>'+claimed[0]+'</td><td>'+claimed[1]+'</td></tr>'+
  '<tr><td>ตาเร็วสุด (วิ)</td><td>'+a[0]+'</td><td>'+b[0]+'</td></tr>'+
  '<tr><td>ตาช้าสุด (วิ)</td><td>'+a[1]+'</td><td>'+b[1]+'</td></tr>'+
  '<tr><td>เฉลี่ยต่อตา (วิ)</td><td>'+a[2]+'</td><td>'+b[2]+'</td></tr>'+
  '<tr><td>เวลาที่เหลือ</td><td>'+fmt(t[0])+'</td><td>'+fmt(t[1])+'</td></tr></table>'+
  '<button class="nb" id="again" type="button">เล่นอีกรอบ</button><button class="nb gh" id="home" type="button">กลับเมนู</button>';
  ov.className="ov";$("again").onclick=start;$("home").onclick=main;
}
function start(){
  if(ranked&&!pre)return match();pre=false;
  clearTimeout(botT);cancelAnimationFrame(raf);
  NM=mode==="bot"?[pname||"คุณ","บอท "+LV[lv]]:mode==="solo"?[pname||(daily?"ภารกิจรายวัน":"ซ้อมมือ"),"-"]:[pname||"ผู้เล่น 1","ผู้เล่น 2"];
  $("n0").textContent=NM[0];$("n1").textContent=NM[1];
  if(daily){mode="solo";sz=1}
  if(ranked){mode="bot";sz=1}
  R=SZ[sz].r;C=SZ[sz].c;M=SZ[sz].m;T0=ranked?60000:tsel*1000;bd.style.gridTemplateColumns="repeat("+C+",1fr)";bd.style.setProperty("--fs",SZ[sz].f+"px");
  build();turn=mode==="solo"?0:(Math.random()<0.5?0:1);t=[T0,T0];over=true;first=true;claimed=[0,0];turns=[[],[]];last=-1;hl=[3,3];hk=-1;ls=-1;if(daily)dailyInit();
  $("i0").textContent="-";$("i1").textContent="-";
  $("k0").textContent=$("k1").textContent=fmt(T0);
  $("p1").style.display=mode==="solo"?"none":"";sT=performance.now();
  ov.className="ov h";$("hud").style.display="none";$("rp").classList.remove("on");$("wr").style.visibility="visible";$("wr").classList.toggle("fr",mode==="friend");ui();document.body.className="";$("p0").classList.remove("on");$("p1").classList.remove("on");$("bn").textContent="";pick(function(){ui();go5(function(){over=false;sT=performance.now();ts=performance.now();loop();if(mode==="bot"&&turn===1)botTurn()})});
}
function main(){
  over=true;clearTimeout(botT);cancelAnimationFrame(raf);clearInterval(cdT);clearTimeout(pkT);$("cdn").style.display="none";$("ep").style.display="none";
  cd.innerHTML='<h1>Duel Sweeper</h1><p>ไมน์สวีปเปอร์ 1 ต่อ 1 ผลัดกันเปิดทีละช่อง<br>เปิดโดนระเบิดหรือเวลาหมดก่อน = แพ้</p>'+
  '<button class="nb" id="mr" type="button">เริ่มเกม<small>โหมดแรงค์ สะสมถ้วย</small></button>'+
  '<button class="nb" id="mf" type="button">เล่นกับเพื่อน<small>สองคนบนเครื่องเดียว</small></button>'+
  '<button class="nb pk" id="mb" type="button">เล่นกับบอท<small>เลือกได้ 5 ระดับ</small></button>'+
  '<button class="nb gn" id="ms" type="button">ซ้อมมือ<small>เล่นคนเดียว ไม่มีบอท ไม่จำกัดเวลา</small></button>'+
  '<button class="nb" id="md" type="button">ภารกิจรายวัน<small>กระดานเดียวกันทั้งวัน เทียบเวลากับเพื่อน</small></button>'+
  '<button class="nb gh" id="st2" type="button">สถิติ</button>';
  ov.className="ov m";$("wr").style.visibility="hidden";document.body.className="";$("hud").style.display="flex";$("rp").classList.remove("on");$("mb").onclick=levels;$("mf").onclick=function(){mode="friend";sizes()};$("ms").onclick=function(){mode="solo";sizes()};fp=0;daily=false;ranked=false;
  $("md").onclick=function(){daily=true;mode="solo";start()};$("st2").onclick=stats;
  pfCard();$("mr").onclick=function(){ranked=true;mode="bot";if(!pf)pfScreen(true);else match()};
}
function sizes(){
  var h='<h2 style="color:var(--p0)">เลือกขนาดแมพ</h2>';
  if(mode!=="solo"){h+='<p>เวลาต่อคน (วินาที)</p><div class="chips">';[15,30,45,60,90,120].forEach(function(s){h+='<button class="chip'+(s===tsel?" on":"")+'" data-t="'+s+'" type="button">'+s+'</button>'});h+='</div><p>โหมดเวลา</p><div class="chips"><button class="chip'+(!bon?" on":"")+'" data-b="0" type="button">ปกติ</button><button class="chip'+(bon?" on":"")+'" data-b="1" type="button">โบนัสเวลา</button></div>'}
  for(var i=0;i<3;i++)h+='<button class="nb'+(i===2?" pk":"")+'" data-s="'+i+'" type="button">'+SZ[i].n+'<small>'+SZ[i].c+'×'+SZ[i].r+' ช่อง · ระเบิด '+SZ[i].m+' ลูก</small></button>';
  h+='<button class="nb gh" id="bk" type="button">กลับ</button>';
  cd.innerHTML=h;
  $("hud").style.display="none";var bs=cd.querySelectorAll("[data-s]");
  for(var j=0;j<bs.length;j++)bs[j].onclick=function(){sz=+this.getAttribute("data-s");start()};
  var cs=cd.querySelectorAll("[data-t]");
  for(var q=0;q<cs.length;q++)cs[q].onclick=function(){tsel=+this.getAttribute("data-t");for(var z=0;z<cs.length;z++)cs[z].classList.toggle("on",cs[z]===this)};
  var bc=cd.querySelectorAll("[data-b]");
  for(var y=0;y<bc.length;y++)bc[y].onclick=function(){bon=this.getAttribute("data-b")==="1";for(var x=0;x<bc.length;x++)bc[x].classList.toggle("on",bc[x]===this)};
  $("bk").onclick=main;
}
function levels(){
  var h='<h2 style="color:var(--p0)">เลือกระดับบอท</h2><p>ระดับสูงคิดเร็วและเดาแม่นขึ้น</p>';
  for(var i=0;i<5;i++)h+='<button class="nb'+(i>2?" pk":"")+'" data-l="'+i+'" type="button">'+(i+1)+'. '+LV[i]+'</button>';
  h+='<button class="nb gh" id="bk" type="button">กลับ</button>';
  cd.innerHTML=h;
  $("hud").style.display="none";var bs=cd.querySelectorAll("[data-l]");
  for(var j=0;j<bs.length;j++)bs[j].onclick=function(){lv=+this.getAttribute("data-l");mode="bot";sizes()};
  $("bk").onclick=main;
}
$("fl").onclick=function(){flagOn=!flagOn;this.classList.toggle("on",flagOn)};
$("mn").onclick=main;
var epP=0;
function eps(k){var ep=$("ep"),r=$("p"+k).getBoundingClientRect();epP=k;ep.style.display="flex";var h=ep.offsetHeight;ep.style.top=(k===1?r.bottom+6:Math.max(8,r.top-h-6))+"px"}
function sendE(em){$("ep").style.display="none";var r=$("p"+epP).getBoundingClientRect(),s=document.createElement("span");s.className="fe";s.textContent=em;s.style.left=(r.right-70)+"px";s.style.top=(r.top+r.height/2-20)+"px";s.style.setProperty("--dy",(r.top<window.innerHeight/3?110:-110)+"px");document.body.appendChild(s);setTimeout(function(){s.remove()},1700);beep(720,0.06);if(navigator.vibrate)navigator.vibrate(12)}
var ebs=document.querySelectorAll(".eb");
for(var ei=0;ei<ebs.length;ei++)ebs[ei].onclick=function(){var k=+this.getAttribute("data-p"),ep=$("ep");if(ep.style.display==="flex"&&epP===k)ep.style.display="none";else eps(k)};
var eos=$("ep").querySelectorAll("button");
for(var ej=0;ej<eos.length;ej++)eos[ej].onclick=function(){sendE(this.textContent)};
document.addEventListener("click",function(e){if(!(e.target.closest&&e.target.closest(".eb,#ep")))$("ep").style.display="none"});
$("hli").onclick=function(){pfScreen()};
(function(){
var cv=$("sky"),cx=cv.getContext("2d"),W=0,H=0,S=[],N=70,CL=["#fff","#fff","#bfe6ff","#ffd0ea"];
var rm=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function rs(s,init){s.r=0.5+Math.random()*1.9;s.v=6+Math.random()*90;s.a=0.3+Math.random()*0.6;s.c=CL[Math.floor(Math.random()*CL.length)];s.x=Math.random()*W;s.y=init?Math.random()*H:H+4}
function rz(){var d=window.devicePixelRatio||1;W=window.innerWidth;H=window.innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
rz();window.addEventListener("resize",rz);
for(var i=0;i<N;i++){var s={};rs(s,true);S.push(s)}
var lt=performance.now();
function fr(now){
  var dt=Math.min((now-lt)/1000,0.1);lt=now;cx.clearRect(0,0,W,H);
  for(var i=0;i<N;i++){var s=S[i];if(!rm)s.y-=s.v*dt;if(s.y<-4)rs(s,false);cx.globalAlpha=s.a;cx.fillStyle=s.c;cx.beginPath();cx.arc(s.x,s.y,s.r,0,6.283);cx.fill()}
  requestAnimationFrame(fr);
}
requestAnimationFrame(fr);
})();
(function(){
var th="dark",TH=/[\u0e00-\u0e7f]/;
var EN={"โหมดแรงค์ สะสมถ้วย":"Ranked. Earn trophies","กำลังหาคู่แข่ง...":"Finding an opponent...","เล่นกับเพื่อน":"Play with a friend","สร้างโปรไฟล์":"Create profile","ใส่ชื่อของคุณ":"Enter your name","พบคู่แข่ง":"Opponent found","เตรียมตัว":"Get ready","สนามฝึกหัด":"Training Arena","สนามเหล็ก":"Iron Arena","สนามทอง":"Gold Arena","สนามเพชร":"Diamond Arena","สนามตำนาน":"Legend Arena","โปรไฟล์":"Profile","ใครเริ่มก่อน?":"Who goes first?","ตาแรกปลอดภัยเสมอ เปิดได้เลย!":"First move is always safe. Open any cell!","ตาแรกปลอดภัยเสมอ":"First move is always safe","ได้เริ่มก่อน!":"goes first!","ล็อกอิน":"Log in","ภารกิจวันนี้ เปิดให้ครบ ระวังระเบิด":"Daily: clear every safe cell","กระดานเดียวกันทั้งวัน เทียบเวลากับเพื่อน":"Same board for everyone today. Compare times with friends","ซ้อมมือที่เร็วที่สุด (วินาที)":"Fastest practice clear (seconds)","ภารกิจวันนี้":"Today's daily","ภารกิจรายวัน":"Daily challenge","โหมดเวลา":"Time mode","โบนัสเวลา":"Time bonus","ไมน์สวีปเปอร์ 1 ต่อ 1 ผลัดกันเปิดทีละช่อง":"1v1 minesweeper. Take turns opening one cell.","เปิดโดนระเบิดหรือเวลาหมดก่อน = แพ้":"Hit a mine or run out of time and you lose","ไม่มีช่องที่แน่ใจ ช่องนี้เสี่ยงน้อยสุด":"No sure move. This is the safest guess","ช่องนี้ปลอดภัยแน่นอน":"This cell is definitely safe","เล่นคนเดียว ไม่มีบอท ไม่จำกัดเวลา":"Solo, no bot, no time limit","ซ้อมมือ เปิดให้ครบ ระวังระเบิด":"Practice: clear every safe cell","ระดับสูงคิดเร็วและเดาแม่นขึ้น":"Higher levels think faster and guess better","เปิดช่องปลอดภัยครบแล้ว ใครเหลือเวลามากกว่าชนะ":"All safe cells opened. More time left wins","เปิดช่องปลอดภัยครบแล้ว":"All safe cells opened","ตาของคุณ! เปิดช่องเลย":"Your turn! Open a cell","เวลาต่อคน (วินาที)":"Time per player (seconds)","เลือกได้ 5 ระดับ":"5 levels to choose from","สองคนบนเครื่องเดียว":"Two players, one device","เฉลี่ยต่อตา (วิ)":"Average turn (s)","ตาเร็วสุด (วิ)":"Fastest turn (s)","ตาช้าสุด (วิ)":"Slowest turn (s)","ช่องที่เปิดได้":"Cells opened","เคลียร์ครบแล้ว!":"Cleared all cells!","บอทกำลังคิด...":"Bot is thinking...","เปิดโดนระเบิด":"hit a mine","เวลาที่เหลือ":"Time left","เลือกระดับบอท":"Choose bot level","เลือกขนาดแมพ":"Choose map size","! เปิดช่องเลย":"! Open a cell","ช่อง · ระเบิด":"cells · mines","ตาผู้เล่น":"Turn: Player","ตาล่าสุด":"Last turn","เวลาของ ":""," หมด":" ran out of time","เล่นกับบอท":"Play vs bot","ซ้อมมือ":"Practice","เล่นอีกรอบ":"Play again","กลับเมนู":"Back to menu","ดูกระดาน":"View board","ผลการแข่ง":"Results","เริ่มเกม":"Start game","ใช้เวลา":"Time","วินาที":"s","เปิดได้":"opened","เปิดแล้ว":"Opened","คุณชนะ!":"You win!","บอทชนะ":"Bot wins","ผู้เล่น":"Player"," ชนะ!":" wins!","ปานกลาง":"Medium","มือใหม่":"Beginner","เซียน":"Master","เก่ง":"Hard","ง่าย":"Easy","เล็ก":"Small","กลาง":"Medium","ใหญ่":"Large","ระเบิด":"Mines","กลับ":"Back","เมนู":"Menu","ช่อง":"cells","ลูก":"","คุณ":"You","บอท":"Bot","วิ":"s","สถิติ":"Stats","ชนะ":"Wins","แพ้":"Losses","ปกติ":"Normal","บันทึก":"Save","ถ้วย":"trophies"};
function tx(s){for(var k in EN)if(s.indexOf(k)>-1)s=s.split(k).join(EN[k]);return s}
function trn(n){
  var p=n.parentNode;if(p&&p.nodeName==="SCRIPT")return;
  var v=n.nodeValue;
  if(n._en!==undefined&&v===n._en){
    var want=lang==="en"?tx(n._th):n._th;
    if(want!==v){n.nodeValue=want;n._en=want}
    return;
  }
  if(!TH.test(v))return;
  n._th=v;
  var w=lang==="en"?tx(v):v;
  n._en=w;
  if(w!==v)n.nodeValue=w;
}
function trAll(){var w=document.createTreeWalker(document.body,4,null,false),n;while((n=w.nextNode()))trn(n)}
try{var pr=JSON.parse(localStorage.getItem("ds_pref")||"{}");if(pr.th)th=pr.th;if(pr.lg)lang=pr.lg;if(pr.sn===false)snOn=false}catch(e){}
function save(){try{localStorage.setItem("ds_pref",JSON.stringify({th:th,lg:lang,sn:snOn}))}catch(e){}}
var SP='<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>';
var ON=SP+'<path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
var OFF=SP+'<path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function ap(){
  var r=document.documentElement;r.setAttribute("data-theme",th);r.lang=lang;
  $("hlg").textContent=lang==="th"?"EN":"ไทย";
  $("hsn").innerHTML=snOn?ON:OFF;
  trAll();
}
$("hth").onclick=function(){th=th==="dark"?"light":"dark";save();ap()};
$("hlg").onclick=function(){lang=lang==="th"?"en":"th";save();ap()};
$("hsn").onclick=function(){snOn=!snOn;save();ap();beep(600,0.06)};
pf=ldP();pname=pf?pf.n:"";
$("ht").onclick=hint;
$("vb").onclick=function(){ov.className="ov h";$("rp").classList.add("on")};
$("rp").onclick=function(){$("rp").classList.remove("on");ov.className="ov nd"};
new MutationObserver(function(){trAll()}).observe(document.body,{childList:true,subtree:true,characterData:true});
ap();
})();
build();main();
})();
