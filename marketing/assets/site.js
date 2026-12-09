/* Eagle Eye marketing site: shared behaviour. Every module checks its element exists. */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NOT_FOUND = 21;
const col = r => r == null ? '#1e1e1e' : r <= 3 ? '#35C46A' : r <= 10 ? '#E8A33D' : r <= 20 ? '#C8181C' : '#2a2a2a';
const PAGE = window.EE_PAGE || {};

/* metric definitions, as the product's README defines them */
function metrics(pts){
  const S = pts.filter(p=>!p.off), F = S.filter(p=>p.rank<=20);
  const arp = F.length ? F.reduce((a,p)=>a+p.rank,0)/F.length : null;
  const atrp = S.length ? S.reduce((a,p)=>a+(p.rank<=20?p.rank:NOT_FOUND),0)/S.length : null;
  const lsov = S.length ? 100*F.filter(p=>p.rank<=3).length/S.length : 0;
  return {arp,atrp,lsov};
}
const fmt = v => v==null ? '-' : v.toFixed(1);
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const setSeed = s => { seed = Math.max(1, Math.floor(s) % 2147483646); };

/* chrome */
const nav=$('#nav');
addEventListener('scroll',()=>nav&&nav.classList.toggle('solid',scrollY>40),{passive:true});
const glow=$('#glow');
if(glow) addEventListener('pointermove',e=>{if(e.pointerType==='mouse')document.body.classList.add('ptr');glow.style.transform=`translate(${e.clientX-260}px,${e.clientY-260}px)`},{passive:true});
const io = new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.reveal').forEach(el=>io.observe(el));
const burger=$('#burger');
if(burger) burger.onclick=()=>{const o=document.body.classList.toggle('menu');burger.setAttribute('aria-expanded',o)};

const mq=$('#mq');
if(mq){const w=['Google Maps','Apple Maps','Campaigns','Schedules','Branded reports','Alerts','Ask the map','What if','Did it work?','Webhooks','Slack','API keys','MCP'];
  mq.innerHTML=[...w,...w].map(x=>`<span>${x}</span><span class="dot">●</span>`).join('');}

function tween(el,to,suf=''){
  if(to==null){el.textContent='-';el._v=null;return}
  const from=el._v??0, st=performance.now();
  const step=now=>{const p=Math.min(1,(now-st)/450), e=1-Math.pow(1-p,3), v=from+(to-from)*e; el.textContent=(suf==='%'?v.toFixed(0):v.toFixed(1))+suf; if(p<1)requestAnimationFrame(step)};
  el._v=to; requestAnimationFrame(step);
}

const loops=[];

/* ---------- HERO CITY ---------- */
const cv=$('#city');
if(cv){
  const cx=cv.getContext('2d');
  const C = Object.assign({seed:11, water:'e', keyword:'dentist near me', you:'Main St Smiles', hoods:null}, PAGE.hero||{});
  let W,H,roads=[],blocks=[],water=null,grid=[],biz,rival,t0=performance.now(),mouse=null,labels=[];
  const N=13, rivals=C.rivals||['Bright Smile Dental','Riverside Dental Co.','Northgate Family Dental','Lakeside Dentistry','Main St Dental Group','Downtown Dental Studio'];
  function build(){
    const DPR=Math.min(devicePixelRatio||1,2); W=cv.clientWidth; H=cv.clientHeight;
    cv.width=W*DPR; cv.height=H*DPR; cx.setTransform(DPR,0,0,DPR,0,0);
    setSeed(C.seed); roads=[]; blocks=[];
    const step=46;
    for(let x=-step;x<W+step;x+=step*(0.7+rnd()*0.8)) roads.push({x1:x+rnd()*20,y1:-20,x2:x+rnd()*40-20,y2:H+20,w:rnd()<.15?3:1});
    for(let y=-step;y<H+step;y+=step*(0.7+rnd()*0.8)) roads.push({x1:-20,y1:y+rnd()*20,x2:W+20,y2:y+rnd()*40-20,w:rnd()<.15?3:1});
    roads.push({x1:-40,y1:H*(.8+rnd()*.2),x2:W*.9,y2:-40,w:4}); roads.push({x1:W*rnd()*.3,y1:-30,x2:W+40,y2:H*(.5+rnd()*.3),w:4});
    for(let i=0;i<260;i++) blocks.push({x:rnd()*W,y:rnd()*H,w:8+rnd()*26,h:8+rnd()*26,a:.02+rnd()*.05});
    const mob=W<860;
    const cxp=mob?W*.5:W*.63, cyp=mob?H*.27:H*.52, span=mob?W*.84:Math.min(W*.46,H*.74), gap=span/(N-1);
    const L=cxp-span/2, R=cxp+span/2, T=cyp-span/2, B=cyp+span/2;
    // water: a band over the last ~2.5 columns on one side of the grid
    water = C.water==='e'?{x:R-gap*1.6,y:-20,w:W,h:H+40}:C.water==='w'?{x:-20,y:-20,w:L+gap*1.6+20,h:H+40}
          : C.water==='s'?{x:-20,y:B-gap*1.6,w:W+40,h:H}: C.water==='river'?{river:true,y:cyp+gap*2.5}:null;
    biz={x:cxp,y:cyp}; rival={x:cxp+gap*(rnd()<.5?4.2:-4.2),y:cyp+gap*(rnd()*4-2)};
    grid=[];
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      const x=L+i*gap, y=T+j*gap;
      const dB=Math.hypot(x-biz.x,y-biz.y)/gap, dR=Math.hypot(x-rival.x,y-rival.y)/gap;
      let r=Math.round(1+Math.pow(dB,1.3)*0.95+rnd()*1.8+Math.max(0,4.5-dR)*2.2);
      if(r>20) r=21;
      let off=false;
      if(water){ if(water.river) off=Math.abs(y-(water.y+Math.sin(x/90)*gap*.6))<gap*.45; else off=x>water.x&&x<water.x+water.w&&y>water.y&&y<water.y+water.h; }
      const a0=rnd()*Math.PI*2, r0=Math.max(W,H)*(.6+rnd()*.5);
      grid.push({x,y,rank:r,off,dist:Math.hypot(x-cxp,y-cyp),i,j,sx:cxp+Math.cos(a0)*r0,sy:cyp+Math.sin(a0)*r0,dl:rnd()*.5});
    }
    // neighbourhood labels in a ring
    labels=(C.hoods||[]).map((n,k,a)=>{const ang=-Math.PI/2+k*2*Math.PI/a.length; const rr=span*.36; return {n,x:cxp+Math.cos(ang)*rr,y:cyp+Math.sin(ang)*rr}});
    const pts=$('#hudPts'); if(pts) pts.dataset.total=grid.filter(g=>!g.off).length;
  }
  function draw(now){
    const tAll=Math.max(0,(now-t0)/1000), INTRO=RM?0:1.6, t=Math.max(0,tAll-INTRO), intro=RM?1:Math.min(1,tAll/INTRO);
    const ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),4);
    cx.fillStyle='#050505'; cx.fillRect(0,0,W,H);
    blocks.forEach(b=>{cx.fillStyle=`rgba(255,255,255,${b.a})`;cx.fillRect(b.x,b.y,b.w,b.h)});
    if(water){cx.fillStyle='rgba(40,80,130,.16)';
      if(water.river){cx.strokeStyle='rgba(60,110,170,.22)';cx.lineWidth=46;cx.beginPath();for(let x=-20;x<=W+20;x+=20){const y=water.y+Math.sin(x/90)*30;x<0?cx.moveTo(x,y):cx.lineTo(x,y)}cx.stroke()}
      else cx.fillRect(water.x,water.y,water.w,water.h);}
    roads.forEach(r=>{cx.strokeStyle=r.w>2?'rgba(255,255,255,.10)':'rgba(255,255,255,.045)';cx.lineWidth=r.w;cx.beginPath();cx.moveTo(r.x1,r.y1);cx.lineTo(r.x2,r.y2);cx.stroke()});
    const cxp=biz.x, cyp=biz.y, maxD=Math.max(...grid.map(g=>g.dist))+30;
    const sweepDur=6.5, cycle=sweepDur+3.5, ph=(t%cycle), prog=Math.min(1,ph/sweepDur), sweepR=prog*maxD;
    if(intro>=1&&prog<1){const grd=cx.createRadialGradient(cxp,cyp,0,cxp,cyp,sweepR+1);
      grd.addColorStop(0,'rgba(255,42,46,0)');grd.addColorStop(.85,'rgba(255,42,46,.04)');grd.addColorStop(1,'rgba(255,42,46,.2)');
      cx.fillStyle=grd;cx.beginPath();cx.arc(cxp,cyp,sweepR,0,7);cx.fill();
      cx.strokeStyle='rgba(255,42,46,.6)';cx.lineWidth=1.2;cx.beginPath();cx.arc(cxp,cyp,sweepR,0,7);cx.stroke();}
    if(intro>=1){cx.save();cx.translate(cxp,cyp);cx.rotate(t*1.8);
    const bg=cx.createLinearGradient(0,0,maxD,0);bg.addColorStop(0,'rgba(255,42,46,.35)');bg.addColorStop(1,'rgba(255,42,46,0)');
    cx.fillStyle=bg;cx.beginPath();cx.moveTo(0,0);cx.arc(0,0,maxD,-.12,0);cx.closePath();cx.fill();cx.restore();}
    const fade = ph>sweepDur+2.6 ? 1-(ph-sweepDur-2.6)/0.9 : 1;
    const gap=grid[1].x-grid[0].x, rad=Math.max(5,gap*.34);
    let hover=null; const found=[];
    grid.forEach(g=>{
      const e=ease((intro-g.dl*.6)/(1-.3)); const gx=g.sx+(g.x-g.sx)*e, gy=g.sy+(g.y-g.sy)*e;
      if(intro<1){cx.globalAlpha=e;cx.fillStyle='#3a3a3a';cx.beginPath();cx.arc(gx,gy,rad*.55,0,7);cx.fill();cx.globalAlpha=1;return;}
      const on=RM||g.dist<=sweepR; if(on) found.push(g);
      cx.globalAlpha=on?fade:.25;
      if(g.off){cx.strokeStyle='#33475C';cx.setLineDash([3,3]);cx.beginPath();cx.arc(g.x,g.y,rad*.7,0,7);cx.stroke();cx.setLineDash([]);cx.globalAlpha=1;return;}
      const c=on?col(g.rank):'#222';
      if(on&&g.rank<=3){cx.shadowColor=c;cx.shadowBlur=14}
      cx.fillStyle=c;cx.beginPath();cx.arc(g.x,g.y,rad,0,7);cx.fill();cx.shadowBlur=0;
      if(on&&rad>9){cx.fillStyle=g.rank<=10?'#0a0a0a':g.rank>20?'#777':'#fff';cx.font=`800 ${Math.round(rad*.85)}px Archivo`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(g.rank>20?'20+':g.rank,g.x,g.y+1)}
      cx.globalAlpha=1;
      if(mouse&&Math.hypot(mouse.x-g.x,mouse.y-g.y)<gap*.5) hover=g;
    });
    labels.forEach(l=>{cx.font='600 10px "IBM Plex Mono"';cx.textAlign='center';const w=cx.measureText(l.n.toUpperCase()).width+14;
      cx.fillStyle='rgba(0,0,0,.78)';cx.fillRect(l.x-w/2,l.y-rad-24,w,17);cx.fillStyle='#fff';cx.fillText(l.n.toUpperCase(),l.x,l.y-rad-15)});
    cx.fillStyle='#fff';cx.beginPath();cx.arc(biz.x,biz.y,5,0,7);cx.fill();
    cx.strokeStyle='#fff';cx.lineWidth=1.5;cx.strokeRect(biz.x-rad-5,biz.y-rad-5,(rad+5)*2,(rad+5)*2);
    const pr=$('#probe');
    if(pr&&hover&&!hover.off){
      cx.strokeStyle='rgba(255,255,255,.7)';cx.lineWidth=1;cx.setLineDash([4,4]);
      cx.beginPath();cx.moveTo(hover.x,0);cx.lineTo(hover.x,H);cx.moveTo(0,hover.y);cx.lineTo(W,hover.y);cx.stroke();cx.setLineDash([]);
      cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.arc(hover.x,hover.y,rad+6,0,7);cx.stroke();
      const r=hover.rank, list=[]; let k=0;
      for(let p=1;p<=4;p++) list.push(p===r?`<li class="you"><span>${p}</span>You: ${C.you}</li>`:`<li><span>${p}</span>${rivals[(hover.i*3+hover.j+k++)%rivals.length]}</li>`);
      pr.innerHTML=`<div class="h">Searching from here</div><div style="margin-bottom:8px;color:${col(r)}">You rank ${r>20?'20+ (not in the top 20)':'#'+r}</div><ol>${list.join('')}</ol>${r>4?`<div style="margin-top:6px">… you at #${r>20?'20+':r}</div>`:''}`;
      pr.style.left=Math.min(hover.x+22,W-240)+'px';pr.style.top=Math.min(hover.y+22,H-190)+'px';pr.classList.add('on');
    } else if(pr) pr.classList.remove('on');
    const m=metrics(found.map(g=>({rank:g.rank,off:g.off})));
    const hp=$('#hudPts'); if(hp){hp.textContent=`${found.filter(g=>!g.off).length} / ${hp.dataset.total}`;
      $('#hudL').textContent=m.lsov.toFixed(0)+'%';$('#hudA').textContent=fmt(m.arp);$('#hudT').textContent=fmt(m.atrp);$('#hudBar').style.width=(prog*100)+'%';}
  }
  cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mouse={x:e.clientX-r.left,y:e.clientY-r.top}});
  cv.addEventListener('pointerleave',()=>mouse=null);
  loops.push({build,draw});
}

/* ---------- METRICS LAB ---------- */
if($('#cells')){
  const CY=[1,3,7,15,21,'off'];
  const snap=r=>r>20?21:CY.reduce((a,c)=>typeof c==='number'&&Math.abs(c-r)<Math.abs(a-r)?c:a,1);
  const presets={
    real:()=>{setSeed(3);return Array.from({length:49},(_,k)=>snap(Math.round(1+Math.hypot(k%7-3,(k/7|0)-3)*2.4+rnd()*3)))},
    liar:()=>Array.from({length:49},(_,k)=>k===24||k===25?1:21),
    king:()=>Array.from({length:49},(_,k)=>Math.hypot(k%7-3,(k/7|0)-3)<3.2?1:3),
    lake:()=>{setSeed(5);return Array.from({length:49},(_,k)=>{const i=k%7,j=k/7|0;if(i>=5&&j>=1&&j<=5)return'off';return snap(Math.round(1+Math.hypot(i-3,j-3)*2.4+rnd()*3))})}
  };
  let lab=presets.real();
  function render(){
    const box=$('#cells'); box.innerHTML='';
    lab.forEach((v,k)=>{const b=document.createElement('button');b.className='cell';
      if(v==='off'){b.classList.add('off');b.textContent='off'} else {b.classList.add(v<=3?'c1':v<=10?'c2':v<=20?'c3':'c4');b.textContent=v>20?'20+':v}
      if(k===24)b.classList.add('center');
      b.setAttribute('aria-label',`Point ${k+1}: ${v==='off'?'switched off':v>20?'not in top 20':'rank '+v}`);
      b.onclick=()=>{lab[k]=CY[(CY.indexOf(v)+1)%CY.length];$$('#presets .chip').forEach(c=>c.classList.remove('on'));render()};
      box.appendChild(b)});
    const m=metrics(lab.map(v=>({rank:v==='off'?null:v,off:v==='off'})));
    tween($('#mL'),m.lsov,'%');tween($('#mA'),m.arp);tween($('#mT'),m.atrp);
    const liar=m.arp!=null&&m.atrp!=null&&m.atrp-m.arp>8;
    $('#mArpBox').classList.toggle('liar',liar);
    $('#verdict').textContent=m.arp==null?'Found nowhere: ARP has nothing to average, so it is empty, not zero.'
      :liar?`ARP says ${m.arp.toFixed(1)}. ATRP says ${m.atrp.toFixed(1)}. This business is invisible on most of the map.`:'';
  }
  $$('#presets .chip').forEach(c=>c.onclick=()=>{$$('#presets .chip').forEach(x=>x.classList.remove('on'));c.classList.add('on');lab=presets[c.dataset.p]();render()});
  render();
}

/* ---------- PROXIMITY SCATTER ---------- */
const sc=$('#sc');
if(sc){
  const sx=sc.getContext('2d'); let spts=[],target=.10,rhoV=.10;
  const build=()=>{const d=Math.min(devicePixelRatio||1,2);sc.width=sc.clientWidth*d;sc.height=sc.clientHeight*d;sx.setTransform(d,0,0,d,0,0);
    setSeed(21);spts=Array.from({length:20},(_,k)=>({pos:k+1,noise:rnd(),x:0,y:0}))};
  const draw=()=>{const w=sc.clientWidth,h=sc.clientHeight,pad=46;sx.clearRect(0,0,w,h);
    sx.strokeStyle='rgba(255,255,255,.07)';sx.lineWidth=1;
    for(let i=0;i<=4;i++){const y=pad+i*(h-pad*2)/4;sx.beginPath();sx.moveTo(pad,y);sx.lineTo(w-pad/2,y);sx.stroke()}
    sx.fillStyle='#666';sx.font='500 10px IBM Plex Mono';sx.textAlign='left';sx.fillText('#1',8,pad+3);sx.fillText('#20',8,h-pad+3);
    sx.textAlign='right';sx.fillText('FARTHER FROM THE SEARCHER →',w-pad/2,h-14);
    rhoV+=(target-rhoV)*.08;
    spts.forEach(s=>{const base=(s.pos-1)/19, dist=rhoV*base+(1-rhoV)*s.noise;
      const tx=pad+dist*(w-pad*2), ty=pad+(s.pos-1)/19*(h-pad*2); s.x+=(tx-s.x)*.12; s.y+=(ty-s.y)*.12;
      const you=s.pos===6; sx.fillStyle=you?'#FF2A2E':s.pos<=3?'#35C46A':'#bbb';
      if(you){sx.shadowColor='#FF2A2E';sx.shadowBlur=20}
      sx.beginPath();sx.arc(s.x,s.y,you?9:5.5,0,7);sx.fill();sx.shadowBlur=0;
      if(you){sx.fillStyle='#fff';sx.font='700 11px Archivo';sx.textAlign='left';sx.fillText('YOU',s.x+14,s.y+4)}});
    $('#rho').textContent=(Math.abs(rhoV-target)<.005?target:rhoV).toFixed(2)};
  $$('#kw button').forEach(b=>b.onclick=()=>{$$('#kw button').forEach(x=>x.classList.remove('on'));b.classList.add('on');target=b.dataset.k==='1'?.69:.10});
  loops.push({build,draw});
}

/* ---------- FEATURE ART ---------- */
$$('[data-ask]').forEach(async (qEl)=>{
  const aEl=qEl.nextElementSibling;
  const QA=PAGE.ask||[['where am I weakest?','The east side: 9 of 13 points there have you outside the top 10.'],['who beats me on the east side?','Riverside Dental Co. holds #1 on 7 of those points.'],['where am I in the top 3?','24 points, all in the centre and north of the grid.']];
  for(let qi=0;;qi++){const [q,a]=QA[qi%QA.length];qEl.textContent='';aEl.textContent='';
    for(const ch of q){qEl.textContent+=ch;await new Promise(r=>setTimeout(r,55))}
    await new Promise(r=>setTimeout(r,500));aEl.textContent='→ '+a;await new Promise(r=>setTimeout(r,2800))}
});
$$('[data-mini]').forEach(m=>{m.innerHTML='<i></i>'.repeat(81);let wf=0;const tick=()=>{wf^=1;setSeed(9);[...m.children].forEach((c,k)=>{const d=Math.hypot(k%9-4,(k/9|0)-4);let r=1+d*2.2+rnd()*2;if(wf)r=Math.max(1,r-3.5);c.style.background=col(Math.round(r>20?21:r))})};tick();setInterval(tick,1800)});
$$('[data-bars]').forEach(b=>{b.innerHTML='<i></i>'.repeat(6);const tick=()=>[...b.children].forEach((x,k)=>{x.className=k===2?'you':'';x.style.height=(15+Math.random()*80)+'%'});tick();setInterval(tick,1600)});
$$('.fcard').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')}));

/* horizontal pinned track */
const hw=$('#hwrap'), ht=$('#htrack');
function sizeH(){ if(!hw)return; if(innerWidth<=760){hw.style.height='auto';return} hw.style.height=(innerHeight+ht.scrollWidth-innerWidth)+'px'; }
function scrollH(){ if(!hw||innerWidth<=760)return; const r=hw.getBoundingClientRect(), extra=ht.scrollWidth-innerWidth;
  const p=Math.min(1,Math.max(0,-r.top/(hw.offsetHeight-innerHeight))); ht.style.transform=`translateX(${-p*extra}px)`;
  const n=ht.children.length; $('#fIdx').textContent=String(Math.min(n,1+Math.floor(p*n))).padStart(2,'0'); }
if(hw) addEventListener('scroll',scrollH,{passive:true});

/* ---------- BEFORE / AFTER ---------- */
const ba=$('#ba');
if(ba){
  const bb=$('#baBefore'), baf=$('#baAfter');
  const drawBA=()=>[bb,baf].forEach((c,idx)=>{
    const d=Math.min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;c.width=w*d;c.height=h*d;
    const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.fillStyle=idx?'#0b0b0b':'#070707';g.fillRect(0,0,w,h);
    g.strokeStyle='rgba(255,255,255,.04)';for(let x=0;x<w;x+=38){g.beginPath();g.moveTo(x,0);g.lineTo(x+40,h);g.stroke()}
    const n=11,gap=Math.min(w/(n+3),h/(n+1)),ox=w/2-(n-1)*gap/2,oy=h/2-(n-1)*gap/2;setSeed(4);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const dd=Math.hypot(i-5,j-5);let before=Math.round(2+dd*2.6+rnd()*4);before=before>20?21:before;
      const r2=rnd();let after=Math.round(before-(dd<4?5:2)+rnd()*3-1);
      if(before>20&&r2<.45)after=Math.round(12+rnd()*8);else if(before>20)after=21;
      if(before<=20&&r2>.93)after=21;after=Math.max(1,Math.min(21,after));
      const x=ox+i*gap,y=oy+j*gap,rad=gap*.36,r=idx?after:before;
      g.fillStyle=col(r);g.beginPath();g.arc(x,y,rad,0,7);g.fill();
      if(idx){let ring=null;if(before>20&&after<=20)ring='#fff';else if(before<=20&&after>20)ring='#FF2A2E';
        else if(before<=20&&after<=20){if(after<before)ring='#4AE08A';else if(after>before)ring='#FF2A2E'}
        if(ring){g.strokeStyle=ring;g.lineWidth=2;g.beginPath();g.arc(x,y,rad+4,0,7);g.stroke()}}
      if(rad>9){g.fillStyle=r<=10?'#0a0a0a':r>20?'#777':'#fff';g.font=`800 ${Math.round(rad*.8)}px Archivo`;g.textAlign='center';g.textBaseline='middle';g.fillText(r>20?'20+':r,x,y+1)}
    }});
  const setBA=p=>{p=Math.min(.98,Math.max(.02,p));baf.style.clipPath=`inset(0 0 0 ${p*100}%)`;$('#baH').style.left=(p*100)+'%'};
  let drag=false;
  ba.addEventListener('pointerdown',e=>{drag=true;ba.setPointerCapture(e.pointerId);setBA((e.clientX-ba.getBoundingClientRect().left)/ba.clientWidth)});
  ba.addEventListener('pointermove',e=>{if(drag)setBA((e.clientX-ba.getBoundingClientRect().left)/ba.clientWidth)});
  ba.addEventListener('pointerup',()=>drag=false);
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();const s=performance.now();const a=n=>{const p=(n-s)/1600;if(p<1&&!drag){setBA(.5+Math.sin(p*Math.PI*2)*.22);requestAnimationFrame(a)}};requestAnimationFrame(a)}},{threshold:.5}).observe(ba);
  loops.push({build:drawBA});
}

/* ---------- CREDITS ---------- */
const gc=$('#gc');
if(gc){
  let lakeOn=false;
  const render=()=>{const n=+$('#gs').value;gc.style.gridTemplateColumns=`repeat(${n},1fr)`;gc.innerHTML='';let off=0;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const el=document.createElement('i');
      if(lakeOn&&(i-(n-1)*.85)**2+(j-(n-1)*.25)**2<(n*.28)**2){el.className='off';off++}gc.appendChild(el)}
    $('#gsN').textContent=n*n-off;$('#gsL').textContent=`CREDITS · ${n}×${n} GRID${off?` · ${off} OVER WATER, NOT CHARGED`:''}`};
  $('#gs').oninput=render;
  const lk=$('#lake'),tl=()=>{lakeOn=!lakeOn;lk.classList.toggle('on',lakeOn);lk.setAttribute('aria-checked',lakeOn);render()};
  lk.onclick=tl;lk.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();tl()}};
  render();
}

/* ---------- RIVAL TAKEDOWN (what-if) ---------- */
const tk=$('#takedown');
if(tk){
  const n=11; setSeed(PAGE.seed||17);
  const rivalsT=[{n:'Riverside Dental Co.',c:[8,3]},{n:'Northgate Family Dental',c:[2,2]},{n:'Lakeside Dentistry',c:[7,8]}];
  // each point: ordered list of who ranks above you
  const pts=[];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const d=Math.hypot(i-5,j-5);let base=Math.max(1,Math.round(d*0.9+rnd()*1.6));
    const above=[];rivalsT.forEach((r,k)=>{if(Math.hypot(i-r.c[0],j-r.c[1])<3.4)above.push(k)});
    pts.push({base,above})}
  const gone=new Set();
  const rank=p=>{const r=p.base+p.above.filter(k=>!gone.has(k)).length*3;return r>20?21:Math.max(1,r)};
  const box=$('#tkGrid'); box.style.gridTemplateColumns=`repeat(${n},1fr)`;
  pts.forEach(()=>box.appendChild(document.createElement('i')));
  const draw=()=>{const ps=pts.map(p=>({rank:rank(p),off:false}));[...box.children].forEach((c,k)=>{const r=ps[k].rank;c.style.background=col(r);c.textContent=r>20?'':r});
    const m=metrics(ps);tween($('#tkL'),m.lsov,'%');tween($('#tkA'),m.atrp)};
  $('#tkRivals').innerHTML=rivalsT.map((r,k)=>`<button class="rival" data-k="${k}"><span>${r.n}</span><b>Take out</b></button>`).join('');
  $$('#tkRivals .rival').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;gone.has(k)?gone.delete(k):gone.add(k);b.classList.toggle('gone',gone.has(k));b.querySelector('b').textContent=gone.has(k)?'Bring back':'Take out';draw()});
  draw();
}

/* ---------- US MAP (locations index) ---------- */
const us=$('#usmap');
if(us&&PAGE.cities){
  // equirectangular over the lower 48
  const X=lng=>(lng+125)/(125-66)*100, Y=lat=>(49.5-lat)/(49.5-24)*100;
  us.innerHTML=PAGE.cities.map(c=>`<a class="pin" href="${c.slug}.html" style="left:${X(c.lng)}%;top:${Y(c.lat)}%"><i></i><span>${c.name}</span></a>`).join('');
}

/* ---------- ACCESS eagle parallax ---------- */
const eg=$('#eagle');
if(eg) addEventListener('scroll',()=>{const r=eg.parentElement.getBoundingClientRect();const p=1-Math.min(1,Math.max(0,r.top/innerHeight));eg.style.setProperty('--s',(.8+p*.35).toFixed(3))},{passive:true});

/* ---------- loop + resize ---------- */
function resize(){loops.forEach(l=>l.build&&l.build());sizeH();scrollH()}
addEventListener('resize',resize);
document.fonts.ready.then(resize); resize();
const draws=loops.filter(l=>l.draw);
if(draws.length){const frame=now=>{draws.forEach(l=>l.draw(now));requestAnimationFrame(frame)};requestAnimationFrame(frame)}
})();

/* ===== motion layer: headline reveal, race chart, magnetic buttons, progress bar ===== */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* scroll progress */
const bar=document.createElement('div'); bar.id='progress'; document.body.appendChild(bar);
addEventListener('scroll',()=>{const h=document.documentElement.scrollHeight-innerHeight; bar.style.transform=`scaleX(${h>0?scrollY/h:0})`},{passive:true});

/* headline lines slide up from behind a mask */
$$('h1, h2').forEach(h=>{
  if(h.closest('.facts-box')) return;
  if(h.dataset.split) return; h.dataset.split=1;
  const parts=h.innerHTML.split(/<br\s*\/?>/i);
  h.innerHTML=parts.map((p,i)=>`<span class="ln"><span class="li" style="--d:${i*90}ms">${p}</span></span>`).join('');
  h.classList.add('mask');
});
const hio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('lined');hio.unobserve(e.target)}}),{threshold:.2});
$$('h1.mask, h2.mask').forEach(h=>RM?h.classList.add('lined'):hio.observe(h));

/* magnetic buttons */
if(!RM && matchMedia('(hover:hover)').matches) $$('.btn').forEach(b=>{
  b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.28}px)`});
  b.addEventListener('pointerleave',()=>b.style.transform='');
});

/* RACE: who holds the map, scan by scan (illustrative) */
const race=$('#race');
if(race){
  const names=['Riverside Dental Co.','Northgate Family Dental','You','Lakeside Dentistry','Downtown Dental Studio'];
  // LSOV % per scan; "You" climbs after changes logged at scan 3
  const data=[[34,22,9,18,12],[35,21,11,18,13],[33,22,12,19,12],[31,20,17,18,12],[29,19,23,17,11],[27,18,29,16,11],[26,18,34,15,10],[24,17,39,15,10]];
  const rowH=58;
  race.style.height=(names.length*rowH)+'px';
  const rows=names.map(n=>{const el=document.createElement('div');el.className='rrow'+(n==='You'?' you':'');
    el.innerHTML=`<span class="rn">${n}</span><span class="rb"><i></i></span><b class="rv">0%</b>`;race.appendChild(el);return el});
  const scanEl=$('#raceScan'), noteEl=$('#raceNote');
  let k=0, timer=null;
  const step=()=>{const d=data[k], max=Math.max(...d);
    const order=d.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
    order.forEach((idx,pos)=>{const r=rows[idx];r.style.transform=`translateY(${pos*rowH}px)`;r.querySelector('i').style.width=(d[idx]/max*100)+'%';r.querySelector('.rv').textContent=d[idx]+'%';r.classList.toggle('lead',pos===0)});
    scanEl.textContent=String(k+1).padStart(2,'0');
    noteEl.textContent=k<3?'Before':k===3?'Photos + a run of reviews logged':order[0]===2?'You hold the most of the map':'Climbing';
    k=(k+1)%data.length; timer=setTimeout(step,k===0?3200:1300);
  };
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();step()}},{threshold:.3}).observe(race);
}

/* count-up numbers */
$$('[data-count]').forEach(el=>{const to=+el.dataset.count;new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();
  const st=performance.now();const f=n=>{const p=Math.min(1,(n-st)/1200);el.textContent=Math.round(to*(1-Math.pow(1-p,3))).toLocaleString();if(p<1)requestAnimationFrame(f)};RM?el.textContent=to:requestAnimationFrame(f)}).observe(el)});
})();

/* ===== carry the email from any audit form to the full audit page ===== */
(() => {
  const e = new URLSearchParams(location.search).get('email');
  const f = document.getElementById('af-email');
  if (e && f) { f.value = e; const n = document.querySelector('#auditFull input[name=business]'); if (n) n.focus({ preventScroll: true }); }
})();
