(() => {
  'use strict';
  const site = window.CECILE;
  const { $, $$, t, find, icon, escape, mod, clamp, reduced } = site;
  const dialog = $('#viewer');
  const root = document.documentElement;
  const routeFor = (p, i) => '#project/' + p.slug + (i ? '/' + (i + 1) : '');
  const inView = selector => $(selector,dialog);
  const allInView = selector => $$(selector,dialog);
  const label = (el,zh,en) => el?.setAttribute('aria-label',t(zh,en));
  const focus = el => el?.focus({preventScroll:true});
  let project = null, pool = site.projects, index = 0, chapter = -1;
  let player = null, ribbon = null, stage = null, frame = null;
  let origin = null, locking = false;
  let railObserver, routeTimer, lastWrite = -Infinity;

  // Holding an arrow can advance dozens of frames per second. Keep the UI
  // immediate and coalesce address-bar writes so WebKit never loses the route.
  function syncAddress() {
    clearTimeout(routeTimer);
    const delay = lastWrite + 155 - performance.now();
    function write() {
      if (!dialog.open || !project || locking) return;
      const address = routeFor(project,index);
      if (location.hash === address) return;
      history.replaceState(history.state,'',address);
      lastWrite = performance.now();
    }
    if (delay > 0) routeTimer = setTimeout(write,delay);
    else write();
  }

  function centerRail(rail, target, instant = false) {
    if (!rail || !target || rail.clientWidth >= rail.scrollWidth) return;
    const left = rail.scrollLeft + target.getBoundingClientRect().left - rail.getBoundingClientRect().left
      - (rail.clientWidth - target.offsetWidth) / 2;
    rail.scrollTo({ left, behavior: reduced.matches || instant ? 'instant' : 'smooth' });
  }
  function watchSize(rail) {
    railObserver = new ResizeObserver(() => {
      centerRail(rail,$('[aria-current]',rail),true);
    });
    railObserver.observe(rail);
    railObserver.observe(stage);
  }
  function bar(center = '') {
    return `<header class="viewer-bar">
      <a class="brand" href="#home">
        <img class="face" alt="" src="assets/face.svg" width="46" height="46"><span>Cecile</span>
      </a>
      ${center}
      <div class="viewer-actions">
        <button type="button" class="language" data-language></button>
        <button type="button" class="viewer-close"><span>Close</span>${icon('close')}</button>
      </div>
    </header>`;
  }
  function translate() {
    if (!dialog.open) return;
    if (ribbon) {
      site.updateTheme();
      ribbon.translate();
      return;
    }
    const language = inView('[data-language]');
    language.textContent = t('EN','中');
    language.lang = t('en','zh-CN');
    label(language,'EN · View in English','中 · 切换到中文');
    label(inView('.brand'),'Cecile · 首页','Cecile · Home');
    label(inView('.viewer-close'),'Close · 关闭','Close');
    site.updateTheme();
    player?.refresh();
    inView('.reel-project > span').textContent = t('查看当前镜头的完整作品','Explore this project');
    label(inView('.cues'),'跳转到片段','Jump to a chapter');
    allInView('.cue').forEach((b,i) => {
      const {time,slug} = site.reel.chapters[i];
      b.title = site.time(time) + ' · ' + find(slug).name;
      b.setAttribute('aria-label', b.title);
    });
  }
  function changeProject(by) {
    if (!project || ribbon?.expanded || ribbon?.player?.isFull() || pool.length < 2) return;
    const next = pool[mod(pool.indexOf(project)+by,pool.length)];
    mount(next,0,false);
    syncAddress();
  }
  // The chronological chapters and the frames within them are separate.
  // Two projects contribute footage from more than one of their films.
  function shotAt(position) {
    const { chapters } = site.reel;
    let next = 0;
    while (next + 1 < chapters.length && chapters[next+1].time <= position) next++;
    const scene = chapters[next];
    const p = find(scene.slug);
    const mediaIndex = scene.cuts?.reduce((i,cut) => position >= cut.time ? cut.index : i, scene.index) ?? scene.index ?? 0;
    const destination = routeFor(p,mediaIndex);
    if (chapter === next && destination === shotAt.last) return;
    shotAt.last = destination;
    const link = inView('.scene-link');
    link.href = destination;
    link.innerHTML = escape(p.name) + icon('out');
    if (chapter === next) return;
    chapter = next;
    const cues = allInView('.cue');
    cues.forEach((el,i) => {
      if (i === chapter) el.setAttribute('aria-current','true');
      else el.removeAttribute('aria-current');
    });
    centerRail(inView('.cues'),cues[chapter]);
  }
  function cue(i) {
    if (project || !player) return;
    const scene = site.reel.chapters[mod(i,site.reel.chapters.length)];
    player.jump(scene.time,true);
    player.start();
  }
  function renderReel(autoplay) {
    // Pick a cut on entry. A rotation or fullscreen must never interrupt playback.
    const portrait = matchMedia('(max-aspect-ratio: 9/10)').matches;
    const reel = portrait ? {...site.reel,...site.reel.portrait} : site.reel;
    chapter = -1;
    dialog.innerHTML = `<div class="viewer-shell">
      ${bar(`<h2 id="viewer-title" tabindex="-1">Showreel <span>${site.year}</span></h2>`)}
      <div class="stage-window" style="--ratio:${reel.w/reel.h}"><div class="frame-view"></div></div>
      <div class="reel-nav">
        <div class="reel-project"><span></span><a class="scene-link" href="#work"></a></div>
        <div class="cues" role="group">${reel.chapters.map((scene,i) => {
          const media = find(scene.slug).media[scene.index || 0];
          return `<button type="button" class="cue" data-cue="${i}">
            <img src="${escape(media.key)}-thumb.webp" alt="" draggable="false">
          </button>`;
        }).join('')}</div>
      </div>
    </div>`;
    stage = inView('.stage-window');
    frame = inView('.frame-view');
    const start = history.state?.at || 0;
    shotAt(start);
    player = site.createPlayer(frame,reel,{autoplay,start,tick:shotAt});
    watchSize(inView('.cues'));
  }
  function dispose() {
    clearTimeout(routeTimer);
    railObserver?.disconnect();
    player?.destroy();
    ribbon?.destroy();
    stage = frame = ribbon = player = project = null;
    dialog.classList.remove('screening','project-view','ribbon-large');
  }
  function mount(p,initial = 0,autoplay = false) {
    dispose();
    document.dispatchEvent(new Event('edition:open'));
    root.classList.add('view-open');
    project = p;
    pool = history.state?.filtered && site.visibleProjects.includes(p) ? site.visibleProjects : site.projects;
    document.title = (p?.name || 'Showreel') + ' — Cecile';
    dialog.classList.toggle('screening',!p);
    if (p) {
      index = initial;
      ribbon = site.createRibbon(dialog,p,initial,i => {
        index = i;
        syncAddress();
      });
    } else renderReel(autoplay);
    if (!dialog.open) dialog.showModal();
    ribbon?.layout();
    translate();
    dialog.scrollTop = 0;
    focus(inView('#viewer-title'));
  }
  function leave(restore = false) {
    if (!root.classList.contains('view-open')) return;
    dispose();
    if (dialog.open) dialog.close();
    dialog.replaceChildren();
    root.classList.remove('view-open');
    document.title = site.staticPage;
    document.dispatchEvent(new Event('edition:close'));
    const mark = origin;
    origin = null;
    if (!restore || !mark?.link.isConnected || location.hash !== mark.hash) return;
    focus(mark.link);
    // A hash return can otherwise restart WebKit's smooth scroll to the heading.
    // Anchor the same card on screen, even after a language or width change.
    const restorePosition = () => {
      if (dialog.open || location.hash !== mark.hash) return;
      const top = mark.link.matches('.tile') && mark.link.getClientRects().length
        ? window.scrollY + mark.link.getBoundingClientRect().top - mark.relative * innerHeight
        : mark.y;
      window.scrollTo({ top, behavior:'instant' });
    };
    restorePosition();
    requestAnimationFrame(restorePosition);
  }
  function readRoute(hash) {
    if (hash === '#reel') return {p:null};
    const path = hash.match(/^#project\/([a-z0-9-]+)(?:\/(\d+))?$/);
    const p = path && (find(path[1]) || site.projects.find(item => item.legacyId === path[1]));
    if (!p) return null;
    const initial = clamp((Number(path[2]) || 1)-1,0,p.media.length-1);
    return {p,initial};
  }
  function route(autoplay = false) {
    locking = false;
    // Bookmarks from the previous portfolio use #selected and longer project IDs.
    if (location.hash === '#selected') {
      history.replaceState(history.state,'','#work');
      leave();
      $('#work').scrollIntoView({ behavior:'instant' });
      return;
    }
    const target = readRoute(location.hash);
    if (!target) { leave(true); return; }
    if (target.p) {
      const canonical = routeFor(target.p,target.initial);
      if (location.hash !== canonical) history.replaceState(history.state,'',canonical);
    }
    mount(target.p,target.initial,autoplay);
  }
  function close() {
    if (locking || !root.classList.contains('view-open')) return;
    if (dialog.open && ribbon?.expanded) { ribbon.restore(); return; }
    if (history.state?.edition) {
      locking = true;
      history.back();
    } else {
      const anchor = project ? '#work' : '#home';
      history.replaceState(null,'',anchor);
      leave();
      $(anchor).scrollIntoView({behavior:'instant'});
    }
  }
  function navigate(e) {
    if (e.defaultPrevented || e.button || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    if (dialog.open && link.matches('.viewer-bar .brand, .ribbon-brand')) {
      e.preventDefault();
      history.replaceState(null,'','#home');
      leave();
      window.scrollTo({top:0,behavior:reduced.matches ? 'instant' : 'smooth'});
      return;
    }
    const target = readRoute(link.hash);
    if (!target) return;
    e.preventDefault();
    if (!dialog.open) {
      origin = { link, hash:location.hash, y:window.scrollY, relative:link.getBoundingClientRect().top/innerHeight };
    }
    else if (!project && player) {
      // A single Back action from a featured project should restore the cut.
      history.replaceState({...history.state, at:player.video.currentTime},'');
    }
    history.pushState({edition:true,filtered:link.matches('.tile')},'',link.hash);
    route(true);
  }
  function click(e) {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.matches('.viewer-close')) close();
    else if (b.matches('[data-cue]')) cue(Number(b.dataset.cue));
  }
  function keys(e) {
    if (!dialog.open || e.defaultPrevented || e.isComposing || e.altKey || e.metaKey || e.ctrlKey) return;
    const key = e.key;
    // A second native cancel can be non-cancelable in WebKit. Handle the
    // inner zoom layer first so Escape removes exactly one layer at a time.
    if (key === 'Escape') {
      if (player?.isFull() || player?.video.webkitDisplayingFullscreen || ribbon?.player?.isFull() || ribbon?.player?.video.webkitDisplayingFullscreen) return;
      e.preventDefault();
      if (!e.repeat) close();
      return;
    }
    if (e.target.closest('input,select,textarea')) return;
    if (ribbon) {
      if (e.shiftKey && (key === 'ArrowLeft' || key === 'ArrowRight')) {
        e.preventDefault();
        changeProject(key === 'ArrowLeft' ? -1 : 1);
      } else ribbon.keys(e);
      return;
    }
    if (key === ' ' && player && !e.target.matches('button:focus-visible:not(.movie-surface,.transport-play),a:focus-visible')) {
      e.preventDefault();
      if (!e.repeat) player.toggle();
      return;
    }
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      e.preventDefault();
      const way = key === 'ArrowLeft' ? -1 : 1;
      if (player?.isFull()) player.jump(player.video.currentTime+5*way,true);
      else cue(chapter+way);
    }
  }
  site.initViewer = () => {
    document.addEventListener('click',navigate);
    dialog.addEventListener('click',click);
    dialog.addEventListener('cancel',e => {
      if (!e.cancelable) return;
      e.preventDefault();
      if (!player?.isFull()) close();
    });
    // A system close can dismiss the native element before our handler runs.
    // Still release the video, unlock scrolling and reconcile the address.
    dialog.addEventListener('close',() => { if (!dialog.open) close(); });
    document.addEventListener('keydown',keys);
    document.addEventListener('edition:language',translate);
    window.addEventListener('popstate',() => route());
    window.addEventListener('pagehide',() => { player?.video.pause(); ribbon?.pauseVideos(); });
    route();
  };
})();
