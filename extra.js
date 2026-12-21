(function(){
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make = (cls, html = '', to = document.body) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; to.append(e); return e; };

  /* 6. Awaz: shuru mein band */
  let on = false, ac; try { on = localStorage.getItem('snd') === '1'; } catch(e){}
  const chime = (notes = [523, 659, 784]) => {
    if (!on) return;
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + i*.12;
      o.frequency.value = f; v.gain.setValueAtTime(.08, t); v.gain.exponentialRampToValueAtTime(.001, t+1.2);
      o.connect(v).connect(ac.destination); o.start(t); o.stop(t+1.3);
    });
  };
  const btn = document.createElement('button'); btn.className = 'snd'; btn.type = 'button';
  const label = () => btn.textContent = on ? 'Awaz band karo' : 'Awaz chalao';
  label(); document.body.append(btn);
  btn.onclick = () => { on = !on; try { localStorage.setItem('snd', on ? '1' : '0'); } catch(e){} label(); chime(); };
  document.addEventListener('click', e => { if (e.target.closest('a.go, nav a')) chime([392, 523]); });

  /* 1. Layers wali 3D masjid */
  const win = x => `<path class="win" fill="#ffd978" d="M${x} 190v-22q8-14 16 0v22z"/>`;
  const layer = (z, body) => `<svg viewBox="0 0 400 200" style="transform:translateZ(${z}px)">${body}</svg>`;
  document.querySelectorAll('.scene .mosque').forEach(old => {
    const m = document.createElement('div'); m.className = 'mosque m3';
    m.innerHTML =
      layer(-70, '<path fill="#0f3335" d="M110 200V110Q110 70 200 25Q290 70 290 110V200z"/><path stroke="#d4a64a" stroke-width="3" d="M200 25V5"/>') +
      layer(-20, '<path fill="#14484a" stroke="#d4a64a" d="M60 200V130Q100 75 140 130H260Q300 75 340 130V200z"/>' + [90,140,192,244,296].map(win).join('')) +
      layer(35, '<g fill="#1a5557" stroke="#d4a64a"><path d="M18 200V60L31 25L44 60V200zM356 200V60L369 25L382 60V200z"/></g>' + win(23) + win(361));
    old.replaceWith(m);
  });

  /* 2. Lifafa aur mohar */
  if (window.startKhat) {
    if (calm) startKhat();
    else {
      const env = make('env', '<div class="pack"><div class="letter"></div><div class="front"></div><div class="flap"></div><button type="button" class="seal">مبارک</button></div><p>Mohar ko dabao</p>');
      env.querySelector('.seal').onclick = () => {
        env.classList.add('open'); chime([330, 440, 554, 659]);
        setTimeout(() => env.classList.add('gone'), 2000);
        setTimeout(() => { env.remove(); startKhat(); }, 2700);
      };
    }
  }

  /* 3. Safar ki mehrabein */
  if (document.body.dataset.page === 'safar' && !calm) {
    const hall = make('hall', '<i></i>'.repeat(7));
    const move = () => [...hall.children].forEach((a, i) => {
      const t = ((i/7 + scrollY/1400) % 1);
      a.style.transform = `translateZ(${-1800 + t*2100}px)`;
      a.style.opacity = Math.min(t*2, (1-t)*4, .55);
    });
    addEventListener('scroll', move, {passive:true}); move();
  }

  /* 4. Topi uchalna */
  const scene = document.getElementById('scene');
  if (scene && !calm) {
    let done = false;
    const toss = () => {
      if (done || !(scene.classList.contains('on') || scene.closest('.closing.on'))) return;
      done = true;
      const cap = make('cap', '<b></b><i></i><u></u>');
      setTimeout(() => cap.remove(), 3200);
      burst(innerWidth/2, innerHeight*.55, 160); chime([523,659,784,1047]);
    };
    const mo = new MutationObserver(toss);
    [scene, scene.closest('.closing')].forEach(el => el && mo.observe(el, {attributes:true, attributeFilter:['class']}));
  }

  /* 5. Dua ka diya */
  document.querySelectorAll('.duaitem').forEach(d => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'Ameen, diya jalao'; d.append(b);
    b.onclick = () => {
      b.textContent = 'Ameen'; b.disabled = true; chime([659, 880]);
      const r = b.getBoundingClientRect(), l = make('sky-diya');
      l.style.left = r.left + r.width/2 - 17 + 'px'; l.style.top = r.top - 20 + 'px';
      setTimeout(() => l.remove(), 6000);
    };
  });
})();
