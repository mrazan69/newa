/* Illustrations: masjid, hanging fanoos, graduate scene */
const ART = {
  mosque: `<svg class="mosque" viewBox="0 0 400 170" aria-hidden="true">
<g fill="#05191b">
  <rect x="0" y="158" width="400" height="12"/>
  <rect x="38" y="112" width="62" height="46"/><path d="M38 112A31 31 0 0 1 100 112Z"/>
  <rect x="300" y="112" width="62" height="46"/><path d="M300 112A31 31 0 0 1 362 112Z"/>
  <rect x="104" y="46" width="12" height="112"/><path d="M101 46h18l-9-32z"/><rect x="99" y="66" width="22" height="5"/>
  <rect x="284" y="46" width="12" height="112"/><path d="M281 46h18l-9-32z"/><rect x="279" y="66" width="22" height="5"/>
  <rect x="16" y="86" width="9" height="72"/><path d="M14 86h13l-6.5-24z"/>
  <rect x="375" y="86" width="9" height="72"/><path d="M373 86h13l-6.5-24z"/>
  <rect x="138" y="92" width="124" height="66"/><path d="M138 92A62 62 0 0 1 262 92Z"/>
  <rect x="199" y="14" width="2" height="18"/>
</g>
<path d="M200 2a7 7 0 1 0 6 10 5.6 5.6 0 1 1-6-10z" fill="#d4a64a"/>
<g fill="#ffd978">
  <path class="win" style="animation-delay:0s" d="M150 140v-16a7 7 0 0 1 14 0v16z"/>
  <path class="win" style="animation-delay:.9s" d="M236 140v-16a7 7 0 0 1 14 0v16z"/>
  <path class="win" style="animation-delay:.4s" d="M191 158v-30a9 9 0 0 1 18 0v30z"/>
  <path class="win" style="animation-delay:1.4s" d="M50 150v-14a6 6 0 0 1 12 0v14z"/>
  <path class="win" style="animation-delay:2s" d="M76 150v-14a6 6 0 0 1 12 0v14z"/>
  <path class="win" style="animation-delay:.7s" d="M312 150v-14a6 6 0 0 1 12 0v14z"/>
  <path class="win" style="animation-delay:1.8s" d="M338 150v-14a6 6 0 0 1 12 0v14z"/>
  <rect class="win" style="animation-delay:1.1s" x="108" y="90" width="4" height="9"/>
  <rect class="win" style="animation-delay:2.3s" x="288" y="90" width="4" height="9"/>
  <rect class="win" style="animation-delay:.2s" x="108" y="112" width="4" height="9"/>
  <rect class="win" style="animation-delay:1.6s" x="288" y="112" width="4" height="9"/>
</g></svg>`,
  lantern: c => `<svg class="hang ${c}" viewBox="0 0 60 150" aria-hidden="true">
<line x1="30" y1="0" x2="30" y2="50" stroke="#d4a64a" stroke-width="1.5"/>
<path d="M18 62Q30 50 42 62L45 70H15Z" fill="#d4a64a"/>
<path d="M15 70H45Q58 98 45 124H15Q2 98 15 70Z" fill="#8a5d12" stroke="#d4a64a" stroke-width="2.5"/>
<ellipse class="lf" cx="30" cy="98" rx="6" ry="11" fill="#ffd978"/>
<path d="M15 124H45L40 134H20Z" fill="#d4a64a"/>
<path d="M30 134v12M26 134l-2 10M34 134l2 10" stroke="#d4a64a" stroke-width="1.5"/></svg>`,
  scene: () => `<div class="scene" id="scene">${ART.mosque}<img class="grad" src="${QR_IMG}" alt="Alima ki tasveer"></div>`
};