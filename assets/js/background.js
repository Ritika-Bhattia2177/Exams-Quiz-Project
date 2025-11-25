// assets/js/background.js
// Lightweight background interactivity: parallax + subtle motion control
// - Uses requestAnimationFrame to keep motion smooth
// - Respects prefers-reduced-motion
// - Moves .bg-blobs slightly based on mouse for a parallax effect

(function(){
  if (typeof window === 'undefined') return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return; // don't run interactive motion when user prefers reduced motion

  const blobsContainer = document.querySelector('.bg-blobs');
  if (!blobsContainer) return;

  // Read blob elements (if any)
  const blobs = Array.from(blobsContainer.querySelectorAll('.blob'));
  if (!blobs.length) return;

  // Parallax strength (tweakable)
  const strength = 0.03; // how much the blobs respond to pointer movement (small)
  const range = 18; // max px translation for blobs

  let mouseX = 0, mouseY = 0;
  let lastX = 0, lastY = 0;
  let rafId = null;

  function onMove(e){
    const w = window.innerWidth;
    const h = window.innerHeight;
    mouseX = (e.clientX / w - 0.5) * 2; // -1 .. 1
    mouseY = (e.clientY / h - 0.5) * 2; // -1 .. 1
    schedule();
  }

  function schedule(){
    if (rafId) return;
    rafId = requestAnimationFrame(update);
  }

  function update(){
    // ease to the target (simple lerp)
    lastX += (mouseX - lastX) * 0.09;
    lastY += (mouseY - lastY) * 0.09;

    blobs.forEach((b, i) => {
      // Different blobs react slightly differently for depth illusion
      const depth = (i + 1) / blobs.length; // 0..1
      const tx = -lastX * range * depth * strength * 12; // tuned multiplier
      const ty = -lastY * range * depth * strength * 10;
      const rz = (lastX + lastY) * (depth * 3);
      // apply transform using translate3d for GPU acceleration
      b.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rz.toFixed(2)}deg)`;
    });

    rafId = null;
  }

  // subtle parallax on device orientation (mobile) - optional
  function onDevice(e){
    if (!e.gamma && !e.beta) return;
    // gamma: left to right (-90,90), beta: front back (-180,180)
    mouseX = Math.max(-1, Math.min(1, e.gamma / 45));
    mouseY = Math.max(-1, Math.min(1, e.beta / 45));
    schedule();
  }

  // Throttle mousemove to reduce overhead on very fast pointers
  let lastMove = 0;
  function mouseMoveHandler(e){
    const now = performance.now();
    if (now - lastMove > 12) { // ~80fps cap
      onMove(e);
      lastMove = now;
    }
  }

  window.addEventListener('mousemove', mouseMoveHandler, {passive:true});
  window.addEventListener('deviceorientation', onDevice, {passive:true});

  // small gentle idle animation tweak: nudge blobs slightly when no movement
  let idleTimer = null;
  function startIdle(){
    if (idleTimer) return;
    idleTimer = setInterval(() => {
      blobs.forEach((b, i) => {
        // micro-random subtle nudge
        const depth = (i + 1) / blobs.length;
        const rx = (Math.sin(performance.now() / (3100 + i * 700)) * 6) * depth;
        const ry = (Math.cos(performance.now() / (3600 + i * 800)) * 6) * depth;
        b.style.transform += ` translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
      });
    }, 2600);
  }

  function stopIdle(){
    if (idleTimer){
      clearInterval(idleTimer);
      idleTimer = null;
    }
  }

  ['pointerdown','touchstart'].forEach(evt => window.addEventListener(evt, stopIdle, {passive:true}));
  ['pointerup','touchend','mousemove'].forEach(evt => window.addEventListener(evt, startIdle, {passive:true}));

  // kick off
  startIdle();

  // ----------------------------
  // Floating symbols generation
  // ----------------------------
  // Create a backdrop layer of subtle symbols (</>, {}, *, ?, ✓, ⚡, ★, ●, ▲)
  // They are positioned with randomized properties and lightweight CSS animations.
  (function generateSymbols(){
    // Icon types (SVG) to create floating symbols
    const icons = ['lightbulb','book','speech','triangle','circle','bolt','star'];
    const container = document.querySelector('.bg-symbols') || createSymbolLayer();
    const area = window.innerWidth * window.innerHeight;
    const count = Math.max(10, Math.min(28, Math.floor(area / 140000)));

    // Neon color set (dark background looks good with slightly desaturated neon glows)
    const colors = ['#5EE0FF','#9B7BFF','#FF6FB5']; // blue, purple, pink

    for (let i = 0; i < count; i++){
      const type = icons[Math.floor(Math.random() * icons.length)];
      const el = document.createElement('div');
      el.className = 'symbol';

      // size / placement
      const size = Math.round(16 + Math.random() * 36); // px (SVG viewport size)
      const left = Math.random() * 100; // percent
      const top = Math.random() * 100; // percent

      // neon color selection
      const color = colors[Math.floor(Math.random() * colors.length)];

      // Create SVG markup for the chosen icon
      el.innerHTML = svgFor(type, size, color);
      el.style.left = left + '%';
      el.style.top = top + '%';
      el.style.width = size + 'px';
      el.style.height = size + 'px';
      el.style.opacity = (0.06 + Math.random() * 0.18).toFixed(2);
      el.style.transform = 'translate3d(-50%,-50%,0)';

      // animation timing randomized for gentle motion
      const dur = 12 + Math.random() * 28; // seconds (slow)
      const delay = Math.random() * 6; // seconds
      const ease = ['ease-in-out','cubic-bezier(.2,.9,.2,1)'][Math.floor(Math.random()*2)];

      // randomized motion offsets and rotation
      const tx = (Math.random() - 0.5) * 28; // px
      const ty = (Math.random() - 0.5) * 28; // px
      const rs = (Math.random()-0.5) * 12; // rotation start
      const rm = (Math.random()-0.5) * 28; // rotation mid
      const scaleStart = 0.92 + Math.random() * 0.12;
      const scaleMid = scaleStart + (Math.random() * 0.06);

      el.style.setProperty('--tx-start', tx + 'px');
      el.style.setProperty('--tx-mid', (tx * 0.5) + 'px');
      el.style.setProperty('--tx-end', tx + 'px');
      el.style.setProperty('--ty-start', '0px');
      el.style.setProperty('--ty-mid', (ty * -0.6) + 'px');
      el.style.setProperty('--ty-end', '0px');
      el.style.setProperty('--r-start', rs + 'deg');
      el.style.setProperty('--r-mid', rm + 'deg');
      el.style.setProperty('--s-start', scaleStart);
      el.style.setProperty('--s-mid', scaleMid);
      el.style.setProperty('--s-end', scaleStart);

      el.style.animation = `symbolFloat ${dur}s ${ease} ${delay}s infinite`;

      // subtle glowing outline via filter; using inline style so each icon can have its own hue
      el.querySelector('svg').style.filter = `drop-shadow(0 6px 18px ${hexToRgba(color,0.22)}) drop-shadow(0 2px 6px ${hexToRgba(color,0.12)})`;

      container.appendChild(el);
    }

    function createSymbolLayer(){
      const s = document.createElement('div');
      s.className = 'bg-symbols';
      document.body.insertBefore(s, document.body.firstChild);
      return s;
    }

    // Helper: convert hex to rgba string with alpha
    function hexToRgba(hex, alpha){
      const h = hex.replace('#','');
      const bigint = parseInt(h, 16);
      const r = (bigint >> 16) & 255;
      const g = (bigint >> 8) & 255;
      const b = bigint & 255;
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    // SVG markup generator for simple, modern icons. No text used.
    function svgFor(type, size, color){
      const view = 24;
      const stroke = color;
      const fill = 'none';
      switch(type){
        case 'lightbulb':
          return `
            <svg viewBox="0 0 ${view} ${view}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <g stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none">
                <path d="M12 2a5 5 0 0 0-5 5c0 2.6 2 4 2 5.5 0 1 .5 1.8 1.2 2.3L11 18h2l0.8-2.2c0.7-0.5 1.2-1.3 1.2-2.3 0-1.5 2-2.9 2-5.5A5 5 0 0 0 12 2z" />
                <rect x="9" y="18" width="6" height="2" rx="0.6" fill="${stroke}" opacity="0.08"/>
              </g>
            </svg>`;
        case 'book':
          return `
            <svg viewBox="0 0 ${view} ${view}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <g stroke="${stroke}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="none">
                <path d="M3 6h9a3 3 0 0 1 3 3v10H3z" />
                <path d="M21 6h-9a3 3 0 0 0-3 3v10h12z" />
              </g>
            </svg>`;
        case 'speech':
          // speech bubble suggestion (represents question/help)
          return `
            <svg viewBox="0 0 ${view} ${view}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <g stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none">
                <path d="M5 7a7 7 0 1 1 14 0v4a4 4 0 0 1-4 4H9l-4 4V11a7 7 0 0 1 4-4z" />
                <circle cx="12" cy="9" r="0.8" fill="${stroke}" />
              </g>
            </svg>`;
        case 'triangle':
          return `
            <svg viewBox="0 0 ${view} ${view}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <polygon points="12,4 20,20 4,20" fill="${color}" opacity="0.14" />
            </svg>`;
        case 'circle':
          return `
            <svg viewBox="0 0 ${view} ${view}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <circle cx="12" cy="12" r="6" fill="${color}" opacity="0.12" />
            </svg>`;
        case 'bolt':
          return `
            <svg viewBox="0 0 ${view} ${view}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <polygon points="11,3 5,14 12,14 9,21 19,9 12,9" fill="${color}" opacity="0.16" />
            </svg>`;
        case 'star':
          return `
            <svg viewBox="0 0 ${view} ${view}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <path d="M12 3l2.6 5.6L20 10l-4 3.8L17 20l-5-2.6L7 20l1-6.2L4 10l5.4-1.4L12 3z" fill="${color}" opacity="0.14" />
            </svg>`;
        default:
          return `
            <svg viewBox="0 0 ${view} ${view}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <circle cx="12" cy="12" r="6" fill="${color}" opacity="0.12" />
            </svg>`;
      }
    }

  })();

  // Cleanup on unload
  window.addEventListener('unload', () => {
    window.removeEventListener('mousemove', mouseMoveHandler);
    window.removeEventListener('deviceorientation', onDevice);
    stopIdle();
    if (rafId) cancelAnimationFrame(rafId);
  });
})();
