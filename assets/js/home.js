/* Home page behaviour. Depends on window.SiteI18n (inline, defined before this file). */

/* legacy deep links (#doa) redirect to the standalone case-study pages */
(function(){
  const pages=['doa','paymint','vita','swarmops','aidopolis','monster-dashboard','cartiva','edusphere','turkeyana-redesign'];
  const h=decodeURIComponent(location.hash.replace('#','')).toLowerCase();
  if(pages.includes(h))location.replace('/works/'+h);
})();

/* ---------------- mobile menu ---------------- */
(function(){
  const navLinks=document.getElementById('navLinks'),menuBtn=document.getElementById('menuBtn');
  if(!navLinks||!menuBtn)return;
  menuBtn.addEventListener('click',()=>navLinks.classList.toggle('show'));
  navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>navLinks.classList.remove('show')));
})();

/* ---------------- reveal on scroll ---------------- */
(function(){
  const els=document.querySelectorAll('.reveal:not(.in)');
  if(!('IntersectionObserver' in window)){els.forEach(el=>el.classList.add('in'));return;}
  const io=new IntersectionObserver(entries=>{
    entries.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}});
  },{threshold:.08,rootMargin:'0px 0px -6% 0px'});
  els.forEach(el=>io.observe(el));
})();

/* ---------------- counters ---------------- */
(function(){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced||!('IntersectionObserver' in window))return;
  function animateCount(el){
    const target=parseFloat(el.dataset.count),suffix=el.dataset.suffix||'';
    const dur=1400,start=performance.now();
    function tick(now){
      const p=Math.min((now-start)/dur,1),eased=1-Math.pow(1-p,4);
      el.textContent=Math.round(target*eased)+suffix;
      if(p<1)requestAnimationFrame(tick);else el.textContent=target+suffix;
    }
    requestAnimationFrame(tick);
  }
  const io=new IntersectionObserver(entries=>{
    entries.forEach(en=>{if(en.isIntersecting){animateCount(en.target);io.unobserve(en.target);}});
  },{threshold:.5});
  document.querySelectorAll('[data-count]').forEach(el=>io.observe(el));
})();

/* ---------------- contact form ---------------- */
async function handleSubmit(e){
  e.preventDefault();
  const btn=e.target.querySelector('button[type="submit"]');
  const name=document.getElementById('n').value.trim();
  const email=document.getElementById('e').value.trim();
  const msg=document.getElementById('m').value.trim();
  const eErr=document.getElementById('eErr'),eField=document.getElementById('e').closest('.field');
  const emailOk=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  if(!emailOk){
    eErr.textContent=SiteI18n.t("Please enter a valid email address (e.g. name@domain.com).");
    eErr.classList.add('show');eField.classList.add('invalid');
    document.getElementById('e').focus();
    return false;
  }
  eErr.classList.remove('show');eField.classList.remove('invalid');
  btn.disabled=true;btn.style.opacity=.7;
  try{
    const res=await fetch('https://api.web3forms.com/submit',{
      method:'POST',
      headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({
        access_key:'15f638d8-5084-468e-83bb-0779dac1c5b5',
        subject:SiteI18n.t("Portfolio enquiry — ")+name,
        from_name:name,
        name:name,email:email,message:msg
      })
    });
    const data=await res.json();
    if(data.success){showSuccess();e.target.reset();}
    else{alert(SiteI18n.t("Could not send. Please email me directly at vburakkeles@gmail.com"));}
  }catch(err){
    alert(SiteI18n.t("Network error — please try again, or email vburakkeles@gmail.com"));
  }finally{btn.disabled=false;btn.style.opacity=1;}
  return false;
}
window.handleSubmit=handleSubmit;
const successEl=document.getElementById('success');
const drainBar=document.getElementById('drainBar');
let successTimer;
function showSuccess(){
  successEl.classList.add('open');
  drainBar.style.animation='none';void drainBar.offsetWidth;
  drainBar.style.animation='drain 5s linear forwards';
  clearTimeout(successTimer);
  successTimer=setTimeout(hideSuccess,5000);
}
function hideSuccess(){successEl.classList.remove('open');}
document.getElementById('successBg').addEventListener('click',hideSuccess);

/* ---------------- lightbox (certificates + Xyroxia shots) ---------------- */
const lightbox=document.getElementById('lightbox');
const lbStage=document.getElementById('lbStage');
const expandIcon='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
let lbReturn=null;
document.querySelectorAll('.cert-shot').forEach(shot=>{
  const exp=document.createElement('span');
  exp.className='expand';exp.innerHTML=expandIcon;
  shot.appendChild(exp);
  shot.tabIndex=0;shot.setAttribute('role','button');shot.setAttribute('aria-label',SiteI18n.t("View certificate"));
  shot.addEventListener('click',()=>openLightbox(shot));
  shot.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openLightbox(shot);}});
});
function openLightbox(shot){
  const img=shot.querySelector('img');
  if(!img)return;
  const expanded=document.createElement('img');
  expanded.src=img.currentSrc||img.src;
  expanded.alt=img.alt||SiteI18n.t("Certificate");
  lbStage.replaceChildren(expanded);
  lbReturn=shot;
  lightbox.classList.add('open');lightbox.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
  document.getElementById('lbClose').focus({preventScroll:true});
}
function closeLightbox(){
  if(!lightbox.classList.contains('open'))return;
  lightbox.classList.remove('open');lightbox.setAttribute('aria-hidden','true');document.body.style.overflow='';
  if(lbReturn){lbReturn.focus({preventScroll:true});lbReturn=null;}
}
document.getElementById('lbClose').addEventListener('click',closeLightbox);
document.getElementById('lbBg').addEventListener('click',closeLightbox);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLightbox();});

/* ---------------- fan of screens ----------------
   The hero shows the home screen of every mobile case study as a fan of phones,
   three at a time. Each phone is a link to its case study. Its place in the fan
   is its data-pos: 0 front, 1 behind on the right (the next one), 2 behind on
   the left (the previous one), 3 out of sight (waiting behind the front one).

   Every 3 seconds the next phone comes to the front. The rotation waits while
   the fan is hovered or holds keyboard focus, while it is off screen or the tab
   is hidden, and it does not run at all when reduced motion is requested.

   By hand: a click on a phone at the back brings it forward (a click on the
   front one follows its link), a horizontal swipe turns the fan, and tabbing to
   a phone brings it forward. Any of these restarts the 3-second count. */
(function(){
  const fan=document.getElementById('fan');
  if(!fan)return;
  const phones=[...fan.querySelectorAll('.fan-phone')],count=phones.length;
  if(count<3)return;
  const calm=window.matchMedia('(prefers-reduced-motion: reduce)');
  const EVERY=3000;
  let front=0,timer=0,onScreen=false,busy=false,from=null,swiped=false;

  function show(i){
    front=i;
    phones.forEach((phone,k)=>{
      const rel=(k-i+count)%count;
      phone.dataset.pos=rel===0?0:rel===1?1:rel===count-1?2:3;
    });
  }
  function sync(){
    const run=onScreen&&!busy&&!document.hidden&&!calm.matches;
    if(run&&!timer)timer=setInterval(()=>show((front+1)%count),EVERY);
    else if(!run&&timer){clearInterval(timer);timer=0;}
  }
  function pick(i){
    show(i);
    if(timer){clearInterval(timer);timer=0;}
    sync();
  }
  const keyboardFocus=el=>{try{return el.matches(':focus-visible');}catch(e){return true;}};

  phones.forEach((phone,k)=>{
    phone.addEventListener('click',e=>{
      if(swiped){e.preventDefault();return;}          /* the click that ends a drag is not a choice */
      if(k!==front){e.preventDefault();pick(k);}
    });
    phone.addEventListener('focus',()=>{if(k!==front&&keyboardFocus(phone))pick(k);});
  });

  /* swipe: a mostly horizontal drag of 36px or more */
  fan.addEventListener('pointerdown',e=>{if(e.isPrimary)from={x:e.clientX,y:e.clientY};});
  fan.addEventListener('pointercancel',()=>{from=null;});
  fan.addEventListener('pointerup',e=>{
    if(!from)return;
    const dx=e.clientX-from.x,dy=e.clientY-from.y;
    from=null;
    if(Math.abs(dx)<36||Math.abs(dx)<Math.abs(dy)*1.2)return;
    swiped=true;setTimeout(()=>{swiped=false;},0);
    pick((front+(dx<0?1:-1)+count)%count);
  });

  fan.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){busy=true;sync();}});
  fan.addEventListener('pointerleave',()=>{busy=fan.contains(document.activeElement)&&keyboardFocus(document.activeElement);sync();});
  fan.addEventListener('focusin',e=>{if(keyboardFocus(e.target)){busy=true;sync();}});
  fan.addEventListener('focusout',()=>{busy=fan.matches(':hover');sync();});
  document.addEventListener('visibilitychange',sync);
  if(calm.addEventListener)calm.addEventListener('change',sync);
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{onScreen=entries[0].isIntersecting;sync();},{threshold:.3}).observe(fan);
  }else{onScreen=true;sync();}
})();

/* ---------- UX Map promo: lightweight preview of /uxmap (scoped, no globals) ---------- */
(function(){
  const stage=document.getElementById('uxmapStage'),svgEl=document.getElementById('uxmapSvg'),list=document.getElementById('uxmapList'),motionBtn=document.getElementById('uxmapMotion');
  if(!stage||!svgEl||!list||!motionBtn)return;
  /* Chapter data mirrors uxmap.html (ids, titles, term counts, colours, icons). The 108 articles stay on the map page. */
  const ICONS=['M-5-5H0V0H-5ZM2-5H7V0H2ZM-5 2H0V7H-5ZM2 2H7V7H2Z','M-6 0A6 6 0 0 1 4-4M4-7V-3H0M6 0A6 6 0 0 1-4 4M-4 7V3H0','M4 4L8 8M5-1A6 6 0 1 1-7-1 6 6 0 0 1 5-1Z','M0-7C-6-10-8-3-5 0-9 4-3 9 0 6M0-7C6-10 8-3 5 0 9 4 3 9 0 6ZM0-7V6M-5 0-2-1M5 0 2 2','M0-7V7M-7-4H7M-5-4-8 2H-2ZM5-4 2 2H8ZM-4 7H4','M-6-5H6M0-5V7M-3 7H3M-6-5V-2M6-5V-2','M-3-7H3V-1H-3ZM0-1V3M-6 3H6M-6 3V7M6 3V7M0 3V7','M0-7 7-3 0 1-7-3ZM-7 1 0 5 7 1M-7 5 0 9 7 5','M-6-7H6V7H-6ZM-2-3 3 0-2 3Z','M-8-6H5V4H-8ZM-4 4V7M-7 7H-1M3-2H8V8H3Z','M0-8 7-5V0C7 4 3 6 0 8-3 6-7 4-7 0V-5ZM-3 0-1 3 4-3','M0-8 2-2 8 0 2 2 0 8-2 2-8 0-2-2Z'];
  const COLORS=['#c8a0ec','#ada8f0','#85bde1','#d897b8','#e0b875','#b898ea','#80c8bc','#e5a595','#b69adb','#8fbcc9','#cead8f','#a9c395'];
  const CH=[
    ['b01','Core Disciplines & Approaches','Core Disciplines',12],
    ['b02','Design Process & Creative Thinking','Design Process',10],
    ['b03','User Research & Testing','User Research',16],
    ['b04','Cognition & Psychology','Cognition & Psychology',7],
    ['b05','Design Laws & Principles','Design Laws',11],
    ['b06','Color, Typography & Visual Layout','Color & Typography',10],
    ['b07','Information Architecture & Visualization','Information Architecture',8],
    ['b08','Design Styles & Trends','Styles & Trends',5],
    ['b09','Prototyping & Narrative','Prototyping & Narrative',9],
    ['b10','Responsive & Cross-Platform Design','Responsive Design',6],
    ['b11','Systems, Brand, Accessibility & Ethics','Systems & Accessibility',8],
    ['b12','Emerging Technologies','Emerging Tech',6]
  ].map((c,i)=>({id:c[0],titleEN:c[1],shortEN:c[2],title:SiteI18n.t(c[1]),short:SiteI18n.t(c[2]),n:c[3],color:COLORS[i],icon:ICONS[i],no:String(i+1).padStart(2,'0')}));
  const COLORS_LIGHT=["#8A4FC4","#5B55C9","#2877AD","#B8477F","#9A6A14","#7448C8","#1B8172","#BC543B","#7654B0","#35788B","#8E6234","#557B3C"],INK={dark:['#8F7DFF','#EEE9DE','#8C867A','#181715'],light:['#6A55F0','#17160F','#8C867A','#FBFAF7']};
  const MAP='/uxmap',NS='http://www.w3.org/2000/svg',reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const svg=(tag,attrs,parent)=>{const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);parent.appendChild(e);return e;};
  const state={compact:null,particles:[],lights:[],glow:null,raf:0,last:0,clock:0,visible:false,manual:false};

  function build(compact){
    state.compact=compact;svgEl.textContent='';
    const light=document.documentElement.getAttribute('data-theme')==='light',ink=INK[light?'light':'dark'];CH.forEach((c,i)=>{c.color=(light?COLORS_LIGHT:COLORS)[i];});state.particles=[];state.lights=[];
    stage.classList.toggle('is-compact',compact);list.hidden=!compact;list.textContent='';
    const W=compact?360:820,H=compact?360:530,cx=W/2,cy=compact?H/2:262;
    svgEl.setAttribute('viewBox',`0 0 ${W} ${H}`);
    const rx=compact?118:205,ry=compact?118:150,nodeR=11;
    const defs=svg('defs',{},svgEl);
    const grad=svg('radialGradient',{id:'uxmapCore'},defs);
    [['0%','.22'],['48%','.04'],['100%','0']].forEach(s=>svg('stop',{offset:s[0],'stop-color':ink[0],'stop-opacity':s[1]},grad));
    const edges=svg('g',{'aria-hidden':'true'},svgEl),core=svg('g',{'aria-hidden':'true',transform:`translate(${cx} ${cy})`},svgEl),lights=svg('g',{'aria-hidden':'true'},svgEl),nodes=svg('g',{},svgEl);
    state.glow=svg('circle',{r:compact?70:100,fill:'url(#uxmapCore)'},core);
    const pg=svg('g',{},core),scale=compact?.6:1;
    for(let i=0;i<64;i++){
      const el=svg('circle',{r:i%7===0?1.35:.7,fill:i%4===0?ink[1]:ink[2]},pg);
      state.particles.push({el,a:i*2.399963229728653,r:(12+Math.sqrt(i/64)*54)*scale,size:i%7===0?1.35:.7,phase:i*1.618,speed:(.12+(i%7)*.021)*(i%3===1?-1:1),alpha:.42+(i%5)*.09});
    }
    if(!compact){svg('text',{class:'um-title',y:1},core).textContent='UX / UI';svg('text',{class:'um-caption',y:21},core).textContent=SiteI18n.t("108 CONNECTED IDEAS");}
    else{svg('text',{class:'um-title',y:4,style:'font-size:11px'},core).textContent='UX / UI';}
    CH.forEach((c,i)=>{
      const a=-Math.PI/2+i*Math.PI/6,cos=Math.cos(a),sin=Math.sin(a);
      const nx=cx+rx*cos,ny=cy+ry*sin;
      svg('line',{class:'um-edge',x1:cx,y1:cy,x2:nx,y2:ny,stroke:c.color,opacity:light?.22:.14},edges);
      /* term satellites: one small dot per concept, fanned out beyond the chapter node */
      const dots=[];
      for(let k=0;k<c.n;k++){
        const t=c.n>1?k/(c.n-1)-.5:0,ang=a+t*(compact?.5:.62),d=(compact?26:38)+(k%3)*(compact?9:14);
        const dx=cx+(rx+d)*Math.cos(ang),dy=cy+(ry+d*.82)*Math.sin(ang);
        svg('line',{class:'um-edge',x1:nx,y1:ny,x2:dx,y2:dy,stroke:c.color,opacity:light?.42:.3},edges);
        svg('circle',{cx:dx,cy:dy,r:compact?1.6:2.2,fill:c.color,opacity:light?.9:.75},edges);dots.push([dx,dy]);
      }
      const mid=dots[Math.floor(dots.length/2)];
      state.lights.push({el:svg('circle',{r:1.7,fill:c.color,opacity:0},lights),x1:nx,y1:ny,x2:mid[0],y2:mid[1],i});
      const link=svg('a',{href:MAP+'#'+c.id,'aria-label':SiteI18n.choice(`Chapter ${i+1}: ${c.title}, ${c.n} terms — open on the UX Map`,`Bölüm ${i+1}: ${c.title}, ${c.n} kavram — UX Map üzerinde aç`)},nodes);
      svg('circle',{cx:nx,cy:ny,r:22,fill:'transparent'},link);
      svg('circle',{class:'um-ring',cx:nx,cy:ny,r:nodeR+5,stroke:c.color},link);
      svg('circle',{cx:nx,cy:ny,r:nodeR,fill:ink[3],stroke:c.color,'stroke-width':1},link);
      if(compact){svg('text',{class:'um-no',x:nx,y:ny+3},link).textContent=c.no;}
      else{
        svg('path',{d:c.icon,fill:'none',stroke:c.color,'stroke-width':1.1,'stroke-linecap':'round','stroke-linejoin':'round',transform:`translate(${nx} ${ny}) scale(.68)`},link);
        const lx=cx+(rx+(cos>.4||cos<-.4?84:70))*cos,ly=cy+(ry+78)*sin,anchor=cos>.4?'start':cos<-.4?'end':'middle';
        const words=(c.no+' '+c.short).split(' '),rows=[];let row='';
        words.forEach(w=>{if(row&&(row+' '+w).length>16){rows.push(row);row=w;}else row+=(row?' ':'')+w;});rows.push(row);
        /* keep the whole label block (name lines + count) on the outside of the ring: upper labels grow upward, side labels centre */
        const block=(rows.length-1)*14+15,ty=sin<-.4?ly-block:sin>.4?ly:ly-block/2;
        const name=svg('text',{class:'um-name',x:lx,y:ty,'text-anchor':anchor},link);
        rows.forEach((r,j)=>{const t=svg('tspan',{x:lx,dy:j?14:0},name);t.textContent=r;});
        svg('text',{class:'um-count',x:lx,y:ty+rows.length*14+1,'text-anchor':anchor},link).textContent=c.n+' '+SiteI18n.t('TERMS');
      }
      if(compact){
        const li=document.createElement('li'),al=document.createElement('a');al.href=MAP+'#'+c.id;al.style.setProperty('--c',c.color);
        al.setAttribute('aria-label',SiteI18n.choice(`Chapter ${i+1}: ${c.title}, ${c.n} terms — open on the UX Map`,`Bölüm ${i+1}: ${c.title}, ${c.n} kavram — UX Map üzerinde aç`));al.innerHTML=`<i aria-hidden="true"></i><small>${c.no}</small><span></span>`;al.lastElementChild.textContent=c.short;li.appendChild(al);list.appendChild(li);
      }
    });
    draw(0);
  }
  function draw(ms){
    const s=ms*.001,b=Math.sin(s*.85);
    state.glow.setAttribute('transform',`scale(${(1+.07*b).toFixed(4)})`);state.glow.setAttribute('opacity',(.84+.14*b).toFixed(3));
    for(const p of state.particles){
      const ang=p.a+s*p.speed,r=p.r*(1+.085*Math.sin(s*.85+p.phase));
      const x=Math.cos(ang)*r+Math.sin(s*.7+p.phase)*3,y=Math.sin(ang)*r+Math.cos(s*.6+p.phase)*3;
      const quiet=.2+.8*Math.max(0,Math.min(1,(Math.hypot(x/66,(y-5)/24)-.55)/.7));
      p.el.setAttribute('cx',x.toFixed(2));p.el.setAttribute('cy',y.toFixed(2));
      p.el.setAttribute('r',(p.size*(.92+.16*Math.sin(s*.9+p.phase))).toFixed(2));
      p.el.setAttribute('opacity',(p.alpha*(.78+.22*Math.sin(s*1.1+p.phase))*quiet).toFixed(3));
    }
    for(const l of state.lights){
      const v=(ms/(3300+l.i*131)+l.i*.157)%1;
      l.el.setAttribute('cx',(l.x1+(l.x2-l.x1)*v).toFixed(2));l.el.setAttribute('cy',(l.y1+(l.y2-l.y1)*v).toFixed(2));l.el.setAttribute('opacity',(Math.sin(v*Math.PI)*.6).toFixed(3));
    }
  }
  function running(){return state.visible&&!document.hidden&&!state.manual&&!reduced.matches;}
  function frame(t){
    state.raf=0;if(!running()){state.last=0;return;}
    if(state.last)state.clock+=Math.min(64,t-state.last);state.last=t;
    draw(state.clock);state.raf=requestAnimationFrame(frame);
  }
  function sync(){if(running()){if(!state.raf)state.raf=requestAnimationFrame(frame);}else if(state.raf){cancelAnimationFrame(state.raf);state.raf=0;state.last=0;}}
  motionBtn.addEventListener('click',()=>{state.manual=!state.manual;motionBtn.setAttribute('aria-pressed',String(!state.manual));
    const label=state.manual?SiteI18n.t("Play map motion"):SiteI18n.t("Pause map motion");motionBtn.setAttribute('aria-label',label);motionBtn.title=label;sync();});
  new IntersectionObserver(en=>{state.visible=en.some(e=>e.isIntersecting);sync();},{threshold:.15}).observe(stage);
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
  let width=0;const ro=new ResizeObserver(en=>{const w=en[0].contentRect.width;if(!w)return;const compact=w<520;if(compact!==state.compact){build(compact);sync();}width=w;});
  build(stage.getBoundingClientRect().width<520);ro.observe(stage);sync();
  document.addEventListener('site:themechange',()=>{build(state.compact);sync();});
  document.addEventListener('site:languagechange',()=>{
    CH.forEach(c=>{c.title=SiteI18n.t(c.titleEN);c.short=SiteI18n.t(c.shortEN);});
    build(stage.getBoundingClientRect().width<520);
    const label=SiteI18n.t(state.manual?'Play map motion':'Pause map motion');
    motionBtn.setAttribute('aria-label',label);motionBtn.title=label;sync();
  });
})();
