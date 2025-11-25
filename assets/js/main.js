/*
  main.js — navigation and simple routing for the quiz platform
  Responsibilities:
    - Hook homepage buttons to quiz templates
    - Handle simple client-side navigation between templates
    - Persist minimal state (selected quiz) via sessionStorage

  This is a thin router to keep the platform single-page without frameworks.
*/

(function () {
  // Wait for DOM
  document.addEventListener('DOMContentLoaded', function () {
    const btnHtml = document.getElementById('btn-html');
    const btnCss = document.getElementById('btn-css');
    const btnJs = document.getElementById('btn-js');

    function navigateTo(template, params = {}) {
      // Basic navigation: replace location.hash so user can bookmark
      window.location.hash = template;
      sessionStorage.setItem('quiz', template);
      // In a fuller app, we'd load templates via fetch() or show/hide sections.
      // For now, we simply log the intended navigation.
      console.log('Navigate to', template, params);
      alert('Navigation stub: ' + template + '\n(Implement template rendering in your app)');
    }

    if (btnHtml) btnHtml.addEventListener('click', () => navigateTo('quiz-html'));
    if (btnCss) btnCss.addEventListener('click', () => navigateTo('quiz-css'));
    if (btnJs) btnJs.addEventListener('click', () => navigateTo('quiz-js'));
  });
})();
