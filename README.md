# Interactive Quiz Platform (HTML/CSS/JS)

Project scaffold for a browser-only interactive quiz platform.

Structure created:

- `index.html` — homepage with three buttons (HTML/CSS/JavaScript quizzes)
- `styles.css` — global CSS for colors, layout, animations
- `assets/js/main.js` — small client-side navigation and helper code
- `quizzes/htmlQuiz.js` — placeholder for 15 HTML questions
- `quizzes/cssQuiz.js` — placeholder for 15 CSS questions
- `quizzes/jsQuiz.js` — placeholder for 15 JavaScript questions
- `templates/quiz.html` — quiz page template
- `templates/results.html` — results page template
- `templates/certificate.html` — certificate template

How to use:
1. Open `index.html` in a browser.
2. Fill each `quizzes/*.js` with 15 question objects according to the example in each file.
3. Implement the quiz runner (render questions, capture answers, compute results) using `assets/js/main.js` or separate runner files.

Notes:
- This scaffold is intentionally minimal and uses no build tools. For production, consider bundling and stronger separation of concerns.
