/* Link khulte hi: 1 second baad teer apne aap nikal kar fanoos par lagta hai, aur site sitaron ki baarish mein khulti hai */
(function(){
  if(page !== 'home') return;
  const body = document.body, KEY = 'introDone3';
  const markDone = () => { try{ sessionStorage.setItem(KEY,'1'); }catch(e){} };
  let seen = false; try{ seen = sessionStorage.getItem(KEY) === '1'; }catch(e){}
  if(/[?&]intro\b/.test(location.search)) seen = false;     // dobara dekhna ho to link ke aakhir mein ?intro lagao
  if(seen || reduce){ body.classList.remove('intro-on'); return; }

  try{
    const el = document.createElement('div'); el.id = 'intro';
    el.innerHTML = '<div class="i-bg"></div><canvas id="iCv"></canvas><p class="i-top">tumhare liye, ek chhoti si roshni</p><button class="i-skip" type="button">chhodo</button>';
    body.append(el);
    const cv = el.querySelector('#iCv'), g = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    const COLS = ['#fff4cf','#ffd978','#f0d28a','#d4a64a'];
    const CAP = new Path2D('M18 62Q30 50 42 62L45 70H15Z'), BODY = new Path2D('M15 70H45Q58 98 45 124H15Q2 98 15 70Z'), BASE = new Path2D('M15 124H45L40 134H20Z');

    let W, H, k, bx, by, pivotX, L, sc, stars = [];
    let state = 'wait', tRain = 0, fly = null, sparks = [], parts = [], flashA = 0;
    const start = performance.now(); let last = start;
    const PULL_AT = 350, RELEASE_AT = 1150, PULL_MAX = 85, RAIN_FOR = 4.6;

    function layout(){
      W = innerWidth; H = innerHeight; cv.width = W*dpr; cv.height = H*dpr; cv.style.width = W+'px'; cv.style.height = H+'px'; g.setTransform(dpr,0,0,dpr,0,0);
      k = Math.max(.8, Math.min(1.3, W/360)); bx = W/2; by = H*.8; pivotX = W/2; L = H*.19; sc = 1.7*k;
      stars = Array.from({length:70}, () => ({x:Math.random()*W, y:Math.random()*H*.78, r:Math.random()*1.2+.3, p:Math.random()*6.3}));
    }
    layout(); addEventListener('resize', () => { if(state === 'wait' || state === 'pull') layout(); });
    const swing = T => .045*Math.sin(T*1.1);
    const lanternPos = T => { const a = swing(T), d = L + 48*sc; return [pivotX + d*Math.sin(a), d*Math.cos(a)]; };

    function drawRope(T, alpha){
      g.save(); g.globalAlpha = alpha; g.translate(pivotX,0); g.rotate(swing(T)); g.strokeStyle = 'rgba(212,166,74,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0,0); g.lineTo(0,L); g.stroke(); g.restore();
    }
    function drawLantern(lit, T){
      g.save(); g.translate(pivotX, 0); g.rotate(swing(T));
      g.strokeStyle = 'rgba(212,166,74,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0,0); g.lineTo(0,L); g.stroke();
      if(lit){ g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0,L+48*sc,0,0,L+48*sc,150*k); gr.addColorStop(0,'rgba(255,217,120,.75)'); gr.addColorStop(1,'rgba(255,217,120,0)'); g.fillStyle = gr; g.fillRect(-170*k,L-120*k,340*k,360*k); g.globalCompositeOperation = 'source-over'; }
      g.translate(0,L); g.scale(sc,sc); g.translate(-30,-50);
      g.fillStyle = lit ? '#d4a64a' : '#5d4a20'; g.fill(CAP); g.fill(BASE);
      g.fillStyle = lit ? '#e0a53a' : '#0f2b2d'; g.fill(BODY); g.lineWidth = 2.5; g.strokeStyle = lit ? '#ffe08a' : '#8a6d2c'; g.stroke(BODY);
      g.strokeStyle = lit ? '#d4a64a' : '#6b5524'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(30,134); g.lineTo(30,146); g.moveTo(26,134); g.lineTo(24,144); g.moveTo(34,134); g.lineTo(36,144); g.stroke();
      g.beginPath(); g.ellipse(30,98,6,11,0,0,6.3); g.fillStyle = lit ? '#fff4cf' : `rgba(255,170,60,${.2 + .1*Math.sin(T*3)})`; g.fill();
      g.restore();
    }
    function drawArrow(tx, ty, dx, dy){
      const len = 100*k, ax = tx - dx*len, ay = ty - dy*len, px = -dy, py = dx;
      g.save(); g.lineCap = 'round'; g.strokeStyle = '#e8c566'; g.lineWidth = 3*k; g.shadowColor = '#ffd978'; g.shadowBlur = 10;
      g.beginPath(); g.moveTo(ax,ay); g.lineTo(tx,ty); g.stroke();
      g.fillStyle = '#fff4cf'; g.beginPath(); g.moveTo(tx + dx*10*k, ty + dy*10*k); g.lineTo(tx - dx*6*k + px*6*k, ty - dy*6*k + py*6*k); g.lineTo(tx - dx*6*k - px*6*k, ty - dy*6*k - py*6*k); g.closePath(); g.fill();
      g.shadowBlur = 0; g.strokeStyle = '#7fd1c4'; g.lineWidth = 2*k;
      for(const o of [0, 8*k]) for(const s of [-1,1]){ g.beginPath(); g.moveTo(ax + dx*o, ay + dy*o); g.lineTo(ax + dx*(o-9*k) + px*s*7*k, ay + dy*(o-9*k) + py*s*7*k); g.stroke(); }
      g.restore();
    }
    function drawBow(p, alpha, withArrow){
      g.save(); g.globalAlpha = alpha; g.lineCap = 'round'; g.lineJoin = 'round';
      g.shadowColor = 'rgba(255,217,120,.7)'; g.shadowBlur = 12; g.strokeStyle = '#d4a64a'; g.lineWidth = 4.5*k;
      g.beginPath(); g.moveTo(bx-54*k, by); g.quadraticCurveTo(bx, by-84*k, bx+54*k, by); g.stroke();
      g.shadowBlur = 0; g.strokeStyle = '#f0e2b6'; g.lineWidth = 1.6*k;
      g.beginPath(); g.moveTo(bx-54*k, by); g.lineTo(bx, by+p); g.lineTo(bx+54*k, by); g.stroke();
      if(withArrow) drawArrow(bx, by+p-100*k, 0, -1);
      g.restore();
    }
    function star4(x, y, r){
      g.beginPath(); g.moveTo(x,y-r); g.quadraticCurveTo(x,y,x+r,y); g.quadraticCurveTo(x,y,x,y+r); g.quadraticCurveTo(x,y,x-r,y); g.quadraticCurveTo(x,y,x,y-r); g.fill();
    }

    function finish(fast){
      markDone(); body.classList.remove('intro-on'); state = 'gone';
      if(fast){ el.remove(); } else { el.remove(); }
    }
    el.querySelector('.i-skip').onclick = () => finish(true);

    function shoot(now){
      const dur = .335, sx = bx, sy = by + PULL_MAX - 100*k, [tx, ty] = lanternPos(now/1000 + dur);
      fly = {t0:now, dur, sx, sy, tx, ty}; state = 'fly'; el.classList.add('shot'); markDone();
    }
    function burst(cx, cy){
      for(let i=0;i<150;i++){
        const a = Math.random()*6.283, sp = 90 + Math.random()*400;
        parts.push({x:cx + (Math.random()-.5)*40*k, y:cy + (Math.random()-.5)*50*k, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - 100, s:1.4 + Math.random()*3.6, ci:Math.random()*4|0, ph:Math.random()*6.3, burst:true, age:0});
      }
    }
    function rainSpawn(n){
      for(let i=0;i<n;i++) parts.push({x:Math.random()*(W+60) - 30, y:-12, vx:-25 + Math.random()*50, vy:130 + Math.random()*230, s:1.6 + Math.random()*4.4, ci:Math.random()*4|0, ph:Math.random()*6.3, burst:false, age:0});
    }

    function frame(now){
      if(!el.isConnected || state === 'gone') return;
      const dt = Math.min(.033, (now-last)/1000); last = now; const T = now/1000, el0 = now - start;
      g.setTransform(dpr,0,0,dpr,0,0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0,0,W,H);
      if(state !== 'rain'){ for(const s of stars){ g.globalAlpha = .25 + .3*Math.sin(T*1.4 + s.p); g.fillStyle = '#fff4cf'; g.beginPath(); g.arc(s.x,s.y,s.r,0,6.3); g.fill(); } g.globalAlpha = 1; }

      if(state === 'wait' || state === 'pull'){
        let p = 0;
        if(el0 >= PULL_AT){ const u = Math.min(1, (el0 - PULL_AT)/(RELEASE_AT - PULL_AT)); p = PULL_MAX*(1 - Math.pow(1-u, 2.2)); }
        drawLantern(false, T); drawBow(p, 1, true);
        if(el0 >= RELEASE_AT) shoot(now);
      } else if(state === 'fly'){
        const kk = Math.min(1, (now - fly.t0)/1000/fly.dur), e = kk*kk;
        const x = fly.sx + (fly.tx - fly.sx)*e, y = fly.sy + (fly.ty - fly.sy)*e;
        const dx0 = fly.tx - fly.sx, dy0 = fly.ty - fly.sy, dl = Math.hypot(dx0,dy0), dx = dx0/dl, dy = dy0/dl;
        for(let i=0;i<3;i++) sparks.push({x:x - dx*(100*k - i*6) + (Math.random()-.5)*5, y:y - dy*(100*k - i*6) + (Math.random()-.5)*5, vx:(Math.random()-.5)*40, vy:(Math.random()-.5)*40, life:.45, ci:Math.random()*4|0});
        drawLantern(false, T); drawBow(0, 1, false); drawArrow(x, y, dx, dy);
        if(kk >= 1){ state = 'flash'; tRain = now; flashA = .6; }
      } else if(state === 'flash'){
        drawLantern(true, T); drawBow(0, 1, false);
        if(now - tRain > 150){
          const [cx, cy] = lanternPos(T); burst(cx, cy);
          state = 'rain'; tRain = now; el.classList.add('open'); body.classList.remove('intro-on');
        }
      }
      if(state === 'rain'){
        const t = (now - tRain)/1000;
        const fade = Math.max(0, 1 - t/.7); if(fade > 0){ drawBow(0, fade, false); drawRope(T, fade); }
        if(t < RAIN_FOR) rainSpawn(Math.round(dt*(110*(1 - t/RAIN_FOR) + 10)));
      }

      g.globalCompositeOperation = 'lighter';
      sparks = sparks.filter(s => (s.life -= dt) > 0);
      for(const s of sparks){ s.x += s.vx*dt; s.y += s.vy*dt; g.globalAlpha = s.life/.45; g.fillStyle = COLS[s.ci]; g.fillRect(s.x, s.y, 2.4, 2.4); }
      if(flashA > 0){ const fg = g.createRadialGradient(W/2,H*.3,0,W/2,H*.3,Math.max(W,H)*.7); fg.addColorStop(0,`rgba(255,226,150,${flashA})`); fg.addColorStop(1,'rgba(255,226,150,0)'); g.globalAlpha = 1; g.fillStyle = fg; g.fillRect(0,0,W,H); flashA = Math.max(0, flashA - dt*2.4); }

      parts = parts.filter(p => p.y < H + 20 && p.age < 9);
      for(const p of parts){
        p.age += dt;
        if(p.burst){ const dr = Math.pow(.955, dt*60); p.vx *= dr; p.vy = p.vy*dr + 170*dt; }
        p.x += p.vx*dt; p.y += p.vy*dt;
        const tw = .6 + .4*Math.sin(T*7 + p.ph), edge = Math.min(1, (H - p.y)/(H*.18));
        g.globalAlpha = Math.max(0, tw*edge); g.fillStyle = COLS[p.ci];
        if(p.s > 3.4) star4(p.x, p.y, p.s*1.5); else g.fillRect(p.x, p.y, p.s, p.s);
        if(!p.burst && p.vy > 0){ g.globalAlpha *= .35; g.fillRect(p.x + p.s/2 - .5, p.y - p.vy*.05, 1, p.vy*.05); }
      }
      g.globalAlpha = 1;
      if(state === 'rain' && (now - tRain)/1000 > RAIN_FOR && parts.length === 0){ finish(false); return; }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }catch(err){ console.error(err); body.classList.remove('intro-on'); const x = document.getElementById('intro'); if(x) x.remove(); }
})();
