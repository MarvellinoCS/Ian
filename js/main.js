const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
const canObserve = 'IntersectionObserver' in window;

function startBackdrop() {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;

  canvas.className = 'backdrop';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const gap = 24;
  let width = 0;
  let height = 0;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function draw(time) {
    const t = time * 0.001;
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#E2A64B';

    for (let y = gap / 2; y < height; y += gap) {
      for (let x = gap / 2; x < width; x += gap) {
        const wave =
          Math.sin(x * 0.0035 + t * 0.22) +
          Math.sin(y * 0.005 - t * 0.17) +
          Math.sin((x + y) * 0.0025 + t * 0.12);
        const level = (wave + 3) / 6;
        const light = level * level * (3 - 2 * level);

        context.globalAlpha = 0.04 + light ** 2 * 0.3;
        context.beginPath();
        context.arc(x, y, 1.1, 0, Math.PI * 2);
        context.fill();
      }
    }
  }

  function frame(now) {
    draw(now);
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', () => {
    resize();
    draw(performance.now());
  });

  if (motion.matches) {
    requestAnimationFrame(frame);
  } else {
    draw(0);
  }
}

function startClock() {
  const clock = document.querySelector('[data-clock]');
  if (!clock) return;

  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
  });
  const tick = () => { clock.textContent = format.format(new Date()); };
  tick();
  setInterval(tick, 15000);
}

function setUpFacts() {
  const facts = document.querySelector('.facts');
  const query = facts?.querySelector('[data-count-from]');
  if (!query || !motion.matches || !canObserve) return;

  const from = Number(query.dataset.countFrom);
  const to = Number(query.dataset.countTo);
  const settled = query.textContent;
  const duration = 1200;

  query.textContent = `~${from} s`;
  facts.classList.add('is-waiting');

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();

    const start = performance.now();
    requestAnimationFrame(function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;

      if (progress < 1) {
        query.textContent = `~${Math.round(from - (from - to) * eased)} s`;
        requestAnimationFrame(step);
      } else {
        query.textContent = settled;
        facts.classList.remove('is-waiting');
      }
    });
  }, { threshold: 0.5 });

  observer.observe(facts);
}

function setUpReveals() {
  if (!motion.matches || !canObserve) return;

  const items = document.querySelectorAll('.section-head, .section-head + *');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });

  items.forEach((item) => {
    item.classList.add('reveal');
    observer.observe(item);
  });
}

function setUpCopyEmail() {
  const button = document.querySelector('[data-copy]');
  const email = document.querySelector('[data-email]');
  const status = document.querySelector('[data-copy-status]');
  if (!button || !email) return;

  let timer;

  button.addEventListener('click', async () => {
    const address = email.textContent.trim();
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      document.execCommand('copy');
      selection.removeAllRanges();
    }

    button.classList.add('is-copied');
    if (status) status.textContent = 'Email address copied';
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.classList.remove('is-copied');
      if (status) status.textContent = '';
    }, 2000);
  });
}

const year = document.querySelector('[data-year]');
if (year) year.textContent = new Date().getFullYear();

startBackdrop();
startClock();
setUpFacts();
setUpReveals();
setUpCopyEmail();
