(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.id = 'deep'; c.setAttribute('aria-hidden','true'); document.body.prepend(c);
  const g = c.getContext('2d');
  let W, H, tx = 0, ty = 0, x = 0, y = 0;
  const resize = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
  resize(); addEventListener('resize', resize);
  const rnd = () => ({x:(Math.random()-.5)*2, y:(Math.random()-.5)*2, z:Math.random()*.95+.05});
  const stars = Array.from({length:160}, rnd);
  const clamp = v => Math.max(-1, Math.min(1, v));

  addEventListener('pointermove', e => { tx = e.clientX/W*2-1; ty = e.clientY/H*2-1; });
  const tilt = e => { if (e.gamma == null) return; tx = clamp(e.gamma/25); ty = clamp((e.beta-45)/25); };
  addEventListener('deviceorientation', tilt);
  // iPhone par phone tilt ki ijazat pehle tap par maangni parti hai
  addEventListener('click', () => {
    const D = window.DeviceOrientationEvent;
    if (D && D.requestPermission) D.requestPermission().catch(() => {});
  }, {once:true});

  // purane flat fanoos ki jagah ghoomne wale 3D fanoos
  document.querySelectorAll('.hang').forEach(old => {
    const h = document.createElement('div');
    h.className = old.getAttribute('class') + ' h3'; h.setAttribute('aria-hidden','true');
    old.replaceWith(h);
    h.style.setProperty('--w', (h.offsetWidth || 42) + 'px');
    h.innerHTML = '<i></i><div class="box">' +
      [0,1,2,3,4,5].map(i => `<b style="--i:${i}"></b>`).join('') +
      '<u style="top:-5%"></u><u style="bottom:-5%"></u></div>';
  });

  const set = (el, rx, ry) => {
    const a = Math.hypot(rx, ry);
    el.style.setProperty('--axis', a ? `${rx/a} ${ry/a} 0` : '0 1 0');
    el.style.setProperty('--ang', a.toFixed(2) + 'deg');
  };

  function frame(){
    x += (tx-x)*.06; y += (ty-y)*.06;
    g.clearRect(0,0,W,H);
    for (const s of stars){
      s.z -= .0016; if (s.z < .05) Object.assign(s, rnd(), {z:1});
      const px = W/2 + (s.x/s.z)*W*.35 - x*30/s.z*.3, py = H/2 + (s.y/s.z)*H*.35 - y*30/s.z*.3;
      g.globalAlpha = Math.min(.9, 1-s.z); g.fillStyle = '#ffe7a8';
      g.beginPath(); g.arc(px, py, Math.min(3, .5/s.z), 0, 6.3); g.fill();
    }
    document.querySelectorAll('.pt,.name,.write,.book,.scene .mosque').forEach(el => set(el, -y*9, x*12));
    document.querySelectorAll('.stop.on').forEach(el => set(el, -y*7, x*10));
    document.querySelectorAll('.scene .grad').forEach(el => {
      set(el, -y*8, x*16); el.style.setProperty('--px', x*14+'px'); el.style.setProperty('--py', y*8+'px');
    });
    // dua aur family cards scroll ke saath 3D mein ghoomte hain
    document.querySelectorAll('.duaitem,.fam').forEach(el => {
      const r = el.getBoundingClientRect(), d = clamp((r.top + r.height/2 - H/2)/(H/2));
      el.style.transform = `perspective(800px) rotateX(${-d*28}deg) rotateY(${x*8}deg) scale(${1-Math.abs(d)*.08})`;
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
