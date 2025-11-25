/*
  jsQuiz.js — Quiz runner (JavaScript quiz)
  Clean, modular runner that prevents double-advance and keeps scoring accurate.
*/

(function(){
  const questions = [
    { question: 'Which keyword declares a block-scoped variable that can be reassigned?', options: ['var','let','const','static'], answer: 1 },
    { question: 'Which keyword declares a constant whose value cannot be reassigned?', options: ['let','const','var','immutable'], answer: 1 },
    { question: 'What is the typeof [] (an array) in JavaScript?', options: ['array','object','list','undefined'], answer: 1 },
    { question: 'Which syntax creates an arrow function that returns x + y?', options: ['function(x,y) { return x+y }','(x, y) => x + y','=> (x,y) { x + y }','function => x + y'], answer: 1 },
    { question: 'Which Array method creates a new array with results of calling a function on every element?', options: ['forEach','map','filter','reduce'], answer: 1 },
    { question: 'Which loop will iterate over the enumerable property names of an object?', options: ['for...of','for...in','forEach','while'], answer: 1 },
    { question: 'How do you attach a click event listener to a button with id="btn"?', options: ['btn.onclick = handle','document.getElementById("btn").addEventListener("click", handle)','on("click", "#btn", handle)','document.querySelector("#btn").listen("click", handle)'], answer: 1 },
    { question: 'Which ES6 feature allows embedding expressions inside strings using backticks?', options: ['template literals','string interpolation (old)','concatenation','format strings'], answer: 0 },
    { question: 'What is the output of: console.log(0 == false)?', options: ['true','false','TypeError','undefined'], answer: 0 },
    { question: 'Which scope rules allow a variable declared with var inside a function to be hoisted?', options: ['Block scope','Function scope','Module scope','Global scope only'], answer: 1 },
    { question: 'Which operator is used to check both value and type equality?', options: ['==','=','===','!=='], answer: 2 },
    { question: 'How do you safely access a deeply nested property without throwing if an intermediate is undefined?', options: ['object && object.prop && object.prop.sub','object?.prop?.sub','object.prop.sub || null','object.prop?.sub?'], answer: 1 },
    { question: 'Which method converts a JSON string into a JavaScript object?', options: ['JSON.stringify()','JSON.parse()','JSON.toObject()','JSON.from()'], answer: 1 },
    { question: 'Which statement correctly catches runtime errors thrown inside a try block?', options: ['try { } catch (e) { }','try (e) { } catch { }','catch (e) { } try { }','try { } finally (e) { }'], answer: 0 },
    { question: 'Which array method reduces values to a single value using an accumulator?', options: ['map','filter','reduce','concat'], answer: 2 }
  ];

  let currentQuestion = 0;
  let score = 0;
  let countdown = null;
  let timeLeft = 60;

  // Guards and timers to prevent double-advance
  let autoAdvanceTimer = null;
  let advanceLock = false;

  function $id(id){ return document.getElementById(id); }

  function startTimer(){
    stopTimer();
    timeLeft = 60;
    $id('timer').textContent = timeLeft + 's';
    countdown = setInterval(()=>{
      timeLeft--;
      $id('timer').textContent = timeLeft + 's';
      if (timeLeft <= 0){ stopTimer(); lockOptionsDueToTimeout(); }
    },1000);
  }

  function stopTimer(){ if (countdown){ clearInterval(countdown); countdown = null; } }

  function lockOptionsDueToTimeout(){
    const opts = document.querySelectorAll('.option-btn');
    opts.forEach(b=>{ b.classList.add('disabled'); b.removeEventListener('click', optionClickHandler); });
    const q = questions[currentQuestion];
    if (q){ const btn = document.querySelector(`.option-btn[data-index="${q.answer}"]`); if (btn) btn.classList.add('correct'); }
    if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = setTimeout(()=>{ nextQuestion(); autoAdvanceTimer = null; },2000);
  }

  function renderOptions(q){
    const container = $id('options'); container.innerHTML = '';
    q.options.forEach((choice, idx)=>{
      const btn = document.createElement('button');
      btn.className = 'option-btn'; btn.type = 'button'; btn.dataset.index = idx; btn.textContent = choice; btn.addEventListener('click', optionClickHandler); container.appendChild(btn);
    });
  }

  function optionClickHandler(ev){ if (advanceLock) return; const selected = Number(ev.currentTarget.dataset.index); selectOption(selected); }

  function selectOption(selectedIndex){
    stopTimer();
    const q = questions[currentQuestion];
    const opts = document.querySelectorAll('.option-btn');
    opts.forEach(b=>{ b.classList.add('disabled'); b.removeEventListener('click', optionClickHandler); if (Number(b.dataset.index)===selectedIndex) b.classList.add('selected'); });
    const correctIndex = q.answer;
    if (selectedIndex === correctIndex){ const correctBtn = document.querySelector(`.option-btn[data-index="${correctIndex}"]`); if (correctBtn) correctBtn.classList.add('correct'); score += 1; }
    else { const correctBtn = document.querySelector(`.option-btn[data-index="${correctIndex}"]`); if (correctBtn) correctBtn.classList.add('correct'); const chosenBtn = document.querySelector(`.option-btn[data-index="${selectedIndex}"]`); if (chosenBtn) chosenBtn.classList.add('wrong'); }
    $id('next-btn').disabled = false;
    if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = setTimeout(()=>{ nextQuestion(); autoAdvanceTimer = null; },2000);
  }

  function showQuestion(){
    const q = questions[currentQuestion];
    if (!q) return endQuiz();
    $id('question-text').textContent = q.question;
    $id('question-count').textContent = `Question ${currentQuestion+1}/${questions.length}`;
    $id('next-btn').disabled = true;
    advanceLock = false;
    if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
    renderOptions(q);
    updateProgress();
    startTimer();
  }

  function updateProgress(){ const total = questions.length || 1; const current = Math.min(currentQuestion, total-1); const pct = Math.round(((current+1)/total)*100); const bar = $id('progress-bar'); const pctText = $id('progress-percentage'); if(bar){ bar.style.width = pct + '%'; bar.setAttribute('aria-valuenow', String(pct)); } if(pctText) pctText.textContent = pct + '%'; }

  function nextQuestion(){ if (advanceLock) return; advanceLock = true; if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; } stopTimer(); currentQuestion++; if (currentQuestion >= questions.length) endQuiz(); else showQuestion(); }

  function endQuiz(){ localStorage.setItem('quizScore', String(score)); localStorage.setItem('quizName','JavaScript Quiz'); window.location.href = '../templates/results.html'; }

  function attachUI(){ const nextBtn = $id('next-btn'); nextBtn.addEventListener('click', ()=>{ if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; } nextQuestion(); }); }

  document.addEventListener('DOMContentLoaded', ()=>{ attachUI(); showQuestion(); });
  window.__JSQuiz = { questions };
})();
