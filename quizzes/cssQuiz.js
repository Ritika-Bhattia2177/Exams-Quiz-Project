/*
  cssQuiz.js — Quiz runner (CSS quiz)
  Clean, modular, and guarded implementation to avoid double-advancing bugs.
*/

(function () {
  const questions = [
    {
      question: 'Which selector targets an element with id="main"?',
      options: ['.main', '#main', 'main', '*main'],
      answer: 1
    },
    {
      question: 'Which CSS property controls the space between the content and the border of an element?',
      options: ['margin', 'padding', 'gap', 'border-spacing'],
      answer: 1
    },
    {
      question: 'How do you make an element a flex container?',
      options: ['display:block', 'display:flex', 'flex-direction:row', 'display:inline'],
      answer: 1
    },
    {
      question: 'Which property defines the column sizes in a CSS Grid layout?',
      options: ['grid-template-columns', 'grid-columns', 'columns', 'template-columns'],
      answer: 0
    },
    {
      question: 'Which CSS unit is relative to the root element font-size (useful for scalable layouts)?',
      options: ['em', 'px', 'rem', 'vh'],
      answer: 2
    },
    {
      question: 'Which property hides an element but still preserves its space in the layout?',
      options: ['display:none', 'visibility:hidden', 'opacity:0', 'position:absolute'],
      answer: 1
    },
    {
      question: 'For z-index to take effect, an element must have which non-static position value?',
      options: ['static', 'relative', 'inherit', 'initial'],
      answer: 1
    },
    {
      question: 'Which has the highest specificity?',
      options: ['ID selector (#id)', 'Class selector (.class)', 'Element selector (div)', 'Inline style'],
      answer: 3
    },
    {
      question: 'Which pseudo-element selects the first letter of a block of text?',
      options: ['::before', ':first-child', '::first-letter', ':hover'],
      answer: 2
    },
    {
      question: 'Which property is used to create smooth transitions when a property value changes?',
      options: ['animation', 'transition', 'transform', 'interpolate'],
      answer: 1
    },
    {
      question: 'In a mobile-first responsive approach, which media-query feature is typically used?',
      options: ['max-width', 'min-width', 'device-width', 'orientation'],
      answer: 1
    },
    {
      question: 'How do you reference a custom property (CSS variable) named --main-color?',
      options: ['var(--main-color)', '$main-color', '--main-color', 'env(--main-color)'],
      answer: 0
    },
    {
      question: 'Which display value allows an element to size to its content but still accept width/height?',
      options: ['inline', 'block', 'inline-block', 'flex'],
      answer: 2
    },
    {
      question: 'Which flexbox property centers items along the main axis (row) inside the container?',
      options: ['align-items', 'justify-content', 'align-content', 'place-items'],
      answer: 1
    },
    {
      question: 'Which modern CSS feature allows styling based on the size of a container rather than the viewport?',
      options: ['@media queries', '@container queries', '@supports queries', '@viewport queries'],
      answer: 1
    }
  ];

  let currentQuestion = 0;
  let score = 0;
  let countdown = null;
  let timeLeft = 60;

  // Guards and timers to prevent double-advance
  let autoAdvanceTimer = null;
  let advanceLock = false;

  function $id(id) { return document.getElementById(id); }

  function startTimer() {
    stopTimer();
    timeLeft = 60;
    $id('timer').textContent = timeLeft + 's';
    countdown = setInterval(() => {
      timeLeft -= 1;
      $id('timer').textContent = timeLeft + 's';
      if (timeLeft <= 0) {
        stopTimer();
        lockOptionsDueToTimeout();
      }
    }, 1000);
  }

  function stopTimer() {
    if (countdown) { clearInterval(countdown); countdown = null; }
  }

  function lockOptionsDueToTimeout() {
    const opts = document.querySelectorAll('.option-btn');
    opts.forEach(b => { b.classList.add('disabled'); b.removeEventListener('click', optionClickHandler); });
    const q = questions[currentQuestion];
    if (q && typeof q.answer === 'number') {
      const btn = document.querySelector(`.option-btn[data-index="${q.answer}"]`);
      if (btn) btn.classList.add('correct');
    }
    if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = setTimeout(() => { nextQuestion(); autoAdvanceTimer = null; }, 2000);
  }

  function renderOptions(q) {
    const container = $id('options');
    container.innerHTML = '';
    q.options.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.type = 'button';
      btn.dataset.index = idx;
      // Render literal text for safety (prevents HTML parsing like '<h1>')
      btn.textContent = choice;
      btn.addEventListener('click', optionClickHandler);
      container.appendChild(btn);
    });
  }

  function optionClickHandler(ev) {
    if (advanceLock) return;
    const selected = Number(ev.currentTarget.dataset.index);
    selectOption(selected);
  }

  function selectOption(selectedIndex) {
    stopTimer();
    const q = questions[currentQuestion];
    const opts = document.querySelectorAll('.option-btn');
    opts.forEach(b => { b.classList.add('disabled'); b.removeEventListener('click', optionClickHandler); if (Number(b.dataset.index) === selectedIndex) b.classList.add('selected'); });

    const correctIndex = q.answer;
    if (selectedIndex === correctIndex) {
      const correctBtn = document.querySelector(`.option-btn[data-index="${correctIndex}"]`);
      if (correctBtn) correctBtn.classList.add('correct');
      score += 1;
    } else {
      const correctBtn = document.querySelector(`.option-btn[data-index="${correctIndex}"]`);
      if (correctBtn) correctBtn.classList.add('correct');
      const chosenBtn = document.querySelector(`.option-btn[data-index="${selectedIndex}"]`);
      if (chosenBtn) chosenBtn.classList.add('wrong');
    }

    $id('next-btn').disabled = false;
    if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = setTimeout(() => { nextQuestion(); autoAdvanceTimer = null; }, 2000);
  }

  function showQuestion() {
    const q = questions[currentQuestion];
    if (!q) return endQuiz();
    $id('question-text').textContent = q.question;
    $id('question-count').textContent = `Question ${currentQuestion + 1}/${questions.length}`;
    $id('next-btn').disabled = true;
    // ready to accept interactions
    advanceLock = false;
    if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
    renderOptions(q);
    updateProgress();
    startTimer();
  }

  function updateProgress() {
    const total = questions.length || 1;
    const current = Math.min(currentQuestion, total - 1);
    const pct = Math.round(((current + 1) / total) * 100);
    const bar = $id('progress-bar');
    const pctText = $id('progress-percentage');
    if (bar) { bar.style.width = pct + '%'; bar.setAttribute('aria-valuenow', String(pct)); }
    if (pctText) pctText.textContent = pct + '%';
  }

  function nextQuestion() {
    if (advanceLock) return;
    advanceLock = true;
    if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
    stopTimer();
    currentQuestion += 1;
    if (currentQuestion >= questions.length) {
      endQuiz();
    } else {
      showQuestion();
    }
  }

  function endQuiz() {
    localStorage.setItem('quizScore', String(score));
    localStorage.setItem('quizName', 'CSS Quiz');
    window.location.href = '../templates/results.html';
  }

  function attachUI() {
    const nextBtn = $id('next-btn');
    nextBtn.addEventListener('click', () => {
      if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
      nextQuestion();
    });
  }

  document.addEventListener('DOMContentLoaded', () => { attachUI(); showQuestion(); });
  window.__CSSQuiz = { questions };
})();
