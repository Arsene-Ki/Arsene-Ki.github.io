// Light / dark switch
document.getElementById('theme').addEventListener('click', () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
});

// Copy email address
const copy = document.getElementById('copy');
copy.addEventListener('click', async () => {
  const email = document.getElementById('email');
  try {
    await navigator.clipboard.writeText(email.textContent);
    copy.textContent = 'Copied';
  } catch {
    getSelection().selectAllChildren(email);
    copy.textContent = 'Selected, now copy it';
  }
});

// Current year in the footer
document.getElementById('year').textContent = new Date().getFullYear();

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Typing headline
const role = document.querySelector('.role');
const phrases = ['Software developer', 'JavaScript and Python', 'Building web applications'];
if (!still) {
  let p = 0, n = phrases[0].length, step = -1;
  (function type() {
    n += step;
    role.textContent = phrases[p].slice(0, n);
    let wait = step > 0 ? 70 : 35;
    if (n === phrases[p].length) { step = -1; wait = 1800; }
    if (n === 0) { step = 1; p = (p + 1) % phrases.length; }
    setTimeout(type, wait);
  })();
}

// Slide items in as they scroll into view
if (!still && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.animate([{opacity: 0, translate: '0 40px'}, {opacity: 1, translate: '0 0'}], {duration: 700, easing: 'ease-out'});
    seen.unobserve(e.target);
  }), {threshold: 0.15});
  document.querySelectorAll('section h2, article, .row, #contact p').forEach(el => seen.observe(el));
}

// Scroll progress bar and active menu link
const links = [...document.querySelectorAll('nav a')];
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  document.getElementById('progress').style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  let current;
  links.forEach(a => {
    if (document.querySelector(a.hash).getBoundingClientRect().top < innerHeight / 2) current = a;
  });
  links.forEach(a => a.classList.toggle('active', a === current));
}
addEventListener('scroll', onScroll, {passive: true});
onScroll();

// Moving network background
const canvas = document.getElementById('bg');
const ctx = canvas.getContext('2d');
let dots = [];
function resize() {
  canvas.width = innerWidth; canvas.height = innerHeight;
  const count = Math.min(80, Math.floor(innerWidth * innerHeight / 14000));
  dots = Array.from({length: count}, () => ({x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: Math.random() - .5, vy: Math.random() - .5}));
  draw();
}
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent');
  dots.forEach((d, i) => {
    ctx.globalAlpha = .5;
    ctx.beginPath(); ctx.arc(d.x, d.y, 1.8, 0, Math.PI * 2); ctx.fill();
    dots.slice(i + 1).forEach(o => {
      const gap = Math.hypot(d.x - o.x, d.y - o.y);
      if (gap < 120) {
        ctx.globalAlpha = .2 * (1 - gap / 120);
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(o.x, o.y); ctx.stroke();
      }
    });
  });
}
function move() {
  dots.forEach(d => {
    d.x += d.vx * .6; d.y += d.vy * .6;
    if (d.x < 0 || d.x > canvas.width) d.vx *= -1;
    if (d.y < 0 || d.y > canvas.height) d.vy *= -1;
  });
  draw();
  requestAnimationFrame(move);
}
addEventListener('resize', resize);
resize();
if (!still) move();
