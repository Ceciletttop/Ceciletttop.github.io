(() => {
  'use strict';
  const site = window.CECILE;
  const root = document.documentElement;
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const cn = () => root.lang !== 'en';
  const t = (zh, en) => cn() ? zh : en;
  const local = pair => t(...pair);
  const pad = x => String(x).padStart(2, '0');
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const time = seconds => {
    const total = Math.floor(Math.max(0, seconds || 0));
    return pad(Math.floor(total / 60)) + ':' + pad(total % 60);
  };
  const escape = value => String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
  const icon = (name, cls = '') => `<svg class="icon ${cls}" aria-hidden="true"><use href="#${name}"/></svg>`;
  const find = slug => site.projects.find(p => p.slug === slug);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 770px)');
  function economize() {
    const net = navigator.connection;
    return net?.saveData || /2g|3g/.test(net?.effectiveType || '') ||
      (location.protocol !== 'file:' && net?.downlink > 0 && net.downlink < 2.8);
  }
  const staticPage = document.title;
  const mast = $('#mast');
  const menu = $('#menu');
  const nav = $('#navigation');
  const desktop = matchMedia('(width > 770px) and (pointer: fine)');
  const progress = $('.scroll-progress', mast);
  const notice = $('#notice');
  const save = (key, value) => {
    try { localStorage.setItem('cecile-edition:' + key, value); } catch {}
  };

  function toast(message) {
    clearTimeout(toast.timeout);
    notice.textContent = message;
    notice.classList.add('visible');
    toast.timeout = setTimeout(() => notice.classList.remove('visible'), 2200);
  }
  function updateTheme() {
    const dark = root.dataset.theme === 'dark';
    $('meta[name="theme-color"]').content = dark ? '#181817' : '#f8f7f4';
    for (const toggle of $$('[data-theme-btn]')) {
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.setAttribute('aria-label', dark ? t('切换浅色外观', 'Switch to light mode') : t('切换深色外观', 'Switch to dark mode'));
    }
  }
  function updateLanguage() {
    for (const el of $$('[data-zh][data-en]')) el.textContent = t(el.dataset.zh, el.dataset.en);
    for (const el of $$('[data-alt]')) {
      el.dataset.original ||= el.getAttribute('aria-label');
      el.setAttribute('aria-label', t(el.dataset.original, el.dataset.alt));
    }
    for (const el of $$('[data-language]')) {
      el.textContent = t('EN', '中');
      el.lang = t('en', 'zh-CN');
      el.setAttribute('aria-label', t('EN · View in English', '中 · 切换到中文'));
    }
    for (const [i, img] of $$('.print img').entries()) {
      img.dataset.zhAlt ||= img.alt;
      img.alt = t(img.dataset.zhAlt, ['Portrait among green leaves', 'A qipao in dappled light', 'Hydrangeas and a bow', 'A portrait in a hedge maze'][i]);
    }
    setMenu(menu.getAttribute('aria-expanded') === 'true');
    updateTheme();
    document.dispatchEvent(new Event('edition:language'));
  }
  function setMenu(open) {
    mast.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', String(open));
    const action = open ? t('关闭菜单','Close menu') : t('打开菜单','Open menu');
    menu.setAttribute('aria-label', desktop.matches && cn() ? (open ? 'Close' : 'Menu') + ' · ' + action : action);
  }
  const extra = document.createElement('div');
  extra.className = 'nav-extras';
  extra.append($('[data-language]').cloneNode(true), $('[data-theme-btn]').cloneNode(true));
  nav.append(extra);

  async function copyContact(btn) {
    const value = site[btn.dataset.copy];
    const text = btn.previousElementSibling;
    let sent = false;
    try {
      await navigator.clipboard.writeText(value);
      sent = true;
    } catch {
      // On a local file Safari can require a selection for copying.
      const buffer = document.createElement('textarea');
      buffer.value = value;
      buffer.readOnly = true;
      buffer.style.cssText = 'position:fixed;inset:0 auto auto 0;opacity:0;font-size:16px';
      document.body.append(buffer);
      buffer.select();
      try { sent = document.execCommand('copy'); } catch {}
      buffer.remove();
      btn.focus({ preventScroll: true });
    }
    if (sent) {
      btn.innerHTML = icon('check');
      clearTimeout(btn.restoreCopy);
      btn.restoreCopy = setTimeout(() => { btn.innerHTML = icon('duplicate'); }, 2000);
      toast(btn.dataset.copy === 'email' ? t('邮箱已复制','Email copied') : t('微信号已复制','WeChat ID copied'));
    } else {
      const selection = getSelection();
      const range = document.createRange();
      range.selectNodeContents($('strong', text) || text);
      selection.removeAllRanges();
      selection.addRange(range);
      toast(t('已选中，请手动复制','Selected. Copy with your device.'));
    }
  }
  menu.addEventListener('click', () => {
    setMenu(menu.getAttribute('aria-expanded') !== 'true');
    if (mast.classList.contains('menu-open') && menu.matches(':focus-visible')) {
      if (desktop.matches) nav.scrollTop = 0;
      $('a', nav).focus({ preventScroll: desktop.matches });
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mast.classList.contains('menu-open')) {
      setMenu(false);
      menu.focus({ preventScroll: desktop.matches });
    }
  });
  const closeOutside = event => {
    if (!mast.classList.contains('menu-open')) return;
    const inside = desktop.matches ? event.target.closest('#navigation, .mast-tools') : mast.contains(event.target);
    if (!inside) setMenu(false);
  };
  document.addEventListener('pointerdown', closeOutside);
  document.addEventListener('focusin', closeOutside);
  mobile.addEventListener('change', () => setMenu(false));
  desktop.addEventListener('change', () => { setMenu(false); scheduleDock(); });
  document.addEventListener('click', event => {
    const el = event.target.closest('button, a');
    if (!el) return;
    if (el.matches('a')) setMenu(false);
    if (el.matches('[data-theme-btn]')) {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      save('theme', root.dataset.theme);
      updateTheme();
    } else if (el.matches('[data-language]')) {
      root.lang = cn() ? 'en' : 'zh-CN';
      save('language', root.lang);
      updateLanguage();
    } else if (el.matches('[data-copy]')) copyContact(el);
  });

  // Keep the original portfolio's no-drag interaction on the artwork.
  for (const name of ['contextmenu', 'dragstart']) {
    document.addEventListener(name, event => {
      if (event.target.closest('img,video,.arc-item,.tile-image,.frame-view')) event.preventDefault();
    }, true);
  }
  const sections = $$('#navigation a').map(a => ({ a, el: $(a.hash) }));
  let pending = false;
  function dock() {
    const maxScroll = root.scrollHeight - innerHeight;
    if (desktop.matches) {
      const percent = maxScroll > 0 ? clamp(Math.round(scrollY / maxScroll * 100), 0, 100) : 0;
      if (progress.getAttribute('aria-valuenow') !== String(percent)) {
        progress.setAttribute('aria-valuenow', String(percent));
        progress.textContent = percent + '%';
      }
    }
    mast.classList.toggle('docked', scrollY > 56);
    const last = scrollY >= maxScroll - 6;
    const current = last ? sections.at(-1) : sections.filter(s => s.el.getBoundingClientRect().top < innerHeight * .44).at(-1);
    for (const s of sections) {
      if (s === current) s.a.setAttribute('aria-current','location');
      else s.a.removeAttribute('aria-current');
    }
    pending = false;
  }
  function scheduleDock() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(dock);
  }
  addEventListener('scroll', scheduleDock, { passive: true });
  addEventListener('resize', scheduleDock);
  new ResizeObserver(scheduleDock).observe($('main'));
  document.addEventListener('edition:layout', scheduleDock);
  Object.assign(site, { $, $$, t, cn, local, pad, mod, clamp, time, escape, icon, find, reduced, mobile, economize, staticPage, toast, updateTheme, updateLanguage });
  updateLanguage();
  scheduleDock();
})();
