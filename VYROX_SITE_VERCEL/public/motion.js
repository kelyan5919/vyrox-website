// Progressive enhancement: no content is hidden unless the observer is available.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(!reduced.matches && 'IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('in-view');io.unobserve(entry.target)}}},{threshold:.08});
 document.querySelectorAll('.section > h2,.section > .eyebrow,.features article,.plans article,.how-grid article,.release > div,details').forEach(el=>{el.classList.add('reveal');io.observe(el)});
}
const orbit=document.querySelector('.orbit-art');
if(orbit){const stars=document.createElement('div');stars.className='stars';stars.setAttribute('aria-hidden','true');for(let i=0;i<24;i++){let s=document.createElement('i');s.className='star star-'+(i%8);stars.append(s)}orbit.prepend(stars);}
if(!reduced.matches && 'IntersectionObserver' in window && orbit){const io=new IntersectionObserver(([e])=>orbit.classList.toggle('offscreen',!e.isIntersecting));io.observe(orbit);}

// Navigation remains usable without JS. Collapse only on smaller screens.
const menu=document.querySelector('#island-menu'), nav=document.querySelector('#main-nav');
if(menu&&nav){
 const compact=matchMedia('(max-width: 1050px)');
 const close=()=>{menu.setAttribute('aria-expanded','false');nav.hidden=compact.matches};
 const layout=()=>{menu.hidden=!compact.matches;close()};
 menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.hidden=!open});
 nav.addEventListener('click',e=>{if(e.target.closest('a')&&compact.matches)close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&compact.matches){close();menu.focus()}});
 compact.addEventListener('change',layout);layout();
}
// Seamless ticker: two equal groups, each wider than its viewport.
const ticker=document.querySelector('.vx-ticker');
if(ticker){
 const control=ticker.querySelector('.vx-ticker-toggle'), win=ticker.querySelector('.vx-ticker-window');
 const track=ticker.querySelector('.vx-ticker-track'), group=track.firstElementChild, twin=track.lastElementChild;
 let manualPause=false, optedIn=false;
 const sync=()=>{const paused=manualPause||(reduced.matches&&!optedIn), en=document.documentElement.lang==='en';ticker.classList.toggle('is-paused',paused);ticker.classList.toggle('allow-motion',optedIn);control.setAttribute('aria-pressed',String(paused));control.setAttribute('aria-label',en?(paused?'Resume scrolling':'Pause scrolling'):(paused?'Activer le défilement':'Mettre le défilement en pause'));control.firstElementChild.textContent=paused?'▶':'Ⅱ';};
 const fit=()=>{const unit=group.firstElementChild;if(!unit)return;const w=unit.getBoundingClientRect().width;if(w<=0)return;const n=Math.max(2,Math.ceil(win.clientWidth/w)+1);while(group.children.length>n)group.lastElementChild.remove();while(group.children.length<n){const clone=unit.cloneNode(true);clone.setAttribute('aria-hidden','true');group.append(clone)}twin.replaceChildren(...Array.from(group.children,u=>u.cloneNode(true)));track.style.animationDuration=`${Math.max(14,group.getBoundingClientRect().width/83)}s`;};
 control.hidden=false;control.addEventListener('click',()=>{if(reduced.matches&&!optedIn){optedIn=true;manualPause=false}else manualPause=!manualPause;sync()});
 reduced.addEventListener('change',()=>{optedIn=false;manualPause=false;sync()});
 document.querySelector('#language')?.addEventListener('click',()=>{fit();sync()});
 if('ResizeObserver' in window)new ResizeObserver(fit).observe(win);
 if('IntersectionObserver' in window){const obs=new IntersectionObserver(([e])=>ticker.classList.toggle('offscreen',!e.isIntersecting));obs.observe(ticker);}
 document.fonts?.ready.then(fit);fit();sync();
}

// Pause decorative loops when the tab is not visible.
const syncVisibility=()=>document.documentElement.classList.toggle('vx-motion-paused',document.hidden);
document.addEventListener('visibilitychange',syncVisibility);
syncVisibility();
