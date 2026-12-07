/* 全站交互：主题切换 / 网格背景 / 导航光条 / 聚光 / 进度 / 代码复制 / 目录高亮 */

function initTheme() {
  const root = document.documentElement;
  const btn = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  if (!btn) return;

  const sync = () => {
    const dark = root.getAttribute('data-theme') === 'dark';
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    btn.setAttribute('aria-label', dark ? '切换到浅色' : '切换到深色');
  };
  sync();

  btn.addEventListener('click', (e) => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const x = (e as MouseEvent).clientX ?? window.innerWidth / 2;
    const y = (e as MouseEvent).clientY ?? 0;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    root.style.setProperty('--theme-reveal-origin', `${x}px ${y}px`);
    root.style.setProperty('--theme-reveal-radius', `${radius}px`);

    const apply = () => {
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch { /* noop */ }
      sync();
    };

    if (document.startViewTransition && !reduce) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
  });
}

function initClock() {
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-clock]'));
  if (!els.length) return;

  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Shanghai',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const tick = () => {
    const text = `CST ${fmt.format(new Date())}`;
    els.forEach((el) => { el.textContent = text; });
  };

  tick();
  window.setInterval(tick, 1000);
}

function initStage() {
  const stage = document.querySelector<HTMLElement>('[data-stage]');
  if (!stage) return;

  const video = stage.querySelector<HTMLVideoElement>('[data-stage-video]');

  if (video) {
    const source = video.dataset.src;
    if (source) {
      fetch(source)
        .then((response) => {
          if (!response.ok) throw new Error(`Video preload failed: ${response.status}`);
          return response.blob();
        })
        .then((blob) => {
          video.src = URL.createObjectURL(blob);
          return video.play();
        })
        .catch(() => {
          if (video.src !== source) video.src = source;
        void video.play().catch(() => undefined);
        });
    }
  }

  const revealItems = Array.from(stage.querySelectorAll<HTMLElement>('[data-stage-reveal]'));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      (entry.target as HTMLElement).classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.35 });

  revealItems.forEach((item) => observer.observe(item));
}

function initHeader() {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('is-solid', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggle = header.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  if (!toggle) return;
  const label = toggle.querySelector<HTMLElement>('.menu-toggle__text');

  const setOpen = (open: boolean) => {
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    if (label) label.textContent = open ? '关闭' : '菜单';
  };

  toggle.addEventListener('click', () => {
    setOpen(!header.classList.contains('menu-open'));
  });

  header.querySelectorAll<HTMLAnchorElement>('.mobile-panel a').forEach((a) => {
    a.addEventListener('click', () => setOpen(false));
  });
}

function initGrid() {
  const canvas = document.querySelector<HTMLCanvasElement>('.grid-canvas');
  if (!canvas) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#0f6b42';
  let w = 0, h = 0, dpr = 1;
  const spacing = 32;
  let mx = -1000, my = -1000;
  let raf = 0;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = accent;
    for (let x = spacing / 2; x < w; x += spacing) {
      for (let y = spacing / 2; y < h; y += spacing) {
        const dx = x - mx;
        const dy = y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const influence = Math.max(0, 1 - dist / 220);
        if (influence <= 0.02) {
          ctx.globalAlpha = 0.06;
          ctx.beginPath();
          ctx.arc(x, y, 1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = 0.06 + influence * 0.7;
          ctx.beginPath();
          ctx.arc(x, y, 1 + influence * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;
  };

  const loop = () => {
    if (!document.hidden) draw();
    raf = requestAnimationFrame(loop);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  if (!coarse && !reduce) {
    window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    window.addEventListener('pointerleave', () => { mx = -1000; my = -1000; });
    loop();
  } else {
    draw();
    window.addEventListener('resize', draw, { passive: true });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!coarse && !reduce) loop();
  });
}

function initNavCursor() {
  const nav = document.querySelector<HTMLElement>('.nav');
  if (!nav) return;
  const cursor = document.querySelector<HTMLElement>('.nav__cursor');
  if (!cursor) return;
  const coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (coarse) return;

  const moveTo = (el: HTMLElement) => {
    cursor.style.width = `${el.offsetWidth}px`;
    cursor.style.transform = `translateX(${el.offsetLeft}px)`;
    cursor.style.opacity = '1';
  };
  const hide = () => { cursor.style.opacity = '0'; cursor.style.width = '0px'; };

  nav.querySelectorAll<HTMLAnchorElement>('a').forEach((a) => {
    a.addEventListener('pointerenter', () => moveTo(a));
    a.addEventListener('focus', () => moveTo(a));
    a.addEventListener('blur', hide);
  });
  nav.addEventListener('pointerleave', hide);

  const active = nav.querySelector<HTMLAnchorElement>('[aria-current="page"]');
  if (active) requestAnimationFrame(() => moveTo(active));

  new ResizeObserver(() => {
    const cur = nav.querySelector<HTMLAnchorElement>(':hover') || active;
    if (cur) moveTo(cur);
  }).observe(nav);
}

function initSpotlight() {
  const coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (coarse) return;
  document.querySelectorAll<HTMLElement>('.row').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    });
  });
}

function initReadingProgress() {
  const bar = document.querySelector<HTMLElement>('.reading-progress');
  if (!bar) return;
  let ticking = false;
  const update = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const progress = max > 0 ? Math.min(1, h.scrollTop / max) : 0;
    bar.style.setProperty('--progress', String(progress));
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
}

function initCodeCopy() {
  document.querySelectorAll<HTMLPreElement>('.prose pre').forEach((pre) => {
    const fig = document.createElement('figure');
    fig.className = 'code-block';
    pre.parentNode?.insertBefore(fig, pre);
    fig.appendChild(pre);

    const btn = document.createElement('button');
    btn.className = 'code-block__copy';
    btn.type = 'button';
    btn.textContent = 'Copy';
    fig.appendChild(btn);

    btn.addEventListener('click', async () => {
      const code = pre.querySelector('code')?.textContent ?? pre.textContent ?? '';
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = 'Copied';
        setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
      } catch { /* noop */ }
    });
  });
}

function initToc() {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.toc a[href^="#"]'));
  if (!links.length) return;
  const targets = links
    .map((a) => ({ a, el: document.querySelector<HTMLElement>(a.getAttribute('href') || '') }))
    .filter((x): x is { a: HTMLAnchorElement; el: HTMLElement } => Boolean(x.el));
  if (!targets.length) return;

  let ticking = false;
  const update = () => {
    let current = targets[0];
    for (const t of targets) {
      if (t.el.getBoundingClientRect().top <= 96) current = t;
      else break;
    }
    links.forEach((a) => a.removeAttribute('aria-current'));
    current.a.setAttribute('aria-current', 'location');
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
}

function initQuiz() {
  document.querySelectorAll<HTMLButtonElement>('[data-quiz-mark]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.closest('[data-quiz-group]');
      group?.querySelectorAll<HTMLButtonElement>('[data-quiz-mark]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  const randomBtn = document.querySelector<HTMLButtonElement>('[data-quiz-random]');
  randomBtn?.addEventListener('click', () => {
    const box = document.querySelector<HTMLElement>('[data-quiz-card]');
    const qid = box?.querySelector<HTMLElement>('[data-qid]')?.getAttribute('data-qid');
    if (qid) box?.setAttribute('data-qid', String(Number(qid) + 1));
  });
}

function boot() {
  initTheme();
  initClock();
  initStage();
  initHeader();
  initGrid();
  initNavCursor();
  initSpotlight();
  initReadingProgress();
  initCodeCopy();
  initToc();
  initQuiz();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
