(() => {
  const heading = document.querySelector('.auri-word');
  const theatre = document.querySelector('.auri-theatre');
  const win = document.getElementById('theatreWindow');
  const tabs = [...document.querySelectorAll('.theatre-tab')];
  const scenes = [...document.querySelectorAll('.theatre-scene')];
  const winTitle = document.getElementById('winTitleText');
  const winPill = document.getElementById('winPillText');
  const progressFill = document.getElementById('winProgressFill');

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const desktopMQ = matchMedia('(min-width: 900px)');

  const META = [
    {
      title: '✦ Auri · Глава маркетинга · проект «Выпуск ролика и сайта»',
      pill: 'Шаг 1 из 3 · Поручение',
      fill: '33.3%'
    },
    {
      title: '✦ Auri · Рабочий стол команды · 3 специалиста в работе',
      pill: 'Шаг 2 из 3 · Рабочий стол',
      fill: '66.6%'
    },
    {
      title: '✦ Auri · Память проекта · всё сохранено на диске',
      pill: 'Шаг 3 из 3 · Память',
      fill: '100%'
    }
  ];

  let activeStep = 0;
  let manualLockUntil = 0;
  let frame = 0;

  if (heading) heading.classList.add('is-live');

  function setStep(idx) {
    const next = Math.max(0, Math.min(2, idx));
    if (next === activeStep && win && win.dataset.step === String(next)) return;
    activeStep = next;
    if (win) win.dataset.step = String(next);
    tabs.forEach((btn, i) => {
      const on = i === next;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    scenes.forEach((el, i) => {
      el.classList.toggle('is-active', i === next);
    });
    if (winTitle) winTitle.textContent = META[next].title;
    if (winPill) winPill.textContent = META[next].pill;
    if (progressFill) progressFill.style.width = META[next].fill;
  }

  function syncMode() {
    if (!theatre) return;
    const scrollDriven = desktopMQ.matches && !reducedMotion.matches;
    theatre.classList.toggle('is-scroll-driven', scrollDriven);
    if (!scrollDriven && win) {
      win.style.setProperty('--expand', '1');
    }
  }

  function paint() {
    frame = 0;
    if (heading) {
      if (reducedMotion.matches) {
        heading.style.removeProperty('--drift');
      } else {
        const progress = Math.min(1, Math.max(0, scrollY) / Math.max(1, innerHeight * .72));
        heading.style.setProperty('--drift', progress.toFixed(3));
      }
    }

    if (theatre && win && theatre.classList.contains('is-scroll-driven')) {
      const rect = theatre.getBoundingClientRect();
      const total = Math.max(1, theatre.offsetHeight - innerHeight);
      const passed = Math.max(0, Math.min(total, -rect.top));
      const p = passed / total;

      // Разворот окна начинается ещё на подходе к секции и доходит до 100% в начале сцены
      const approach = Math.max(0, Math.min(1, (innerHeight * .75 - rect.top) / (innerHeight * .85)));
      win.style.setProperty('--expand', approach.toFixed(3));

      if (Date.now() > manualLockUntil) {
        const step = p < 0.34 ? 0 : (p < 0.68 ? 1 : 2);
        setStep(step);
      }
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.step || 0);
      manualLockUntil = Date.now() + 1800;
      setStep(idx);
      if (theatre && theatre.classList.contains('is-scroll-driven')) {
        const top = theatre.offsetTop;
        const total = Math.max(1, theatre.offsetHeight - innerHeight);
        const targetY = top + total * (idx === 0 ? 0.08 : idx === 1 ? 0.5 : 0.92);
        scrollTo({ top: targetY, behavior: 'smooth' });
      }
    });
  });

  const details = document.querySelector('.film-details');
  if (details) {
    details.addEventListener('toggle', () => {
      if (!details.open) {
        const v = details.querySelector('video');
        if (v) v.pause();
      }
    });
  }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', () => { syncMode(); schedule(); }, { passive: true });
  addEventListener('pageshow', () => { syncMode(); schedule(); });
  reducedMotion.addEventListener('change', () => { syncMode(); schedule(); });
  desktopMQ.addEventListener('change', () => { syncMode(); schedule(); });

  syncMode();
  setStep(0);
  schedule();
})();
