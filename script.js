import { $, $$, el, get, set, calm, buzz, burst, drag, fx, play, song, toast, wait, start } from './kit.js';
import { options, quotes, last } from './words.js';
start(options);

const stage = $('.stage'), scene = $('.scene'), msg = $('.msg'), bloom = $('.bloom'), fallen = $('.fallen'), N = quotes.length, blues = ['#2f86d6', '#5fb8f2', '#8fd2ff'];
const shape = 'M0 0C-50 -20 -58 -98 -22 -120Q-8 -124 0 -114Q8 -124 22 -120C58 -98 50 -20 0 0Z', one = i => `<svg viewBox="-60 -126 120 130"><path d="${shape}" fill="${blues[i % 3]}"/><path d="M0 -8Q-6 -60 -4 -104" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/></svg>`;
const ring = (n, size, c, turn, cls = '') => Array.from({ length: n }, (_, i) => `<g transform="rotate(${i / n * 360 + turn}) scale(${size})"><path class="${cls}" d="${shape}" fill="${c[i % c.length]}"/></g>`).join('');
bloom.innerHTML = ring(N, .98, ['#2f86d6', '#3d95e2'], 0, 'outer') + ring(7, .68, ['#5fb8f2', '#4aa5ea'], 14) + ring(6, .47, ['#2f86d6', '#5fb8f2'], 40) + ring(5, .28, ['#8fd2ff', '#5fb8f2'], 10) + '<circle r="7" fill="#1c5f9f"/>';
let back = (get('back', []) || []).filter(i => i >= 0 && i < N), up = false;

const spots = [[8, 91, -60], [27, 95, 30], [47, 92, 100], [68, 95, -20], [90, 90, 60], [17, 84.5, 140], [36, 88, -100], [59, 88.5, 10], [79, 85, 170], [92, 97, -40]];
function lay() {
  fallen.replaceChildren(); $$('.outer').forEach((p, i) => p.classList.toggle('on', back.includes(i))); stage.style.setProperty('--k', back.length / N);
  quotes.forEach((q, i) => { if (back.includes(i)) return; const [x, y, r] = spots[i % spots.length], b = el(`<button type="button" class="fall" aria-label="A fallen petal" style="--x:${x};--y:${y};--r:${r}deg">${one(i)}</button>`); b.disabled = !up; b.onclick = () => read(i, b); fallen.append(b); });
}
function lift() { if (up) return; up = true; stage.classList.add('up'); fx('bell'); buzz(14); song(true); $$('.fall').forEach(b => (b.disabled = false)); tell(); $('.fall')?.focus({ preventScroll: true }); if (back.length === N) done(); }
const tell = () => (msg.textContent = !up ? 'Lift the glass.' : back.length === N ? 'Every petal is home.' : back.length ? `${N - back.length} still on the table.` : 'It dropped ten petals. Pick one up.');
const heart = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 97C18 72 2 54 2 32 2 4 38 0 50 24 62 0 98 4 98 32c0 22-16 40-48 65Z" fill="#a9ddff"/><path d="M50 91C22 69 7 52 7 33 7 10 38 7 50 32 62 7 93 10 93 33c0 19-15 36-43 58Z" fill="none" stroke="#2f86d6" stroke-width=".8" stroke-dasharray="2.5 2"/></svg>';
function card(html, label) { const d = el(`<dialog class="note" aria-label="${label}">${heart}<div>${html}<button type="button" class="pill"></button></div></dialog>`); document.body.append(d); d.showModal(); return d; }
function read(i, b) {
  fx('pull'); buzz(10); const d = card('<p></p>', 'A petal'), btn = $('.pill', d); $('p', d).textContent = quotes[i]; btn.textContent = 'Put it back'; let gone;
  const home = async () => {
    if (gone) return; gone = true; d.close(); d.remove(); const a = b.getBoundingClientRect(), z = bloom.getBoundingClientRect(), f = el(`<div class="fly">${one(i)}</div>`); b.remove(); document.body.append(f); fx('paper');
    if (!calm()) await f.animate([{ transform: `translate(${a.x}px,${a.y}px) rotate(80deg)` }, { transform: `translate(${(a.x + z.x) / 2 + 90}px,${z.y - 20}px) rotate(200deg) scale(1.3)`, offset: .6 }, { transform: `translate(${z.x + z.width / 2 - 30}px,${z.y + z.height / 2 - 30}px) rotate(360deg) scale(.8)` }], { duration: 1100, easing: 'cubic-bezier(.4, 0, .3, 1)' }).finished;
    f.remove(); back.push(i); set('back', back); $$('.outer')[i].classList.add('on'); stage.style.setProperty('--k', back.length / N); play(back.length + 1, .24); buzz(12); tell(); if (back.length === N) { await wait(900); done(); } else $('.fall')?.focus({ preventScroll: true });
  };
  btn.onclick = home; d.addEventListener('cancel', e => { e.preventDefault(); home(); }); d.onclick = e => e.target === d && home();
}
function done() {
  if ($('.note')) return; fx('win'); buzz([16, 60, 26]); const z = bloom.getBoundingClientRect(); burst(z.x + z.width / 2, z.y + z.height / 2, blues, { n: 50, spread: 1.4 });
  setTimeout(() => { const d = card('<img src="assets/her.webp" alt="Pooju" width="720" height="720"><p></p>', 'For Pooju'), btn = $('.pill', d); $('p', d).textContent = last; btn.textContent = 'Let them fall again'; d.classList.add('fin'); const shut = () => { d.close(); d.remove(); };
    btn.onclick = () => { shut(); back = []; set('back', back); fx('drop'); lay(); tell(); }; d.addEventListener('close', () => d.remove()); d.onclick = e => { if (e.target === d) { shut(); toast('The rose stays open.'); } }; }, calm() ? 0 : 1300);
}
const glass = $('.glass'); drag(glass, { move: ({ dy }) => { scene.classList.add('drag'); scene.style.setProperty('--lift', Math.min(0, dy) * 600 / scene.offsetHeight + 'px'); }, end: ({ dy }) => { scene.classList.remove('drag'); if (dy < -70) lift(); scene.style.setProperty('--lift', '0px'); }, tap: lift });
glass.addEventListener('click', e => e.detail === 0 && lift());
lay(); tell();
