const $ = (id) => document.getElementById(id);
const input = $('minutes');

let min = 1;
let max = 720;
let endsAt = null;
let strings = null;
let first = true;
let ticker = null;

const clamp = (n) => Math.min(max, Math.max(min, Math.round(n) || min));
const current = () => clamp(parseInt(input.value, 10));
const step = (delta) => { input.value = clamp((parseInt(input.value, 10) || min) + delta); };

// Click = +/-1, hold = repeat
function holdToRepeat(button, delta) {
  let delay, repeat;
  const stop = () => { clearTimeout(delay); clearInterval(repeat); };
  button.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    step(delta);
    delay = setTimeout(() => { repeat = setInterval(() => step(delta), 70); }, 400);
  });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) button.addEventListener(ev, stop);
}
holdToRepeat($('less'), -1);
holdToRepeat($('more'), +1);

for (const b of document.querySelectorAll('[data-min]')) {
  b.addEventListener('click', () => { input.value = b.dataset.min; });
}

function startTimer() {
  window.sleepApi.start(current());
  window.close();
}
$('start').addEventListener('click', startTimer);
$('stop').addEventListener('click', () => window.sleepApi.cancel());
input.addEventListener('blur', () => { input.value = current(); });
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') startTimer(); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.close(); });

function renderCountdown() {
  const box = $('active');
  if (!endsAt || !strings) { box.textContent = ''; return; }
  const left = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
  const mmss = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  box.textContent = strings.active.replace('%s', mmss);
}

window.sleepApi.onState((state) => {
  ({ min, max, endsAt, strings } = state);
  input.min = min;
  input.max = max;
  if (first) { input.value = clamp(state.last); first = false; input.focus(); input.select(); }

  document.title = strings.title;
  $('label').textContent = strings.label;
  $('unit').textContent = strings.unit;
  $('start').textContent = strings.start;
  $('stop').textContent = strings.stop;
  $('less').title = strings.less;
  $('more').title = strings.more;
  $('stop').hidden = !endsAt;

  clearInterval(ticker);
  renderCountdown();
  if (endsAt) ticker = setInterval(renderCountdown, 1000);
});
