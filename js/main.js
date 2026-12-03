const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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

function setUpPipeline() {
  const figure = document.querySelector('[data-pipeline]');
  if (!figure) return;

  const query = figure.querySelector('[data-query]');
  const freshness = figure.querySelector('[data-freshness]');
  const leaders = figure.querySelectorAll('.leader');
  const duration = 2500;
  let playing = false;

  const easeOut = (t) => 1 - (1 - t) ** 3;

  function render(progress) {
    const eased = easeOut(progress);
    query.textContent = `${(10 - 8 * eased).toFixed(1)} s`;
    freshness.textContent = progress < 1 ? 'daily' : 'hourly';
    leaders.forEach((leader) => leader.style.setProperty('--progress', eased));
  }

  function play() {
    if (playing || reduceMotion.matches) return;
    playing = true;

    figure.classList.remove('is-playing');
    void figure.offsetWidth;
    figure.classList.add('is-playing');

    const start = performance.now();
    render(0);

    requestAnimationFrame(function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      render(progress);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        figure.classList.remove('is-playing');
        playing = false;
      }
    });
  }

  figure.addEventListener('mouseenter', play);
  figure.addEventListener('focus', play);
  play();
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

    button.textContent = 'Copied';
    if (status) status.textContent = 'Email address copied';
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.textContent = 'Copy email';
      if (status) status.textContent = '';
    }, 2000);
  });
}

const year = document.querySelector('[data-year]');
if (year) year.textContent = new Date().getFullYear();

startClock();
setUpPipeline();
setUpCopyEmail();
