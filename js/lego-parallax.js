const main = document.querySelector('main');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (main) {
  const parallaxLayer = document.createElement('div');
  const speeds = [0.18, 0.3, 0.22, 0.34, 0.16, 0.26, 0.2, 0.32];
  parallaxLayer.className = 'lego-parallax';
  parallaxLayer.setAttribute('aria-hidden', 'true');
  speeds.forEach((speed, index) => {
    const brick = document.createElement('span');
    brick.className = `ambient-brick ambient-brick-${['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][index]}`;
    brick.dataset.speed = String(speed);
    parallaxLayer.append(brick);
  });
  main.prepend(parallaxLayer);
}

const parallaxLayer = document.querySelector('.lego-parallax');

if (parallaxLayer && !prefersReducedMotion.matches) {
  const bricks = [...parallaxLayer.querySelectorAll('[data-speed]')];
  let pointerX = 0;
  let pointerY = 0;
  let animationFrame = 0;

  function updateParallax() {
    const scrollOffset = window.scrollY * 0.04;
    bricks.forEach(brick => {
      const speed = Number(brick.dataset.speed);
      brick.style.setProperty('--parallax-x', `${pointerX * speed * 16}px`);
      brick.style.setProperty('--parallax-y', `${pointerY * speed * 12 + scrollOffset * speed}px`);
    });
    animationFrame = 0;
  }

  function scheduleParallaxUpdate() {
    if (!animationFrame) animationFrame = window.requestAnimationFrame(updateParallax);
  }

  window.addEventListener('pointermove', event => {
    pointerX = event.clientX / window.innerWidth * 2 - 1;
    pointerY = event.clientY / window.innerHeight * 2 - 1;
    scheduleParallaxUpdate();
  }, { passive: true });
  window.addEventListener('scroll', scheduleParallaxUpdate, { passive: true });
  window.addEventListener('resize', scheduleParallaxUpdate, { passive: true });
}
