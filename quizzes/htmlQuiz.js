/*
  htmlQuiz.js — Quiz runner structure (HTML quiz)
  - Contains a placeholder questions array (no real questions added)
  - Implements the quiz flow: showQuestion, selectOption, nextQuestion, timer, endQuiz
  - Saves score to localStorage as 'quizScore' and 'quizName' then redirects to results template
  - This file is intentionally self-contained and attaches listeners on DOMContentLoaded
*/

(function () {
  // Questions array (15 professional HTML MCQs)
  const questions = [
    {
      question: 'What does HTML stand for?',
      options: ['Hyper Text Markup Language', 'Home Tool Markup Language', 'Hyperlinks and Text Markup Language', 'Hyperlinking Text Mark Language'],
      answer: 0
    },
    {
      question: 'Which element represents the root of an HTML document?',
      options: ['<body>', '<head>', '<html>', '<doctype>'],
      answer: 2
    },
    {
      question: 'Which tag is used for the largest heading level?',
      options: ['<h6>', '<h3>', '<h1>', '<header>'],
      answer: 2
    },
    {
      question: 'Which semantic element is intended for navigation links?',
      options: ['<section>', '<nav>', '<div>', '<aside>'],
      answer: 1
    },
    {
      question: 'Which element is used to mark up self-contained content that could be distributed independently (e.g., blog post)?',
      options: ['<article>', '<figure>', '<section>', '<main>'],
      answer: 0
    },
    {
      question: 'What attribute provides alternative text for an image for accessibility?',
      options: ['title', 'alt', 'description', 'caption'],
      answer: 1
    },
    {
      question: 'Which input type validates that the entered value is a valid email address?',
      options: ['text', 'email', 'tel', 'url'],
      answer: 1
    },
    {
      question: 'Which input type shows a color picker in supporting browsers?',
      options: ['palette', 'color', 'pick', 'swatch'],
      answer: 1
    },
    {
      question: 'Which HTML5 element is used to embed a native video player?',
      options: ['<movie>', '<video>', '<media>', '<embed>'],
      answer: 1
    },
    {
      question: 'In a table, which element defines a header cell?',
      options: ['<td>', '<th>', '<tr>', '<thead>'],
      answer: 1
    },
    {
      question: 'Which attribute on an anchor tag opens the linked document in a new browser tab?',
      options: ['rel="external"', 'target="_blank"', 'download', 'ref="new"'],
      answer: 1
    },
    {
      question: 'Which element groups related controls within a form and can include a caption?',
      options: ['<label>', '<fieldset>', '<legend>', '<formgroup>'],
      answer: 1
    },
    {
      question: 'What does the HTML5 <!DOCTYPE html> declaration do?',
      options: ['Declare a document fragment', 'Link a stylesheet', 'Signal the document is HTML5 and enable standards mode', 'Provide the page title'],
      answer: 2
    },
    {
      question: 'Which attribute makes an input field mandatory before form submission?',
      options: ['required', 'validate', 'placeholder', 'autofocus'],
      answer: 0
    },
    {
      question: 'Which is a recommended best practice for accessible form controls?',
      options: ['Use placeholder as the only label', 'Avoid labels and rely on visual hints', 'Associate a <label> with each control using the for/id attributes', 'Use <div> elements as labels'],
      answer: 2
    }
  ];

  let currentQuestion = 0;
  let score = 0;
  let countdown = null;
  let timeLeft = 60; // seconds per question

  // Internal guards to prevent double-advancing and to support cancelling auto-advance
  let autoAdvanceTimer = null;
  let advanceLock = false; // when true, ignores further advance requests until next question shown

  // DOM references (expected by the HTML template)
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
        // Lock options and show correct
        lockOptionsDueToTimeout();
      }
    }, 1000);
  }

  function stopTimer() {
    if (countdown) { clearInterval(countdown); countdown = null; }
  }

  function lockOptionsDueToTimeout() {
    // Disable option buttons
    const opts = document.querySelectorAll('.option-btn');
    opts.forEach((b) => { b.classList.add('disabled'); b.removeEventListener('click', optionClickHandler); });
    // Show correct answer
    const q = questions[currentQuestion];
    if (q && typeof q.answer === 'number') {
      const btn = document.querySelector(`.option-btn[data-index="${q.answer}"]`);
      if (btn) btn.classList.add('correct');
    }
    // schedule move to next after short delay (store timer so it can be cancelled)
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
      // Use textContent to avoid interpreting HTML in option text (e.g. <h1>)
      btn.textContent = choice;
      btn.addEventListener('click', optionClickHandler);
      container.appendChild(btn);
    });
  }

  function optionClickHandler(ev) {
    // ignore clicks while advancing/transitioning
    if (advanceLock) return;
    const btn = ev.currentTarget;
    const selected = Number(btn.dataset.index);
    selectOption(selected);
  }

  function selectOption(selectedIndex) {
    stopTimer();
    const q = questions[currentQuestion];
    const opts = document.querySelectorAll('.option-btn');
    opts.forEach((b) => {
      b.classList.add('disabled');
      b.removeEventListener('click', optionClickHandler);
      if (Number(b.dataset.index) === selectedIndex) b.classList.add('selected');
    });

    const correctIndex = q.answer;
    if (selectedIndex === correctIndex) {
      // correct
      const correctBtn = document.querySelector(`.option-btn[data-index="${correctIndex}"]`);
      if (correctBtn) correctBtn.classList.add('correct');
      score += 1;
    } else {
      const correctBtn = document.querySelector(`.option-btn[data-index="${correctIndex}"]`);
      if (correctBtn) correctBtn.classList.add('correct');
      const chosenBtn = document.querySelector(`.option-btn[data-index="${selectedIndex}"]`);
      if (chosenBtn) chosenBtn.classList.add('wrong');
    }

    // enable next button
    $id('next-btn').disabled = false;

    // automatically move to next after 2s (store timer so manual Next can cancel it)
    if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = setTimeout(() => { nextQuestion(); autoAdvanceTimer = null; }, 2000);
  }

  function showQuestion() {
    const q = questions[currentQuestion];
    if (!q) return endQuiz();
    $id('question-text').textContent = q.question;
    $id('question-count').textContent = `Question ${currentQuestion + 1}/${questions.length}`;
    $id('next-btn').disabled = true;
    // allow interactions for this question
    advanceLock = false;
    // clear any leftover timer
    if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
    renderOptions(q);
    updateProgress();
    startTimer();
  }

  // Update visual progress bar and percentage text
  function updateProgress() {
    const total = questions.length || 1;
    const current = Math.min(currentQuestion, total - 1);
    const pct = Math.round(((current + 1) / total) * 100);
    const bar = $id('progress-bar');
    const pctText = $id('progress-percentage');
    if (bar) {
      bar.style.width = pct + '%';
      bar.setAttribute('aria-valuenow', String(pct));
    }
    if (pctText) pctText.textContent = pct + '%';
  }

  function nextQuestion() {
    // prevent being called multiple times for same question
    if (advanceLock) return;
    advanceLock = true;
    // cancel any pending auto-advance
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
    // Save score and quiz name
    localStorage.setItem('quizScore', String(score));
    localStorage.setItem('quizName', 'HTML Quiz');
    // Redirect to results template (adjust path if you place results elsewhere)
    window.location.href = '../templates/results.html';
  }

  function attachUI() {
    const nextBtn = $id('next-btn');
    nextBtn.addEventListener('click', () => {
      // manual next cancels auto-advance and advances once
      if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
      nextQuestion();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    attachUI();
    showQuestion();
  });

  // Expose minimal API for debugging
  window.__HTMLQuiz = { questions };
})();
