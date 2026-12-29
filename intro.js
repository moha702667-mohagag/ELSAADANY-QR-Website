(() => {
  const intro = document.getElementById('cinematicIntro');
  const skip = document.getElementById('skipIntro');
  if (!intro) return;

  const finish = () => {
    if (intro.classList.contains('intro-leaving')) return;
    intro.classList.add('intro-leaving');
    document.body.classList.remove('intro-lock');
    window.setTimeout(() => intro.remove(), 1150);
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    intro.remove();
    return;
  }

  document.body.classList.add('intro-lock');
  skip?.addEventListener('click', finish);
  window.setTimeout(finish, 7900);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.body.contains(intro)) finish();
  });
})();
