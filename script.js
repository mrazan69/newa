/* ====== Yahan apni marzi se badlein ====== */
const CONFIG = {
  herName: "Shanzay",
  fromName: "Aapka cousin",
  letter: [
    "Assalamu alaikum Shanzay,",
    "Alima ban'na raaton ki neend aur dino ki mehnat ka naam hai, aur aapne ye sab kar dikhaya. Hum sab ko aap par fakhar hai.",
    "Allah aapke ilm ko aapke liye, hamare liye aur poori ummat ke liye nafa'bakhsh banaye."
  ],
  reasons: [
    ["Aapke sabr par", "Jab raaste lambe the, aap ne thakna nahi seekha."],
    ["Aapki mehnat par", "Kitabon ke darmiyan guzre har din ka sila Allah dega."],
    ["Aapke ikhlaas par", "Ilm ko sirf apne liye nahi, sab ke liye chuna."]
  ],
  hadith: {
    ar: "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ",
    ur: "Jo ilm ki talaash mein kisi raaste par chale, Allah us ke badle uske liye jannat ka raasta aasaan kar deta hai.",
    src: "Sahih Muslim"
  },
  future: [
    "Aapka ilm doosron ke liye roshni bane.",
    "Aap ki zubaan se sab ko sahi baat sunne ko mile.",
    "Har kaam mein Allah aapko aasaani aur kamyabi de.",
    "Aap ka ghar sukoon aur khushiyon se bhara rahe."
  ],
  closing: "Allah aapko isi tarah ilm aur amal ke raaste par aage badhata rahe. Ameen.",
  duas: [
    ["رَبِّ زِدْنِي عِلْمًا", "Aye mere Rabb, mere ilm mein izafa farma."],
    ["اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا", "Aye Allah, main tujh se faida mand ilm maangta hu."],
    ["بَارَكَ اللَّهُ لَكِ", "Allah aapko barkat de."]
  ]
};
/* ========================================= */

const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Stars + confetti */
const cv = $('sky'), cx = cv.getContext('2d');
let W, H, stars = [], bits = [];
function resize(){
  W = cv.width = innerWidth; H = cv.height = innerHeight;
  stars = Array.from({length: Math.floor(W*H/9000)}, () => ({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.4+.3,p:Math.random()*6.28}));
}
addEventListener('resize', resize); resize();
function burst(x, y, n = 90){
  const cols = ['#d4a64a','#f0d28a','#c9808a','#f7efdb'];
  for(let i=0;i<n;i++){
    const a = Math.random()*6.28, s = Math.random()*6+2;
    bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-3,life:110+Math.random()*50,c:cols[i%4],w:Math.random()*6+3,rot:Math.random()*6});
  }
}
function frame(t){
  cx.clearRect(0,0,W,H);
  for(const s of stars){cx.globalAlpha=.35+.35*Math.sin(t/900+s.p);cx.fillStyle='#fff4cf';cx.beginPath();cx.arc(s.x,s.y,s.r,0,6.28);cx.fill();}
  bits = bits.filter(b => b.life-- > 0);
  for(const b of bits){
    b.vy += .12; b.x += b.vx; b.y += b.vy; b.rot += .15;
    cx.save();cx.translate(b.x,b.y);cx.rotate(b.rot);cx.globalAlpha=Math.min(1,b.life/40);cx.fillStyle=b.c;cx.fillRect(-b.w/2,-b.w/4,b.w,b.w/2);cx.restore();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* Content */
document.title = CONFIG.herName + ', Mubarak Ho';
$('certName').textContent = CONFIG.herName;
$('letter').innerHTML = CONFIG.letter.map(l=>`<p>${l}</p>`).join('') + `<p class="sign">${CONFIG.fromName}</p>`;
$('from').textContent = `${CONFIG.fromName} ki taraf se, pyaar ke saath`;
$('heroName').textContent = CONFIG.herName;
$('reasons').innerHTML = CONFIG.reasons.map(([t,d])=>`<div class="r"><b>${t}</b>${d}</div>`).join('');
$('hadith').innerHTML = `<div><p class="ayah" lang="ar" dir="rtl">${CONFIG.hadith.ar}</p><blockquote>${CONFIG.hadith.ur}</blockquote><cite>${CONFIG.hadith.src}</cite></div>`;
$('future').innerHTML = CONFIG.future.map(t=>`<li>${t}</li>`).join('');
$('closingText').textContent = CONFIG.closing;
$('duas').innerHTML = CONFIG.duas.map(([a,u])=>`<div class="item"><p class="ayah" lang="ar" dir="rtl">${a}</p><p>${u}</p></div>`).join('');

/* Gate */
$('lantern').onclick = () => {
  const g = $('gate'); if(g.classList.contains('lit')) return;
  g.classList.add('lit'); burst(innerWidth/2, innerHeight/2.4, 70);
  setTimeout(() => { g.classList.add('out'); setTimeout(() => {
    g.remove(); $('site').hidden = false; document.body.classList.remove('locked'); scrollTo(0,0);
  }, reduce?0:900); }, reduce?0:1300);
};

/* Seal stamps itself when the certificate comes into view */
new IntersectionObserver((es, ob) => es.forEach(e => {
  if(!e.isIntersecting) return; ob.disconnect();
  setTimeout(() => { $('seal').classList.add('on');
    setTimeout(() => { const r = $('seal').getBoundingClientRect(); burst(r.left+r.width/2, r.top+r.height/2, 60); }, 350);
  }, 500);
}), {threshold:.6}).observe($('cert'));