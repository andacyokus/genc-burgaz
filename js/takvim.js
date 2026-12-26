/* Genç Burgaz: takvim. Önce gelecek; geçmiş, sayıları ve fotoğraflarıyla arkasından gelir. */

const AYDA = ['Ocak’ta', 'Şubat’ta', 'Mart’ta', 'Nisan’da', 'Mayıs’ta', 'Haziran’da', 'Temmuz’da', 'Ağustos’ta', 'Eylül’de', 'Ekim’de', 'Kasım’da', 'Aralık’ta'];
const GUNTUR = { tatil: 'Resmî tatil', kent: 'Lüleburgaz', okul: 'Okul ve sınav', gun: 'Özel gün' };
const simdiki = () => isoYaz(new Date());
const neZaman = (t) => {
  const n = gunFark(t), m = Math.abs(n), s = n > 0 ? 'sonra' : 'önce';
  if (m < 2) return { 0: 'Bugün', 1: 'Yarın', '-1': 'Dün' }[n];
  return m < 21 ? `${m} gün ${s}` : m < 60 ? `${Math.round(m / 7)} hafta ${s}` : m < 345 ? `${Math.round(m / 30.4)} ay ${s}` : `${Math.max(1, Math.round(m / 365))} yıl ${s}`;
};

function ozelGunler(a, b) {
  const l = TEK_YIL.map(([t, son, ad, tur, not]) => ({ t, son, ad, tur, not }));
  for (let y = +a.slice(0, 4); y <= +b.slice(0, 4); y++) {
    for (const [g, ad, tur, not] of HER_YIL) l.push({ t: `${y}-${g}`, ad, tur, not });
    for (const x of Depo.liste('gun')) if (x.her) l.push({ ...x, t: `${y}-${x.t.slice(5)}`, son: null });
  }
  for (const x of Depo.liste('gun')) if (!x.her) l.push(x);
  return l.filter((x) => x.t <= b && (x.son || x.t) >= a).map((x) => ({ ...x, cins: 'ozel' }));
}
/* İki tarih arasındaki her şey: etkinlikler, biten işler, özel günler ve sana ait günler */
function takvimKayit(a, b, suz = 'Hepsi') {
  const l = [], ic = (t) => t && t >= a && t <= b;
  if (suz !== 'Özel günler') {
    for (const e of Depo.liste('etkinlik')) if (e.durum === 'yayin' && ic(e.tarih)) l.push({ cins: 'etk', t: e.tarih, sa: e.bas, ad: e.ad, e, git: `etkinlik-${e.id}` });
    for (const x of yapilanlar()) if (x.kol === 'is' && !x.etk && !x.gunsuz && ic(x.tarih)) l.push({ cins: 'is', t: x.tarih, ad: x.ad, x, git: x.git });
    for (const x of ilanlar()) if (x.kaydeden?.[ben] && ic(x.son)) l.push({ cins: 'sana', t: x.son, ad: x.ad, alt: 'Kaydettiğin ilanın son günü', git: `ilan-${x.id}` });
    for (const k of kulupler_('yayin')) if (k.gelen?.[ben] && ic(k.bulusma?.t)) l.push({ cins: 'sana', t: k.bulusma.t, ad: k.ad, alt: `Kulüp buluşman. ${k.yer}`, git: `kulup-${k.id}` });
    for (const u of Depo.liste('usta')) if (u.cirak?.[ben]?.durum === 'onay' && ic(u.cirak[ben].tarih)) l.push({ cins: 'sana', t: u.cirak[ben].tarih, ad: `${u.ad} ile bir gün`, alt: `${u.is}. ${u.yer}`, git: `usta-${u.id}` });
  }
  if (suz !== 'Etkinlikler') l.push(...ozelGunler(a, b));
  const sira = { etk: 0, sana: 1, is: 2, ozel: 3 };
  return l.sort((x, y) => x.t.localeCompare(y.t) || sira[x.cins] - sira[y.cins] || (x.sa || '').localeCompare(y.sa || ''));
}

const tKutu = (x) => { const d = isoOku(x.t); return `<span class="t-kutu c-${x.cins} c-${x.tur || ''}"><b>${d.getDate()}</b>${KISA_GUN[d.getDay()]}</span>`; };
const mini = (l, n = 4) => (l.length ? `<span class="mini">${l.slice(0, n).map((f) => `<img src="${esc(fotoKaynak(f))}" alt="${esc(f.alt || '')}" loading="lazy">`).join('')}${l.length > n ? `<b>+${l.length - n}</b>` : ''}</span>` : '');
function tSatir(x) {
  if (x.cins === 'ozel') return `<li class="t-satir gunlu">${tKutu(x)}<span><b>${esc(x.ad)}</b><span class="ince">${x.son ? `${gunAy(x.t)} ile ${gunAy(x.son)} arası. ` : ''}${GUNTUR[x.tur] || GUNTUR.gun}${x.not ? `. ${esc(x.not)}` : ''}</span></span></li>`;
  if (x.cins === 'sana') return `<li class="t-satir"><a href="#${x.git}">${tKutu(x)}<span><b>${esc(x.ad)}</b><span class="ince">${esc(x.alt)}</span></span></a></li>`;
  if (x.cins === 'is') return `<li class="t-satir resimli"><a href="#${x.git}">${tKutu(x)}<span><b>${esc(x.x.sonuc || x.ad)}</b><span class="ince">${esc(x.ad)}${x.x.kisi ? `, ${x.x.kisi} genç` : ''}</span>${mini(fotolar(x.x))}</span>${fotolar(x.x).length ? '' : gorsel(x.x.cizim)}</a></li>`;
  const e = x.e, gecti = gunFark(e.tarih) < 0;
  return `<li class="t-satir resimli"><a href="#${x.git}">${tKutu(x)}<span><b>${esc(e.ad)}</b><span class="ince">${gecti ? `${gelen(e).length} kişi geldi` : `${esc(e.bas)}, ${esc(e.yer)}`}</span>${gecti ? mini(fotolar(e)) : biletEtiket(e) || `<b class="kalan">${kalanYazi(e)}</b>`}</span>${etkAfis(e)}</a></li>`;
}
/* Ay değişince araya ay adı girer */
function tListe(l) {
  let ay = '', s = '';
  for (const x of l) { const a = x.t.slice(0, 7); if (a !== ay) { s += `${ay ? '</ul>' : ''}<h3 class="t-ayad">${AYLAR[+a.slice(5) - 1]}${a.slice(0, 4) === simdiki().slice(0, 4) ? '' : ` ${a.slice(0, 4)}`}</h3><ul>`; ay = a; } s += tSatir(x); }
  return s ? `${s}</ul>` : '';
}

SAYFALAR.takvim = () => {
  const d = new Date(), ay = new Date(d.getFullYear(), d.getMonth() + ui.tAy, 1), y = ay.getFullYear(), m = ay.getMonth(), ilk = isoYaz(ay), sonG = isoYaz(new Date(y, m + 1, 0)), b = simdiki(), ayin = takvimKayit(ilk, sonG, ui.tSuz);
  let h = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((g) => `<span class="hafta">${g}</span>`).join('') + '<span></span>'.repeat((ay.getDay() + 6) % 7);
  for (let g = 1; g <= isoOku(sonG).getDate(); g++) {
    const t = isoYaz(new Date(y, m, g)), k = ayin.filter((x) => x.t <= t && (x.son || x.t) >= t), e = k.find((x) => x.cins !== 'ozel'), oz = k.filter((x) => x.cins === 'ozel'), f = e && t < b ? fotolar(e.e || e.x)[0] : null;
    const s = [e ? (t < b ? 'eski' : 'yeni') : '', oz.length ? (oz.some((x) => x.tur === 'tatil') ? 'tatil' : 'ozelgun') : '', t === b ? 'bugun' : '', t < b ? 'gecti' : ''].join(' ').trim();
    h += k.length || t >= b ? `<button class="${s}" data-is="t-gun" data-id="${t}" aria-pressed="${ui.tGun === t}" aria-label="${gunAy(t)}${k.length ? `: ${esc(k.map((x) => x.ad).join(', '))}` : ', boş'}">${f?.k ? `<img src="${esc(guvenliVeri(f.k))}" alt="">` : ''}<b>${g}</b></button>` : `<span class="${s}">${g}</span>`;
  }
  let liste, siradaki = '';
  if (ui.tGun) {
    const k = takvimKayit(ui.tGun, ui.tGun, ui.tSuz), etkVar = k.some((x) => x.cins === 'etk');
    liste = `<div class="bas"><h2>${gunAyGun(ui.tGun)}</h2><button class="duz" data-is="t-gun" data-id="${ui.tGun}">Günü kapat</button></div><p class="ince" style="margin-top:-8px">${neZaman(ui.tGun)}</p><ul class="t-ul">${k.map(tSatir).join('')}</ul>${!etkVar && ui.tGun >= b ? `<div class="bos" style="margin-top:12px">${k.length ? 'Bu gün için henüz etkinlik yok.' : 'Bu gün boş.'}<button class="duz" data-is="t-oner" data-id="${ui.tGun}">Bir etkinlik öner</button></div>` : ''}`;
  } else if (ui.tAy < 0) {
    liste = `<h2>${AYDA[m]} neler oldu?</h2>${ayin.length ? `<ul class="t-ul">${ayin.map(tSatir).join('')}</ul>` : '<p class="metin" style="margin-top:8px">Bu ay için kayıt yok.</p>'}`;
  } else {
    const l = takvimKayit(ui.tAy ? ilk : b, isoYaz(new Date(y, m + 4, 0)), ui.tSuz), ilkEtk = !ui.tAy && l.find((x) => x.cins === 'etk'), kalanlar = l.filter((x) => x !== ilkEtk);
    siradaki = ilkEtk ? `<a class="t-siradaki" href="#${ilkEtk.git}">${etkAfis(ilkEtk.e)}<span><span>${neZaman(ilkEtk.t)}, ${gunAyGun(ilkEtk.t)} ${esc(ilkEtk.sa)}</span><h2>${esc(ilkEtk.ad)}</h2><span>${esc(ilkEtk.e.yer)}. ${biletim(ilkEtk.e) ? 'Yerin var' : kalanYazi(ilkEtk.e)}</span></span></a>` : '';
    liste = `${tListe(kalanlar.slice(0, ui.tCok ? 60 : 9)) || (ilkEtk ? '' : '<p class="metin">Bu dönem için henüz bir şey yok.</p>')}${kalanlar.length > 9 && !ui.tCok ? '<button class="dugme ikinci genis" style="margin-top:18px" data-is="t-cok">Daha ilerisini göster</button>' : ''}`;
  }
  const eski = yapilanlar().slice(0, 4);
  return `<div class="ic alan">${ustSatir(['etkinlikler', 'Etkinlikler'])}<h1 style="margin:22px 0 14px">Takvim</h1>
    <div class="cipler" role="group" aria-label="Takvimde göster">${['Hepsi', 'Etkinlikler', 'Özel günler'].map((x) => `<button class="cip" data-is="t-suz" data-id="${x}" aria-pressed="${ui.tSuz === x}">${x}</button>`).join('')}</div>
    ${siradaki}<div class="t-iki"><section class="t-ay"><div class="bas"><h2>${AYLAR[m]} ${y}</h2><div class="t-ok">${ui.tAy ? '<button class="duz" data-is="t-bugun">Bugün</button>' : ''}<button class="yuvarlak" data-is="t-ay" data-id="-1" aria-label="Önceki ay">${ikon('geri', 20)}</button><button class="yuvarlak" data-is="t-ay" data-id="1" aria-label="Sonraki ay">${ikon('ileri', 20)}</button></div></div><div class="t-izgara">${h}</div>
      <p class="t-anahtar"><span class="yeni">Etkinlik</span><span class="eski">Geçmiş etkinlik</span><span class="tatil">Resmî tatil</span><span class="ozelgun">Özel gün</span></p></section>
    <section class="t-liste">${liste}</section></div>
    ${eski.length && ui.tAy >= 0 && !ui.tGun && ui.tSuz !== 'Özel günler' ? `<section class="bolum">${baslik('Geride bıraktıklarımız', 'yaptik')}<ul class="hikayeler dortlu">${eski.map(hikayeKart).join('')}</ul></section>` : ''}
    <p class="ince dipnot">2027 bayramları Diyanet, okul günleri MEB, sınavlar ÖSYM takvimine göre. Başvuru yapmadan önce resmî sayfadan kontrol et.</p></div>`;
};

/* Ana sayfadaki yedi gün */
function haftaSeridi() {
  const b = simdiki(), l = takvimKayit(b, gunEkle(b, 6)), sirada = l[0] ? null : takvimKayit(b, gunEkle(b, 60))[0];
  return `<section class="ic bolum">${baslik('Bu hafta', 'takvim', 'Takvim')}<div class="yedi">${[0, 1, 2, 3, 4, 5, 6].map((n) => { const t = gunEkle(b, n), k = l.filter((x) => x.t <= t && (x.son || x.t) >= t), e = k.some((x) => x.cins !== 'ozel'); return `<a href="#takvim" data-is="t-git" data-id="${t}" class="${n ? '' : 'bugun'} ${e ? 'yeni' : k.length ? 'ozelgun' : ''}" aria-label="${gunAy(t)}${k.length ? `: ${esc(k.map((x) => x.ad).join(', '))}` : ''}"><span>${KISA_GUN[isoOku(t).getDay()]}</span><b>${isoOku(t).getDate()}</b></a>`; }).join('')}</div>
    <p class="yedi-yazi">${l.length ? l.slice(0, 2).map((x) => `<b>${neZaman(x.t < b ? b : x.t)}</b> ${esc(x.ad)}`).join('<br>') : sirada ? `Sırada ${esc(sirada.ad)} var, ${neZaman(sirada.t)}.` : ''}</p></section>`;
}

Object.assign(EYLEM, {
  't-ay': (id) => { ui.tAy += +id; ui.tGun = null; ciz(true); },
  't-bugun': () => { ui.tAy = 0; ui.tGun = null; ciz(true); },
  't-suz': (id) => { ui.tSuz = id; ui.tGun = null; ciz(true); },
  't-cok': () => { ui.tCok = true; ciz(true); },
  't-gun': (id) => { ui.tGun = ui.tGun === id ? null : id; ciz(true); if (ui.tGun && innerWidth < 960) $('.t-liste').scrollIntoView({ block: 'nearest' }); },
  't-git': (id) => { const t = isoOku(id), d = new Date(); ui.tAy = (t.getFullYear() - d.getFullYear()) * 12 + t.getMonth() - d.getMonth(); ui.tGun = id; },
  't-oner': (id) => { ui.taslak = { konu: 'Kültür ve sanat', metin: `${gunAyGun(id)} için.` }; pencereAc('fikir'); }
});
