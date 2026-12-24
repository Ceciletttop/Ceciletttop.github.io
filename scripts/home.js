(() => {
  'use strict';
  const site = window.CECILE;
  const { $, $$, t, local, find, pad, mod, clamp, time, icon, escape, reduced, economize } = site;
  const hero = $('#home');
  const arc = $('#arc');
  const count = $('#arc-index');
  const name = $('#arc-link');
  const featured = site.features.map(find).filter(Boolean);
  const length = featured.length;
  const label = $('#arc-label');
  const play = $('#arc-play');
  const desktop = matchMedia('(width > 770px) and (pointer: fine)');
  const autoplay = matchMedia(desktop.media + ' and (prefers-reduced-motion: no-preference)');
  // The original detail gallery travels 0.22 CSS pixels per 60 Hz frame.
  const pixelsPerMs = .22 / 16.667;
  let running = false, paused = false, keyboard = true;
  $('#arc-length').textContent = pad(length);

  let position = 0, target = 0, selected = -1;
  let width, step, radius, angle, card, taper, raf, previousFrame = 0;
  let drag = null, blockClick = false, wheelEnd, hovering, hoverTimer, inView = true;
  let deferArc = location.hash !== '' && location.hash !== '#home';
  const coverSizes = '(max-width: 770px) 63.4vw, (max-aspect-ratio: 9/10) 44vw, (max-aspect-ratio: 6/5) 30vw, 19.3vw';
  function placeholder(parent,key) {
    if (!site.previews?.[key]) return;
    parent.style.setProperty('--preview', 'url("data:image/webp;base64,' + site.previews[key] + '")');
    $('img',parent).addEventListener('load',() => parent.style.removeProperty('--preview'),{once:true});
  }
  function fetchCover(index) {
    const img = $('img',print[index]);
    if (img.hasAttribute('src')) return;
    const key = 'assets/feature/' + featured[index].slug;
    img.sizes = coverSizes;
    img.srcset = key + '-small.webp 480w, ' + key + '.webp 720w';
    img.src = key + '.webp';
  }
  const print = featured.map((p, index) => {
    const a = document.createElement('a');
    a.href = '#project/' + p.slug;
    a.className = 'arc-item';
    a.draggable = false;
    a.tabIndex = -1;
    a.style.setProperty('--entry', (.075 * Math.min(index, length - index)) + 's');
    a.innerHTML = `<span class="arc-print"><span class="arc-crop"><img width="720" height="947" fetchpriority="${index === 0 ? 'high' : 'auto'}" draggable="false" alt=""></span>
      <span class="arc-caption">${escape(p.name)}${icon('out')}</span></span>`;
    placeholder($('.arc-crop',a),'assets/feature/' + p.slug);
    attachPreview(a,p,true);
    arc.append(a);
    return a;
  });
  // A clip is fetched only after the pointer rests on a film. At most one
  // plays, and the decoder is released after the fade back to the cover.
  function attachPreview(a,p,onArc) {
    if (!site.loops.has(p.slug)) return;
    const crop = $(onArc ? '.arc-crop' : '.tile-image', a);
    a.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || site.mobile.matches || reduced.matches || economize() || (onArc && (drag || (raf && !running) || !inView))) return;
      clearPreview();
      hovering = a;
      hoverTimer = setTimeout(() => {
        if (a !== hovering || !a.matches(':hover') || $('#viewer').open || document.hidden) return;
        const wide = !onArc && (view === 'index' || p.cover.w > p.cover.h);
        const source = 'assets/feature/' + p.slug + (wide ? '-wide' : '') + '.mp4';
        let film = $('video',crop);
        if (!film) {
          film = document.createElement('video');
          film.setAttribute('aria-hidden', 'true');
          film.playsInline = film.muted = film.loop = true;
          film.controlsList?.add('nodownload');
          $('img', crop).after(film);
        }
        clearTimeout(film.release);
        if (film.getAttribute('src') !== source) film.src = source;
        film.play().then(() => {
          if (a === hovering) film.classList.add('playing');
          else film.pause();
        }).catch(() => {});
      }, onArc ? 240 : 380);
    });
    a.addEventListener('pointerleave', () => { if (a === hovering) clearPreview(); });
  }
  function clearPreview() {
    clearTimeout(hoverTimer);
    if (!hovering) return;
    const film = $('video',hovering);
    if (film) {
      film.pause();
      film.classList.remove('playing');
      film.release = setTimeout(() => {
        film.removeAttribute('src');
        film.load();
        film.remove();
      }, 1100);
    }
    hovering = null;
  }
  function refreshLabels() {
    print.forEach((a, i) => a.setAttribute('aria-label', t('查看项目 · ', 'View project · ') + featured[i].name));
    label.setAttribute('aria-label', t('精选作品', 'Featured project'));
    play.setAttribute('aria-label', paused ? t('继续自动滚动', 'Resume scrolling') : t('暂停自动滚动', 'Pause scrolling'));
  }
  function updateCaption(index) {
    const p = featured[index];
    count.textContent = pad(index + 1);
    name.href = '#project/' + p.slug;
    $('span', name).textContent = p.name;
    name.classList.toggle('long', p.name.length > 12);
    if (selected !== -1 && !drag && !reduced.matches) {
      $('.arc-link', label).animate([{ opacity: .45, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], {
        duration: 270, easing: 'cubic-bezier(.19,.84,.31,1)'
      });
    }
    selected = index;
  }
  // Dragging, manual navigation and autoplay share the same continuous arc.
  function drawArc() {
    const index = mod(Math.round(position), length);
    const load = !deferArc && !$('#viewer').open;
    const depth = autoplay.matches && width > 0;
    for (let i = 0; i < length; i++) {
      const offset = mod(i - position + length / 2, length) - length / 2;
      const rotation = angle * offset;
      const x = Math.sin(rotation) * radius;
      const y = (Math.cos(rotation) - 1) * radius;
      const abs = Math.abs(offset);
      const node = print[i];
      const scale = Math.max(.88, 1 - taper * offset * offset);
      const reach = .5 * card * scale * (Math.abs(Math.cos(rotation)) + Math.abs(Math.sin(rotation)) / .76);
      const visible = Math.abs(x) < width / 2 + reach - 1;
      if (load && (visible || ((raf || drag) && Math.abs(x) < width / 2 + reach + card))) fetchCover(i);
      if (node.getAttribute('aria-hidden') !== String(!visible)) {
        node.style.visibility = visible ? 'visible' : 'hidden';
        node.setAttribute('aria-hidden', String(!visible));
      }
      if (node.tabIndex !== (i === index ? 0 : -1)) node.tabIndex = i === index ? 0 : -1;
      if (!visible) continue;
      const edge = depth ? x / (width / 2) : 0;
      const tilt = depth ? `perspective(1600px) rotateY(${clamp(-edge * 15, -18, 18)}deg)` : '';
      const blur = Math.max(0, Math.abs(edge) - .42) ** 2 * 4;
      // WebKit can soften an entire sharp cover even for a subpixel blur.
      node.style.filter = blur >= .25 ? `blur(${blur.toFixed(2)}px)` : '';
      node.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${-rotation}rad) ${tilt} scale(${scale})`;
      node.style.zIndex = String(100 - Math.round(abs * 10));
    }
    if (index !== selected) updateCaption(index);
  }
  function sizeArc() {
    width = hero.clientWidth;
    const h = hero.clientHeight;
    const ratio = width / h;
    const landscape = innerHeight <= 600 && innerWidth / innerHeight >= 1.2;
    if (desktop.matches && ratio > .9) {
      // Leave room for the signature above the arc and the discipline strip below.
      card = .275 * h;
      angle = .141 * Math.min(1, (1.64 / ratio) ** 2);
      taper = .014;
    } else if ((width <= 770 || ratio < .91) && !landscape) {
      card = Math.min(width * .634, h * .315);
      angle = (.151 + .019 * Math.min(1, h / width - 1));
      taper = .037;
    } else {
      card = landscape ? Math.min(.189 * width, .273 * h) :
        (ratio < 1.2 ? Math.min(width * .295, h * .311) : Math.min(.193 * width, .322 * h));
      angle = .141 * Math.min(1, (1.83 / ratio) ** 2);
      taper = .014;
    }
    step = card * 1.147;
    radius = step / Math.sin(angle);
    arc.style.setProperty('--card-width', card + 'px');
    drawArc();
  }
  function stopArc() {
    cancelAnimationFrame(raf);
    raf = previousFrame = 0;
  }
  function pauseAuto() {
    if (!running) return;
    stopArc();
    running = false;
    label.setAttribute('aria-live', 'polite');
  }
  function scheduleAuto() {
    if (!autoplay.matches || paused || length < 2 || !inView || deferArc || document.hidden ||
        $('#viewer').open || $('#mast').classList.contains('menu-open') ||
        drag || raf || arc.classList.contains('moving') || name.matches(':hover') ||
        (keyboard && hero.contains(document.activeElement) && document.activeElement !== play)) return;
    running = true;
    label.setAttribute('aria-live', 'off');
    raf = requestAnimationFrame(frame);
  }
  play.addEventListener('click', () => {
    paused = !paused;
    $('use', play).setAttribute('href', paused ? '#play' : '#pause');
    refreshLabels();
    if (paused) pauseAuto();
    else scheduleAuto();
  });
  function frame(now) {
    const dt = previousFrame ? Math.min(running ? 40 : 45, now - previousFrame) : 16.667;
    previousFrame = now;
    if (running) {
      // Convert distance along the curve to a fractional card index.
      position = mod(position + dt * pixelsPerMs / (radius * angle), length);
      target = Math.round(position);
      drawArc();
      raf = requestAnimationFrame(frame);
      return;
    }
    position += (target - position) * (1 - Math.exp(-dt / 82));
    if (Math.abs(target - position) < .0011 || reduced.matches) {
      const moveFocus = arc.contains(document.activeElement);
      position = target = mod(target, length);
      stopArc();
      arc.classList.remove('moving');
      drawArc();
      if (moveFocus) print[selected].focus({ preventScroll: true });
      scheduleAuto();
      return;
    }
    drawArc();
    raf = requestAnimationFrame(frame);
  }
  function glide(to) {
    pauseAuto();
    clearPreview();
    clearTimeout(wheelEnd);
    target = Math.round(to);
    arc.classList.add('moving');
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function advance(direction) {
    glide(target + direction);
  }
  $('#arc-next').addEventListener('click', () => advance(1));
  $('#arc-prev').addEventListener('click', () => advance(-1));
  arc.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || !e.target.closest('.arc-item')) return;
    blockClick = false;
    pauseAuto();
    clearPreview();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, lastTime: performance.now(), start: position, v: 0, active: false };
  });
  window.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.active) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
      if (Math.abs(dy) >= Math.abs(dx)) { drag = null; scheduleAuto(); return; }
      clearTimeout(wheelEnd);
      pauseAuto();
      stopArc();
      drag.active = blockClick = true;
      arc.classList.add('moving');
      arc.setPointerCapture(e.pointerId);
    }
    const now = performance.now();
    const speed = (drag.lastX - e.clientX) / Math.max(6, now - drag.lastTime);
    drag.v = .62 * speed + .38 * drag.v;
    drag.lastTime = now;
    drag.lastX = e.clientX;
    position = drag.start - dx / step;
    drawArc();
  }, { passive: true });
  function release(e) {
    if (!drag || (e.pointerId !== undefined && e.pointerId !== drag.id)) return;
    if (drag.active) {
      const speed = e.type === 'pointerup' && performance.now() - drag.lastTime < 100 ? drag.v : 0;
      const delta = position - drag.start;
      let dest = Math.round(position + clamp(speed * 140 / step, -1.4, 1.4));
      if (Math.abs(delta) > .17 && Math.round(drag.start) === dest && Math.abs(speed) < .4) dest += Math.sign(delta);
      glide(dest);
      setTimeout(() => { blockClick = false; }, 150);
    }
    drag = null;
    scheduleAuto();
  }
  for (const type of ['pointerup','pointercancel','blur']) window.addEventListener(type, release);
  arc.addEventListener('click', e => {
    if (blockClick) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  arc.addEventListener('wheel', e => {
    const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
    if (drag || e.ctrlKey || !dx || (!e.shiftKey && Math.abs(dx) <= Math.abs(e.deltaY))) return;
    e.preventDefault();
    pauseAuto();
    clearPreview();
    stopArc();
    arc.classList.add('moving');
    position += clamp(dx * (e.deltaMode === 1 ? 16 : 1) / step, -1, 1);
    target = Math.round(position);
    drawArc();
    clearTimeout(wheelEnd);
    wheelEnd = setTimeout(() => glide(position), 100);
  }, { passive: false });
  document.addEventListener('keydown', e => {
    if (!inView || $('#viewer').open || e.metaKey || e.altKey || e.ctrlKey || e.defaultPrevented) return;
    if (!hero.contains(e.target) && e.target !== document.body) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      advance(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  name.addEventListener('pointerenter', pauseAuto);
  name.addEventListener('pointerleave', scheduleAuto);
  // WebKit can mark focus restored after a mouse click as keyboard focus.
  document.addEventListener('pointerdown', () => { keyboard = false; }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Tab' || hero.contains(e.target)) keyboard = true;
    if (hero.contains(e.target) && e.target !== play) pauseAuto();
  }, true);
  hero.addEventListener('focusin', e => { if (keyboard && e.target !== play) pauseAuto(); });
  hero.addEventListener('focusout', () => queueMicrotask(scheduleAuto));
  autoplay.addEventListener('change', () => {
    pauseAuto();
    if (!autoplay.matches && !drag && !raf) position = target = mod(Math.round(position), length);
    drawArc();
    scheduleAuto();
  });
  const menu = $('#menu');
  new MutationObserver(() => {
    if (menu.getAttribute('aria-expanded') === 'true') pauseAuto();
    else scheduleAuto();
  }).observe(menu, { attributes: true, attributeFilter: ['aria-expanded'] });
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .4;
    if (!inView && hovering?.classList.contains('arc-item')) clearPreview();
    if (entry.isIntersecting && deferArc && !$('#viewer').open) {
      deferArc = false;
      drawArc();
    }
    if (inView) scheduleAuto();
    else pauseAuto();
  }, { threshold: [.4] }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    clearPreview();
    if (document.hidden) pauseAuto();
    else scheduleAuto();
  });
  reduced.addEventListener('change', clearPreview);
  document.addEventListener('edition:open', () => {
    clearPreview();
    pauseAuto();
  });
  document.addEventListener('edition:close', () => {
    if (inView) {
      deferArc = false;
      drawArc();
      scheduleAuto();
    }
  });
  new ResizeObserver(sizeArc).observe(hero);
  desktop.addEventListener('change', sizeArc);
  sizeArc();
  refreshLabels();

  const grid = $('#projects');
  const work = $('#work');
  let filter = 'all', view = 'wall', lastWidth = 0;
  const tiles = new Map();
  const images = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const image = e.target;
      image.src = image.dataset.src;
      images.unobserve(image);
    }
  }, { rootMargin: '160px 0px' });

  function buildTile(p) {
    const link = document.createElement('a');
    const cover = p.cover;
    link.className = 'tile';
    link.href = '#project/' + p.slug;
    link.dataset.slug = p.slug;
    link.style.setProperty('--shape', cover.w + '/' + cover.h);
    const film = p.media.find(m => m.type === 'video');
    const length = p.media.filter(m => m.type === 'video').length;
    link.innerHTML = `<span class="tile-index number">${pad(p.number)}</span>
      <span class="tile-image">
        <img data-src="${escape(cover.key)}-card.webp" width="${cover.w}" height="${cover.h}" decoding="async" alt="" draggable="false">
        ${film ? `<span class="film-badge number">${icon('play')}${length > 1 ? length + ' films' : time(Math.round(film.seconds))}</span>` : ''}
        <span class="tile-reveal">${icon('out')}</span>
      </span>
      <span class="tile-caption"><span class="tile-title">${escape(p.name)}</span><span class="tile-sub"></span></span>
      <span class="tile-meta">${p.categories.map(id => site.categories[id]).join(' / ')}</span>
      ${icon('out','tile-open')}`;
    placeholder($('.tile-image',link),cover.key + '-card');
    attachPreview(link,p,false);
    images.observe($('img',link));
    tiles.set(p.slug,link);
    return link;
  }
  function titles() {
    for (const p of site.projects) {
      const el = tiles.get(p.slug);
      $('.tile-sub',el).textContent = local(p.line);
    }
  }
  const cards = site.projects.map(buildTile);
  grid.append(...cards);
  function layout() {
    lastWidth = grid.clientWidth;
    if (!lastWidth || view !== 'wall') {
      grid.style.height = '';
      for (const tile of cards) tile.style.transform = '';
      document.dispatchEvent(new Event('edition:layout'));
      return;
    }
    const css = getComputedStyle(grid);
    const columns = parseInt(css.getPropertyValue('--cols'),10);
    const gap = parseFloat(css.columnGap);
    const rows = parseFloat(css.rowGap);
    const tileWidth = (lastWidth - (columns - 1) * gap) / columns;
    grid.style.setProperty('--tile-width', tileWidth + 'px');
    const items = cards.filter(el => !el.hidden);
    const heights = items.map(el => el.getBoundingClientRect().height);
    const bottom = Array(columns).fill(0);
    const poses = [];
    let tail = -1;
    for (let i = 0; i < items.length; ++i) {
      const shortest = Math.min(...bottom);
      if (tail < 0 && items.length - i < columns && Math.max(...bottom) - shortest <= tileWidth * .3) tail = 0;
      const col = tail >= 0 ? tail++ : bottom.findIndex(y => y <= shortest + 2);
      poses.push([col * (tileWidth + gap), bottom[col]]);
      bottom[col] += heights[i] + rows;
    }
    items.forEach((el,i) => {
      const [x,y] = poses[i];
      el.style.transform = `translate3d(${x}px,${y}px,0)`;
    });
    grid.style.height = Math.max(0, Math.max(...bottom) - rows) + 'px';
    document.dispatchEvent(new Event('edition:layout'));
  }
  function updateGrid(newFilter, newView, animate = true) {
    clearPreview();
    filter = newFilter;
    view = newView;
    grid.dataset.mode = view;
    const visible = site.projects.filter(p => filter === 'all' || p.categories.includes(filter));
    site.visibleProjects = visible;
    for (const p of site.projects) tiles.get(p.slug).hidden = !visible.includes(p);
    for (const button of $$('[data-filter]')) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    for (const button of $$('[data-view]')) button.setAttribute('aria-pressed', String(button.dataset.view === view));
    $('#work-count').textContent = visible.length;
    layout();
    if (animate && !reduced.matches) {
      visible.forEach((p,i) => {
        const el = tiles.get(p.slug);
        const offset = el.style.transform || '';
        el.getAnimations().forEach(a => a.cancel());
        el.animate([
          { opacity: .3, transform: offset + ' translateY(12px)' },
          { opacity: 1, transform: offset || 'none' }
        ], { duration: 360, delay: Math.min(i,8) * 25, fill: 'backwards', easing: 'cubic-bezier(.2,.75,.35,1)' });
      });
    }
  }
  for (const b of $$('[data-filter]')) b.addEventListener('click', () => {
    if (b.dataset.filter !== filter) updateGrid(b.dataset.filter, view);
  });
  for (const b of $$('[data-view]')) b.addEventListener('click', () => {
    if (b.dataset.view !== view) updateGrid(filter, b.dataset.view);
  });
  $$('.mast [data-total]').forEach(el => { el.textContent = site.projects.length; });
  titles();
  updateGrid('all','wall',false);
  // A changing safe area can resize the wall without a viewport resize. Apply
  // its new height outside the observer callback to avoid a resize loop.
  let resizeFrame = 0;
  new ResizeObserver(() => {
    if (lastWidth === grid.clientWidth || resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      if (lastWidth !== grid.clientWidth) layout();
    });
  }).observe(grid);
  addEventListener('resize', layout, { passive: true });
  // Captions can gain a line when the fonts arrive. On an initial anchor visit,
  // align the section under the bar once, without undoing a user's scroll.
  const entryHash = location.hash;
  const anchor = /^#(about|contact)$/.test(entryHash) &&
    performance.getEntriesByType('navigation')[0]?.type === 'navigate' ? $(entryHash) : null;
  const entry = new AbortController();
  if (anchor) {
    for (const type of ['pointerdown','wheel','touchstart','keydown']) {
      addEventListener(type, () => entry.abort(), { passive: true, signal: entry.signal });
    }
  }
  document.fonts.ready.then(() => {
    layout();
    if (anchor && !entry.signal.aborted && location.hash === entryHash) {
      anchor.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    entry.abort();
  });
  document.addEventListener('edition:language', () => {
    const anchor = work.getBoundingClientRect().top;
    const below = work.getBoundingClientRect().bottom < innerHeight / 2;
    const oldHeight = work.offsetHeight;
    refreshLabels();
    titles();
    layout();
    if (below && anchor < 0) window.scrollBy({ top: work.offsetHeight - oldHeight, behavior: 'instant' });
  });

  const portraits = $('#portraits');
  const prints = $$('.print',portraits);
  prints.forEach((print,i) => {
    print.setAttribute('aria-hidden',String(i !== 0));
    images.observe($('img',print));
  });
  let front = 0, turning = false;
  portraits.addEventListener('click', async () => {
    if (turning) return;
    turning = true;
    const old = prints[front];
    if (!reduced.matches) {
      const motion = old.animate([{ transform: 'rotate(-1deg)' }, { transform: 'translate(-28%, -4%) rotate(-13deg)', opacity: 0 }], {
        duration: 270, easing: 'cubic-bezier(.5,0,.76,.3)', fill: 'forwards'
      });
      await motion.finished.catch(() => {});
      motion.cancel();
    }
    front = mod(front + 1,prints.length);
    prints.forEach((item,i) => {
      const slot = mod(i - front, prints.length);
      item.dataset.slot = slot;
      item.setAttribute('aria-hidden', String(slot !== 0));
    });
    $('.portrait-counter span').textContent = pad(front + 1);
    turning = false;
  });
  site.initViewer();
})();
