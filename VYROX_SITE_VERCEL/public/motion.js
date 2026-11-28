// Progressive enhancement: no content is hidden unless the observer is available.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(!reduced.matches && 'IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('in-view');io.unobserve(entry.target)}}},{threshold:.08});
 document.querySelectorAll('.section > h2,.section > .eyebrow,.features article,.plans article,.release > div,details').forEach(el=>{el.classList.add('reveal');io.observe(el)});
}
const orbit=document.querySelector('.orbit-art');
if(orbit){const stars=document.createElement('div');stars.className='stars';stars.setAttribute('aria-hidden','true');for(let i=0;i<24;i++){let s=document.createElement('i');s.className='star star-'+(i%8);stars.append(s)}orbit.prepend(stars);}
if(!reduced.matches && 'IntersectionObserver' in window && orbit){const io=new IntersectionObserver(([e])=>orbit.classList.toggle('offscreen',!e.isIntersecting));io.observe(orbit);}
