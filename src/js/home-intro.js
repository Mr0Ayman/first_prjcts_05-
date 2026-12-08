const T={
  immediate:0,
  logo:{delay:0,duration:900},
  name:{delay:400,duration:800},
  frame:{delay:1200,duration:900},
  cadreText:{delay:2100,duration:500},
  reveal:{delay:3500,duration:1500},
  photoZoom:{duration:4600},
  logoOut:{duration:700},
  revealFrameHold:.85,
  lines:{delay:4400,duration:1100,stagger:140},
  tagline:{delay:520,duration:900},
  actions:{delay:760,duration:900},
  scroll:{delay:1100,duration:600},
  skip:{delay:600,duration:600},
  header:{delay:5700,duration:800},
  end:7500
};
(()=>{
  const d=document,r=d.documentElement;
  if(!r.classList.contains('intro-active'))return;
  const h=d.querySelector('.hero--home-reveal'),b=h?.querySelector('.home-hero-intro'),c=h?.querySelector('.home-hero-intro__cadre'),w=h?.querySelector('.hero-bg-wrapper'),i=h?.querySelector('.hero-bg-img'),f=h?.querySelector('.home-hero-reveal-frame');
  if(!h||!b||!c||!w||!i){r.classList.remove('intro-active');return;}
  const a=[],out='cubic-bezier(.22,1,.36,1)',io='cubic-bezier(.76,0,.24,1)';let done=false;
  const play=(e,k,duration,delay=T.immediate,easing=out)=>e&&a.push(e.animate(k,{duration,delay,easing,fill:'both'}));
  const remove=()=>{r.classList.remove('intro-active');h.classList.remove('hero--home-reveal');h.querySelectorAll('.home-hero-intro,.home-hero-reveal-frame,.home-intro-skip').forEach(e=>e.remove());h.querySelectorAll('[class*="home-intro-"]').forEach(e=>e.className=e.className.replace(/(?:^|\s)home-intro-[\w-]+/g,'').trim());try{sessionStorage.setItem('intro_seen','1')}catch{}d.removeEventListener('pointerdown',skip,true);d.removeEventListener('keydown',key,true)};
  const finish=skip=>{if(done)return;done=true;if(skip)a.forEach(x=>x.cancel());remove()};
  const skip=()=>finish(true),key=e=>{if(e.key==='Escape'||e.key==='Enter')finish(true)};
  d.addEventListener('pointerdown',skip,true);d.addEventListener('keydown',key,true);
  play(b.querySelector('img'),[{opacity:0,transform:'scale(.86)'},{opacity:1,transform:'scale(1)'}],T.logo.duration,T.logo.delay);
  play(b.querySelector('strong'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],T.name.duration,T.name.delay);
  play(c,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],T.frame.duration,T.frame.delay,io);
  play(c.querySelector('span'),[{opacity:0},{opacity:1}],T.cadreText.duration,T.cadreText.delay);
  setTimeout(()=>{if(done)return;c.style.borderColor='transparent';const x=h.getBoundingClientRect(),y=c.getBoundingClientRect(),top=y.top-x.top,right=x.right-y.right,bottom=x.bottom-y.bottom,left=y.left-x.left,clip=`inset(${top}px ${right}px ${bottom}px ${left}px)`;
    if(f){const full={left:0,top:0,width:`${x.width}px`,height:`${x.height}px`};Object.assign(f.style,{left:`${left}px`,top:`${top}px`,width:`${y.width}px`,height:`${y.height}px`});play(f,[{left:`${left}px`,top:`${top}px`,width:`${y.width}px`,height:`${y.height}px`,opacity:1},{...full,opacity:1,offset:T.revealFrameHold},{...full,opacity:0}],T.reveal.duration,T.immediate,io)}
    play(w,[{clipPath:clip},{clipPath:'inset(0)'}],T.reveal.duration,T.immediate,io);play(i,[{transform:'scale(1.3)'},{transform:'scale(1)'}],T.photoZoom.duration);play(b,[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-14px)'}],T.logoOut.duration)
  },T.reveal.delay);
  setTimeout(()=>{if(done)return;h.querySelectorAll('.home-hero-line').forEach((e,n)=>play(e,[{opacity:0,transform:'translateY(120%)'},{opacity:1,transform:'translateY(0)'}],T.lines.duration,n*T.lines.stagger));play(h.querySelector('.home-intro-tagline'),[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],T.tagline.duration,T.tagline.delay);play(h.querySelector('.home-intro-actions'),[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],T.actions.duration,T.actions.delay);play(h.querySelector('.home-intro-scroll'),[{opacity:0},{opacity:1}],T.scroll.duration,T.scroll.delay);play(h.querySelector('.home-intro-skip'),[{opacity:1},{opacity:0}],T.skip.duration,T.skip.delay)},T.lines.delay);
  setTimeout(()=>{if(!done)d.querySelectorAll('.site-header,.top-bar').forEach(e=>play(e,[{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'translateY(0)'}],T.header.duration))},T.header.delay);
  setTimeout(()=>finish(false),T.end);
})();
