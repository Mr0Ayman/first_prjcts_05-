(()=>{
  const d=document,r=d.documentElement;
  const T={
    logo:900,
    nameDelay:400,name:800,
    frameDelay:1200,frame:900,
    textDelay:2100,text:500,
    revealDelay:3500,reveal:1500,
    zoom:4600,logoFade:700,
    linesDelay:4400,line:1100,lineStagger:140,
    tagline:900,taglineDelay:520,
    actions:900,actionsDelay:760,
    scroll:600,scrollDelay:1100,
    skip:600,skipDelay:600,
    headerDelay:5700,header:800,
    end:7500
  };
  if(!r.classList.contains('intro-active'))return;
  const h=d.querySelector('.hero--home-reveal'),b=h?.querySelector('.home-hero-intro'),c=h?.querySelector('.home-hero-intro__cadre'),w=h?.querySelector('.hero-bg-wrapper'),i=h?.querySelector('.hero-bg-img'),f=h?.querySelector('.home-hero-reveal-frame');
  if(!h||!b||!c||!w||!i){r.classList.remove('intro-active');return;}
  const a=[],out='cubic-bezier(.22,1,.36,1)',io='cubic-bezier(.76,0,.24,1)';let done=false;
  const play=(e,k,duration,delay=0,easing=out)=>e&&a.push(e.animate(k,{duration,delay,easing,fill:'both'}));
  const remove=()=>{r.classList.remove('intro-active');h.classList.remove('hero--home-reveal');h.querySelectorAll('.home-hero-intro,.home-hero-reveal-frame,.home-intro-skip').forEach(e=>e.remove());h.querySelectorAll('[class*="home-"]').forEach(e=>e.className=e.className.replace(/(?:^|\s)home-[\w-]+/g,'').trim());try{sessionStorage.setItem('intro_seen','1')}catch{}d.removeEventListener('pointerdown',skip,true);d.removeEventListener('keydown',key,true)};
  const finish=skip=>{if(done)return;done=true;if(skip)a.forEach(x=>x.cancel());remove()};
  const skip=()=>finish(true),key=e=>{if(e.key==='Escape'||e.key==='Enter')finish(true)};
  d.addEventListener('pointerdown',skip,true);d.addEventListener('keydown',key,true);
  play(b.querySelector('img'),[{opacity:0,transform:'scale(.86)'},{opacity:1,transform:'scale(1)'}],T.logo);
  play(b.querySelector('strong'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],T.name,T.nameDelay);
  play(c,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],T.frame,T.frameDelay,io);
  play(c.querySelector('span'),[{opacity:0},{opacity:1}],T.text,T.textDelay);
  setTimeout(()=>{if(done)return;c.style.borderColor='transparent';const x=h.getBoundingClientRect(),y=c.getBoundingClientRect(),top=y.top-x.top,right=x.right-y.right,bottom=x.bottom-y.bottom,left=y.left-x.left,clip=`inset(${top}px ${right}px ${bottom}px ${left}px)`;
    if(f){const full={left:0,top:0,width:`${x.width}px`,height:`${x.height}px`};Object.assign(f.style,{left:`${left}px`,top:`${top}px`,width:`${y.width}px`,height:`${y.height}px`});play(f,[{left:`${left}px`,top:`${top}px`,width:`${y.width}px`,height:`${y.height}px`,opacity:1},{...full,opacity:1,offset:.85},{...full,opacity:0}],T.reveal,0,io)}
    play(w,[{clipPath:clip},{clipPath:'inset(0)'}],T.reveal,0,io);play(i,[{transform:'scale(1.3)'},{transform:'scale(1)'}],T.zoom);play(b,[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-14px)'}],T.logoFade)
  },T.revealDelay);
  setTimeout(()=>{if(done)return;h.querySelectorAll('.home-hero-line').forEach((e,n)=>play(e,[{opacity:0,transform:'translateY(120%)'},{opacity:1,transform:'translateY(0)'}],T.line,n*T.lineStagger));play(h.querySelector('.home-intro-tagline'),[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],T.tagline,T.taglineDelay);play(h.querySelector('.home-intro-actions'),[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],T.actions,T.actionsDelay);play(h.querySelector('.home-intro-scroll'),[{opacity:0},{opacity:1}],T.scroll,T.scrollDelay);play(h.querySelector('.home-intro-skip'),[{opacity:1},{opacity:0}],T.skip,T.skipDelay)},T.linesDelay);
  setTimeout(()=>{if(!done)d.querySelectorAll('.site-header,.top-bar').forEach(e=>play(e,[{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'translateY(0)'}],T.header))},T.headerDelay);
  setTimeout(()=>finish(false),T.end);
})();
