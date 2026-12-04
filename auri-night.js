(() => {
  const heading = document.querySelector('.auri-word');
  if (!heading) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  heading.classList.add('is-live');
  let frame = 0;

  function paint() {
    frame = 0;
    if (reducedMotion.matches) {
      heading.style.removeProperty('--drift');
      return;
    }

    const progress = Math.min(1, Math.max(0, scrollY) / Math.max(1, innerHeight * .72));
    heading.style.setProperty('--drift', progress.toFixed(3));
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  const details = document.querySelector('.film-details');
  if (details) {
    details.addEventListener('toggle', () => {
      if (!details.open) details.querySelector('video').pause();
    });
  }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('pageshow', schedule);
  reducedMotion.addEventListener('change', schedule);
  schedule();
})();
