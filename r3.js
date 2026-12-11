(() => {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Появление блоков (.rev) без отрицательного rootMargin + страховка докрутки */
  const revs = [...document.querySelectorAll('.rev')];
  if (revs.length) {
    if (reduced || !('IntersectionObserver' in window)) {
      revs.forEach(el => el.classList.add('in'));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0.08 });
      revs.forEach(el => io.observe(el));

      const revealAtBottom = () => {
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
          revs.forEach(el => el.classList.add('in'));
        }
      };
      window.addEventListener('scroll', revealAtBottom, { passive: true });
    }
  }

  /* 2. Живой цикл шагов в сцене Auri (главная) */
  document.querySelectorAll('[data-auri-flow]').forEach(flow => {
    const steps = [...flow.querySelectorAll('.auri-step')];
    if (steps.length < 2 || reduced) return;
    let idx = 0;
    const setStep = (next) => {
      steps.forEach((s, i) => s.classList.toggle('is-active', i === next));
    };
    setStep(0);
    setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      idx = (idx + 1) % steps.length;
      setStep(idx);
    }, 3600);
  });

  /* 3. Интерактивные вкладки живой сцены на странице /auri.html */
  document.querySelectorAll('[data-auri-tabs]').forEach(container => {
    const tabs = [...container.querySelectorAll('[role="tab"]')];
    const panels = [...container.querySelectorAll('[data-tab-panel]')];
    if (!tabs.length || !panels.length) return;

    const activate = (id) => {
      tabs.forEach(t => {
        const active = t.getAttribute('data-tab-target') === id;
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      panels.forEach(p => {
        p.hidden = p.getAttribute('data-tab-panel') !== id;
      });
    };

    tabs.forEach(t => {
      t.addEventListener('click', () => activate(t.getAttribute('data-tab-target')));
    });
  });
})();
