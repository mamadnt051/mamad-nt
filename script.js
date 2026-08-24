/* ==========================================================
   MAMAD.NT — interactions & canvas network animation
   ========================================================== */

document.getElementById('year').textContent = new Date().getFullYear();

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- Network canvas (graph-theory inspired) ---------------- */
(function networkCanvas(){
  const canvas = document.getElementById('network-canvas');
  const ctx = canvas.getContext('2d');
  let width, height, nodes = [];
  const mouse = { x: null, y: null, radius: 140 };

  function resize(){
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    const count = Math.min(90, Math.floor((width * height) / 18000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.8
    }));
  }

  function step(){
    ctx.clearRect(0, 0, width, height);

    for (const n of nodes){
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;

      if (mouse.x !== null){
        const dx = n.x - mouse.x, dy = n.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < mouse.radius){
          const force = (mouse.radius - dist) / mouse.radius;
          n.x += (dx / dist) * force * 1.1;
          n.y += (dy / dist) * force * 1.1;
        }
      }
    }

    const linkDist = 130;
    for (let i = 0; i < nodes.length; i++){
      for (let j = i + 1; j < nodes.length; j++){
        const a = nodes[i], b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < linkDist){
          ctx.strokeStyle = `rgba(73,211,255,${(1 - dist / linkDist) * 0.18})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    for (const n of nodes){
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(110,139,255,0.55)';
      ctx.fill();
    }

    if (!prefersReducedMotion) requestAnimationFrame(step);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });

  resize();
  step();
  if (prefersReducedMotion){
    // draw a single static frame instead of animating continuously
    setInterval(step, 4000);
  }
})();

/* ---------------- Cursor glow ---------------- */
(function cursorGlow(){
  const glow = document.getElementById('cursorGlow');
  window.addEventListener('mousemove', e => {
    glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
  });
})();

/* ---------------- Nav: scroll state + mobile toggle + active link ---------------- */
(function nav(){
  const navEl = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const links = document.querySelector('.nav__links');
  const navLinks = document.querySelectorAll('[data-nav]');

  window.addEventListener('scroll', () => {
    navEl.style.boxShadow = window.scrollY > 20 ? '0 8px 30px rgba(0,0,0,0.35)' : 'none';
  });

  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });

  links.addEventListener('click', e => {
    if (e.target.matches('a')){
      links.classList.remove('open');
      toggle.classList.remove('open');
    }
  });

  const sections = document.querySelectorAll('main .section, .hero');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  sections.forEach(s => observer.observe(s));
})();

/* ---------------- Scroll reveal ---------------- */
(function reveal(){
  const items = document.querySelectorAll('[data-reveal]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  items.forEach(el => observer.observe(el));
})();

/* ---------------- Skill bars fill on reveal ---------------- */
(function skillBars(){
  const fills = document.querySelectorAll('.skillbars__fill');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        const el = entry.target;
        el.style.width = el.dataset.width + '%';
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.4 });
  fills.forEach(el => observer.observe(el));
})();

/* ---------------- Project card cursor-follow glow ---------------- */
(function cardTilt(){
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
    });
  });
})();
