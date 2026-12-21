/* 3D duniya: kamaan, fanoos, sitaron ki baarish, aur phir sunehri raaste par scroll karte hue safar */
(async function(){
  const $ = id => document.getElementById(id);
  const fail = () => { const f = $('fallback'); if(f) f.hidden = false; };
  if(!window.THREE){ location.replace('index.html'); return; }
  let renderer;
  try{ renderer = new THREE.WebGLRenderer({antialias:true, alpha:true, powerPreference:'high-performance'}); }catch(e){ location.replace('index.html'); return; }
  try{
  const clamp = (x,a,b) => Math.max(a, Math.min(b,x)), sm = x => { x = clamp(x,0,1); return x*x*(3-2*x); };
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  renderer.setPixelRatio(Math.min(devicePixelRatio||1, 2)); renderer.setSize(innerWidth, innerHeight); renderer.setClearColor(0x000000, 0);
  $('stage').appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x0b2224, .005);
  const camera = new THREE.PerspectiveCamera(55, innerWidth/innerHeight, .1, 700);
  scene.add(new THREE.AmbientLight(0x7aa7a2, .95));
  const moonLight = new THREE.DirectionalLight(0xcfe3ff, .8); moonLight.position.set(-34,52,-112); scene.add(moonLight);

  try{ await Promise.race([Promise.all([document.fonts.load('80px "Aref Ruqaa"','مبارک'), document.fonts.load('700 40px Amiri'), document.fonts.load('italic 40px Amiri')]), new Promise(r => setTimeout(r, 2200))]); }catch(e){}

  /* ---------- textures ---------- */
  const tex = c => { const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  function radTex(stops){ const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64,64,0,64,64,64); stops.forEach(([o,col]) => g.addColorStop(o,col)); x.fillStyle = g; x.fillRect(0,0,128,128); return tex(c); }
  const dotTex = radTex([[0,'rgba(255,255,255,1)'],[.4,'rgba(255,255,255,.55)'],[1,'rgba(255,255,255,0)']]);
  const glowTex = radTex([[0,'rgba(255,217,120,1)'],[.35,'rgba(255,200,90,.35)'],[1,'rgba(255,200,90,0)']]);
  const starTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64,64,0,64,64,60); g.addColorStop(0,'rgba(255,255,255,.9)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0,0,128,128); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(64,6); x.quadraticCurveTo(64,64,122,64); x.quadraticCurveTo(64,64,64,122); x.quadraticCurveTo(64,64,6,64); x.quadraticCurveTo(64,64,64,6); x.fill(); return tex(c); })();
  function rr(x,a,b,w,h,r){ x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,r); x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); }
  function makeText(lines, o = {}){
    const w = o.w || 1024, pad = o.pad || 56, m = document.createElement('canvas').getContext('2d'), out = []; let Ht = pad;
    for(const L of lines){
      m.font = L.font; let rows = [];
      if(L.nowrap) rows = [L.text]; else { let cur = ''; for(const wd of L.text.split(' ')){ const t = cur ? cur + ' ' + wd : wd; if(m.measureText(t).width > w - 2*pad && cur){ rows.push(cur); cur = wd; } else cur = t; } rows.push(cur); }
      const lh = L.lh || parseInt(L.font.match(/(\d+)px/)[1])*1.38; out.push({L, rows, lh}); Ht += rows.length*lh + (L.gap || 0);
    }
    Ht += pad; const c = document.createElement('canvas'); c.width = w; c.height = Math.ceil(Ht); const x = c.getContext('2d');
    if(o.paper){ rr(x,4,4,w-8,c.height-8,36); x.fillStyle = '#f7efdb'; x.fill(); x.strokeStyle = '#d4a64a'; x.lineWidth = 6; x.stroke(); }
    else if(o.panel){ rr(x,6,6,w-12,c.height-12,44); x.fillStyle = 'rgba(8,28,30,.6)'; x.fill(); x.strokeStyle = 'rgba(212,166,74,.75)'; x.lineWidth = 3; x.stroke(); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; let y = pad;
    for(const q of out){ x.font = q.L.font; x.fillStyle = q.L.color; if(q.L.glow){ x.shadowColor = q.L.glow; x.shadowBlur = 26; } else x.shadowBlur = 0; for(const r of q.rows){ x.fillText(r, w/2, y + q.lh/2); y += q.lh; } y += (q.L.gap || 0); }
    return c;
  }

  /* ---------- the golden path the camera flies along ---------- */
  const curve = new THREE.CatmullRomCurve3([[0,3,9],[0,6,-10],[-5,11,-30],[-16,16,-52],[-8,22,-76],[6,27,-100],[14,33,-126],[4,40,-150],[-6,46,-174],[0,52,-198],[0,58,-222]].map(p => V(...p)), false, 'catmullrom', .5);
  const Ltot = curve.getLength(), tanEnd = curve.getTangentAt(1).normalize();
  const P = u => u <= 1 ? curve.getPointAt(clamp(u,0,1)) : curve.getPointAt(1).clone().addScaledVector(tanEnd, (u-1)*Ltot);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 400, .05, 6, false), new THREE.MeshBasicMaterial({color:0xf0d28a, transparent:true, opacity:.5, blending:THREE.AdditiveBlending, depthWrite:false, fog:false}));
  const tube2 = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, .22, 6, false), new THREE.MeshBasicMaterial({color:0xd4a64a, transparent:true, opacity:.12, blending:THREE.AdditiveBlending, depthWrite:false, fog:false}));
  scene.add(tube, tube2);

  /* ---------- stars ---------- */
  (function(){
    const n = 3400, pos = new Float32Array(n*3);
    for(let i=0;i<n;i++){
      let p; if(i < 700){ const d = V(Math.random()-.5, Math.random()*.7, Math.random()-.5).normalize().multiplyScalar(160 + Math.random()*140); p = d; }
      else { const c = P(Math.random()), d = V(Math.random()-.5, Math.random()-.5, Math.random()-.5).normalize().multiplyScalar(9 + Math.random()*70); p = c.add(d); }
      pos.set([p.x,p.y,p.z], i*3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos,3));
    const st = new THREE.Points(g, new THREE.PointsMaterial({color:0xfff4cf, size:1.5, map:dotTex, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, fog:false}));
    st.frustumCulled = false; scene.add(st); window.__stars = st;
  })();

  /* ---------- lantern ---------- */
  function lantern(s, withLight){
    const g = new THREE.Group();
    const gold = new THREE.MeshStandardMaterial({color:0xd4a64a, metalness:.8, roughness:.35, emissive:0x2a1d05});
    const glass = new THREE.MeshStandardMaterial({color:0x7a5415, emissive:0xffa530, emissiveIntensity:0, roughness:.4, transparent:true, opacity:.95});
    const prof = [[0,0],[.34,.04],[.58,.4],[.6,.62],[.46,1.0],[.3,1.18],[0,1.2]].map(p => new THREE.Vector2(p[0],p[1]));
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof,16), glass); g.add(body);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(.5,.45,8), gold); cap.position.y = 1.4; g.add(cap);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.12,.025,6,12), gold); ring.position.y = 1.7; g.add(ring);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.3,.2,.16,12), gold); base.position.y = -.06; g.add(base);
    const tas = new THREE.Mesh(new THREE.ConeGeometry(.1,.4,6), gold); tas.position.y = -.34; tas.rotation.x = Math.PI; g.add(tas);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(.17,10,8), new THREE.MeshBasicMaterial({color:0xffe9a8, fog:false})); flame.position.y = .6; flame.scale.y = 1.5; g.add(flame);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, fog:false, opacity:0})); glow.scale.setScalar(4.5); glow.position.y = .6; g.add(glow);
    let light = null; if(withLight){ light = new THREE.PointLight(0xffc766, 0, 22); light.position.y = .6; g.add(light); }
    g.scale.setScalar(s); g.userData = {glass, flame, glow, light};
    g.userData.setLit = v => { glass.emissiveIntensity = v*1.3; flame.visible = v > .05; flame.scale.setScalar(.8 + .3*v); glow.material.opacity = .9*v; if(light) light.intensity = 1.6*v; };
    g.userData.setLit(0); return g;
  }

  /* ---------- intro: bow, arrow, lantern ---------- */
  const pivot = new THREE.Group(); pivot.position.set(0,13.4,0); scene.add(pivot);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,7.6,5), new THREE.MeshBasicMaterial({color:0xd4a64a, fog:false})); rope.position.y = -3.8; pivot.add(rope);
  const lanI = lantern(1.6, true); lanI.position.y = -9.55; pivot.add(lanI);
  const LC = 8.6, swing = t => .045*Math.sin(t*1.1), lanPos = t => V(LC*Math.sin(swing(t)), 13.4 - LC*Math.cos(swing(t)), 0);

  const gold = new THREE.MeshStandardMaterial({color:0xd4a64a, metalness:.85, roughness:.3, emissive:0x3a2a08});
  const bow = new THREE.Group(); bow.position.set(0,.4,0); scene.add(bow);
  bow.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-1.15,0,0), V(0,1.7,0), V(1.15,0,0)), 30, .06, 8), gold));
  const strMat = new THREE.MeshBasicMaterial({color:0xf0e2b6, fog:false}), strA = new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1,5), strMat), strB = strA.clone(); bow.add(strA, strB);
  const up = V(0,1,0);
  function seg(m, a, b){ const d = b.clone().sub(a), l = d.length(); m.position.copy(a).addScaledVector(d,.5); m.scale.set(1,l,1); m.quaternion.setFromUnitVectors(up, d.normalize()); }
  function setString(p){ const N = V(0,-p,0); seg(strA, V(-1.15,0,0), N); seg(strB, N, V(1.15,0,0)); }
  const arrow = new THREE.Group(); scene.add(arrow);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,2.2,6), new THREE.MeshStandardMaterial({color:0xe8c566, metalness:.6, roughness:.35, emissive:0x4a3508})); shaft.position.y = 1.1; arrow.add(shaft);
  const head = new THREE.Mesh(new THREE.ConeGeometry(.1,.32,10), new THREE.MeshBasicMaterial({color:0xfff4cf, fog:false})); head.position.y = 2.36; arrow.add(head);
  for(const r of [0,Math.PI/2]){ const f = new THREE.Mesh(new THREE.BoxGeometry(.015,.34,.2), new THREE.MeshBasicMaterial({color:0x7fd1c4, fog:false})); f.position.y = .22; f.rotation.y = r; arrow.add(f); }

  /* ---------- particle sets ---------- */
  function PSet(n, size, map){
    const geo = new THREE.BufferGeometry(), pos = new Float32Array(n*3), col = new Float32Array(n*3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos,3)); geo.setAttribute('color', new THREE.BufferAttribute(col,3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({size, map, vertexColors:true, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, fog:false}));
    pts.frustumCulled = false; scene.add(pts); return {n, pos, col, geo, pts, vel:new Float32Array(n*3), life:new Float32Array(n)};
  }
  const trail = PSet(120, .22, dotTex), burst = PSet(240, .26, starTex), rain = PSet(700, .2, starTex);
  let trailI = 0;
  for(let i=0;i<rain.n;i++){ rain.pos[i*3] = (Math.random()-.5)*28; rain.pos[i*3+1] = Math.random()*20 - 6; rain.pos[i*3+2] = (Math.random()-.5)*26; rain.vel[i*3] = (Math.random()-.5)*1.2; rain.vel[i*3+1] = 2.2 + Math.random()*3.8; }

  /* ---------- the world that appears after the shot ---------- */
  function buildMosque(){
    const g = new THREE.Group(), wall = new THREE.MeshStandardMaterial({color:0x15423f, roughness:.85}), dome = new THREE.MeshStandardMaterial({color:0x1d5e58, roughness:.4, metalness:.45});
    const w1 = new THREE.MeshBasicMaterial({color:0xffd978, transparent:true, fog:false}), w2 = w1.clone();
    const ground = new THREE.Mesh(new THREE.CircleGeometry(90,48), new THREE.MeshStandardMaterial({color:0x061a1c, roughness:1})); ground.rotation.x = -Math.PI/2; g.add(ground);
    const box = (w,h,d,x,y,z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), wall); b.position.set(x,y,z); g.add(b); };
    const domeAt = (r,x,y,z) => { const d = new THREE.Mesh(new THREE.SphereGeometry(r,28,16,0,Math.PI*2,0,Math.PI/2), dome); d.position.set(x,y,z); g.add(d);
      const f = new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,r*.5,6), gold); f.position.set(x,y+r+r*.2,z); g.add(f);
      const c = new THREE.Mesh(new THREE.TorusGeometry(r*.13,.04,8,18,Math.PI*1.5), gold); c.position.set(x,y+r+r*.55,z); c.rotation.z = Math.PI*.75; g.add(c); };
    box(16,9,12,0,4.5,0); domeAt(7,0,9,0);
    for(const s of [-1,1]){ box(9,6,8,s*14,3,2); domeAt(4,s*14,6,2); }
    const minaret = (x,z,h) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.85,1.1,h,14), wall); m.position.set(x,h/2,z); g.add(m);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.4,.35,14), gold); b.position.set(x,h*.74,z); g.add(b);
      const u = new THREE.Mesh(new THREE.CylinderGeometry(.7,.8,h*.22,14), wall); u.position.set(x,h*.89,z); g.add(u);
      const c = new THREE.Mesh(new THREE.ConeGeometry(.95,3,14), gold); c.position.set(x,h+1.2,z); g.add(c); };
    for(const s of [-1,1]){ minaret(s*21,4,27); minaret(s*30,6,17); }
    const win = (m,w,h,x,y) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w,h), m); p.position.set(x,y,6.03); g.add(p); };
    win(w1,1.3,2.8,-4.5,3.2); win(w1,1.3,2.8,4.5,3.2); win(w1,1.8,4,0,2.2);
    for(const s of [-1,1]){ const p1 = new THREE.Mesh(new THREE.PlaneGeometry(1.1,2.4), w2); p1.position.set(s*12.4,2.4,6.03); g.add(p1); const p2 = p1.clone(); p2.position.x = s*15.6; g.add(p2); }
    g.userData = {w1, w2}; return g;
  }
  const mosque = buildMosque(); mosque.position.set(8,-30,-56); mosque.visible = false; scene.add(mosque);

  const moon = new THREE.Group(); moon.position.set(-34,52,-112);
  { const s = new THREE.Shape(); s.absarc(0,0,9,-2.2,2.2,false); s.absarc(-4.5,0,7.3,1.68,-1.68,true);
    const mm = new THREE.MeshBasicMaterial({color:0xf0d28a, transparent:true, opacity:0, fog:false});
    moon.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:1.6, bevelEnabled:false}), mm));
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, fog:false, opacity:0})); gl.scale.setScalar(46); gl.position.set(3,0,-1); moon.add(gl); moon.userData = {mm, gl}; }
  moon.visible = false; scene.add(moon);

  /* ---------- story items along the path ---------- */
  const items = [];                      // flat text panels that face the camera
  const lanterns = [];                   // little lanterns that light up as you pass
  function addPanel(lines, opt, u, view, frac, dy){
    const c = makeText(lines, opt), m = new THREE.Mesh(new THREE.PlaneGeometry(1, c.height/c.width), new THREE.MeshBasicMaterial({map:tex(c), transparent:true, depthWrite:false, fog:false, opacity:0}));
    const pos = (u > 1 ? P(u) : P(u)).clone(); pos.y += (dy || 0); m.visible = false; scene.add(m);
    const d0 = Math.max(6, (u - view)*Ltot); const it = {mesh:m, pos, d0, frac, far:d0*1.9}; items.push(it); return it;
  }
  const gld = '#d4a64a', cream = '#f7efdb', soft = '#e3d7b8', ink = '#2a2014';
  const HOME_V = .02, homeU = .075;
  addPanel([{text:'مبارک ہو', font:'200px "Aref Ruqaa"', color:gld, glow:'rgba(255,200,90,.9)', nowrap:true, lh:260}, {text:CONFIG.herName, font:'700 120px Amiri', color:cream, glow:'rgba(255,217,120,.5)', gap:10}, {text:CONFIG.heroSub, font:'italic 54px Amiri', color:soft}], {w:1100, pad:30}, homeU, HOME_V, 1.0, 0);

  const stopU = [.26,.35,.44,.53];
  CONFIG.stages.forEach((st,i) => {
    addPanel([{text:st[0], font:'700 86px "Aref Ruqaa"', color:gld, gap:14, glow:'rgba(255,200,90,.6)'}, {text:st[1], font:'58px Amiri', color:cream}], {panel:true, w:1024}, stopU[i], stopU[i]-.05, .92, 0);
    const ln = lantern(.9, false), side = i%2 ? 1 : -1; ln.position.copy(P(stopU[i])).add(V(side*2.6,-3.6,0)); scene.add(ln); lanterns.push({g:ln, pos:ln.position});
  });

  const BOOK_U = .70, LETTER_V = .67;
  const letterLines = CONFIG.letter.map((t,i) => ({text:t, font:(i===0?'700 ':'')+'54px Amiri', color:ink, gap:18, lh:70}));
  letterLines.push({text:CONFIG.fromName, font:'italic 50px Amiri', color:'#7a1f3a'});
  const letter = addPanel(letterLines, {paper:true, w:900, pad:64}, BOOK_U, LETTER_V, .9, 1.2);
  const book = (() => {
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); const W = 2.2, Hh = 3;
    const cov = new THREE.MeshStandardMaterial({color:0x14383a, roughness:.6, metalness:.2}), pap = new THREE.MeshStandardMaterial({color:0xf7efdb, roughness:.9});
    const ct = document.createElement('canvas'); ct.width = 512; ct.height = 704; { const x = ct.getContext('2d'); x.fillStyle = '#14383a'; x.fillRect(0,0,512,704); x.strokeStyle = '#d4a64a'; x.lineWidth = 8; x.strokeRect(22,22,468,660); x.lineWidth = 2; x.strokeRect(40,40,432,624); x.textAlign = 'center'; x.fillStyle = '#d4a64a'; x.font = '150px "Aref Ruqaa"'; x.fillText('مبارک', 256, 330); x.fillStyle = '#f0d28a'; x.font = '700 56px Amiri'; x.fillText(CONFIG.herName, 256, 440); }
    const back = new THREE.Mesh(new THREE.BoxGeometry(W,Hh,.12), cov); back.position.set(W/2,0,-.19); inner.add(back);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(W-.1,Hh-.1,.26), pap); pages.position.set(W/2,0,0); inner.add(pages);
    const hinge = new THREE.Group(); hinge.position.set(0,0,.19); inner.add(hinge);
    const front = new THREE.Mesh(new THREE.BoxGeometry(W,Hh,.12), [cov,cov,cov,cov,new THREE.MeshStandardMaterial({map:tex(ct)}),new THREE.MeshStandardMaterial({color:0xf3e9cf})]); front.position.set(W/2,0,0); hinge.add(front);
    const spine = new THREE.Mesh(new THREE.BoxGeometry(.1,Hh,.5), gold); inner.add(spine);
    g.scale.setScalar(1.15); g.position.copy(P(BOOK_U)).add(V(0,-1.9,0)); g.visible = false; scene.add(g); return {g, inner, hinge, W};
  })();

  const duaU = [.82,.88,.94];
  CONFIG.duas.forEach((d,i) => addPanel([{text:d[0], font:'104px "Aref Ruqaa"', color:'#f0d28a', nowrap:true, lh:190, glow:'rgba(255,200,90,.8)', gap:10}, {text:d[1], font:'italic 56px Amiri', color:soft}], {panel:true, w:1024, pad:50}, duaU[i], duaU[i]-.05, .95, 0));

  const END_U = 1.0, E = P(1).clone().addScaledVector(tanEnd, 14);
  const closeP = addPanel([{text:'جزاک اللہ خیر', font:'150px "Aref Ruqaa"', color:gld, nowrap:true, lh:210, glow:'rgba(255,200,90,.9)'}, {text:CONFIG.closing, font:'50px Amiri', color:cream, gap:10}, {text:CONFIG.fromName + ' ki taraf se', font:'italic 46px Amiri', color:'#c9808a'}], {w:1100, pad:34}, 1 + 14/Ltot, 1, .95, 4.6);
  let grad = null;
  { const img = new Image(); img.onload = () => { const t = tex((() => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img,0,0); return c; })());
      grad = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4*img.height/img.width), new THREE.MeshBasicMaterial({map:t, transparent:true, depthWrite:false, fog:false, opacity:0}));
      grad.position.copy(E).add(V(0,-.2,0)); scene.add(grad);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, fog:false, opacity:0})); gl.scale.setScalar(11); gl.position.copy(E).add(V(0,-.2,-.2)); scene.add(gl); grad.userData.gl = gl; };
    img.src = QR_IMG; }
  const rising = []; for(let i=0;i<7;i++){ const l = lantern(.7, false); l.position.copy(E).add(V((i-3)*1.8 + (Math.random()-.5), -6 - Math.random()*8, -3 - Math.random()*4)); l.userData.ph = Math.random()*6; l.userData.setLit(1); scene.add(l); rising.push(l); }
  const diya = new THREE.Group(); { const fl = new THREE.Mesh(new THREE.SphereGeometry(.16,10,8), new THREE.MeshBasicMaterial({color:0xfff0b8, fog:false})); fl.scale.y = 1.4; diya.add(fl);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, fog:false, opacity:.9})); gl.scale.setScalar(2.6); diya.add(gl);
    const pl = new THREE.PointLight(0xffc766, 1.4, 16); diya.add(pl); diya.visible = false; scene.add(diya); }

  /* scroll -> path position, with a pause at every story item */
  const holds = [HOME_V,.21,.30,.39,.48,LETTER_V,.775,.835,.895,1.0]; const anchors = [[0,0]];
  { let acc = 0, prev = 0; for(const v of holds){ acc += Math.abs(v-prev); anchors.push([acc,v]); acc += .09; const v2 = Math.min(1, v+.006); anchors.push([acc,v2]); prev = v2; } anchors.forEach(a => a[0] /= acc); }
  function uOf(p){ for(let i=1;i<anchors.length;i++){ if(p <= anchors[i][0]){ const [p0,u0] = anchors[i-1], [p1,u1] = anchors[i]; return u0 + (u1-u0)*((p-p0)/Math.max(1e-6,p1-p0)); } } return 1; }

  /* ---------- layout / resize ---------- */
  function layoutPanels(){
    const vh = 2*Math.tan(camera.fov*Math.PI/360), asp = Math.min(camera.aspect, 1.1);
    for(const it of items){ const w = it.frac*.88*vh*it.d0*asp; it.mesh.scale.set(w,w,1); }
    if(grad){ }
  }
  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); layoutPanels(); });
  camera.updateProjectionMatrix(); layoutPanels();

  /* ---------- state machine ---------- */
  let state = 'aim', pull = 0, drag = false, y0 = 0, hinting = true, fly = null, tFlash = 0, tOpen = 0, worldA = 0, rainAmt = 0, u = 0, mx = 0, my = 0, tmx = 0, tmy = 0;
  const canvas = renderer.domElement;
  setString(.4);
  canvas.addEventListener('pointerdown', e => { if(state !== 'aim') return; drag = true; hinting = false; y0 = e.clientY; canvas.setPointerCapture(e.pointerId); $('iTop').classList.add('gone'); $('iHint').classList.add('gone'); });
  canvas.addEventListener('pointermove', e => { if(drag) pull = clamp((e.clientY - y0)/(innerHeight*.2), 0, 1)*1.6; });
  const release = () => { if(!drag) return; drag = false; if(pull > .5) shoot(pull); else { pull = 0; hinting = true; $('iTop').classList.remove('gone'); $('iHint').classList.remove('gone'); } };
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
  addEventListener('keydown', e => { if(state === 'aim' && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); shoot(1.3); } });
  addEventListener('pointermove', e => { tmx = e.clientX/innerWidth - .5; tmy = e.clientY/innerHeight - .5; });
  $('skip').onclick = () => { if(state === 'aim' || state === 'fly' || state === 'flash'){ pivot.visible = false; arrow.visible = false; openWorld(); } };

  function shoot(p){
    if(state !== 'aim') return; drag = false; $('iTop').classList.add('gone'); $('iHint').classList.add('gone');
    const now = performance.now(), power = clamp(p/1.6, .35, 1), dur = .62 - .28*power, tgt = lanPos(now/1000 + dur);
    const start = bow.position.clone().add(V(0,-p,0)), end = tgt.clone().sub(V(0,2.36,0));
    fly = {t0:now, dur, start, end}; state = 'fly';
  }
  function openWorld(){
    state = 'open'; tOpen = performance.now(); rainAmt = 1;
    document.documentElement.classList.remove('locked'); canvas.style.pointerEvents = 'none';
    for(const id of ['skip','iTop','iHint']) $(id).classList.add('gone');
    mosque.visible = true; moon.visible = true; diya.visible = true; $('sig').classList.add('on');
    setTimeout(() => { if(scrollY < 40) $('scrollHint').classList.add('on'); }, 3600);
  }
  function doBurst(c){
    for(let i=0;i<burst.n;i++){ const a = Math.random()*6.283, b = (Math.random()-.5)*3.0, s = 2 + Math.random()*8;
      burst.pos.set([c.x + (Math.random()-.5)*.8, c.y + (Math.random()-.5)*1, c.z + (Math.random()-.5)*.6], i*3);
      burst.vel.set([Math.cos(a)*s, Math.sin(a)*s*.8 + 2, Math.sin(b)*s*.6], i*3); burst.life[i] = .6 + Math.random()*.4; }
  }

  /* ---------- main loop ---------- */
  let last = performance.now(), running = true;
  function frame(now){
    if(!running) return; requestAnimationFrame(frame);
    try{
      const dt = Math.min(.05, (now-last)/1000); last = now; const t = now/1000;
      mx += (tmx-mx)*Math.min(1,dt*3); my += (tmy-my)*Math.min(1,dt*3);
      if(window.__stars) window.__stars.rotation.y = t*.004;
      pivot.rotation.z = swing(t);

      if(state === 'aim'){ const p = (drag || !hinting) ? pull : .25 + .25*Math.sin(t*4.2); setString(p); arrow.position.set(bow.position.x, bow.position.y - p, 0); arrow.quaternion.identity(); }
      else if(state === 'fly'){
        const k = clamp((now-fly.t0)/1000/fly.dur, 0, 1), e = k*k; arrow.position.lerpVectors(fly.start, fly.end, e);
        const dir = fly.end.clone().sub(fly.start).normalize(); arrow.quaternion.setFromUnitVectors(up, dir); setString(0);
        for(let j=0;j<3;j++){ const i = (trailI++) % trail.n, tp = arrow.position.clone().addScaledVector(dir, .1 + j*.25); trail.pos.set([tp.x+(Math.random()-.5)*.1, tp.y, tp.z+(Math.random()-.5)*.1], i*3); trail.life[i] = 1; }
        if(k >= 1){ state = 'flash'; tFlash = now; lanI.userData.setLit(1); $('flash').classList.add('on'); setTimeout(() => $('flash').classList.remove('on'), 60); arrow.visible = false; }
      } else if(state === 'flash'){
        if(now - tFlash > 170){ const c = lanI.localToWorld(V(0,.7,0)); doBurst(c); pivot.visible = false; openWorld(); }
      }
      if(state === 'open'){ const k = (now - tOpen)/1000; bow.scale.setScalar(Math.max(.001, 1 - k/.8)); bow.position.y = .4 - k*.4; arrow.visible = false; if(k > .9) bow.visible = false; }

      /* camera */
      const sh = Math.max(1, document.documentElement.scrollHeight - innerHeight), p = state === 'open' ? clamp(scrollY/sh, 0, 1) : 0;
      u += (uOf(p) - u)*Math.min(1, dt*4.5);
      const introPos = V(Math.sin(t*.6)*.25, 2.2, 9), introLook = V(0,3.2,0);
      let cp = P(u).clone(); cp.y += .6; const look = P(u + .03);
      const b = state === 'open' ? sm((now - tOpen)/2800) : 0;
      camera.position.lerpVectors(introPos, cp, b); camera.position.x += mx*.7*(b); camera.position.y -= my*.4*b;
      camera.lookAt(introLook.clone().lerp(look, b)); camera.updateMatrixWorld();

      /* world fades in */
      worldA = state === 'open' ? sm((now - tOpen - 500)/1800) : 0;
      mosque.position.y = -30 + 30*(state === 'open' ? sm((now - tOpen)/3200) : 0);
      mosque.userData.w1.opacity = .65 + .35*Math.sin(t*2.6); mosque.userData.w2.opacity = .55 + .35*Math.sin(t*3.1 + 1.3);
      moon.userData.mm.opacity = worldA; moon.userData.gl.material.opacity = worldA*.7; moon.quaternion.copy(camera.quaternion);
      tube.material.opacity = .5*worldA; tube2.material.opacity = .12*worldA;
      diya.position.copy(P(u + .045)).add(V(0,.5,0)); diya.scale.setScalar(.9 + .12*Math.sin(t*9)); diya.children[1].material.opacity = .9*worldA;

      /* panels */
      for(const it of items){ const d = camera.position.distanceTo(it.pos); let a = sm((it.far - d)/(it.far*.35))*sm((d-3)/4)*worldA; it.mesh.material.opacity = a; it.mesh.visible = a > .01; it.mesh.position.copy(it.pos); it.mesh.quaternion.copy(camera.quaternion); }
      for(const l of lanterns){ const d = camera.position.distanceTo(l.pos); l.g.userData.setLit(sm((20-d)/8)*worldA); l.g.rotation.z = Math.sin(t*1.2 + l.pos.x)*.05; l.g.visible = worldA > .01; }
      const bd = Math.abs(u - BOOK_U); book.g.visible = bd < .15 && worldA > .5; const o = sm((u - .615)/.045);
      book.hinge.rotation.y = -Math.PI*.97*o; book.inner.position.x = -book.W/2*(1-o); book.g.lookAt(camera.position.x, book.g.position.y, camera.position.z); book.g.rotateX(-.22); book.g.scale.setScalar(1.15*sm((.15 - bd)/.04));
      const ls = sm((u - .64)/.025); letter.mesh.material.opacity *= ls; letter.mesh.visible = letter.mesh.material.opacity > .01;
      if(grad){ const d = camera.position.distanceTo(grad.position), a = sm((26 - d)/9)*sm((d-3)/4)*worldA; grad.material.opacity = a; grad.visible = a > .01; grad.quaternion.copy(camera.quaternion); grad.userData.gl.material.opacity = a*.8; }
      rising.forEach(l => { const d = camera.position.distanceTo(E); l.visible = d < 60; l.position.y += dt*.9*(1+.3*Math.sin(l.userData.ph)); if(l.position.y > E.y + 12) l.position.y = E.y - 10; l.rotation.z = Math.sin(t + l.userData.ph)*.08; });

      /* particles */
      for(let i=0;i<trail.n;i++){ trail.life[i] = Math.max(0, trail.life[i] - dt*2.6); const f = trail.life[i]; trail.col[i*3] = f; trail.col[i*3+1] = .85*f; trail.col[i*3+2] = .5*f; }
      for(let i=0;i<burst.n;i++){ const L = burst.life[i]; if(L <= 0){ burst.col[i*3] = burst.col[i*3+1] = burst.col[i*3+2] = 0; continue; } burst.life[i] = L - dt*.32;
        const k3 = i*3; burst.vel[k3] *= 1 - dt*1.1; burst.vel[k3+1] = burst.vel[k3+1]*(1 - dt*1.1) - 3*dt; burst.vel[k3+2] *= 1 - dt*1.1;
        burst.pos[k3] += burst.vel[k3]*dt; burst.pos[k3+1] += burst.vel[k3+1]*dt; burst.pos[k3+2] += burst.vel[k3+2]*dt; const f = Math.pow(Math.max(0,L), .7)*(.6 + .4*Math.sin(t*9 + i)); burst.col[k3] = f; burst.col[k3+1] = .84*f; burst.col[k3+2] = .45*f; }
      /* rain: after the shot, and again at the very end */
      const introRain = state === 'open' ? clamp(1 - (now - tOpen)/1000/6.5, 0, 1) : 0, endRain = sm((u - .965)/.03)*.9; rainAmt = Math.max(introRain, endRain);
      rain.pts.visible = rainAmt > .01;
      if(rain.pts.visible){ const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
        for(let i=0;i<rain.n;i++){ const k3 = i*3; rain.pos[k3] += rain.vel[k3]*dt; rain.pos[k3+1] -= rain.vel[k3+1]*dt;
          if(rain.pos[k3+1] < cy - 9 || Math.abs(rain.pos[k3]-cx) > 16 || Math.abs(rain.pos[k3+2]-cz) > 16){ rain.pos[k3] = cx + (Math.random()-.5)*28; rain.pos[k3+1] = cy + 6 + Math.random()*10; rain.pos[k3+2] = cz + (Math.random()-.5)*26; }
          const f = (.45 + .55*Math.sin(t*6 + i))*rainAmt; rain.col[k3] = f; rain.col[k3+1] = .82*f; rain.col[k3+2] = .45*f; } }
      for(const s of [trail, burst, rain]){ s.geo.attributes.position.needsUpdate = true; s.geo.attributes.color.needsUpdate = true; }
      trail.geo.attributes.position.needsUpdate = true;
      if(p > .02) $('scrollHint').classList.remove('on');
      renderer.render(scene, camera);
    }catch(err){ console.error(err); running = false; fail(); }
  }
  requestAnimationFrame(frame);
  }catch(err){ console.error(err); fail(); }
})();
