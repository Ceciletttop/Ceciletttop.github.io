(()=>{'use strict';const projects=window.PORTFOLIO_PROJECTS,orbit=document.querySelector('#orbit'),grid=document.querySelector('#work-grid'),dialog=document.querySelector('#project-dialog'),content=document.querySelector('#project-content'),label=document.querySelector('#hover-label');let category='all';const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const match={all:()=>true,...Object.fromEntries(window.SITE_CONTENT.categories.map(c=>[c.id,p=>(p.categoryIds||[]).includes(c.id)]))};document.querySelector('.category-list').innerHTML='<button data-category="all" aria-pressed="true">All work</button>'+window.SITE_CONTENT.categories.map(c=>`<button data-category="${escape(c.id)}" aria-pressed="false">${escape(c.name)}</button>`).join('');
let onscreen=true;function updatePause(){orbit.classList.toggle('is-paused',document.hidden||dialog.open||!onscreen);}function syncOrbit(){const parent=orbit.getAnimations().find(a=>a.animationName==='orbit-turn');if(parent)orbit.querySelectorAll('.orbit-card img').forEach(card=>card.getAnimations().forEach(a=>{if(a.animationName==='orbit-image-upright')a.currentTime=parent.currentTime;}));updatePause();}
new IntersectionObserver(entries=>{onscreen=entries[0].isIntersecting;updatePause();},{threshold:.05}).observe(document.querySelector('.orbit-stage'));new MutationObserver(updatePause).observe(dialog,{attributes:true,attributeFilter:['open']});document.addEventListener('visibilitychange',updatePause);
// Keep the gallery sequence independent of the hero carousel and image loading.
const galleryOrder=[
  'project-12711447-c315-48a4-adc4-6ce369f1be04', // Kai
  'motion', // CHARACTERS IN MOTION
  'project-ba4f54cb-a2e7-49ca-b3f9-d92eda81a697', // Blair
  'fox', // The Fox Chronicles
  'project-df56e185-b4bc-471e-a042-9a0e230aaae5', // Kai & Blair
  'project-2776ce3b-4fbc-4cd0-af1e-e61650d73eb8', // 《Blue Queen》MV
  'identity', // A STUDY OF IDENTITY
  'mirrora', // 《Four Become One》MV
  'project-e9949695-968b-42aa-93f6-7528f93147ad', // MyOwn
  'project-1b1c7374-b5d5-4917-8758-e2c0e0153773', // Putiputi
  'project-58738355-2f76-4fb9-b33a-ded4240570f0', // 20.8 Café goodtimes
  'project-1f4e9b47-3b10-4f51-aada-7e7d7a2d6f71', // Commercial Poster
  'project-db84b59e-b79c-4173-ac3f-a33333ae2f89', // Movie Girl
  'project-a907862e-f77f-46f1-8b7f-89163c5384d9', // Studio Ghibli
  'project-0bc043de-ef99-4788-b23a-7b4ab829db57', // New Products
  'planet', // BEYOND THE KNOWN
];
const ranks=new Map(galleryOrder.map((id,i)=>[id,i]));
const rank=p=>ranks.get(p.id)??galleryOrder.length;
const galleryProjects=[...projects].sort((a,b)=>rank(a)-rank(b));
function layoutGallery(){
  const cards=[...grid.querySelectorAll('.work-card')],style=getComputedStyle(grid);
  const width=grid.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight),gap=parseFloat(style.columnGap)||14;
  if(width<=0)return;
  const columns=Number(style.getPropertyValue('--work-columns'))||5;
  const cardWidth=(width-gap*(columns-1))/columns;
  const heights=Array(columns).fill(0);
  cards.forEach(card=>card.style.setProperty('--card-width',cardWidth+'px'));
  let tailColumn=null;
  cards.forEach((card,index)=>{
    const shortest=Math.min(...heights);
    // Start an incomplete final row at the left once the columns are nearly level.
    const firstRowFull=index===columns && cards.length<2*columns;
    const nearlyLevel=Math.max(...heights)-shortest<=cardWidth*0.2;
    if(tailColumn===null && cards.length-index<columns && (firstRowFull || nearlyLevel)){
      tailColumn=0;
    }
    const column=tailColumn===null?heights.findIndex(height=>height<=shortest+2):tailColumn++;
    card.style.left=(parseFloat(style.paddingLeft)+column*(cardWidth+gap))+'px';
    card.style.top=(parseFloat(style.paddingTop)+heights[column])+'px';
    heights[column]+=card.getBoundingClientRect().height+gap;
  });
  grid.style.height=(Math.max(0,...heights)-(cards.length?gap:0)+parseFloat(style.paddingTop)+parseFloat(style.paddingBottom))+'px';
}new ResizeObserver(layoutGallery).observe(grid);
document.fonts.ready.then(layoutGallery);
grid.addEventListener('load',event=>{
  const img=event.target,card=img.closest?.('.work-card');
  if(card&&img.naturalWidth&&img.naturalHeight){card.style.setProperty('--image-ratio',img.naturalWidth/img.naturalHeight);layoutGallery();}
},true);
function bindProjectButtons(scope){scope.querySelectorAll('[data-project]').forEach(button=>{const p=projects.find(p=>p.id===button.dataset.project);button.addEventListener('click',()=>openProject(p));if(button.classList.contains('orbit-card')){button.addEventListener('mouseenter',()=>{label.textContent=p.en;});button.addEventListener('mouseleave',()=>{label.textContent='';});button.addEventListener('focus',()=>{label.textContent=p.en;});button.addEventListener('blur',()=>{label.textContent='';});}});}
function renderOrbit(){const ring=window.SITE_CONTENT.selected.map(id=>projects.find(p=>p.id===id)).filter(Boolean);orbit.innerHTML=ring.map((p,i)=>{const angle=(-100+i*360/ring.length)*Math.PI/180;return `<button class="orbit-card" data-project="${p.id}" style="--x:calc(var(--radius-x) * ${Math.cos(angle).toFixed(5)});--y:calc(var(--radius-y) * ${Math.sin(angle).toFixed(5)});--angle:${-10+i*360/ring.length}deg" aria-label="查看作品：${escape(p.en)}"><img src="${escape(p.orbitCover||p.coverThumb||p.cover)}" alt="${escape(p.title)}" decoding="async"></button>`}).join('');bindProjectButtons(orbit);syncOrbit();}
function render(){const list=galleryProjects.filter(match[category]);grid.innerHTML=list.map(p=>{const image=p.images.find(i=>i.src===p.cover),ratio=image?image.width/image.height:1;return `<button class="work-card" data-project="${p.id}" style="--image-ratio:${ratio}" aria-label="查看作品：${escape(p.en)}"><span class="work-image"><img src="${p.cover}" alt="${escape(p.title)}" loading="lazy" ${image?`width="${image.width}" height="${image.height}"`:''}></span><span class="project-arrow" aria-hidden="true">↗</span><span class="work-caption"><strong${p.en.startsWith('《') ? ' class="work-title-book-mark"' : ''}>${escape(p.en)}</strong><small>${escape(p.title)}</small></span></button>`;}).join('');bindProjectButtons(grid);layoutGallery();}
function openProject(p){lastProjectButton=document.activeElement;content.innerHTML=`<iframe class="detail-frame" src="detail.html#project/${p.id}" title="${escape(p.en)} — 作品详情"></iframe>`;dialog.showModal();dialog.querySelector('iframe').focus();}window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===dialog.querySelector('iframe')?.contentWindow&&e.data?.type==='cecile-close-detail')dialog.close();});dialog.addEventListener('close',()=>{content.replaceChildren();lastProjectButton?.focus();});let lastProjectButton;dialog.addEventListener('cancel',()=>setMenu(false));
document.querySelectorAll('[data-category]').forEach(button=>button.addEventListener('click',()=>{category=button.dataset.category;document.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));render();}));
const toggle=document.querySelector('#menu-toggle'),menu=document.querySelector('#main-menu');function setMenu(open){menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.querySelector('span:last-child').textContent=open?'Close':'Menu';}toggle.addEventListener('click',()=>setMenu(menu.hidden));menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));document.addEventListener('pointerdown',e=>{if(!e.target.closest('.menu-group'))setMenu(false);});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){setMenu(false);toggle.focus();}});
let scheduled=false;function progress(){const max=document.documentElement.scrollHeight-innerHeight,value=max>0?Math.round(scrollY/max*100):0;document.querySelector('.scroll-progress').textContent=value+'%';scheduled=false;}window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(progress);}},{passive:true});window.addEventListener('resize',progress);renderOrbit();render();progress();})();
