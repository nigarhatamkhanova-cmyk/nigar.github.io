const modal = document.querySelector('#project-modal');

if (modal) {
  const image = modal.querySelector('#project-modal-image');
  const eyebrow = modal.querySelector('#project-modal-eyebrow');
  const title = modal.querySelector('#project-modal-title');
  const copy = modal.querySelector('#project-modal-copy');
  const link = modal.querySelector('#project-modal-link');
  const closeButton = modal.querySelector('.modal-close');
  let previousFocus = null;

  const projectDetails = {
    'logic-gates': {
      eyebrow: 'SITE 1101 · TEAM 28',
      title: 'Logic Gates',
      copy: 'In this project, I learned and built logic gates: AND, NOT, OR. My responsibilities included explaining the construction and editing the video.',
      image: 'assets/images/logic-gates.jpeg',
      href: 'https://www.youtube.com/watch?v=xlB8bjCHlRU&t=194s',
      alt: 'Logic Gates project image'
    },
    'hour-of-ai': {
      eyebrow: 'HOUR OF CODE / AI',
      title: 'Hour of AI',
      copy: 'I explained the random algorithm and took an active part in the Hour of AI session. I learned to explain concepts clearly and make activities engaging.',
      image: 'assets/images/hour-of-ai.png',
      href: 'https://www.youtube.com/watch?v=fPgjDA2SlWQ',
      alt: 'Hour of AI project image'
    },
    robotics: {
      eyebrow: 'TEAM 28',
      title: 'Robotics',
      copy: 'I built and coded a LEGO robot that uses a light sensor to follow a dark line on a light surface. I learned how sensor values, code adjustments, and calibration guide a robot.',
      image: 'assets/images/robotics.jpeg',
      href: 'https://www.youtube.com/watch?v=bM6X9_57TtU',
      alt: 'LEGO Robotics project image'
    }
  };

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
  }

  document.querySelectorAll('[data-project-open]').forEach(trigger => {
    trigger.addEventListener('click', event => {
      event.preventDefault();
      const project = projectDetails[trigger.dataset.projectOpen];
      if (!project) return;
      previousFocus = trigger;
      eyebrow.textContent = project.eyebrow;
      title.textContent = project.title;
      copy.textContent = project.copy;
      image.src = project.image;
      image.alt = project.alt;
      link.href = project.href;
      modal.hidden = false;
      document.body.classList.add('modal-open');
      closeButton.focus();
    });
  });

  closeButton.addEventListener('click', closeModal);
  modal.addEventListener('click', event => {
    if (event.target === modal) closeModal();
  });
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !modal.hidden) closeModal();
  });
}