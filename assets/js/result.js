// assets/js/result.js
// Reads quizScore from localStorage and displays results. Redirects to home if no score.

(function(){
  function $id(id){return document.getElementById(id)}

  document.addEventListener('DOMContentLoaded', function(){
    const raw = localStorage.getItem('quizScore');
    const quizName = localStorage.getItem('quizName') || 'Quiz';
    if (raw === null) {
      // No score — send user to homepage
      window.location.href = '../index.html';
      return;
    }

    const score = parseInt(raw, 10);
    const total = 15;
    const percent = Math.round((score / total) * 100);

    $id('quiz-name').textContent = quizName + ' — Results';
    $id('score').textContent = `${score} / ${total}`;
    $id('percentage').textContent = `${percent}%`;

    const msgEl = $id('message');
    let msg = '';
    if (score <= 5) msg = 'Needs Improvement';
    else if (score <= 10) msg = 'Good Job';
    else msg = 'Excellent Performance!';
    msgEl.textContent = msg;

    // Button actions
    $id('btn-home').addEventListener('click', function(){
      // clear temporary quiz storage if needed
      // localStorage.removeItem('quizScore');
      window.location.href = '../index.html';
    });

    $id('btn-cert').addEventListener('click', function(){
      // Ask for user's full name to include on the certificate
      let fullName = localStorage.getItem('certUserName') || '';
      if (!fullName) {
        fullName = window.prompt('Enter full name for the certificate (as you want it printed):', '');
        if (!fullName) {
          // user cancelled or provided empty name — do not proceed
          alert('Certificate download cancelled. Please provide a name to generate the certificate.');
          return;
        }
        localStorage.setItem('certUserName', fullName);
      }
      // Pass score and quiz name to certificate page via localStorage
      localStorage.setItem('certScore', String(score));
      localStorage.setItem('certQuizName', quizName);
      // Redirect to certificate page (relative to templates/results.html)
      window.location.href = 'certificate.html';
    });
  });
})();
