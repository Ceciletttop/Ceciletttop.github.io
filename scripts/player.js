(() => {
  'use strict';
  const site = window.CECILE;
  const { $, t, time, icon, escape, clamp, economize, mobile } = site;

  // Prefer the network estimate when available. Other engines can use the
  // transfer times of artwork already loaded, without a separate speed test.
  function megabits() {
    if (location.protocol === 'file:') return Infinity;
    if (economize()) return 1;
    const hint = navigator.connection?.downlink;
    if (hint > 0) return hint;
    const samples = performance.getEntriesByType('resource').slice(-60)
      .filter(r => r.transferSize > 3000 && r.responseStart > 0 &&
        r.responseEnd - r.responseStart > 5 && !r.name.endsWith('.mp4'))
      .sort((a,b) => a.responseStart - b.responseStart);
    let bytes = 0, ms = 0, end = 0;
    for (const r of samples) {
      bytes += r.transferSize;
      ms += Math.max(0, r.responseEnd - Math.max(end,r.responseStart));
      end = Math.max(end,r.responseEnd);
    }
    return bytes >= 96000 && ms >= 170 ? bytes * .008 / ms : Infinity;
  }

  // One video element is shared by inline, enlarged and browser fullscreen modes.
  // Its buffer, playback clock and audio settings survive every size change.
  site.createPlayer = function createPlayer(host, item, options = {}) {
    const { key, seconds } = item;
    host.innerHTML = `
      <div class="movie" data-state="paused">
        <video playsinline preload="metadata" controlslist="nodownload" poster="${escape(key)}-poster.webp" tabindex="-1"></video>
        <div class="preview-frame" aria-hidden="true"></div>
        <button type="button" class="movie-surface"></button>
        <div class="player-status" role="status" hidden></div>
        <div class="transport">
          <button type="button" class="transport-play"></button>
          <span class="elapsed number">00:00</span>
          <input type="range" class="seek" min="0" max="${seconds}" step=".01" value="0">
          <span class="duration number">${time(Math.round(seconds))}</span>
          <div class="sound">
            <button type="button" class="mute"></button>
            <input type="range" class="gain" min="0" max="1" value="1" step=".01">
          </div>
          <label class="rate">
            <span>1×</span>
            <select>${[.5,.75,1,1.25,1.5,2].map(r => `<option value="${r}"${r === 1 ? ' selected' : ''}>${r}×</option>`).join('')}</select>
          </label>
          <button type="button" class="fullscreen"></button>
        </div>
      </div>`;

    const panel = $('.movie', host);
    const video = $('video', panel);
    const surface = $('.movie-surface', panel);
    const bar = $('.transport', panel);
    const play = $('.transport-play', bar);
    const seek = $('.seek', bar);
    const elapsed = $('.elapsed', bar);
    const mute = $('.mute', bar);
    const gain = $('.gain', bar);
    const speed = $('.rate select', bar);
    const full = $('.fullscreen', bar);
    const preview = $('.preview-frame', panel);
    const status = $('.player-status', panel);
    const controller = new AbortController();
    const listen = (target, event, fn, extra = {}) => target.addEventListener(event, fn, { ...extra, signal: controller.signal });
    const description = () => item.alt ? site.local(item.alt) : 'Cecile — Showreel 2027';
    const rate = megabits();
    const urls = item.sources ? [...item.sources] : [key + '-small.mp4'];
    if (mobile.matches || rate < 7.5) urls.reverse();
    const duration = () => Number.isFinite(video.duration) && video.duration > 0 ? video.duration : seconds;
    const isFull = () => (document.fullscreenElement || document.webkitFullscreenElement) === panel;
    const canExpand = () => options.expand && !options.expanded?.() && !isFull();
    const playing = () => !video.paused && !video.ended;
    const rows = Math.ceil(seconds / 5);
    let elapsedFrame = 0, idleTimer, spinnerTimer, drag = null, sourceIndex = 0, sprite = null;
    let initialTime = options.start || 0, wantsPlayback = !!options.autoplay, destroyed = false;
    let pendingSeek = null, resumeTimer, resumePosition = 0;

    function label(el, text) {
      el.setAttribute('aria-label', text);
    }
    function refresh() {
      const active = playing() || !!pendingSeek?.resume;
      const action = active ? t('暂停','Pause') : video.ended ? t('重播','Replay') : t('播放','Play');
      const silent = video.muted || video.volume === 0;
      panel.dataset.state = active ? 'playing' : 'paused';
      play.innerHTML = icon(active ? 'pause' : video.ended ? 'replay' : 'play');
      label(play, action);
      mute.innerHTML = icon(silent ? 'mute' : 'volume');
      label(mute, silent ? t('取消静音','Unmute') : t('静音','Mute'));
      gain.value = silent ? 0 : video.volume;
      gain.style.setProperty('--played', gain.value * 100 + '%');
      label(gain,t('音量','Volume'));
      label(speed,t('播放速度','Playback speed'));
      label(seek,t('视频进度','Seek'));
      full.innerHTML = icon(isFull() ? 'shrink' : 'expand');
      label(full,isFull() ? t('退出全屏','Exit fullscreen') : t('全屏播放','Fullscreen'));
      label(surface,canExpand() ? t('放大视频','Enlarge video') : action);
      label(video,description());
      if ($('button',status)) $('button',status).textContent = t('重试播放','Retry playback');
    }
    function updateTime(value = pendingSeek?.at ?? video.currentTime) {
      // WebKit can report an earlier media clock for a few frames on resume.
      // Keep the thumb and chapter stable without seeking or touching playback.
      if (resumePosition) {
        if (video.seeking || drag || pendingSeek || value > resumePosition || resumePosition - value > .3) resumePosition = 0;
        else value = resumePosition;
      }
      const pct = clamp(value / duration(), 0, 1);
      seek.value = value;
      seek.style.setProperty('--played', pct * 100 + '%');
      const stamp = time(pct === 1 ? Math.round(duration()) : value);
      if (elapsed.textContent !== stamp) elapsed.textContent = stamp;
      seek.setAttribute('aria-valuetext', stamp + ' / ' + time(Math.round(duration())));
      options.tick?.(value);
    }
    function progress() {
      if (pendingSeek) checkSeek();
      if (!drag) updateTime();
      elapsedFrame = playing() && !document.hidden ? requestAnimationFrame(progress) : 0;
    }
    function keepAwake() {
      panel.classList.remove('sleeping');
      clearTimeout(idleTimer);
      if (!playing() || drag) return;
      idleTimer = setTimeout(() => {
        if (playing() && !drag && !bar.matches(':hover,:has(:focus-visible)')) panel.classList.add('sleeping');
      }, 2350);
    }
    function hideWait() {
      clearTimeout(spinnerTimer);
      panel.classList.remove('buffering');
    }
    function showWait() {
      hideWait();
      spinnerTimer = setTimeout(() => {
        if (wantsPlayback && !drag && !video.error) panel.classList.add('buffering');
      }, 550);
    }
    function setSource(index) {
      resumePosition = 0;
      sourceIndex = index;
      status.hidden = true;
      status.replaceChildren();
      video.src = urls[sourceIndex];
      if (wantsPlayback) start();
    }
    async function start() {
      if (destroyed) return;
      wantsPlayback = true;
      if (video.ended) video.currentTime = 0;
      if (video.paused && !video.seeking && !pendingSeek) resumePosition = video.currentTime;
      try { await video.play(); }
      catch (error) {
        if (destroyed || video.error || error.name === 'AbortError') return;
        wantsPlayback = false;
        hideWait();
        refresh();
      }
    }
    function toggle() {
      keepAwake();
      if (pendingSeek?.resume) {
        pendingSeek.resume = false;
        wantsPlayback = false;
        refresh();
        return;
      }
      if (playing()) { wantsPlayback = false; video.pause(); }
      else start();
    }
    function preparePreview() {
      if (sprite || destroyed) return;
      sprite = new Image();
      sprite.fetchPriority = 'low';
      sprite.decoding = 'async';
      sprite.src = key + '-scrub.webp';
    }
    function warmPreview() {
      if (sprite || destroyed || navigator.connection?.saveData) return;
      if (rate >= 7.5) { preparePreview(); return; }
      // Give the first frames priority on a constrained link. The first seek
      // can still request the contact sheet immediately, at any buffer depth.
      if (video.paused || video.seeking) return;
      const ranges = video.buffered;
      for (let i = 0; i < ranges.length; i++) {
        if (ranges.start(i) <= video.currentTime &&
            ranges.end(i) - video.currentTime >= (rate < 2.8 ? 5 : 2.3)) {
          preparePreview();
          return;
        }
      }
    }
    function revealPreview(value) {
      preparePreview();
      const frame = clamp(Math.floor(value * 2), 0, Math.ceil(seconds * 2) - 1);
      preview.style.backgroundImage = `url("${key}-scrub.webp")`;
      preview.style.backgroundSize = '1000% ' + rows * 100 + '%';
      preview.style.backgroundPosition = `${(frame % 10) / 9 * 100}% ${Math.floor(frame / 10) / Math.max(1, rows - 1) * 100}%`;
      preview.classList.add('previewing');
    }
    function clearPreview() {
      preview.classList.remove('previewing');
    }
    // After a burst of seeks WebKit can briefly report the old time again.
    // Keep the requested frame visible and restart only at the selected position.
    function checkSeek() {
      if (video.seeking || video.readyState < 2) return;
      if (pendingSeek && Math.abs(video.currentTime - pendingSeek.at) > .28 &&
          performance.now() - pendingSeek.setAt < 3000) return;
      const resume = pendingSeek?.resume;
      pendingSeek = null;
      clearTimeout(resumeTimer);
      clearPreview();
      if (resume && !drag && video.paused && !video.ended) start();
    }
    function jump(value, withPreview = false) {
      resumePosition = 0;
      const to = clamp(value,0,duration());
      if (withPreview) {
        pendingSeek = { at:to, setAt:performance.now(), resume:false };
        if (video.seeking || video.readyState < 2 || Math.abs(video.currentTime - to) > .23) revealPreview(to);
      }
      if (video.readyState < 1) initialTime = to;
      else if (video.readyState < 2 || Math.abs(video.currentTime - to) > .001) video.currentTime = to;
      else checkSeek();
      updateTime(to);
      keepAwake();
    }
    function scrub(e) {
      if (drag.lastX === e.clientX) return;
      drag.lastX = e.clientX;
      const rect = seek.getBoundingClientRect();
      const relative = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      jump(relative * duration(), true);
    }
    function stopSeek(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (e.type === 'pointerup') scrub(e);
      const resume = drag.resume && Number(seek.value) < duration() - .02;
      drag = null;
      if (seek.hasPointerCapture(e.pointerId)) seek.releasePointerCapture(e.pointerId);
      panel.classList.remove('scrubbing');
      if (!pendingSeek) {
        if (resume) start();
      } else {
        pendingSeek.resume = resume;
        refresh();
        checkSeek();
        if (pendingSeek?.resume) {
          const last = pendingSeek;
          resumeTimer = setTimeout(() => {
            if (!drag && last === pendingSeek && last.resume) {
              last.resume = false;
              start();
            }
          },480);
        }
      }
    }
    listen(seek,'pointerdown',e => {
      if (!e.isPrimary || e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      clearTimeout(resumeTimer);
      drag = { id:e.pointerId, resume:playing() || !!pendingSeek?.resume };
      seek.setPointerCapture(e.pointerId);
      video.pause();
      panel.classList.add('scrubbing');
      scrub(e);
    });
    listen(seek,'pointermove',e => { if (drag?.id === e.pointerId) scrub(e); });
    for (const type of ['pointerup','pointercancel','lostpointercapture']) listen(seek,type,stopSeek);
    listen(seek,'input',() => { if (!drag) jump(Number(seek.value),true); });
    listen(seek,'keydown',e => {
      const step = { ArrowLeft:-5, ArrowRight:5, ArrowUp:5, ArrowDown:-5 }[e.key];
      if (step) { e.preventDefault(); e.stopPropagation(); jump(video.currentTime + step,true); }
    });
    listen(play,'click',toggle);
    function activateSurface() {
      if (options.suppressClick?.()) return;
      if (canExpand()) options.expand();
      else toggle();
    }
    listen(surface,'click',activateSurface);
    listen(bar,'click',event => {
      if (!event.target.closest('button,input,select,label')) activateSurface();
    });
    listen(mute,'click',() => {
      if (!video.volume) { video.volume = .7; video.muted = false; }
      else video.muted = !video.muted;
    });
    listen(gain,'input',() => {
      video.volume = Number(gain.value);
      video.muted = Number(gain.value) === 0;
    });
    listen(speed,'change',() => {
      video.playbackRate = Number(speed.value);
      $('.rate span', bar).textContent = speed.value + '×';
    });
    listen(full,'click',async () => {
      try {
        if (isFull()) {
          if (document.exitFullscreen) await document.exitFullscreen();
          else document.webkitExitFullscreen();
        } else if (panel.requestFullscreen) await panel.requestFullscreen();
        else if (panel.webkitRequestFullscreen) await panel.webkitRequestFullscreen();
        else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
        else options.expand?.();
      } catch {
        if (video.webkitEnterFullscreen) {
          try { video.webkitEnterFullscreen(); } catch { options.expand?.(); }
        } else options.expand?.();
      }
    });
    for (const type of ['fullscreenchange','webkitfullscreenchange']) listen(document,type,() => { refresh(); keepAwake(); });
    listen(video,'seeking',() => { resumePosition = 0; });
    listen(video,'loadedmetadata',() => {
      seek.max = duration();
      $('.duration',bar).textContent = time(Math.round(duration()));
      if (initialTime) { video.currentTime = clamp(initialTime,0,duration()); initialTime = 0; }
      updateTime();
    });
    // Retain the seek preview until the actual decoded frame is available.
    for (const event of ['seeked','canplay','loadeddata','playing']) listen(video,event,() => {
      checkSeek();
      if (!drag) updateTime();
    });
    listen(video,'timeupdate',() => {
      warmPreview();
      if (pendingSeek) checkSeek();
      if (!elapsedFrame && !drag) updateTime();
    });
    listen(video,'play',() => {
      if (destroyed) return;
      warmPreview();
      wantsPlayback = true;
      if (!elapsedFrame) elapsedFrame = requestAnimationFrame(progress);
      refresh(); keepAwake();
    });
    listen(video,'pause',() => {
      if (!drag) wantsPlayback = false;
      cancelAnimationFrame(elapsedFrame);
      elapsedFrame = 0;
      hideWait(); refresh(); keepAwake();
    });
    listen(video,'ended',() => { refresh(); keepAwake(); options.ended?.(); });
    listen(video,'volumechange',refresh);
    listen(video,'waiting',showWait);
    for (const event of ['playing','canplay','suspend']) listen(video,event,hideWait);
    listen(video,'error',() => {
      if (destroyed) return;
      pendingSeek = null;
      clearTimeout(resumeTimer);
      hideWait();
      clearPreview();
      if (sourceIndex < urls.length - 1) {
        initialTime = video.currentTime || initialTime;
        setSource(sourceIndex + 1);
      } else {
        status.hidden = false;
        status.innerHTML = '<button type="button"></button>';
        $('button',status).onclick = () => { wantsPlayback = true; setSource(0); };
        refresh();
      }
    });
    listen(panel,'pointerenter',warmPreview);
    listen(seek,'pointerenter',preparePreview);
    listen(seek,'focus',preparePreview);
    listen(panel,'pointermove',keepAwake);
    listen(panel,'pointerdown',keepAwake);
    listen(panel,'focusin',keepAwake);
    listen(bar,'pointerleave',keepAwake);
    listen(document,'visibilitychange',() => {
      if (document.hidden) { cancelAnimationFrame(elapsedFrame); elapsedFrame = 0; }
      else if (playing() && !elapsedFrame) elapsedFrame = requestAnimationFrame(progress);
    });
    refresh();
    setSource(0);
    return {
      video, toggle, jump, refresh, start, isFull,
      destroy() {
        destroyed = true;
        controller.abort();
        cancelAnimationFrame(elapsedFrame);
        clearTimeout(idleTimer);
        clearTimeout(resumeTimer);
        hideWait();
        clearPreview();
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
    };
  };
})();
