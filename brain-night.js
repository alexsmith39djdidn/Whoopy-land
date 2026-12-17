(() => {
  const aura = document.getElementById('teamAura');
  const note = document.getElementById('teamNote');
  const chips = [...document.querySelectorAll('.team-chip')];
  const orbs = [...document.querySelectorAll('.t-orb')];
  if (!aura) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  function paint() {
    frame = 0;
    if (reducedMotion.matches) {
      aura.style.setProperty('--spread', '0');
      return;
    }
    const maxScroll = Math.max(260, innerHeight * 0.85);
    const spread = Math.min(1, Math.max(0, scrollY / maxScroll));
    aura.style.setProperty('--spread', spread.toFixed(3));
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function focusMember(member, keepActive) {
    orbs.forEach((o) => {
      o.classList.toggle('is-focused', o.dataset.member === member);
    });
    if (member) {
      aura.classList.add('has-focus');
    } else {
      aura.classList.remove('has-focus');
    }
    if (keepActive) {
      chips.forEach((c) => {
        const on = c.dataset.member === member;
        c.classList.toggle('is-active', on);
        if (on && note && c.dataset.note) note.textContent = c.dataset.note;
      });
    }
  }

  chips.forEach((chip) => {
    chip.addEventListener('click', () => focusMember(chip.dataset.member, true));
    chip.addEventListener('mouseenter', () => {
      focusMember(chip.dataset.member, false);
      if (note && chip.dataset.note) note.textContent = chip.dataset.note;
    });
    chip.addEventListener('mouseleave', () => {
      aura.classList.remove('has-focus');
      orbs.forEach((o) => o.classList.remove('is-focused'));
      const active = chips.find((c) => c.classList.contains('is-active'));
      if (active && note && active.dataset.note) note.textContent = active.dataset.note;
    });
  });

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  reducedMotion.addEventListener('change', schedule);
  schedule();
})();
