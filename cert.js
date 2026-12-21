(function(){
  const DATE = '27-Dec-2026';
  const css = document.createElement('style');
  css.textContent = `.certv{position:fixed;inset:0;z-index:95;background:#051819f2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;perspective:1200px;padding:1rem}
.certv canvas{max-width:92vw;max-height:72svh;box-shadow:8px 10px 0 #8a6522,0 30px 60px #000c;animation:certin 1.6s cubic-bezier(.2,.8,.2,1) both;transition:transform .2s}
@keyframes certin{from{transform:rotateY(-540deg) scale(.1);opacity:0}}
.certv .row{display:flex;gap:.8rem}.certv .btn{margin:0}`;
  document.head.append(css);

  async function draw(){
    await Promise.all(['700 90px "Aref Ruqaa"','400 40px "Amiri"','700 40px "Amiri"'].map(f => document.fonts.load(f, 'Aaبسم'))).catch(() => {});
    const c = document.createElement('canvas'); c.width = 1200; c.height = 1700;
    const g = c.getContext('2d'), gold = '#a87c25', green = '#14383a';
    g.fillStyle = '#f9f2dd'; g.fillRect(0,0,1200,1700);
    const box = (m, w, col) => { g.lineWidth = w; g.strokeStyle = col; g.strokeRect(m,m,1200-2*m,1700-2*m); };
    box(30,28,green); box(58,6,gold); box(74,2,gold);
    // konon ke sitare
    const star = (x,y,r) => { g.fillStyle = gold; for (const a of [0, Math.PI/4]) { g.save(); g.translate(x,y); g.rotate(a); g.fillRect(-r,-r,2*r,2*r); g.restore(); } g.fillStyle = green; g.beginPath(); g.arc(x,y,r*.5,0,7); g.fill(); };
    [[74,74],[1126,74],[74,1626],[1126,1626]].forEach(p => star(...p, 30));
    // mehrab
    g.strokeStyle = gold; g.lineWidth = 3; g.beginPath(); g.moveTo(130,1420); g.lineTo(130,430); g.quadraticCurveTo(150,170,600,100); g.quadraticCurveTo(1050,170,1070,430); g.lineTo(1070,1420); g.stroke();
    // fanoos
    for (const x of [225,975]) { g.beginPath(); g.moveTo(x,88); g.lineTo(x,190); g.stroke(); g.fillStyle = gold; g.beginPath(); g.moveTo(x,190); g.lineTo(x+28,235); g.lineTo(x+16,285); g.lineTo(x-16,285); g.lineTo(x-28,235); g.fill(); }
    g.textAlign = 'center';
    const text = (t, y, size, col = '#2a2014', fam = 'Amiri', wt = 400) => { g.fillStyle = col; g.font = `${wt} ${size}px "${fam}", serif`; g.fillText(t, 600, y); };
    text('بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ', 250, 50, green, 'Amiri', 700);
    text('مبارک ہو', 390, 100, gold, 'Aref Ruqaa', 700);
    text('Mubarakbad ka certificate', 480, 56, green, 'Amiri', 700);
    text('Mohabbat aur fakhar ke saath', 565, 38);
    text('Alima ' + CONFIG.herName, 685, 100, gold, 'Aref Ruqaa', 700);
    g.beginPath(); g.moveTo(300,725); g.lineTo(900,725); g.stroke(); star(600,725,12);
    text('ke naam', 785, 36);
    ['Aapne ilm-e-deen ke safar ko sabr, mehnat aur', 'ikhlaas se mukammal kiya. Raaton ki jaag aur', 'dino ki lagan aaj noor ban kar aap ke saamne hai.'].forEach((l,i) => text(l, 880 + i*54, 38));
    ['Allah aapke ilm mein barkat de, us par amal ki', 'taufeeq de, aur aap ko ummat ke liye', 'khair ka zariya banaye. Ameen.'].forEach((l,i) => text(l, 1075 + i*54, 38));
    text('رَبِّ زِدْنِي عِلْمًا', 1310, 68, green, 'Aref Ruqaa', 700);
    // mohar
    g.fillStyle = '#7a1530'; g.beginPath(); g.moveTo(560,1450); g.lineTo(535,1590); g.lineTo(600,1550); g.lineTo(665,1590); g.lineTo(640,1450); g.fill();
    for (let i = 0; i < 24; i++) { g.beginPath(); g.arc(600+78*Math.cos(i*Math.PI/12), 1450+78*Math.sin(i*Math.PI/12), 14, 0, 7); g.fillStyle = gold; g.fill(); }
    g.beginPath(); g.arc(600,1450,80,0,7); g.fill(); g.beginPath(); g.arc(600,1450,64,0,7); g.strokeStyle = '#f9f2dd'; g.stroke();
    text('مبارک', 1465, 46, '#fff8e0', 'Aref Ruqaa', 700);
    g.fillStyle = green; g.font = '700 36px "Amiri", serif';
    g.fillText('Aapka cousin' === CONFIG.fromName ? 'Aapka cousin' : CONFIG.fromName, 900, 1465); g.fillText(DATE, 300, 1465);
    g.font = '400 28px "Amiri", serif'; g.fillText('Fakhar ke saath', 900, 1510); g.fillText('Tareekh', 300, 1510);
    return c;
  }

  async function open(){
    const c = await draw(), v = document.createElement('div'); v.className = 'certv';
    v.innerHTML = '<div class="row"><button type="button" class="btn gold">Save karo</button><button type="button" class="btn">Band karo</button></div>';
    v.prepend(c); document.body.append(v);
    const [save, close] = v.querySelectorAll('button');
    close.onclick = () => v.remove();
    save.onclick = () => c.toBlob(async b => {
      const f = new File([b], 'Alima-' + CONFIG.herName + '.png', {type:'image/png'});
      if (navigator.canShare && navigator.canShare({files:[f]})) { try { await navigator.share({files:[f]}); return; } catch(e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click();
    });
    v.onpointermove = e => { c.style.animation = 'none'; c.style.transform = `rotateY(${(e.clientX/innerWidth-.5)*16}deg) rotateX(${(.5-e.clientY/innerHeight)*12}deg)`; };
    burst(innerWidth/2, innerHeight/2, 180);
  }

  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn gold'; b.textContent = 'Apna certificate lo'; b.onclick = open;
  document.getElementById('closing').after(b);
})();
