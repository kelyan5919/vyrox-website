// Progressive enhancement: no content is hidden unless the observer is available.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(!reduced.matches && 'IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('in-view');io.unobserve(entry.target)}}},{threshold:.08});
 document.querySelectorAll('.section > h2,.section > .eyebrow,.features article,.plans article,.how-grid article,.release > div,details').forEach(el=>{el.classList.add('reveal');io.observe(el)});
}
const orbit=document.querySelector('.orbit-art');
if(orbit){const stars=document.createElement('div');stars.className='stars';stars.setAttribute('aria-hidden','true');for(let i=0;i<24;i++){let s=document.createElement('i');s.className='star star-'+(i%8);stars.append(s)}orbit.prepend(stars);}
if(!reduced.matches && 'IntersectionObserver' in window && orbit){const io=new IntersectionObserver(([e])=>orbit.classList.toggle('offscreen',!e.isIntersecting));io.observe(orbit);}

// Marquee: pause/play and stop animation outside the viewport.
const ticker=document.querySelector('.vx-ticker');
if(ticker){
 const control=ticker.querySelector('.vx-ticker-toggle');
 const sync=()=>{const paused=ticker.classList.contains('is-paused'), en=document.documentElement.lang==='en';control.setAttribute('aria-pressed',String(paused));control.setAttribute('aria-label',en?(paused?'Resume scrolling':'Pause scrolling'):(paused?'Reprendre le défilement':'Mettre le défilement en pause'));control.firstElementChild.textContent=paused?'▶':'Ⅱ';};
 control.hidden=false;control.addEventListener('click',()=>{ticker.classList.toggle('is-paused');sync();});
 document.querySelector('#language')?.addEventListener('click',sync);
 if('IntersectionObserver' in window){const obs=new IntersectionObserver(([e])=>ticker.classList.toggle('offscreen',!e.isIntersecting));obs.observe(ticker);}
 sync();
}

// Pause decorative loops when the tab is not visible.
const syncVisibility=()=>document.documentElement.classList.toggle('vx-motion-paused',document.hidden);
document.addEventListener('visibilitychange',syncVisibility);
syncVisibility();
