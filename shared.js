const $ = (s, r = document) => r.querySelector(s);
const page = document.body.dataset.page;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Sky: stars with scroll parallax, gold sparkle trail ---------- */
const cv = document.createElement('canvas'); cv.id = 'sky'; cv.setAttribute('aria-hidden','true'); document.body.prepend(cv);
const cx = cv.getContext('2d');
let W, H, layers = [], sparks = [], bits = [];
function resize(){
  W = cv.width = innerWidth; H = cv.height = innerHeight;
  layers = [[.08, 9000, 1], [.22, 16000, 1.6]].map(([sp, d, rr]) => ({
    sp, pts: Array.from({length: Math.floor(W*H/d)}, () => ({x:Math.random()*W, y:Math.random()*H*3, r:Math.random()*rr+.3, p:Math.random()*6.28}))
  }));
}
addEventListener('resize', resize); resize();
let lastSpark = 0;
function trail(x, y){ const n = performance.now(); if(n - lastSpark < 35 || reduce) return; lastSpark = n; sparks.push({x, y, life:34, r:Math.random()*2+1}); }
addEventListener('pointermove', e => trail(e.clientX, e.clientY));
addEventListener('touchmove', e => trail(e.touches[0].clientX, e.touches[0].clientY), {passive:true});
function burst(x, y, n = 80){
  const cols = ['#d4a64a','#f0d28a','#c9808a','#f7efdb'];
  for(let i=0;i<n;i++){ const a = Math.random()*6.28, s = Math.random()*6+2;
    bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-3,life:110+Math.random()*50,c:cols[i%4],w:Math.random()*6+3,rot:Math.random()*6}); }
}
function frame(t){
  cx.clearRect(0,0,W,H);
  for(const L of layers) for(const s of L.pts){
    const y = (((s.y - scrollY*L.sp) % (H*3)) + H*3) % (H*3); if(y > H) continue;
    cx.globalAlpha = .3 + .35*Math.sin(t/900 + s.p); cx.fillStyle = '#fff4cf';
    cx.beginPath(); cx.arc(s.x, y, s.r, 0, 6.28); cx.fill();
  }
  sparks = sparks.filter(s => s.life-- > 0);
  for(const s of sparks){ cx.globalAlpha = s.life/34; cx.fillStyle = '#f0d28a'; cx.beginPath(); cx.arc(s.x, s.y, s.r*s.life/34+.4, 0, 6.28); cx.fill(); }
  bits = bits.filter(b => b.life-- > 0);
  for(const b of bits){ b.vy += .12; b.x += b.vx; b.y += b.vy; b.rot += .15;
    cx.save(); cx.translate(b.x,b.y); cx.rotate(b.rot); cx.globalAlpha = Math.min(1,b.life/40); cx.fillStyle = b.c; cx.fillRect(-b.w/2,-b.w/4,b.w,b.w/2); cx.restore(); }
  cx.globalAlpha = 1; requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- Curtain transition + bottom nav ---------- */
const curtain = document.createElement('div'); curtain.className = 'curtain'; document.body.append(curtain);
requestAnimationFrame(() => requestAnimationFrame(() => curtain.classList.add('open')));
addEventListener('pageshow', e => { if(e.persisted) curtain.className = 'curtain open'; });
function go(href){
  curtain.style.transition = 'none'; curtain.className = 'curtain'; curtain.style.transform = 'translateY(101%)'; curtain.offsetHeight;
  curtain.style.transition = ''; curtain.style.transform = ''; curtain.classList.add('shut');
  setTimeout(() => location.href = href, reduce ? 0 : 780);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a.go, nav a'); if(!a) return; e.preventDefault(); go(a.getAttribute('href'));
});
const nav = document.createElement('nav'); nav.setAttribute('aria-label','Pages');
const file = location.pathname.split('/').pop() || 'index.html';
nav.innerHTML = [['index.html','Shuru'],['safar.html','Safar'],['khat.html','Khat'],['dua.html','Dua']]
  .map(([h,l]) => `<a href="${h}"${(file===h)?' class="cur" aria-current="page"':''}>${l}</a>`).join('');
document.body.append(nav);
document.title = `${CONFIG.herName}, Mubarak Ho`;

/* ---------- Signature: "Your CP", written in by hand ---------- */
if(page !== 'qr'){
  document.body.insertAdjacentHTML('beforeend', `<div class="sig" aria-label="Your CP"><svg viewBox="0 0 124 50" aria-hidden="true">
<defs><linearGradient id="sg" x1="0" x2="1"><stop offset="0" stop-color="#f0d28a"/><stop offset=".5" stop-color="#d4a64a"/><stop offset="1" stop-color="#fbe9b4"/><animate attributeName="x1" values="-1;1" dur="3.2s" repeatCount="indefinite"/><animate attributeName="x2" values="0;2" dur="3.2s" repeatCount="indefinite"/></linearGradient></defs>
<text x="2" y="27" class="sy">Your</text>
<text x="42" y="36" class="sc" fill="url(#sg) #d4a64a">CP</text>
<path class="sw" d="M3 43C32 49 72 48 100 39"/>
<path class="hrt" transform="translate(101 31) scale(.75)" d="M0 4C0-1 6-1 7 4 8-1 14-1 14 4 14 9 7 13 7 13S0 9 0 4z"/>
<path class="spk" d="M113 6l1.8 4.2 4.2 1.8-4.2 1.8L113 18l-1.8-4.2L107 12l4.2-1.8z"/>
</svg></div>`);
}

/* ---------- Illustrations ---------- */
if(['home','khat','dua'].includes(page)){
  document.body.insertAdjacentHTML('beforeend', ART.lantern('l1') + ART.lantern('l2'));
}
if(page === 'home') document.body.insertAdjacentHTML('beforeend', `<div class="skyline on">${ART.mosque}</div>`);

/* ---------- Home ---------- */
if(page === 'home'){
  $('#heroName').textContent = CONFIG.herName;
  $('#heroSub').textContent = CONFIG.heroSub;
}

/* ---------- Safar: diya walks the path as you scroll ---------- */
if(page === 'safar'){
  const path = $('#route'), lit = $('#lit'), diya = $('#diya'), wrap = $('#trail'), len = path.getTotalLength();
  lit.style.strokeDasharray = len; lit.style.strokeDashoffset = len;
  $('#trail').insertAdjacentHTML('afterend', ART.scene());
  const pts = [[90,200,'r'],[270,520,'l'],[90,840,'r'],[270,1160,'l']];
  const stops = CONFIG.stages.map(([t, d], i) => {
    const [x, y, side] = pts[i];
    let at = 0, best = 1e9;
    for(let l = 0; l <= len; l += 4){ const p = path.getPointAtLength(l); const dd = (p.x-x)**2 + (p.y-y)**2; if(dd < best){ best = dd; at = l; } }
    const c = document.createElementNS('http://www.w3.org/2000/svg','circle');
    c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 9); c.setAttribute('class','mk'); $('#markers').append(c);
    const el = document.createElement('div'); el.className = 'stop ' + side;
    el.style.left = x/360*100 + '%'; el.style.top = y/1400*100 + '%';
    el.innerHTML = `<b>${t}</b><p>${d}</p>`; $('#stops').append(el);
    return {el, c, at};
  });
  function update(){
    const r = wrap.getBoundingClientRect();
    const prog = Math.min(1, Math.max(0, (innerHeight*.55 - r.top) / r.height));
    const l = prog * len, p = path.getPointAtLength(l);
    diya.setAttribute('transform', `translate(${p.x},${p.y})`);
    lit.style.strokeDashoffset = len - l;
    stops.forEach(s => { const on = l >= s.at - 8; s.el.classList.toggle('on', on); s.c.classList.toggle('on', on); });
    $('#next').classList.toggle('on', prog > .96);
    $('#scene').classList.toggle('on', prog > .93);
  }
  addEventListener('scroll', update, {passive:true}); addEventListener('resize', update); update();
}

/* ---------- Khat: book opens, words appear like writing ---------- */
if(page === 'khat'){
  $('#coverName').textContent = CONFIG.herName;
  const words = [];
  $('#paper').innerHTML = CONFIG.letter.map(par => `<p>${par.split(' ').map(w => `<span class="w">${w}</span>`).join(' ')}</p>`).join('') +
    `<p class="sign"><span class="w">${CONFIG.fromName}</span></p>`;
  document.querySelectorAll('.paper .w').forEach(w => words.push(w));
  window.startKhat = () => {
  setTimeout(() => $('#cover').classList.add('open'), reduce ? 0 : 900);
  words.forEach((w, i) => setTimeout(() => w.classList.add('on'), reduce ? 0 : 2800 + i * 130));
  setTimeout(() => { const r = $('#paper').getBoundingClientRect(); burst(r.left + r.width/2, r.top + 40, 50); }, reduce ? 0 : 2800 + words.length * 130);
  };
}

/* ---------- Dua ---------- */
if(page === 'dua'){
  $('#duas').innerHTML = CONFIG.duas.map(([a, u]) =>
    `<div class="duaitem"><p class="ayah" lang="ar" dir="rtl">${a.split(' ').map(w => `<span class="w">${w}</span>`).join(' ')}</p><p class="mean">${u}</p></div>`).join('');
  if(CONFIG.family.length){
    $('#familySec').hidden = false;
    $('#family').innerHTML = CONFIG.family.map(([n, m]) => `<div class="fam"><b>${n}</b>${m}</div>`).join('');
  }
  $('#closing').insertAdjacentHTML('afterbegin', ART.scene());
  $('#closingText').textContent = CONFIG.closing;
  $('#from').textContent = `${CONFIG.fromName} ki taraf se`;
  const lantern = `<svg viewBox="0 0 120 220"><path d="M40 54Q60 40 80 54L84 66H36Z" fill="#d4a64a"/><path d="M36 66H84Q104 110 84 150H36Q16 110 36 66Z" fill="#7a5a17" stroke="#d4a64a" stroke-width="5"/><ellipse cx="60" cy="112" rx="9" ry="16" fill="#ffd978"/><path d="M36 150H84L76 164H44Z" fill="#d4a64a"/></svg>`;
  $('#rise').innerHTML = [8,24,40,58,74,88].map((x,i) => lantern.replace('<svg', `<svg style="left:${x}%;animation-delay:${i*.7}s"`)).join('');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if(!e.isIntersecting) return; io.unobserve(e.target);
    if(e.target.classList.contains('duaitem')){
      e.target.querySelectorAll('.w').forEach((w, i) => setTimeout(() => w.classList.add('on'), i * 280));
      const n = e.target.querySelectorAll('.w').length;
      setTimeout(() => e.target.querySelector('.mean').classList.add('on'), n * 280 + 300);
    } else { e.target.classList.add('on'); burst(innerWidth/2, innerHeight*.6, 90); }
  }), {threshold:.4});
  document.querySelectorAll('.duaitem, #closing').forEach(el => io.observe(el));
}