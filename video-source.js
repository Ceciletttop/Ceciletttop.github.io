/* Prefer seekable MP4 renditions. Retain verified source parts for fallback and new uploads. */
(()=>{
 'use strict';
 const records=new Map(),active=new Set();
 async function load(src){
  const response=await fetch(src);if(!response.ok)throw new Error('视频清单加载失败');
  const manifest=await response.json();
  if(manifest.version!==1||!['video/mp4','video/webm','video/quicktime'].includes(manifest.type)||!Array.isArray(manifest.parts)||manifest.parts.length>20||manifest.size>100000000)throw new Error('视频清单无效');
  const chunks=[];let size=0,next=0;
  const controller=new AbortController();
  for(const part of manifest.parts){
   if(!/^\/assets\/uploads\/[a-f0-9]{64}\.part-\d+\.bin$/.test(part.path))throw new Error('视频分段地址无效');
   if(!Number.isSafeInteger(part.size)||part.size<0)throw new Error('视频分段大小无效');
   size+=part.size;
  }
  if(size!==manifest.size)throw new Error('视频文件不完整');
  async function worker(){
   while(next<manifest.parts.length){
   const index=next++,part=manifest.parts[index];
   const res=await fetch(part.path,{signal:controller.signal});if(!res.ok)throw new Error('视频分段加载失败');
   const bytes=await res.arrayBuffer();if(bytes.byteLength!==part.size)throw new Error('视频分段不完整');
   chunks[index]=bytes;
   }
  }
  try{await Promise.all(Array.from({length:navigator.connection?.saveData?1:3},worker));}
  catch(error){controller.abort();throw error;}
  const blob=new Blob(chunks,{type:manifest.type});
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
  if(hash!==manifest.sha256)throw new Error('视频完整性检查失败');
  return blob;
 }
 const streams=new Map([
  ['/assets/uploads/f40d570169b82c0846cf915c54cb4e567d299f80041bf88eab441e98b7da06b3.video.json','f40d5'],
  ['/assets/uploads/0965c19e317d806e3bfa53a1645c4f15b980a1b4662a503659d4926c94421f31.video.json','0965c'],
  ['/assets/uploads/ddcbe9a9cd7cab18d9e42f50875924ca9462c1114991eded0fe5a1863d70c792.video.json','ddcbe'],
  ['/assets/uploads/a332b41aecb4786da8d219aebd457aafb8991c798c8df939322d54ae206c8ac8.video.json','a332b']
 ]);
 function playStream(video,key,shouldPlay,restore){
  const network=navigator.connection;
  const compact=matchMedia('(max-width: 740px)').matches || network?.saveData ||
    ['slow-2g','2g','3g'].includes(network?.effectiveType) || (network?.downlink>0 && network.downlink<5);
  const variants=compact?['-small','']:['','-small'];
  function select(){
   const suffix=variants.shift();
   if(suffix===undefined){restore();return;}
   video.addEventListener('error',select,{once:true});
   video.src='/assets/play-v1/'+key+suffix+'.mp4';
   if(shouldPlay())video.play().catch(()=>{});
  }
  select();
 }
 window.attachPortfolioVideo=(video,src,shouldPlay=()=>false)=>{
  if(video.dataset.mediaSource===src)return;
  video.dataset.mediaSource=src;
  if(!src.endsWith('.video.json')){video.src=src;return;}
  const key=streams.get(src);
  if(key){playStream(video,key,shouldPlay,()=>restoreSource(video,src,shouldPlay));return;}
  restoreSource(video,src,shouldPlay);
 };
 function restoreSource(video,src,shouldPlay){
  const entry={video,url:null,seen:video.isConnected};active.add(entry);
  video.setAttribute('aria-label','视频正在加载');
  const status=document.createElement('span');status.textContent='视频加载中…';status.style.cssText='position:absolute;left:12px;bottom:12px;z-index:3;padding:6px 10px;border-radius:4px;background:#000b;color:white;font-size:12px;pointer-events:none';video.parentElement?.append(status);entry.status=status;
  if(!records.has(src))records.set(src,load(src));
  const pending=records.get(src);
  pending.then(blob=>{if(!active.has(entry))return;entry.url=URL.createObjectURL(blob);video.src=entry.url;video.removeAttribute('aria-label');status.remove();if(shouldPlay())video.play().catch(()=>{});}).catch(()=>{if(active.has(entry)){status.textContent='视频加载失败，请刷新重试';video.setAttribute('aria-label','视频加载失败，请刷新重试');}}).finally(()=>{if(records.get(src)===pending)records.delete(src);});
 };
 new MutationObserver(()=>{for(const e of active){if(e.video.isConnected)e.seen=true;else if(e.seen){if(e.url)URL.revokeObjectURL(e.url);e.status.remove();active.delete(e);}}}).observe(document.documentElement,{childList:true,subtree:true});
})();
