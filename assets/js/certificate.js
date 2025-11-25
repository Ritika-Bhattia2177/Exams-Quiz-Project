// assets/js/certificate.js
// Populate certificate using localStorage and wire download/home buttons

(function(){
  function $id(id){return document.getElementById(id)}

  document.addEventListener('DOMContentLoaded', function(){
    const name = localStorage.getItem('certUserName');
    const scoreStr = localStorage.getItem('certScore');
    const quiz = localStorage.getItem('certQuizName') || 'Quiz';

    if (!name || !scoreStr) {
      // Missing data -> redirect home
      window.location.href = '../index.html';
      return;
    }

    const score = Number(scoreStr);
    const total = 15;
    const percent = Math.round((score / total) * 100);

    $id('user-name').textContent = name;
    $id('cert-score').textContent = `${score} / ${total}`;
    $id('cert-percentage').textContent = `${percent}%`;
    $id('cert-message').textContent = `Congratulations, ${name}! You have successfully completed the ${quiz}.`;
    $id('cert-date').textContent = new Date().toLocaleDateString();

    // Print / Save as PDF
    $id('btn-download').addEventListener('click', function(){
      window.print();
    });

    // Download as Image (html2canvas)
    const imageBtn = $id('btn-image');
    if (imageBtn) {
      imageBtn.addEventListener('click', function(){
        const node = document.getElementById('certificate');
        if (!node || typeof html2canvas === 'undefined') {
          alert('Cannot export image: html2canvas not available.');
          return;
        }
        // show a small visual feedback
        imageBtn.disabled = true;
        imageBtn.textContent = 'Preparing image...';
        // Increase scale for better resolution
        html2canvas(node, { scale: 2, useCORS: true }).then(function(canvas){
          canvas.toBlob(function(blob){
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const fileName = (name ? name.replace(/\s+/g,'_') : 'certificate') + '_' + (quiz.replace(/\s+/g,'_')) + '.png';
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            imageBtn.disabled = false;
            imageBtn.textContent = 'Download Certificate as Image';
          }, 'image/png');
        }).catch(function(err){
          console.error(err);
          alert('Error creating image. Try printing instead.');
          imageBtn.disabled = false;
          imageBtn.textContent = 'Download Certificate as Image';
        });
      });
    }

    $id('btn-home').addEventListener('click', function(){
      window.location.href = '../index.html';
    });
  });
})();
