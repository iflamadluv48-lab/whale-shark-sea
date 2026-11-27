// 바다 장면: 햇빛 드는 얕은 바다(라이트) / 깊은 밤바다(다크).
// 고래상어가 주인공(오른쪽 위), 만타가오리(왼쪽 아래), 멀리 혹등고래(왼쪽 위).

// 고래상어 등의 흰 점: 매번 같은 자리에 찍히도록 고정 시드 난수.
function spots(): string {
  let seed = 7
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  const out: string[] = []
  let made = 0
  let tries = 0
  while (made < 150 && tries < 3000) {
    tries += 1
    const x = 40 + rand() * 520
    const y = 40 + rand() * 120
    // 몸통 윗면 안쪽에만: 꼬리 쪽으로 갈수록 몸이 가늘어짐
    const t = x / 560
    const top = 52 - 10 * t + 40 * t * t
    const bottom = 150 - 40 * t
    if (y < top + 6 || y > bottom - 22) {
      continue
    }
    const r = (2.2 + rand() * 2.6) * (1 - t * 0.45)
    out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/>`)
    made += 1
  }
  return out.join('')
}

// 세로 줄무늬 (고래상어 특유의 체크 무늬)
function stripes(): string {
  const out: string[] = []
  for (let x = 120; x <= 520; x += 34) {
    const t = x / 560
    const top = 56 - 10 * t + 40 * t * t
    const bottom = 140 - 40 * t
    out.push(`<path d="M${x} ${top.toFixed(0)} Q${x - 6} ${((top + bottom) / 2).toFixed(0)} ${x - 2} ${bottom.toFixed(0)}"/>`)
  }
  return out.join('')
}

function bubbles(): string {
  const list = [
    [180, 980, 5, 22, 0], [260, 1000, 3, 28, 6], [420, 990, 4, 25, 12],
    [610, 1010, 3, 31, 3], [880, 995, 6, 24, 15], [1040, 1005, 3, 29, 9],
    [1230, 990, 4, 26, 18], [1390, 1000, 5, 23, 4], [1500, 1010, 3, 30, 11],
    [90, 1000, 4, 27, 20], [740, 1000, 4, 33, 22], [1320, 1010, 3, 21, 26],
  ]
  return list
    .map(
      ([x, y, r, d, delay]) =>
        `<circle class="bub" cx="${x}" cy="${y}" r="${r}" style="animation-duration:${d}s;animation-delay:-${delay}s"/>`,
    )
    .join('')
}

export const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
<style>
.w0{stop-color:#a6e6ee}.w1{stop-color:#46b4cc}.w2{stop-color:#16739a}.w3{stop-color:#0d5578}
.ray{fill:#ffffff;opacity:.22}
.caus{fill:none;stroke:#ffffff;stroke-width:3;opacity:.25}
.ws{fill:#2c5a75}.wsb{fill:#d9eef4}.wsl{fill:none;stroke:#e6f6fa;stroke-width:2.4;opacity:.7}
.wsd{fill:#eaf8fb;opacity:.95}.wsm{fill:none;stroke:#173c52;stroke-width:3;stroke-linecap:round}
.mt{fill:#1d4762}.mtb{fill:#e3f1f5}.mtl{fill:none;stroke:#1d4762;stroke-width:3;stroke-linecap:round}
.hb{fill:#1f6a8a;opacity:.38}
.bub{fill:#ffffff;fill-opacity:.35;stroke:#ffffff;stroke-opacity:.7;stroke-width:1.2}
.floor{fill:#0f5a7c;opacity:.55}
@media (prefers-color-scheme: dark){
.w0{stop-color:#103a5c}.w1{stop-color:#0a2542}.w2{stop-color:#05152a}.w3{stop-color:#020a15}
.ray{fill:#8fd8ff;opacity:.07}
.caus{stroke:#8fd8ff;opacity:.1}
.ws{fill:#1c3e57}.wsb{fill:#5c8aa3}.wsl{stroke:#a7d3e6;opacity:.45}
.wsd{fill:#b7e1f0;opacity:.75}.wsm{stroke:#0a1d2c}
.mt{fill:#1a3b55}.mtb{fill:#6d9ab2}.mtl{stroke:#1a3b55}
.hb{fill:#1a5079;opacity:.6}
.bub{fill:#8fd8ff;fill-opacity:.12;stroke:#8fd8ff;stroke-opacity:.45}
.floor{fill:#020a14;opacity:.7}
}
.rays{animation:rays 14s ease-in-out infinite alternate}
@keyframes rays{from{opacity:.55}to{opacity:1}}
.cg{animation:caus 9s ease-in-out infinite alternate}
@keyframes caus{from{transform:translateX(0)}to{transform:translateX(-40px)}}
.shark{animation:shark 70s ease-in-out infinite}
@keyframes shark{0%{transform:translate(0,0)}50%{transform:translate(-150px,30px)}100%{transform:translate(0,0)}}
.tail{transform-box:view-box;transform-origin:560px 102px;animation:tail 4.5s ease-in-out infinite alternate}
@keyframes tail{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
.pec{transform-box:view-box;transform-origin:200px 150px;animation:pec 6s ease-in-out infinite alternate}
@keyframes pec{from{transform:rotate(-4deg)}to{transform:rotate(5deg)}}
.manta{animation:manta 55s ease-in-out infinite}
@keyframes manta{0%{transform:translate(0,0)}50%{transform:translate(170px,-50px)}100%{transform:translate(0,0)}}
.flap{animation:flap 7s ease-in-out infinite alternate}
@keyframes flap{from{transform:scaleX(1)}to{transform:scaleX(.86)}}
.whale{animation:whale 110s ease-in-out infinite}
@keyframes whale{0%{transform:translate(0,0)}50%{transform:translate(120px,18px)}100%{transform:translate(0,0)}}
.bub{transform-box:fill-box;animation-name:rise;animation-timing-function:linear;animation-iteration-count:infinite;opacity:.8}
@keyframes rise{from{transform:translateY(0)}to{transform:translateY(-1050px)}}
svg svg{overflow:visible}
</style>
<defs>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" class="w0"/><stop offset=".35" class="w1"/><stop offset=".75" class="w2"/><stop offset="1" class="w3"/>
</linearGradient>
</defs>
<svg width="100%" height="100%" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<rect width="1600" height="1000" fill="url(#water)"/>
<g class="rays">
<polygon class="ray" points="230,0 330,0 520,1000 360,1000"/>
<polygon class="ray" points="560,0 620,0 760,1000 660,1000"/>
<polygon class="ray" points="900,0 1010,0 1180,1000 990,1000"/>
<polygon class="ray" points="1280,0 1330,0 1440,1000 1360,1000"/>
</g>
<g class="cg">
<path class="caus" d="M-40 30 Q40 10 120 32 T280 30 T440 34 T600 28 T760 33 T920 29 T1080 34 T1240 28 T1400 33 T1560 30 T1720 32"/>
<path class="caus" d="M-20 62 Q60 46 140 64 T300 60 T460 66 T620 58 T780 65 T940 60 T1100 66 T1260 59 T1420 64 T1580 60 T1740 63" style="opacity:.6"/>
</g>
<path class="floor" d="M0 930 Q200 900 420 925 T860 915 T1260 930 T1600 912 L1600 1000 L0 1000 Z"/>
${bubbles()}
</svg>
<svg x="0" y="5%" width="42%" height="15%" viewBox="0 0 560 190" preserveAspectRatio="xMinYMin meet">
<g class="whale">
<g transform="translate(20 10)">
<path class="hb" d="M0 70 C40 30 140 20 260 30 C360 38 430 55 480 65 L540 28 L526 72 L548 112 L480 80 C420 100 320 115 220 110 C120 105 30 100 0 70 Z"/>
<path class="hb" d="M150 96 C180 140 230 170 280 178 C236 150 206 122 192 100 Z"/>
<path class="hb" d="M330 40 L350 22 L362 44 Z"/>
</g>
</g>
</svg>
<svg x="0" y="8%" width="100%" height="32%" viewBox="-40 0 760 260" preserveAspectRatio="xMaxYMin meet">
<g class="shark">
<g transform="translate(0 20)">
<g class="pec"><path class="ws" d="M180 140 L246 222 L268 150 Z"/></g>
<g class="tail"><path class="ws" d="M552 94 L650 12 L632 100 L664 186 L552 112 Z"/></g>
<path class="ws" d="M300 46 L344 2 L376 54 Z"/>
<path class="ws" d="M462 74 L482 52 L498 82 Z"/>
<path class="ws" d="M0 105 C0 62 50 42 140 40 C290 36 430 60 560 96 L560 108 C430 140 290 170 140 166 C50 164 0 148 0 105 Z"/>
<path class="wsb" d="M8 122 C40 150 100 160 160 160 C300 162 430 135 560 106 L560 108 C430 140 290 170 140 166 C50 164 12 150 8 122 Z"/>
<g class="wsl">${stripes()}<path d="M140 74 C300 66 430 82 556 100"/><path d="M150 96 C300 92 430 98 556 104"/></g>
<g class="wsd">${spots()}</g>
<path class="wsm" d="M4 114 Q34 120 70 116"/>
<circle class="wsm" cx="64" cy="94" r="3"/>
</g>
</g>
</svg>
<svg x="0" y="54%" width="62%" height="30%" viewBox="-240 -100 480 320" preserveAspectRatio="xMinYMid meet">
<g class="manta">
<g transform="rotate(-10)">
<g class="flap">
<path class="mt" d="M0 -50 C18 -50 40 -38 60 -24 C110 -8 170 0 215 18 C160 22 100 30 60 48 C40 60 22 78 0 82 C-22 78 -40 60 -60 48 C-100 30 -160 22 -215 18 C-170 0 -110 -8 -60 -24 C-40 -38 -18 -50 0 -50 Z"/>
<path class="mtb" style="opacity:.5" d="M-12 -30 C-40 -24 -70 -10 -98 4 C-70 -2 -40 -6 -16 -14 Z M12 -30 C40 -24 70 -10 98 4 C70 -2 40 -6 16 -14 Z"/>
<path class="mt" d="M-22 -46 C-32 -66 -26 -82 -12 -80 C-10 -68 -12 -58 -9 -49 Z M22 -46 C32 -66 26 -82 12 -80 C10 -68 12 -58 9 -49 Z"/>
</g>
<path class="mtl" d="M0 80 Q6 140 -6 200" style="stroke-width:2.5"/>
</g>
</g>
</svg>
</svg>`
