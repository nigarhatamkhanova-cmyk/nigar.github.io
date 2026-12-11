const stages = [
  {
    title: 'Meet Nigar',
    body: 'Nigar Hatamkhanova is a first-year Computer Engineering student at ADA University.',
    question: 'Which university does Nigar study at?',
    options: ['ADA University', 'Oxford University', 'Baku State University'],
    answer: 'ADA University'
  },
  {
    title: 'My Education',
    body: 'I study Computer Engineering at ADA University. My admission year is 2026.',
    question: 'What is Nigar’s major?',
    options: ['Computer Engineering', 'Business', 'Architecture'],
    answer: 'Computer Engineering'
  },
  {
    title: 'My Interests',
    body: 'I enjoy building with LEGO, drawing and sketching, listening to different genres of music, and watching movies.',
    question: 'Which is one of Nigar’s interests?',
    options: ['LEGO building', 'Mountain racing', 'Cooking professionally'],
    answer: 'LEGO building'
  },
  {
    title: 'My Experience',
    body: 'I have participated in WUF13 volunteering.',
    question: 'Which volunteering activity is listed in Nigar’s portfolio?',
    options: ['WUF13 volunteering', 'Animal shelter volunteering', 'Sports coaching'],
    answer: 'WUF13 volunteering'
  },
  {
    title: 'My Skills',
    body: 'My technical skills are Python, HTML and JavaScript. My soft skills are communication, teamwork and problem-solving.',
    question: 'Which is one of Nigar’s technical skills?',
    options: ['Python', 'Public speaking', 'Teamwork'],
    answer: 'Python'
  }
];

const board = document.querySelector('#story-stage');
if (board) {
  const character = document.querySelector('#story-minifigure');
  const panel = document.querySelector('#story-panel');
  const count = document.querySelector('#progress-count');
  const fill = document.querySelector('#progress-fill');
  const progress = document.querySelector('.progress-line[role="progressbar"]');
  const completion = document.querySelector('#completion');
  const confetti = document.querySelector('#completion-confetti');
  const reset = document.querySelector('#reset-game');
  const playAgain = document.querySelector('#play-again');
  const controls = {
    left: document.querySelector('#story-left'),
    up: document.querySelector('#story-up'),
    open: document.querySelector('#story-open'),
    right: document.querySelector('#story-right')
  };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let unlocked = Number(localStorage.getItem('nigar-bricks-unlocked') || 0);
  let currentBrick = -1;
  let approachTarget = null;
  let isMoving = false;
  let movementTimer = 0;
  let activeStage = null;
  let confettiTimer = 0;

  unlocked = Math.max(0, Math.min(stages.length, unlocked));
  currentBrick = unlocked > 0 ? unlocked - 1 : -1;

  function getBrick(index) {
    return board.querySelector(`[data-stage="${index}"]`);
  }

  function getPosition(stage, approach) {
    const sceneRect = board.getBoundingClientRect();
    const figureWidth = character.getBoundingClientRect().width || character.offsetWidth;
    const platform = board.querySelector('.story-platform');
    let targetBrick;
    let anchorTop;
    let left;

    if (stage < 0) {
      targetBrick = getBrick(0);
      anchorTop = platform.getBoundingClientRect().top;
      left = targetBrick.getBoundingClientRect().left - sceneRect.left - figureWidth - 10;
    } else {
      targetBrick = getBrick(stage);
      const targetRect = targetBrick.getBoundingClientRect();
      if (approach) {
        left = targetRect.left - sceneRect.left - figureWidth - 8;
        anchorTop = currentBrick >= 0 ? getBrick(currentBrick).getBoundingClientRect().top : platform.getBoundingClientRect().top;
      } else {
        left = targetRect.left - sceneRect.left + (targetRect.width - figureWidth) / 2;
        anchorTop = targetRect.top;
      }
    }

    return {
      left: Math.max(0, left),
      bottom: sceneRect.bottom - anchorTop
    };
  }

  function placeCharacter(stage, approach) {
    const position = getPosition(stage, approach);
    character.style.left = `${position.left}px`;
    character.style.bottom = `${position.bottom}px`;
  }

  function closePanel() {
    activeStage = null;
    panel.classList.remove('is-visible');
    panel.classList.add('hidden');
  }

  function updateControls() {
    controls.left.disabled = isMoving || (approachTarget === null && currentBrick < 0);
    controls.right.disabled = isMoving || approachTarget !== null || currentBrick >= stages.length - 1 || currentBrick + 1 > unlocked;
    controls.up.disabled = isMoving || approachTarget === null;
    controls.open.disabled = isMoving || currentBrick < 0 || currentBrick > unlocked;
  }

  function update() {
    board.querySelectorAll('.story-brick').forEach((brick, index) => {
      brick.classList.toggle('locked', index > unlocked);
      brick.classList.toggle('discovered', index < unlocked);
      brick.setAttribute('aria-label', `Brick ${index + 1}: ${stages[index].title}${index < unlocked ? ', discovered' : index === unlocked ? ', ready to discover' : ', locked'}`);
    });
    count.textContent = `${unlocked}/5`;
    fill.style.width = `${unlocked * 20}%`;
    progress.setAttribute('aria-valuenow', String(unlocked));
    completion.classList.toggle('hidden', unlocked !== stages.length);
    if (unlocked === stages.length) closePanel();
    updateControls();
  }

  function animateTo(position, motion, duration) {
    window.clearTimeout(movementTimer);
    isMoving = true;
    closePanel();
    character.classList.add(motion);
    character.style.left = `${position.left}px`;
    character.style.bottom = `${position.bottom}px`;
    updateControls();

    movementTimer = window.setTimeout(() => {
      character.classList.remove('is-walking', 'is-jumping');
      isMoving = false;
      updateControls();
    }, duration);
  }

  function walkForward() {
    if (isMoving || approachTarget !== null || currentBrick >= stages.length - 1) return;
    const next = currentBrick + 1;
    if (next > unlocked) return;
    approachTarget = next;
    animateTo(getPosition(next, true), 'is-walking', 560);
  }

  function walkBackward() {
    if (isMoving) return;
    if (approachTarget !== null) {
      approachTarget = null;
      animateTo(getPosition(currentBrick, false), 'is-walking', 560);
      return;
    }
    if (currentBrick < 0) return;
    currentBrick -= 1;
    animateTo(getPosition(currentBrick, false), 'is-walking', 560);
  }

  function jumpForward() {
    if (isMoving || approachTarget === null || approachTarget > unlocked) return;
    currentBrick = approachTarget;
    approachTarget = null;
    animateTo(getPosition(currentBrick, false), 'is-jumping', 640);
    const landedBrick = getBrick(currentBrick);
    landedBrick.classList.add('just-unlocked');
    window.setTimeout(() => landedBrick.classList.remove('just-unlocked'), 500);
  }

  function showStage(index) {
    if (isMoving || currentBrick !== index || index > unlocked) return;
    const stage = stages[index];
    activeStage = index;
    panel.classList.remove('hidden');
    panel.classList.add('is-visible');
    panel.innerHTML = `<p class="eyebrow">BRICK ${index + 1} · DISCOVERED</p><h3>${stage.title}</h3><p>${stage.body}</p>${index < unlocked ? '<p class="feedback">This chapter is already unlocked. You can explore it again!</p>' : `<form class="question-form" id="stage-question"><label for="stage-answer">${stage.question}</label><select id="stage-answer" required><option value="">Choose an answer</option>${stage.options.map(option => `<option>${option}</option>`).join('')}</select><button class="button" type="submit">Check answer</button><p class="feedback" id="answer-feedback" aria-live="polite"></p></form>`}`;

    const form = panel.querySelector('#stage-question');
    if (!form) return;
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (activeStage !== index || currentBrick !== index) return;
      const selected = panel.querySelector('#stage-answer').value;
      const feedback = panel.querySelector('#answer-feedback');
      if (selected !== stage.answer) {
        feedback.textContent = 'Not quite. Try again!';
        return;
      }

      const previousUnlocked = unlocked;
      unlocked = Math.max(unlocked, index + 1);
      localStorage.setItem('nigar-bricks-unlocked', String(unlocked));
      feedback.textContent = 'Correct! The next brick is unlocked.';
      getBrick(Math.min(index + 1, stages.length - 1)).classList.add('just-unlocked');
      update();
      if (previousUnlocked < stages.length && unlocked === stages.length) celebrateCompletion();
    });
  }

  function celebrateCompletion() {
    if (reducedMotion.matches) return;
    const colors = ['#d93636', '#e9b9ba', '#faf0d7', '#e8ddc8', '#f2c94c'];
    const pieces = [
      [-96, -46], [-72, -22], [-48, -62], [-23, -35], [3, -58],
      [29, -39], [56, -62], [83, -30], [105, -48], [-84, 20],
      [-52, 36], [-15, 19], [24, 34], [62, 18], [94, 29]
    ];
    pieces.forEach(([x, y], index) => {
      const piece = document.createElement('span');
      const shape = index % 5 === 0 ? 'brick' : index % 3 === 0 ? 'circle' : 'rectangle';
      piece.className = `confetti-piece ${shape}`;
      piece.style.setProperty('--confetti-color', colors[index % colors.length]);
      piece.style.setProperty('--drift-x', `${x}px`);
      piece.style.setProperty('--drift-y', `${Math.abs(x) * 0.28 + 70 + Math.abs(y)}px`);
      piece.style.setProperty('--turn', `${index % 2 === 0 ? 1 : -1 * (120 + index * 23)}deg`);
      piece.style.setProperty('--confetti-delay', `${(index % 4) * 35}ms`);
      confetti.append(piece);
    });
    window.clearTimeout(confettiTimer);
    confettiTimer = window.setTimeout(() => confetti.replaceChildren(), 2900);
  }

  function resetGame() {
    window.clearTimeout(movementTimer);
    window.clearTimeout(confettiTimer);
    confetti.replaceChildren();
    unlocked = 0;
    currentBrick = -1;
    approachTarget = null;
    isMoving = false;
    activeStage = null;
    localStorage.removeItem('nigar-bricks-unlocked');
    panel.classList.remove('hidden');
    panel.innerHTML = '<p class="eyebrow">YOUR FIRST BRICK IS READY</p><h3>Walk to “Meet Nigar” and press A to begin.</h3><p>Each brick reveals a chapter. Answer a short question to unlock the next one.</p>';
    placeCharacter(-1, false);
    character.classList.remove('is-walking', 'is-jumping');
    update();
  }

  controls.left.addEventListener('click', walkBackward);
  controls.right.addEventListener('click', walkForward);
  controls.up.addEventListener('click', jumpForward);
  controls.open.addEventListener('click', () => showStage(currentBrick));
  if (reset) reset.addEventListener('click', resetGame);
  if (playAgain) playAgain.addEventListener('click', resetGame);

  function isTextEntry(target) {
    return target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName));
  }

  window.addEventListener('keydown', event => {
    if (isTextEntry(event.target) || event.repeat) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      walkBackward();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      walkForward();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      jumpForward();
    } else if (event.key.toLowerCase() === 'a') {
      event.preventDefault();
      showStage(currentBrick);
    }
  });

  window.addEventListener('resize', () => {
    if (!isMoving) placeCharacter(approachTarget === null ? currentBrick : approachTarget, approachTarget !== null);
  }, { passive: true });

  if (unlocked > 0 && unlocked < stages.length) showStage(currentBrick);
  character.classList.add('is-positioning');
  placeCharacter(currentBrick, false);
  character.getBoundingClientRect();
  window.requestAnimationFrame(() => character.classList.remove('is-positioning'));
  update();
}