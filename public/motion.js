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
// V27: independent ticker, left to right, equal repeated groups.
const ticker=document.querySelector('.vx27-marquee');
if(ticker){
 const win=ticker.querySelector('.vx27-window'), track=ticker.querySelector('.vx27-track');
 const [group,twin]=track.children; const button=ticker.querySelector('.vx27-toggle');
 let optedIn=false, paused=false;
 const sync=()=>{const stop=paused||(reduced.matches&&!optedIn);ticker.classList.toggle('vx27-paused',stop);ticker.classList.toggle('vx27-opted',optedIn);button.textContent=stop?'▶':'Ⅱ';button.setAttribute('aria-pressed',String(stop));button.setAttribute('aria-label',stop?'Activer le défilement':'Mettre le défilement en pause');};
 const fit=()=>{const unit=group.firstElementChild, w=unit.getBoundingClientRect().width;if(w<=0)return;const n=Math.max(2,Math.ceil(win.clientWidth/w)+1);while(group.children.length>n)group.lastElementChild.remove();while(group.children.length<n)group.append(unit.cloneNode(true));twin.replaceChildren(...Array.from(group.children,el=>el.cloneNode(true)));track.style.setProperty('--vx27-duration',`${group.getBoundingClientRect().width/85}s`);};
 button.hidden=false;button.addEventListener('click',()=>{if(reduced.matches&&!optedIn){optedIn=true;paused=false}else paused=!paused;sync()});
 reduced.addEventListener('change',()=>{optedIn=false;paused=false;sync()});
 if('ResizeObserver' in window)new ResizeObserver(fit).observe(win);
 document.fonts?.ready.then(fit);window.addEventListener('load',fit,{once:true});document.querySelector('#language')?.addEventListener('click',()=>setTimeout(fit,0));fit();sync();
}

// Pause decorative loops when the tab is not visible.
const syncVisibility=()=>document.documentElement.classList.toggle('vx-motion-paused',document.hidden);
document.addEventListener('visibilitychange',syncVisibility);
syncVisibility();
