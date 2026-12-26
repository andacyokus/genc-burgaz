/* Genç Burgaz: ilgi seviyeleri ve meclisin yıldızı.
   Fikir, yorum ve görüş; destek aldıkça konuşulur hâle gelir. Seviye sayıdan hesaplanır, elle verilmez.
   Yorum ve görüşte kişinin kendi beğenisi sayılmaz; bir kişi hem beğenip hem emoji bırakırsa bir kez sayılır. */

const ILGI_ILK = [[5, 'Kıpırdıyor'], [10, 'Ses getirdi'], [30, 'Dilden dile'], [60, 'Burgaz konuşuyor'], [120, 'Burgaz’ın efsanesi']];
/* Panelden değiştirilebilir: adlar ve sayılar */
const ilgiler = () => { const l = ayar().ilgi; return Array.isArray(l) && l.length === 5 ? l.map((x) => [x.n, x.ad]) : ILGI_ILK; };
const ilgiNo = (n) => ilgiler().filter(([az]) => n >= az).length;
/* Beş figürlük küçük siluet; seviye kadarı dolu */
const ilgiCiz = (s, boy = 18) => `<svg class="ilgi-ciz" width="${boy * 1.9}" height="${boy}" viewBox="0 0 38 20" aria-hidden="true">${[9, 11.5, 14, 17, 20].map((h, i) => figur(i * 7.7 + .4, 20, 6.4, h, 'currentColor', i < s ? '' : 'opacity=".28"')).join('')}</svg>`;
const ilgiCip = (n) => { const s = ilgiNo(n); return s ? `<span class="ilgi i${s}" title="${ilgiler()[s - 1][0]} kişiyi geçti">${ilgiCiz(s)}${esc(ilgiler()[s - 1][1])}</span>` : ''; };
/* Sıradaki basamağa kaç kişi kaldı: içeriğin sahibine ve fikir sayfasına yazılır */
const ilgiKalan = (n) => { const y = ilgiler()[ilgiNo(n)]; return y ? `“${esc(y[1])}” için ${y[0] - n} kişi daha` : ''; };
const ilgiYol = (n) => { const l = ilgiler(), s = ilgiNo(n), once = s ? l[s - 1][0] : 0, y = l[s]; return `<div class="ilgi-yol">${s ? ilgiCip(n) : ''}${y ? `<div><span class="ilgi-cubuk"><i style="width:${Math.round(((n - once) / (y[0] - once)) * 100)}%"></i></span><span class="ince">${ilgiKalan(n)}</span></div>` : '<span class="ince">En üst seviye</span>'}</div>`; };

const yorumIlgi = (y) => new Set([...y.begeni, ...Object.keys(y.tepki)].filter((u) => u !== y.uye)).size;
const gorusIlgi = (g) => (g.oy || 0) + canli(g.begeni).filter(([k]) => k !== g.kisi).length;

/* Meclisin yıldızı: yöneticinin işareti. Kimin verdiği değil, içeriğin seçilmiş olması öne çıkar */
const yildizAdi = () => ayar().yildiz || 'Meclisin yıldızı';
const YILDIZ = (boy) => `<svg class="yildiz" width="${boy}" height="${boy}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.800l3.100 6.600 7.100.9-5.200 5 1.300 7.100L12 17.900l-6.300 3.500L7 14.300l-5.200-5 7.100-.9z"/></svg>`;
const onemli = (hedef) => sosyal.onem(hedef).length > 0;
const muhur = (hedef, kisa) => (onemli(hedef) ? `<span class="muhur ${kisa ? 'kisa' : ''}">${YILDIZ(kisa ? 15 : 19)}<b>${esc(yildizAdi())}</b></span>` : '');
const onemDugme = (hedef) => { const v = onemli(hedef); return `<button class="onem-dugme" data-is="onem" data-id="${hedef}" aria-pressed="${v}">${YILDIZ(17)}${v ? 'Yıldızı geri al' : 'Yıldız ver'}</button>`; };

/* Kendi yazdıkların: [tür, kimlik, yazı, sayı, nereye] */
function benimIlgilerim() {
  const l = [], b = sosyal.ben();
  for (const f of Depo.liste('fikir')) {
    if (f.sahip === ben && !f.gizli) l.push(['Fikrin', `fikir_${f.id}`, f.ad, oy(f), `fikir-${f.id}`]);
    for (const [gid, g] of canli(f.gorus)) if (g.kisi === ben) l.push(['Görüşün', `gorus_${gid}`, g.metin, gorusIlgi(g), `fikir-${f.id}`]);
  }
  if (b) for (const y of sosyal.yorumlar()) if (y.uye === b && !y.durum) l.push(['Yorumun', `yorum_${y.id}`, y.metin, yorumIlgi(y), y.yer]);
  return l;
}
function ilgiBildirimleri() {
  const l = [];
  for (const [tur, h, yazi, n, git_] of benimIlgilerim()) {
    const s = ilgiNo(n); if (s) l.push({ k: `ilgi:${h}:${s}`, ad: `${tur} seviye atladı: ${ilgiler()[s - 1][1]}`, metin: yazi, git: git_, ic: 'cubuk' });
    if (onemli(h)) l.push({ k: `yildiz:${h}`, ad: `${tur} seçildi: ${yildizAdi()}`, metin: yazi, git: git_, ic: 'fikir' });
  }
  return l;
}
/* Her basamak, yazana puan kazandırır */
function ilgiPuanlari(P, ekle) { for (const [tur, , yazi, n, git_] of benimIlgilerim()) for (let s = 0; s < ilgiNo(n); s++) ekle('', `${tur}: ${ilgiler()[s][1]}`, P.ilgi, git_); }
