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
// Only use derivatives for known covers. Newly published covers keep their own URL.
const thumbnails=new Map([
  ['mirrora-04.webp','mirrora-04'],
  ['planet-11.webp','planet-11'],
  ['768184e97c60eba3e7fa8c7115c2c46c5ae2c0d68084176eb653be3490a70960.png','768184e97c60'],
  ['motion-10.webp','motion-10'],
  ['identity-02.webp','identity-02'],
  ['e5861e07df363cc25df362463d201b844f1f6880b541d0daf55b9d28e55ffd17.jpg','e5861e07df36'],
  ['2ab80dabb3d2b304991cd83a0a7873f1e0eda769fc767b9fdbe59b2553ceebfe.jpg','2ab80dabb3d2'],
  ['b0a9ae8b048639b6fe584bf415e04498b09e74261fd12a01d23d2ae2497ea6de.jpg','b0a9ae8b0486'],
  ['95b6edb4a46c4b9886901bab03b9ca5e20c9655520e09df382fd6e911b47f366.jpg','95b6edb4a46c'],
  ['bef151f32d782c4f095560ecd3ac497fa1ae6c45aaadfbe103611f8de4a3473b.jpg','bef151f32d78'],
  ['9fd02292cf41e335e5d5574bc62974d9e4908a5867e87b6b3b0d5dcf23ca8bd2.jpg','9fd02292cf41'],
  ['636296709163beca4fde5469ea7af2e4b90410476eeef7093cc6033bb4655d43.jpg','636296709163'],
  ['b3d30152070c6efbb9a5bf9a22ad70e62ddac4c48e514ceeeb01597f9a50a22e.jpg','b3d30152070c'],
  ['ec2eca2719c6a31fc0e726921c478599099ca69c7d3d68b5cb27cbc3d2d4d442.jpg','ec2eca2719c6'],
  ['7364cba97cce7f2ccb4f928966f680cab4432aebc82c503aa34b95e37739c141.jpg','7364cba97cce'],
  ['f31238bdca44ab35b0513e3b8b4c29e918ff8b1e12c4cb589cde5d7586f4c561.png','f31238bdca44'],
]);
function previewURL(p,width){
  const key=thumbnails.get(p.cover.split('/').pop());
  if(!key || (width===960 && key==='motion-10'))return p.cover;
  return '/assets/gallery-v1/'+key+'-'+width+'.webp';
}
const covers=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue;
    const img=entry.target;
    covers.unobserve(img);
    const p=projects.find(item=>item.id===img.closest('.work-card')?.dataset.project);
    if(!p)continue;
    const small=previewURL(p,480);
    if(small!==p.cover){
      img.sizes='(max-width:400px) 100vw, (max-width:740px) 50vw, (max-width:1100px) 25vw, 20vw';
      img.srcset=small+' 480w, '+previewURL(p,960)+(p.id==='motion'?' 1920w':' 960w');
    }
    img.src=small;
  }
},{rootMargin:'400px 0px'});
function fallback(event){
  const img=event.target;
  if(!img.currentSrc?.includes('/assets/gallery-v1/'))return;
  const p=projects.find(item=>item.id===img.closest('[data-project]')?.dataset.project);
  if(p){img.removeAttribute('srcset');img.src=p.cover;}
}
grid.addEventListener('error',fallback,true);
orbit.addEventListener('error',fallback,true);
function renderOrbit(){const ring=window.SITE_CONTENT.selected.map(id=>projects.find(p=>p.id===id)).filter(Boolean);orbit.innerHTML=ring.map((p,i)=>{const angle=(-100+i*360/ring.length)*Math.PI/180;return `<button class="orbit-card" data-project="${p.id}" style="--x:calc(var(--radius-x) * ${Math.cos(angle).toFixed(5)});--y:calc(var(--radius-y) * ${Math.sin(angle).toFixed(5)});--angle:${-10+i*360/ring.length}deg" aria-label="查看作品：${escape(p.en)}"><img src="${escape(p.orbitCover||(previewURL(p,480)!==p.cover?previewURL(p,480):p.coverThumb||p.cover))}" alt="${escape(p.title)}" decoding="async"></button>`}).join('');bindProjectButtons(orbit);syncOrbit();}
function render(){covers.disconnect();const list=galleryProjects.filter(match[category]);grid.innerHTML=list.map(p=>{const image=p.images.find(i=>i.src===p.cover),ratio=image?image.width/image.height:1;return `<button class="work-card" data-project="${p.id}" style="--image-ratio:${ratio}" aria-label="查看作品：${escape(p.en)}"><span class="work-image"><img decoding="async" fetchpriority="low" alt="${escape(p.title)}" loading="lazy" ${image?`width="${image.width}" height="${image.height}"`:''}></span><span class="project-arrow" aria-hidden="true">↗</span><span class="work-caption"><strong${p.en.startsWith('《') ? ' class="work-title-book-mark"' : ''}>${escape(p.en)}</strong><small>${escape(p.title)}</small></span></button>`;}).join('');bindProjectButtons(grid);layoutGallery();grid.querySelectorAll('.work-image img').forEach(img=>covers.observe(img));}
const detailURL='detail.html?v=video-button-1';
function prepareDetails(){
  if(dialog.open||content.firstChild||document.hidden||navigator.connection?.saveData)return;
  const frame=document.createElement('iframe');
  frame.className='detail-frame';
  frame.title='作品详情';
  frame.src=detailURL+'#standby';
  content.append(frame);
}
window.addEventListener('load',()=>{
  if(window.requestIdleCallback)requestIdleCallback(prepareDetails,{timeout:2500});
  else setTimeout(prepareDetails,500);
},{once:true});
function openProject(p){
  lastProjectButton=document.activeElement;
  const ready=content.querySelector('iframe');
  const frame=ready||document.createElement('iframe');
  frame.className='detail-frame';
  frame.title=p.en+' — 作品详情';
  const hash='#project/'+p.id;
  if(ready && frame.contentDocument?.documentElement.dataset.standby){
    frame.contentWindow.location.replace(new URL(hash,frame.src).href);
  }else frame.src=detailURL+hash;
  if(!ready)content.append(frame);
  dialog.showModal();
  frame.focus();
}
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===dialog.querySelector('iframe')?.contentWindow&&e.data?.type==='cecile-close-detail')dialog.close();});dialog.addEventListener('close',()=>{content.replaceChildren();lastProjectButton?.focus();});let lastProjectButton;dialog.addEventListener('cancel',()=>setMenu(false));
document.querySelectorAll('[data-category]').forEach(button=>button.addEventListener('click',()=>{category=button.dataset.category;document.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));render();}));
const toggle=document.querySelector('#menu-toggle'),menu=document.querySelector('#main-menu');function setMenu(open){menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.querySelector('span:last-child').textContent=open?'Close':'Menu';}toggle.addEventListener('click',()=>setMenu(menu.hidden));menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));document.addEventListener('pointerdown',e=>{if(!e.target.closest('.menu-group'))setMenu(false);});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){setMenu(false);toggle.focus();}});
let scheduled=false;function progress(){const max=document.documentElement.scrollHeight-innerHeight,value=max>0?Math.round(scrollY/max*100):0;document.querySelector('.scroll-progress').textContent=value+'%';scheduled=false;}window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(progress);}},{passive:true});window.addEventListener('resize',progress);renderOrbit();render();progress();})();
