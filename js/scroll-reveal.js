const revealGroups = [
  { selector: '.home-strip article', stagger: 120 },
  { selector: '.featured .section-heading', stagger: 0 },
  { selector: '.featured-card', stagger: 120 },
  { selector: '.about-details .content-card', stagger: 120 },
  { selector: '.project-card', stagger: 120 }
];
const revealTargets = revealGroups.flatMap(({ selector, stagger }) =>
  [...document.querySelectorAll(selector)].map((element, index) => {
    element.classList.add('scroll-reveal');
    element.style.setProperty('--scroll-reveal-delay', `${index * stagger}ms`);
    return element;
  })
);

if (revealTargets.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  revealTargets.forEach(element => revealObserver.observe(element));
} else {
  revealTargets.forEach(element => element.classList.add('is-revealed'));
}
