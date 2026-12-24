(() => {
  'use strict';
  const site = window.CECILE;
  const { $, $$, t, local, icon, escape, pad, mod, clamp, reduced } = site;
  const group = item => item.group || item.type || 'image';

  // Archived project titles and Chinese introductions, separate from the home cards.
  const copy = {
    "motion": {
      "title": "CHARACTERS IN MOTION",
      "summary": "从人物全身与面部设定出发，把角色放入动态画面。并置设定图、影像与镜头静帧，展示人物从静态形象到动作表现的延展。"
    },
    "fox": {
      "summary": "围绕狐狸角色展开的一组东方幻想创作。从人物形象与服饰，到法器和云海中的场景，展示角色向完整画面延展的过程。"
    },
    "blue-queen": {
      "title": "《Blue Queen》MV",
      "summary": "虚拟女团 MIRRORA 成员 Vesper 的Solo单曲《Blue Queen》"
    },
    "identity": {
      "title": "A STUDY OF IDENTITY",
      "summary": "通过多视角形象、肖像与海报构图，探索同一人物的视觉表现。面部细节、服装与不同景别共同构成这组角色研究。"
    },
    "four-become-one": {
      "title": "《Four Become One》MV",
      "summary": "以女团角色为中心，把人物造型、空间与表演画面串联为一组音乐影像。这里收录成片、角色合影，以及影片中的代表静帧。"
    },
    "myown": {
      "summary": "“MYOWN”打造一种芳香疗愈、高端定制调性的精油品牌，以“身心平衡、疗愈养护、自然萃取”为品牌核心理念。品牌Slogan“FOR MY BODY, FOR MY MIND”，传递自我感知身体的愉悦感。品牌     视觉定位，根据产品调性及功能性，提取贴近自然、植物、泥土等元素的色系为品牌主题色。"
    },
    "putiputi": {
      "summary": "putiputi成立于2022年，“putiputi”源自毛利语中的“花朵”，毛利人天生亲近自然，尊重自然万物，充满活力的生活态度正是我们的品牌灵感。"
    },
    "cafe-208": {
      "title": "20.8 Café goodtimes",
      "summary": "在忙碌的现代生活中，咖啡不仅仅是一种饮品，更是人们追求高效和品质生活的象征。品牌“20.8”灵感源于一个月的平均工作时间——20.8天，这代表着每个人在追求梦想的过程中所付出的努力与坚持。我们相信，咖啡能够为每一个奋斗者提供动力，助力他们在工作与生活中找到平衡。"
    },
    "movie-girl": {
      "summary": "个人系列IP设计，个人形象为原型创作，选取常看的电影角色为参考，目前输出了6个形象及三视图，角色动作延展、衍生设计、3D形象等。\n设计灵感：简化唐代《簪花仕女图》中的桂叶阔眉，加上小丑形象的红鼻头表现个人性格。"
    },
    "new-products": {
      "summary": "个人系列IP插画创作，以“ New Products”为主题，食物、植物、动物三个类别为创意发散。 字体部分，设计了亲切感的粗圆字体，符合趣味性。"
    },
    "beyond-the-known": {
      "title": "BEYOND THE KNOWN",
      "summary": "从人物、飞船到城市与内部通道，构建一个具有科幻气质的空间体系。通过不同尺度的场景与角色画面，呈现同一世界中的视觉联系。"
    },
    "coffee": {
      "summary": "《淘宝闪购 × 瑞幸咖啡》是一支以 AI 影像创作为核心的商业广告练习作品。\n以办公室的日常点单为起点，通过超现实的场景转换，将人物带入苹果园、橙园与泰国水上市场，\n串联三款饮品的风味体验，呼应「淘宝闪购，一闪就到！」的主题。\n本次创作主要探索 AI 在商业广告中的叙事表达、人物一致性、产品还原及创意转场等方面的应用，\n尝试将生活化的情节与富有想象力的视觉语言相结合。"
    }
  };

  site.createRibbon = (dialog, project, initial, onChange) => {
    const { media, tabs, slug } = project;
    const title = copy[slug]?.title || project.name;
    const images = media.filter(m => m.type !== 'video').length;
    const tags = [project.categories.map(id => site.categories[id]).join(' / ')];
    if (images < media.length) tags.push('VIDEO');
    tags.push(images + ' IMAGES');
    dialog.classList.add('project-view');
    dialog.innerHTML = `
      <a class="ribbon-brand" href="#home"><img src="assets/face.svg" width="62" height="62" alt=""></a>
      <div class="ribbon-actions">
        <button type="button" class="viewer-close"><i aria-hidden="true"></i>Close</button>
        <button type="button" class="ribbon-theme" data-theme-btn></button>
      </div>
      <article class="ribbon-scene">
        <header class="ribbon-intro">
          <h2 id="viewer-title" tabindex="-1">${escape(title)}</h2>
          <div class="ribbon-copy">
            <p></p>
            ${tabs ? '' : `<div class="ribbon-meta">${tags.map(tag => `<span>${escape(tag)}</span>`).join('')}</div>`}
          </div>
          ${tabs ? `<div class="ribbon-tabs" role="group">
            <button type="button" data-kind="image"></button>
            <button type="button" data-kind="video"></button>
          </div>` : ''}
        </header>
        <div class="ribbon-stage"></div>
        <div class="ribbon-controls">
          <button type="button" class="ribbon-prev">${icon('arrow','left')}</button>
          <span aria-live="polite" aria-atomic="true"></span>
          <button type="button" class="ribbon-next">${icon('arrow')}</button>
          <button type="button" class="ribbon-play"></button>
        </div>
      </article>`;

    const stage = $('.ribbon-stage',dialog);
    const count = $('.ribbon-controls span',dialog);
    const play = $('.ribbon-play',dialog);
    const close = $('.viewer-close',dialog);
    const buttons = $$('.ribbon-tabs button',dialog);
    const abort = new AbortController();
    const listen = (el, event, fn) => el.addEventListener(event,fn,{signal:abort.signal});
    let active = initial, period = 0, offset = 0, target = null, destination = null;
    let frame = 0, last = 0, drag = null, velocity = 0, ignoreUntil = 0;
    let paused = reduced.matches, expanded = false, saved = null;
    const slides = media.map((item,i) => {
      const movie = item.type === 'video';
      const el = document.createElement(movie ? 'div' : 'button');
      el.className = 'ribbon-card';
      el.style.setProperty('--ratio',item.w / item.h);
      if (!movie) {
        el.type = 'button';
        el.innerHTML = '<img draggable="false" decoding="async" alt="">';
        el.onclick = e => {
          if (e.detail && performance.now() < ignoreUntil) return;
          if (expanded) go(i);
          else enlarge(i);
        };
      }
      stage.append(el);
      return { item, el, movie, img: el.firstElementChild, visible:false, full:false };
    });
    function translate() {
      const label = (s,name) => $(s,dialog)?.setAttribute('aria-label', name);
      label('.ribbon-brand',t('首页','Home'));
      label('.viewer-close',expanded ? t('返回作品','Return to project') : t('关闭作品','Close project'));
      label('.ribbon-prev',t('上一张','Previous media'));
      label('.ribbon-next',t('下一张','Next media'));
      label('.ribbon-tabs',t('作品类型','Project sections'));
      $('.ribbon-copy p',dialog).textContent = t(copy[slug]?.summary || '',project.description[1]);
      buttons.forEach((b,i) => { b.textContent = t(tabs[i],['Identity','Motion'][i]); });
      slides.forEach(s => {
        if (s.img) s.img.alt = local(s.item.alt);
        s.player?.refresh();
      });
      updateControls();
    }
    function updateControls() {
      const current = slides[active];
      const v = current.player?.video;
      const stopped = v ? v.paused || v.ended : paused;
      play.innerHTML = icon(stopped ? 'play' : 'pause');
      play.setAttribute('aria-label',stopped ? t('播放','Play') : t('暂停','Pause'));
      play.hidden = expanded && !current.movie;
      buttons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.kind === group(current.item))));
      const text = pad(active+1) + ' / ' + pad(slides.length);
      if (count.textContent !== text) count.textContent = text;
    }
    function select(i) {
      if (i === active) return;
      active = i;
      updateControls();
      onChange(i);
    }
    function attachFilm(s,i) {
      s.player = site.createPlayer(s.el,s.item,{
        expand:() => enlarge(i), expanded:() => expanded,
        suppressClick:() => performance.now() < ignoreUntil
      });
      const v = s.player.video;
      v.muted = true;
      const mark = document.createElement('button');
      mark.type = 'button';
      mark.className = 'ribbon-mark';
      mark.onclick = () => toggleFilm(s);
      s.el.append(mark);
      const sync = () => {
        const stopped = v.paused || v.ended;
        mark.innerHTML = icon(stopped ? 'play' : 'pause');
        mark.setAttribute('aria-label',stopped ? t('播放视频','Play video') : t('暂停视频','Pause video'));
        if (active === i) updateControls();
      };
      for (const event of ['play','pause','ended']) listen(v,event,sync);
      sync();
    }
    function toggleFilm(s) {
      const v = s.player.video;
      s.userPaused = !v.paused && !v.ended;
      if (!s.userPaused) paused = false;
      s.player.toggle();
      start();
    }
    function pauseVideos() {
      slides.forEach(s => s.player?.video.pause());
    }
    function loadImage(s,original) {
      if (s.full || (s.img.hasAttribute('src') && !original)) return;
      s.full = original;
      s.img.src = original ? s.item.original : s.item.preview;
    }

    // The original carousel uses intrinsic widths and a circular coordinate system.
    const wrap = x => mod(x + period/2,period) - period/2;
    function layout() {
      if (!dialog.open || abort.signal.aborted) return;
      const height = stage.clientHeight;
      if (!height) return;
      let x = 0;
      for (const s of slides) {
        s.width = height * s.item.w / s.item.h;
        s.center = x + s.width/2;
        s.el.style.width = s.width + 'px';
        x += s.width + (expanded ? 33.6 : 28);
      }
      period = x;
      offset = slides[active].center;
      target = destination = null;
      velocity = 0;
      draw();
      start();
    }
    function draw() {
      const half = stage.clientWidth / 2;
      if (!half || !period) return;
      let nearest = active, best = Infinity;
      slides.forEach((s,i) => {
        const dx = wrap(s.center - offset);
        const distance = Math.abs(dx);
        const visible = distance < half + s.width/2 + 30;
        if (distance < best) { best = distance; nearest = i; }
        if (visible) {
          const edge = Math.min(1.4,distance/half);
          const scale = 1 - Math.min(.1,edge * .075);
          const angle = clamp(-dx/half*15,-18,18);
          s.el.style.transform = `translate3d(${half+dx-s.width/2}px,0,${-Math.min(90,edge*65)}px) rotateY(${angle}deg) scale(${scale})`;
          s.el.style.zIndex = 100 - Math.round(Math.min(90,edge*40));
          s.el.style.filter = `blur(${Math.max(0,edge-.42)**2*4}px)`;
        }
        if (!s.movie && distance < half + s.width/2 + 160) loadImage(s,expanded && distance <= s.width/2);
        if (visible !== s.visible) {
          s.visible = visible;
          s.el.classList.toggle('visible',visible);
          if (s.movie) {
            if (!s.player && visible) attachFilm(s,i);
            if (!visible) s.player.video.pause();
            else if (!paused && !s.userPaused && !s.player.video.ended) s.player.start();
          }
        }
      });
      if (destination === null) select(nearest);
    }
    function animate(now) {
      frame = 0;
      const ms = last ? Math.min(40,now-last) : 16.667;
      last = now;
      if (target !== null) {
        offset += (target-offset) * (1-Math.pow(.8,ms/16.667));
        if (Math.abs(target-offset) < .25) {
          offset = target;
          target = destination = null;
        }
      } else if (Math.abs(velocity) > .012) {
        const decay = Math.exp(-ms/150);
        offset += velocity * 150 * (1-decay);
        velocity *= decay;
      } else if (!expanded && !drag && !paused && !slides[active].movie) {
        offset -= .22 * ms / 16.667;
      } else { last = 0; return; }
      draw();
      start();
    }
    function start() {
      if (!frame && !document.hidden && !abort.signal.aborted) frame = requestAnimationFrame(animate);
    }
    function go(i) {
      i = mod(i,slides.length);
      velocity = 0;
      destination = i;
      target = offset + wrap(slides[i].center-offset);
      select(i);
      if (expanded && media[i].w / media[i].h !== Number(stage.style.getPropertyValue('--active-ratio'))) {
        const height = stage.clientHeight;
        stage.style.setProperty('--active-ratio',media[i].w / media[i].h);
        if (height !== stage.clientHeight) return layout();
      }
      if (reduced.matches) {
        offset = target;
        target = destination = null;
        draw();
      } else start();
    }
    $('.ribbon-prev',dialog).onclick = () => go(active-1);
    $('.ribbon-next',dialog).onclick = () => go(active+1);
    buttons.forEach(b => b.onclick = () => go(media.findIndex(m => group(m) === b.dataset.kind)));
    play.onclick = () => {
      const current = slides[active];
      if (current.player) return toggleFilm(current);
      paused = !paused;
      for (const s of slides) {
        if (!s.visible || !s.player) continue;
        if (paused) s.player.video.pause();
        else if (!s.userPaused && !s.player.video.ended) s.player.start();
      }
      updateControls();
      start();
    };

    // Keep the same media nodes when enlarging so playing films keep their position.
    function resizeStage() {
      const ratio = Math.max(...media.map(m => m.w/m.h));
      stage.style.setProperty('--max-ratio',ratio);
      stage.style.setProperty('--active-ratio',media[active].w / media[active].h);
      layout();
    }
    function enlarge(i) {
      if (expanded) return;
      saved = { scroll:dialog.scrollTop, index:active, relative:(offset-slides[active].center)/stage.clientHeight };
      expanded = true;
      select(i);
      dialog.classList.add('ribbon-large');
      dialog.scrollTop = 0;
      resizeStage();
      translate();
      close.focus({preventScroll:true});
    }
    function restore() {
      if (!expanded) return;
      expanded = false;
      if (!slides[active].movie) select(saved.index);
      dialog.classList.remove('ribbon-large');
      layout();
      if (active === saved.index) {
        offset += saved.relative * stage.clientHeight;
        draw();
      }
      dialog.scrollTop = saved.scroll;
      translate();
      (slides[active].movie ? $('.movie-surface',slides[active].el) : slides[active].el)?.focus({preventScroll:true});
      saved = null;
    }
    listen(stage,'pointerdown',e => {
      if (!e.isPrimary || e.button || e.target.closest('.transport,.ribbon-mark,.player-status') || slides[active].player?.isFull()) return;
      drag = { id:e.pointerId, x:e.clientX, y:e.clientY, lastX:e.clientX, time:e.timeStamp, from:offset, moved:false };
      velocity = 0;
      target = destination = null;
    });
    listen(window,'pointermove',e => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX-drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < (e.pointerType === 'touch' ? 12 : 8) || Math.abs(dx) < Math.abs(e.clientY-drag.y)) return;
        drag.moved = true;
        stage.setPointerCapture(e.pointerId);
        stage.classList.add('dragging');
      }
      const speed = (drag.lastX-e.clientX)/Math.max(4,e.timeStamp-drag.time);
      drag.speed = (drag.speed || 0)*.55 + clamp(speed,-1.5,1.5)*.45;
      drag.lastX = e.clientX;
      drag.time = e.timeStamp;
      offset = drag.from-dx;
      draw();
    });
    function release(e) {
      if (!drag || (e.pointerId !== undefined && drag.id !== e.pointerId)) return;
      if (drag.moved) {
        ignoreUntil = performance.now()+350;
        if (!reduced.matches && e.type === 'pointerup' && e.timeStamp-drag.time < 80) velocity = drag.speed;
      }
      drag = null;
      stage.classList.remove('dragging');
      start();
    }
    for (const event of ['pointercancel','pointerup','blur']) listen(window,event,release);
    listen(stage,'lostpointercapture',release);
    listen(stage,'click',e => {
      if (e.target === stage && expanded && performance.now() >= ignoreUntil) restore();
    });
    listen(document,'visibilitychange',() => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = last = 0;
        for (const s of slides) if (s.player) s.resume = !s.player.video.paused;
        pauseVideos();
      } else {
        for (const s of slides) if (s.resume && s.visible) s.player.start();
        start();
      }
    });
    listen(window,'resize',layout);
    listen(reduced,'change',() => { paused = reduced.matches; updateControls(); start(); });
    function keys(e) {
      const film = slides[active].player;
      if (e.key === ' ' && !e.target.closest('button,a')) {
        e.preventDefault();
        if (!e.repeat) play.click();
      } else if (['ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const dir = e.key === 'ArrowLeft' ? -1 : 1;
        if (film?.isFull()) film.jump(film.video.currentTime+dir*5,true);
        else go(active+dir);
      } else if (['Home','End'].includes(e.key) && !film?.isFull()) {
        e.preventDefault();
        go(e.key === 'Home' ? 0 : slides.length-1);
      }
    }
    return {
      layout:resizeStage, translate, keys, restore, pauseVideos,
      get player() { return slides[active].player; },
      get expanded() { return expanded; },
      destroy() {
        abort.abort();
        cancelAnimationFrame(frame);
        slides.forEach(s => s.player?.destroy());
      }
    };
  };
})();
