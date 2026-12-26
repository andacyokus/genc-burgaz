/* Genç Burgaz: çizimler. Bütün renkler temadan gelir (--art1 ... --art6). */

const c = (n) => `var(--art${n})`;

/* Logodaki insan figürü. x: sol, y: taban, w: genişlik, h: boy */
function figur(x, y, w, h, renk, ek = '') {
  const k = w / 12, ust = y - h;
  return `<g fill="${renk}" ${ek}><circle cx="${x + w / 2}" cy="${(ust + 5 * k).toFixed(1)}" r="${(5 * k).toFixed(1)}"/><path d="M${x} ${y}V${(ust + 17.5 * k).toFixed(1)}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y}z"/></g>`;
}

const LOGO = (boy = 36) => `<svg class="logo" width="${boy}" height="${boy}" viewBox="0 0 48 48" aria-hidden="true"><g fill="currentColor"><circle cx="9" cy="20" r="5"/><path d="M3 44V34a6 6 0 0 1 12 0v10z"/><circle cx="24" cy="8" r="5"/><path d="M18 44V22a6 6 0 0 1 12 0v22z"/><circle cx="39" cy="14" r="5"/><path d="M33 44V28a6 6 0 0 1 12 0v16z"/></g></svg>`;

const YOLLAR = {
  ana: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  takvim: 'M4 6h16v14H4zM4 10.500h16M8 3v4M16 3v4',
  fikir: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.600.500 1 1.100 1 1.800V16h5v-.300c0-.700.400-1.300 1-1.800A6 6 0 0 0 12 3z',
  kalp: 'M12 20s-8-4.800-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15.200 12 20 12 20z',
  profil: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 21v-1a7 7 0 0 1 14 0v1',
  zil: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  ayar: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  geri: 'M15 5l-7 7 7 7', ileri: 'M9 5l7 7-7 7',
  yer: 'M12 21s-7-6-7-11.500a7 7 0 0 1 14 0C19 15 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  saat: 'M12 7v5.500l3.500 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  tamam: 'M5 12.500l5 5 9-11', kapat: 'M6 6l12 12M18 6L6 18', arti: 'M12 5v14M5 12h14',
  kalem: 'M4 20l1-4L16 5l3 3L8 19zM13.500 7.500l3 3', liste: 'M9 6h11M9 12h11M9 18h11M4.500 6h.010M4.500 12h.010M4.500 18h.010',
  panel: 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z', kamera: 'M4 8h4l2-3h4l2 3h4v11H4zM12 16.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z', kisiler: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6M18 14.500c2.200.800 3.500 2.600 3.500 5.500',
  megafon: 'M4 10v4h3l9 5V5l-9 5zM19.500 9.500v5', cubuk: 'M5 20V10M12 20V4M19 20v-7', kapi: 'M6 21V3h12v18M3 21h18M14 12h.010', indir: 'M12 4v11M7 11l5 5 5-5M5 20h14', kopya: 'M9 9h11v11H9zM5 15H4V4h11v1', cop: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', kilit: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', oy: 'M4 12v8h16v-8M8 12l3 3 6-9',
  hediye: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C10 3 6 3 6 5.500 6 7 9 7 12 7zM12 7c2-4 6-4 6-1.500C18 7 15 7 12 7z', magaza: 'M5 11v9h14v-9M4 4h16l1.500 5a2.800 2.800 0 0 1-4.800 1.500 3 3 0 0 1-4.700 0 3 3 0 0 1-4.700 0A2.800 2.800 0 0 1 2.500 9zM10 20v-5h4v5', kart: 'M3 6h18v13H3zM3 10.500h18M7 15h4',
  ara: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16.200 16.200L20.500 20.500',
  pusula: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.500 8.500l-2 5-5 2 2-5z', pano: 'M5 4h14v16H5zM8.500 9h7M8.500 13h7M8.500 17h4', imza: 'M12 3v18M5 7h14M7 21h10', lamba: 'M12 21V8M7 8h10l-2-5H9zM9 21h6', damga: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.500l3 3 5-6', telefon: 'M6 3h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z', mikrofon: 'M12 15a3.500 3.500 0 0 0 3.500-3.500v-5a3.500 3.500 0 0 0-7 0v5A3.500 3.500 0 0 0 12 15zM5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3', yildiz: 'M6 4h12v17l-6-4-6 4z',
  tava: 'M4 11h12a6 6 0 0 1-12 0zM16 12l5-3M8 7V4M12 7V4', cekic: 'M14 4l6 6-3 3-6-6zM12.500 8.500L4 17l3 3 8.500-8.500', kodla: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14', oynat: 'M7 4l13 8-13 8z', dur: 'M8 5v14M16 5v14', zarf: 'M3 6h18v12H3zM3 7l9 7 9-7', dunya: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', sohbet: 'M4 5h16v11H10l-5 4v-4H4z', nota: 'M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zm0 0V5l10-2v12a3 3 0 1 1-3-3 3 3 0 0 1 3 3', resim: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9.500h.010', usta: 'M8 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 21v-5a5 5 0 0 1 10 0v5M18 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM15 21v-1a3 3 0 0 1 6 0v1',
  bilet: 'M3 7h18v3.500a1.500 1.500 0 0 0 0 3V17H3v-3.500a1.500 1.500 0 0 0 0-3zM14 7v10'
};
const ikon = (ad, boy = 22, kal = 2) => `<svg width="${boy}" height="${boy}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${kal}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${YOLLAR[ad]}"/></svg>`;

/* Etkinlik afişleri. 400x400 çizilir, önemli kısım orta bantta kalır. */
const AFISLER = {
  kurul: () => { const s = (n, y, w, h, r, k) => Array.from({ length: n }, (_, i) => figur(200 - (n * (w + 12) - 12) / 2 + i * (w + 12), y, w, h, k && i === k - 1 ? c(1) : c(r))).join(''); return `<rect width="400" height="400" fill="${c(6)}"/><path d="M0 214a200 176 0 0 1 400 0v186H0z" fill="${c(1)}"/>${s(7, 268, 44, 118, 2)}${s(6, 338, 50, 122, 3, 4)}${s(5, 408, 58, 128, 4)}<circle cx="200" cy="96" r="54" fill="${c(4)}"/><path d="M182 138l-8 42 44-32z" fill="${c(4)}"/><path d="M176 86h48M176 106h30" stroke="${c(6)}" stroke-width="10" stroke-linecap="round"/>`; },
  mic: () => `<rect width="400" height="400" fill="${c(1)}"/>
    <g fill="none" stroke="${c(2)}" stroke-width="21"><circle cx="200" cy="176" r="96"/><circle cx="200" cy="176" r="146"/><circle cx="200" cy="176" r="196"/><circle cx="200" cy="176" r="246"/><circle cx="200" cy="176" r="296"/></g>
    <circle cx="200" cy="176" r="68" fill="${c(5)}"/>
    <path d="M200 238v170" stroke="${c(3)}" stroke-width="12"/>
    <path d="M142 168a58 58 0 0 0 116 0" fill="none" stroke="${c(3)}" stroke-width="12" stroke-linecap="round"/>
    <rect x="164" y="72" width="72" height="134" rx="36" fill="${c(3)}"/>
    <path d="M164 106h72M164 126h72M164 146h72" stroke="${c(1)}" stroke-width="6"/>
    ${figur(6, 400, 44, 104, c(4))}${figur(58, 400, 44, 78, c(4))}${figur(110, 400, 44, 96, c(6))}${figur(246, 400, 44, 84, c(4))}${figur(298, 400, 44, 112, c(4))}${figur(350, 400, 44, 88, c(4))}`,
  ing: () => `<rect width="400" height="400" fill="${c(2)}"/>
    <g transform="translate(0 22)"><path d="M52 84h214a30 30 0 0 1 30 30v72a30 30 0 0 1-30 30H138l-46 42v-42H52a30 30 0 0 1-30-30v-72a30 30 0 0 1 30-30z" fill="${c(3)}"/>
    <path d="M158 196h190a30 30 0 0 1 30 30v66a30 30 0 0 1-30 30h-26v42l-46-42H158a30 30 0 0 1-30-30v-66a30 30 0 0 1 30-30z" fill="${c(5)}"/>
    <g font-family="'Bricolage Grotesque',sans-serif" font-weight="800" letter-spacing="-2.500"><text x="159" y="172" text-anchor="middle" font-size="68" fill="${c(4)}">Hello</text><text x="253" y="281" text-anchor="middle" font-size="62" fill="${c(6)}">Selam</text></g></g>`,
  fikir: () => `<rect width="400" height="400" fill="${c(6)}"/>
    <g transform="translate(0 32)"><path d="M36 74h132a22 22 0 0 1 22 22v64a22 22 0 0 1-22 22h-34l-26 30v-30H36a22 22 0 0 1-22-22V96a22 22 0 0 1 22-22z" fill="${c(1)}"/>
    <path d="M232 104h132a22 22 0 0 1 22 22v64a22 22 0 0 1-22 22h-60v30l-28-30h-44a22 22 0 0 1-22-22v-64a22 22 0 0 1 22-22z" fill="${c(5)}"/>
    <path d="M102 98a24 24 0 0 0-14 43.500c3 2.500 4 5 4 8.500h20c0-3.500 1-6 4-8.500A24 24 0 0 0 102 98zM93 159h18" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M266 160l20 20 44-46" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></g>
    ${figur(70, 400, 62, 140, c(4))}${figur(169, 400, 62, 104, c(2))}${figur(268, 400, 62, 118, c(4))}`,
  film: () => `<rect width="400" height="400" fill="${c(4)}"/>
    <path d="M60 236L400 40v262z" fill="${c(2)}"/>
    <path d="M60 236L400 106v120z" fill="${c(3)}" opacity=".5"/>
    <circle cx="86" cy="226" r="62" fill="${c(3)}"/><g fill="${c(4)}"><circle cx="86" cy="226" r="11"/><circle cx="86" cy="191" r="13"/><circle cx="86" cy="261" r="13"/><circle cx="51" cy="226" r="13"/><circle cx="121" cy="226" r="13"/></g>
    ${figur(22, 430, 58, 118, c(1))}${figur(98, 430, 58, 104, c(6))}${figur(174, 430, 58, 126, c(1))}${figur(250, 430, 58, 108, c(1))}${figur(326, 430, 58, 122, c(1))}`,
  fidan: () => `<rect width="400" height="400" fill="#CFF5EF"/>
    <circle cx="306" cy="112" r="48" fill="#FFC857"/>
    <path d="M0 292c70-60 150-66 220-30s120 26 180-20v158H0z" fill="${c(2)}"/>
    <path d="M0 334c90-34 170-30 240-10s110 16 160-6v82H0z" fill="${c(1)}"/>
    <path d="M200 338V168" stroke="#1E3A2F" stroke-width="13" stroke-linecap="round"/>
    <path d="M200 258c-74 0-96-42-96-86 62 0 96 32 96 86zM200 212c0-56 34-88 98-88 0 52-30 88-98 88z" fill="#14786C"/>
    <path d="M200 258c-22-34-44-54-68-66M200 212c22-28 44-48 68-62" fill="none" stroke="#CFF5EF" stroke-width="4" stroke-linecap="round"/>
    ${figur(44, 372, 42, 104, '#1E3A2F')}${figur(318, 372, 42, 88, '#1E3A2F')}`,
  tenis: () => `<rect width="400" height="400" fill="${c(5)}"/>
    <path d="M84 236h232l74 122H10z" fill="${c(2)}"/><path d="M200 236v122" stroke="#fff" stroke-width="4"/><path d="M84 236h232l74 122H10z" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>
    <path d="M34 262h332v34H34z" fill="${c(4)}" opacity=".55"/><path d="M32 262h336" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    <g transform="rotate(-32 106 142)"><rect x="96" y="186" width="20" height="52" rx="8" fill="#E9C39B"/><circle cx="106" cy="142" r="52" fill="${c(6)}"/><path d="M62 170h88" stroke="${c(4)}" stroke-width="7"/></g>
    <g transform="rotate(34 300 150)"><rect x="290" y="194" width="20" height="52" rx="8" fill="#E9C39B"/><circle cx="300" cy="150" r="52" fill="${c(3)}"/><path d="M256 178h88" stroke="${c(4)}" stroke-width="7"/></g>
    <path d="M168 128c16-26 42-34 66-22" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 13" stroke-linecap="round"/><circle cx="206" cy="82" r="15" fill="#fff"/>`,
  satranc: () => `<rect width="400" height="400" fill="${c(3)}"/>
    <g fill="${c(2)}">${[0, 1, 2, 3].flatMap((y) => [0, 1, 2, 3, 4].map((x) => (x + y) % 2 ? '' : `<rect x="${x * 80}" y="${240 + y * 40}" width="80" height="40"/>`)).join('')}</g>
    <g fill="${c(5)}"><circle cx="132" cy="136" r="36"/><path d="M98 180h68l-10 18c4 52 14 84 34 112H74c20-28 30-60 34-112z"/><rect x="60" y="306" width="144" height="26" rx="10"/></g>
    <g fill="${c(1)}"><path d="M228 96h24v20h20V96h24v20h20V96h24v46h-112z"/><path d="M238 150h92l-8 24c2 58 8 100 24 136H222c16-36 22-78 24-136z"/><rect x="208" y="306" width="152" height="26" rx="10"/></g>`,
  ses: () => `<rect width="400" height="400" fill="${c(4)}"/>
    <path d="M92 60L20 400h180zM308 60L200 400h180z" fill="${c(2)}" opacity=".75"/><path d="M200 40l-90 360h180z" fill="${c(6)}" opacity=".8"/>
    <g fill="${c(3)}"><path d="M70 28h44v36H70zM178 12h44v36h-44zM286 28h44v36h-44z"/></g><path d="M40 20h320" stroke="${c(3)}" stroke-width="8"/>
    <rect x="66" y="262" width="268" height="112" rx="16" fill="${c(1)}"/><g stroke="${c(4)}" stroke-width="7" stroke-linecap="round"><path d="M104 286v64M144 286v64M184 286v64M224 286v64M264 286v64M300 286v64"/></g>
    <g fill="${c(3)}"><rect x="92" y="304" width="24" height="14" rx="4"/><rect x="132" y="326" width="24" height="14" rx="4"/><rect x="172" y="294" width="24" height="14" rx="4"/><rect x="212" y="316" width="24" height="14" rx="4"/><rect x="252" y="300" width="24" height="14" rx="4"/><rect x="288" y="330" width="24" height="14" rx="4"/></g>`
};
const TUR_AFIS = { Müzik: 'mic', Atölye: 'fikir', Film: 'film', Doğa: 'fidan', Spor: 'tenis', Kent: 'kurul' };
const afis = (id, ek = '') => `<svg class="afis" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" ${ek}>${(AFISLER[id] || AFISLER.fikir)()}</svg>`;

/* Salon: her figür bir kişilik yer. */
function salon(kap, dolu, ben) {
  const sut = 20, sat = Math.ceil(kap / sut), W = sut * 17, H = sat * 31;
  let s = '';
  for (let i = 0; i < kap; i++) {
    const x = (i % sut) * 17 + 2, y = Math.floor(i / sut) * 31 + 28;
    const renk = ben && i === dolu ? 'var(--ben)' : i < dolu ? 'var(--vurgu)' : 'var(--bos)';
    s += figur(x, y, 13, 26, renk);
  }
  return `<svg class="salon" viewBox="0 0 ${W} ${H}" role="img" aria-label="${kap} yerin ${dolu + (ben ? 1 : 0)} tanesi dolu">${s}</svg>`;
}

/* Ekip: görevdeki dolu ve boş yerler. */
function ekip(kisi, dolu, ben, w = 26) {
  const boy = [1.9, 2.5, 2.15];
  let s = '';
  const H = w * 2.6;
  for (let i = 0; i < kisi; i++) {
    const h = w * boy[i % 3], x = i * (w + 6) + 1.5;
    if (i < dolu) s += figur(x, H, w, h, 'var(--ekip, var(--vurgu))');
    else if (ben && i === dolu) s += figur(x, H, w, h, 'var(--ben)');
    else s += figur(x, H, w, h, 'none', 'stroke="var(--ekip, var(--cerceve))" stroke-width="2" stroke-dasharray="4 4"');
  }
  const W = kisi * (w + 6);
  return `<svg class="ekip" width="${W}" height="${H}" viewBox="0 0 ${W} ${H + 1}" role="img" aria-label="${kisi} kişilik ekipte ${dolu + (ben ? 1 : 0)} kişi var">${s}</svg>`;
}

/* Hediye görselleri. 200x130 çizilir. */
const HEDIYE = {
  kahve: () => `<rect width="200" height="130" fill="${c(6)}"/><ellipse cx="96" cy="114" rx="58" ry="7" fill="${c(5)}"/><path d="M58 50h76v32a28 28 0 0 1-28 28H86a28 28 0 0 1-28-28z" fill="${c(1)}"/><path d="M134 60h8a12 12 0 0 1 0 24h-9" fill="none" stroke="${c(1)}" stroke-width="8"/><path d="M80 40c-7-8 7-12 0-22M108 40c-7-8 7-12 0-22" fill="none" stroke="${c(5)}" stroke-width="6" stroke-linecap="round"/>`,
  sinema: () => `<rect width="200" height="130" fill="${c(4)}"/><g transform="rotate(-9 100 66)"><path d="M34 34h132v20a11 11 0 0 0 0 22v20H34V76a11 11 0 0 0 0-22z" fill="${c(3)}"/><path d="M132 40v50" stroke="${c(4)}" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/><path d="M70 46l36 19-36 19z" fill="${c(1)}"/></g>`,
  tisort: () => `<rect width="200" height="130" fill="${c(2)}"/><path d="M66 26l20-8a15 13 0 0 0 28 0l20 8 26 24-17 17-11-9v56H68V58l-11 9-17-17z" fill="${c(3)}"/>${figur(80, 98, 11, 30, c(1))}${figur(94.500, 98, 11, 42, c(1))}${figur(109, 98, 11, 35, c(1))}`,
  is: () => `<rect width="200" height="130" fill="${c(1)}"/><path d="M96 14h78a12 12 0 0 1 12 12v24a12 12 0 0 1-12 12h-50l-18 16V62h-10a12 12 0 0 1-12-12V26a12 12 0 0 1 12-12z" fill="${c(6)}"/><path d="M104 32h62M104 45h40" stroke="${c(4)}" stroke-width="6" stroke-linecap="round"/>${figur(24, 130, 34, 100, c(3))}${figur(66, 130, 30, 70, c(2))}`,
  kitap: () => `<rect width="200" height="130" fill="${c(3)}"/><rect x="40" y="86" width="120" height="24" rx="4" fill="${c(1)}"/><rect x="52" y="60" width="104" height="24" rx="4" fill="${c(6)}"/><rect x="44" y="34" width="96" height="24" rx="4" fill="${c(5)}"/><path d="M58 98h34M68 72h30M60 46h26" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  kulaklik: () => `<rect width="200" height="130" fill="${c(2)}"/><path d="M52 88V74a48 48 0 0 1 96 0v14" fill="none" stroke="${c(3)}" stroke-width="13" stroke-linecap="round"/><rect x="36" y="70" width="32" height="46" rx="14" fill="${c(5)}"/><rect x="132" y="70" width="32" height="46" rx="14" fill="${c(5)}"/>`
};
const gorsel = (k) => (HEDIYE[k] ? `<svg class="gorsel" viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${HEDIYE[k]()}</svg>` : afis(k).replace('class="afis"', 'class="gorsel"'));

/* Seviye merdiveni: boyun uzar */
function merdiven(sev) {
  return `<svg class="merdiven" viewBox="0 0 350 172" aria-hidden="true">${[0, 1, 2, 3, 4].map((i) => { const w = 36 + i * 4, h = 58 + i * 27, x = i * 70 + (70 - w) / 2; return i > sev ? figur(x, 171, w, h, 'none', 'stroke="var(--cerceve)" stroke-width="2" stroke-dasharray="4 5"') : figur(x, 171, w, h, i === sev ? 'var(--canli)' : 'var(--vurgu)', i === sev ? 'class="simdiki"' : ''); }).join('')}</svg>`;
}

/* Keşfet ve yer çizimleri. 200x130. */
Object.assign(HEDIYE, {
  k_pano: () => `<rect width="200" height="130" fill="${c(6)}"/><g transform="rotate(-6 60 66)"><rect x="24" y="26" width="66" height="80" rx="6" fill="${c(1)}"/><path d="M36 50h42M36 64h42M36 78h26" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g><g transform="rotate(5 138 62)"><rect x="102" y="18" width="72" height="66" rx="6" fill="${c(3)}"/><path d="M114 40h48M114 54h34" stroke="${c(4)}" stroke-width="6" stroke-linecap="round"/></g><rect x="112" y="84" width="60" height="36" rx="6" fill="${c(5)}"/><g fill="${c(4)}"><circle cx="58" cy="26" r="6"/><circle cx="139" cy="18" r="6"/></g>`,
  k_pasaport: () => `<rect width="200" height="130" fill="${c(2)}"/><g fill="none" stroke="${c(3)}"><circle cx="100" cy="66" r="50" stroke-width="5"/><circle cx="100" cy="66" r="41" stroke-width="2.500" stroke-dasharray="5 5"/></g><path d="M64 88V68q36-22 72 0v20h-12a9 9 0 0 0-18 0h-12a9 9 0 0 0-18 0z" fill="${c(3)}"/><path d="M60 92h80" stroke="${c(3)}" stroke-width="5" stroke-linecap="round"/>`,
  k_kulup: () => `<rect width="200" height="130" fill="${c(5)}"/>${figur(26, 130, 36, 78, c(6))}${figur(82, 130, 36, 98, c(3))}${figur(138, 130, 36, 70, c(2))}<circle cx="44" cy="30" r="12" fill="${c(2)}"/><path d="M152 44V20l16-4v24" fill="none" stroke="${c(6)}" stroke-width="5"/><g fill="${c(6)}"><circle cx="148" cy="44" r="6"/><circle cx="164" cy="40" r="6"/></g>`,
  k_yer: () => `<rect width="200" height="130" fill="${c(1)}"/><path d="M78 118V22h52v96z" fill="${c(6)}"/><path d="M78 22l-30 14v92l30-10z" fill="${c(3)}"/><circle cx="57" cy="80" r="4" fill="${c(4)}"/><path d="M78 118h52l34 12H48z" fill="${c(6)}" opacity=".55"/><circle cx="162" cy="42" r="19" fill="${c(3)}"/><path d="M162 31v11l8 5" stroke="${c(4)}" stroke-width="4.500" fill="none" stroke-linecap="round"/>`,
  k_gonullu: () => `<rect width="200" height="130" fill="${c(6)}"/>${figur(22, 130, 34, 80, c(4))}${figur(63, 130, 34, 100, c(1))}${figur(104, 130, 34, 88, c(4))}${figur(145, 130, 34, 96, 'none', `stroke="${c(4)}" stroke-width="4" stroke-dasharray="7 7"`)}`,
  k_sorun: () => `<rect width="200" height="130" fill="${c(4)}"/><path d="M119 58l44 72H75z" fill="${c(6)}" opacity=".85"/><path d="M58 130V50q0-12 12-12h48" fill="none" stroke="${c(3)}" stroke-width="7" stroke-linecap="round"/><path d="M102 40h34l-6 18h-22z" fill="${c(3)}"/>`,
  prova: () => `<rect width="200" height="130" fill="${c(2)}"/><circle cx="72" cy="84" r="34" fill="${c(5)}"/><circle cx="72" cy="84" r="25" fill="${c(3)}"/><path d="M22 34h44M98 26h40" stroke="${c(6)}" stroke-width="7" stroke-linecap="round"/><path d="M44 34v84M118 26v92" stroke="${c(4)}" stroke-width="4"/><rect x="134" y="66" width="48" height="52" rx="6" fill="${c(1)}"/><circle cx="158" cy="94" r="15" fill="${c(3)}"/><path d="M142 75h14" stroke="${c(6)}" stroke-width="5" stroke-linecap="round"/>`,
  tezgah: () => `<rect width="200" height="130" fill="${c(3)}"/><path d="M14 84h172v16H14z" fill="${c(1)}"/><path d="M32 100v30M168 100v30" stroke="${c(1)}" stroke-width="12"/><path d="M52 84V38" stroke="${c(4)}" stroke-width="8" stroke-linecap="round"/><path d="M34 26h38v18H34z" fill="${c(5)}"/><path d="M98 78l46-46 12 12-46 46z" fill="${c(6)}"/><path d="M98 78l-6 6h18l0-6z" fill="${c(4)}"/>`
});
/* Pasaport damgaları: tek renk, currentColor */
const DAMGA = {
  kulliye: '<path d="M34 82V62a22 22 0 0 1 44 0v20z"/><path d="M56 40v-7"/><path d="M86 82V36l5-8 5 8v46"/><path d="M26 82h76"/><path d="M50 82V70a6 6 0 0 1 12 0v12"/>',
  kopru: '<path d="M20 60q40-22 80 0"/><path d="M20 60v22h8a9 9 0 0 1 18 0h5a11 11 0 0 1 20 0h5a9 9 0 0 1 18 0h6V60"/><path d="M30 92q8-5 16 0t16 0 16 0 14 0"/>',
  zindan: '<path d="M42 84V48h36v36z"/><path d="M42 48a18 18 0 0 1 36 0"/><path d="M60 30v-6"/><path d="M54 84V70a6 6 0 0 1 12 0v14"/><path d="M34 84h52"/>',
  gar: '<path d="M26 70V50h68v20z"/><path d="M44 50V38h32v12"/><circle cx="60" cy="44" r="4"/><path d="M20 82h80M20 92h80M34 82v10M50 82v10M66 82v10M82 82v10"/>',
  meydan: '<circle cx="60" cy="62" r="13"/><circle cx="60" cy="34" r="6"/><circle cx="86" cy="54" r="6"/><circle cx="76" cy="86" r="6"/><circle cx="44" cy="86" r="6"/><circle cx="34" cy="54" r="6"/>',
  park: '<path d="M60 88V56"/><path d="M60 66c-20 0-26-12-24-22 6 0 10 1 13 4 0-10 6-16 11-18 5 2 11 8 11 18 3-3 7-4 13-4 2 10-4 22-24 22z"/><path d="M40 88h40"/>'
};
const damgaCiz = (id, var_) => `<svg class="damga ${var_ ? 'var' : ''}" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55" ${var_ ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.500" stroke-dasharray="5 6"'}/>${var_ ? '<circle cx="60" cy="60" r="48" fill="none" stroke="var(--damga-ic)" stroke-width="2" stroke-dasharray="3 4"/>' : ''}<g fill="none" stroke="${var_ ? 'var(--damga-ic)' : 'currentColor'}" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round">${DAMGA[id] || DAMGA.meydan}</g></svg>`;

/* Pati izi. x,y: orta, o: ölçek */
const pati = (x, y, o, r) => `<g transform="translate(${x} ${y}) scale(${o})" fill="${r}"><path d="M0 2c8 0 15 8 15 15 0 6-5 8-9 7-4-1-8-1-12 0-4 1-9-1-9-7C-15 10-8 2 0 2z"/><ellipse cx="-15" cy="-2" rx="5" ry="7" transform="rotate(-24 -15 -2)"/><ellipse cx="-5.500" cy="-10" rx="5" ry="7.500"/><ellipse cx="5.500" cy="-10" rx="5" ry="7.500"/><ellipse cx="15" cy="-2" rx="5" ry="7" transform="rotate(24 15 -2)"/></g>`;
/* Biten işler ve yeni bölümler. 200x130. */
Object.assign(HEDIYE, {
  is_vals: () => `<rect width="200" height="130" fill="${c(5)}"/><path d="M0 130V92q100-26 200 0v38z" fill="${c(1)}"/><path d="M96 40q-14-14 4-32 0 10 8 14 6 8-2 18z" fill="${c(6)}"/><path d="M94 40h14l-4 30h-6z" fill="${c(3)}"/><g transform="rotate(-7 52 118)">${figur(30, 118, 22, 66, c(3))}</g><path d="M54 118l9-34h8l15 34z" fill="${c(6)}"/>${figur(58, 100, 18, 40, c(6))}<g transform="rotate(7 150 118)">${figur(150, 118, 22, 66, c(2))}</g><path d="M116 118l15-34h8l9 34z" fill="${c(3)}"/>${figur(126, 100, 18, 40, c(3))}`,
  is_mama: () => `<rect width="200" height="130" fill="${c(2)}"/><path d="M0 0h34q-4 60-34 84zM200 0h-34q4 60 34 84z" fill="${c(5)}"/><path d="M0 104h200v26H0z" fill="${c(4)}"/><path d="M52 104V58q0-9 9-9h26q9 0 9 9v46z" fill="${c(3)}"/><path d="M104 104V68q0-9 9-9h26q9 0 9 9v36z" fill="${c(1)}"/><path d="M78 104V34q0-9 9-9h27q9 0 9 9v70z" fill="${c(6)}"/>${pati(100, 66, 1.15, c(4))}${pati(66, 80, .62, c(1))}${pati(134, 86, .62, c(3))}<path d="M84 25l6-8h21l6 8z" fill="${c(6)}"/>`,
  is_teslim: () => `<rect width="200" height="130" fill="${c(3)}"/><path d="M0 104h200v26H0z" fill="${c(2)}"/><path d="M28 32h92a8 8 0 0 1 8 8v64H20V40a8 8 0 0 1 8-8z" fill="${c(1)}"/><path d="M128 56h30l22 26v22h-52z" fill="${c(6)}"/><path d="M137 64h17l13 17h-30z" fill="${c(4)}"/>${pati(74, 70, 1.25, c(6))}<g fill="${c(4)}"><circle cx="52" cy="106" r="15"/><circle cx="152" cy="106" r="15"/></g><g fill="${c(3)}"><circle cx="52" cy="106" r="6"/><circle cx="152" cy="106" r="6"/></g>`,
  is_mesale: () => `<rect width="200" height="130" fill="${c(5)}"/><circle cx="100" cy="150" r="92" fill="${c(1)}"/>${[[10, 74], [44, 88], [80, 100], [118, 86], [154, 76]].map(([x, h], i) => `${figur(x, 130, 26, h, c(i % 2 ? 2 : 3))}<path d="M${x + 27} ${130 - h + 44}V${130 - h + 8}" stroke="${c(3)}" stroke-width="4" stroke-linecap="round"/><path d="M${x + 27} ${130 - h + 8}c-9-6-7-14 0-22 7 8 9 16 0 22z" fill="${c(6)}"/>`).join('')}`,
  is_kamp: () => `<rect width="200" height="130" fill="${c(2)}"/><path d="M0 84l44-50 34 36 30-44 56 60h36v44H0z" fill="${c(1)}"/><path d="M44 34l14 15-10 6-8-6-8 0zM108 26l16 18-11 5-8-7-9 1z" fill="${c(3)}"/><path d="M0 100h200v30H0z" fill="${c(3)}"/><path d="M58 116l36-54 36 54z" fill="${c(6)}"/><path d="M94 62l14 54H80z" fill="${c(4)}"/>${figur(146, 122, 18, 42, c(4))}${figur(26, 122, 18, 36, c(5))}`,
  is_nisan: () => `<rect width="200" height="130" fill="${c(6)}"/><path d="M0 112q100-20 200 0v18H0z" fill="${c(4)}"/>${[[32, 34, 1], [66, 22, 3], [136, 26, 2], [170, 40, 1]].map(([x, y, r]) => `<path d="M${x} ${y + 14}Q${x + 6} 72 ${x < 100 ? 78 : 124} 88" stroke="${c(4)}" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${y}" rx="15" ry="18" fill="${c(r)}"/>`).join('')}${figur(60, 124, 20, 46, c(1))}${figur(88, 124, 26, 72, c(5))}${figur(122, 124, 20, 48, c(3))}`,
  is_lider: () => `<rect width="200" height="130" fill="${c(5)}"/><rect x="70" y="16" width="108" height="66" rx="8" fill="${c(3)}"/><path d="M84 66l22-20 18 12 34-30" stroke="${c(1)}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M146 28h13v13" stroke="${c(1)}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${figur(24, 130, 34, 100, c(6))}<path d="M56 76l24-14" stroke="${c(6)}" stroke-width="8" stroke-linecap="round"/>${[82, 116, 150].map((x) => figur(x, 142, 26, 48, c(2))).join('')}`,
  is_cop: () => `<rect width="200" height="130" fill="${c(1)}"/><circle cx="100" cy="66" r="46" fill="${c(6)}"/><path d="M62 42q22-8 30 6t24 6q6 18-14 24t-20 22q-16-4-22-18t2-40zM128 32q14 12 17 28-14 4-20-8t3-20z" fill="${c(5)}"/><path d="M106 108c-4-30 14-46 44-46 2 30-14 48-44 46z" fill="${c(3)}"/><path d="M104 118q10-28 32-42" stroke="${c(5)}" stroke-width="4" fill="none" stroke-linecap="round"/>${figur(14, 130, 24, 58, c(2))}${figur(166, 130, 24, 48, c(2))}`,
  is_yuz: () => `<rect width="200" height="130" fill="${c(3)}"/><path d="M26 34l20-14h10v72H38V42l-12 8z" fill="${c(1)}"/><circle cx="96" cy="56" r="26" fill="none" stroke="${c(2)}" stroke-width="18"/><circle cx="154" cy="56" r="26" fill="none" stroke="${c(6)}" stroke-width="18"/>${[14, 48, 82, 116, 150].map((x, i) => figur(x, 140, 28, 38 + (i % 2) * 8, c([4, 1, 4, 5, 4][i]))).join('')}`,
  k_usta: () => `<rect width="200" height="130" fill="${c(5)}"/>${figur(50, 130, 46, 112, c(2))}${figur(112, 130, 32, 70, 'none', `stroke="${c(6)}" stroke-width="4" stroke-dasharray="7 7"`)}<path d="M94 82l26 4" stroke="${c(2)}" stroke-width="9" stroke-linecap="round"/><path d="M158 26l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" fill="${c(6)}"/>`,
  k_yaptik: () => `<rect width="200" height="130" fill="${c(5)}"/>${[[8, 74, 2], [44, 96, 3], [80, 118, 6], [116, 88, 2]].map(([x, h, r]) => `${figur(x, 130, 30, h, c(r))}${[0, 1, 2, 3].filter((i) => 130 - h + 52 + i * 13 < 122).map((i) => `<path d="M${x + 7} ${130 - h + 52 + i * 13}h5v7h-5zM${x + 18} ${130 - h + 52 + i * 13}h5v7h-5z" fill="${c(5)}"/>`).join('')}`).join('')}${figur(154, 130, 30, 104, 'none', `stroke="${c(3)}" stroke-width="3.500" stroke-dasharray="7 7"`)}`,
  k_takvim: () => `<rect width="200" height="130" fill="${c(2)}"/><rect x="42" y="26" width="116" height="92" rx="10" fill="${c(3)}"/><path d="M42 36a10 10 0 0 1 10-10h96a10 10 0 0 1 10 10v14H42z" fill="${c(4)}"/><path d="M68 18v16M132 18v16" stroke="${c(6)}" stroke-width="7" stroke-linecap="round"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${54 + (i % 4) * 25}" y="${60 + (i > 3) * 26}" width="17" height="17" rx="5" fill="${c([1, 3, 6, 1, 2, 6, 1, 2][i])}" ${i === 1 ? `stroke="${c(1)}" stroke-width="2.500"` : ''}/>`).join('')}`
});
