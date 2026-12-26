/* Genç Burgaz: yönetim paneli */

/* Hesaplar */
const tumEtk = () => Depo.liste('etkinlik').sort(etkSirala);
const gelen = (e) => katilan(e).filter((k) => k.geldi);
const gecmis = () => tumEtk().filter((e) => e.durum === 'yayin' && gunFark(e.tarih) < 0).reverse();
/* Ücretsiz etkinlikte herkes gelmez: kendi geçmişimizden öğreniriz, geçmiş yoksa %70 varsayarız */
function gelmeOrani() {
  const l = gecmis().filter((e) => gelen(e).length), t = l.reduce((x, e) => x + asil(e).length, 0);
  return { oran: t ? l.reduce((x, e) => x + gelen(e).length, 0) / t : .7, gercek: !!t };
}
const yuzde = (n) => `%${Math.round(n * 100)}`;
function isler() {
  const l = [];
  for (const f of Depo.liste('fikir')) {
    if (f.gizli) continue;
    if (evre(f) === 'gundem') { const g = gunFark(sonYanit(f)); l.push({ sira: g, ic: 'fikir', ad: f.ad, alt: `${oy(f)} destek. ${g >= 0 ? `Yanıt için ${g} gün var` : `Yanıt ${-g} gün gecikti`}`, dugme: [['Yanıtla', 'ac', `fyonet-${f.id}`]] }); }
    if (f.sahip && !f.bakildi) l.push({ sira: 1, ic: 'kalem', ad: f.ad, alt: 'Yeni fikir. Kişisel bilgi ya da hakaret var mı, göz at', dugme: [['Uygun', 'p-uygun', f.id], ['Gizle', 'p-gizle', f.id]] });
  }
  for (const e of etkinlikler()) for (const k of katilan(e)) if (k.veli === 1) l.push({ sira: gunFark(e.tarih), ic: 'kisiler', ad: `${k.ad}, veli izin formu`, alt: `${e.ad}, ${gunAy(e.tarih)}`, dugme: [['Form geldi', 'p-veli', e.id, k.kid]] });
  for (const g of gorevler()) for (const [kid, k] of canli(g.kisiler)) if (k.durum === 'bekliyor') l.push({ sira: gunFark(etk(g.etk).tarih), ic: 'kalp', ad: `${k.ad}, ${g.ad.toLocaleLowerCase('tr')}`, alt: `Gönüllü başvurusu. ${etk(g.etk).ad}, ${gunAy(etk(g.etk).tarih)}`, dugme: [['Onayla', 'p-onay', g.id, kid], ['Geri çevir', 'p-ret', g.id, kid]] });
  l.push(...odulIsleri(), ...kesfetIsleri(), ...yapilanIsleri());
  return l.sort((a, b) => a.sira - b.sira);
}

/* Parçalar */
const pBas = (ad, dugme = '', geri) => `<header class="y-bas">${geri ? `<a class="y-geri" href="#${geri}">${ikon('geri', 18)}Geri</a>` : ''}<div class="y-ad"><div><h1>${ad}</h1></div>${dugme ? `<div class="y-sag">${dugme}</div>` : ''}</div></header>`;
const pDugme = (yazi, is, id, ic = 'arti') => `<button class="dugme" data-is="${is}" data-id="${id}">${ikon(ic, 20)}${yazi}</button>`;
const dolum = (e) => { const n = asil(e).length, y = yedek(e).length; return `<div class="dolum"><i style="width:${Math.min(100, (n / e.kap) * 100)}%"></i></div><span class="ince"><b>${n} / ${e.kap}</b> kayıt${y ? `, ${y} yedek` : ''}</span>`; };
const kucuk = (yazi, is, id, no = '', sinif = '', basili) => `<button class="k-dugme ${sinif}" data-is="${is}" data-id="${esc(id)}" data-no="${esc(no)}" ${basili === undefined ? '' : `aria-pressed="${basili}"`}>${yazi}</button>`;
const mod = () => `<span class="mod ${Depo.ortak ? 'canli-mod' : ''}">${Depo.sunucu ? (Depo.bagli === false ? 'Bağlantı bekleniyor' : 'Canlı') : Depo.ortak ? 'Ortak veri, canlı' : 'Örnek veri, yalnızca bu tarayıcı'}</span>`;

const PANEL = {
  kapi(id) {
    const l = etkinlikler();
    if (!l.length) return `${pBas('Kapı')}<div class="bos">Yaklaşan etkinlik yok.<a href="#panel-etkinlikler">Etkinlik ekle</a></div>`;
    const e = l.find((x) => x.id === id) || l[0];
    return `${pBas('Kapı', `<select id="kapi-sec" aria-label="Etkinlik">${l.map((x) => `<option value="${x.id}" ${x.id === e.id ? 'selected' : ''}>${esc(x.ad)}, ${gunAy(x.tarih)}</option>`).join('')}</select>`)}
      <div class="p-iki kapi" data-kapi="${e.id}"><section><div class="kamera" id="kamera">${canliKamera ? `<button class="dugme canli" data-is="p-kamera" data-id="${e.id}">${ikon('kamera', 22)}Kamerayla okut</button><p>Biletteki kareyi göster. Kamera açılmazsa numarayı yaz.</p>` : fotoAl('Biletteki kareyi yakından çek ya da numarayı yaz.')}</div>
        <form id="kod-form" class="kod-form" novalidate><label for="kod-gir" class="gizli">Bilet numarası</label><span>GB-</span><input id="kod-gir" inputmode="numeric" maxlength="9" placeholder="000000" autocomplete="off"><button class="dugme">Kontrol et</button></form>
        <div id="kapi-sonuc" role="status">${kapiSonuc()}</div></section>
      <section id="kapi-sayi">${kapiSayi(e)}</section></div>`;
  },

};

let kisiListe = () => ''; /* düzenleyicide tanımlanır */

/* Kapı */
const saatYaz = (t) => (t > 1e6 ? new Date(t).toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' }).replace(':', '.') : '');
function kapiSayi(e) {
  const a = asil(e), g = gelen(e), son = g.filter((k) => k.geldi > 1e6).sort((x, y) => y.geldi - x.geldi).slice(0, 6);
  return `<p class="kapi-n"><b>${g.length}</b> / ${a.length} içeride</p>${salon(Math.max(1, a.length), Math.min(a.length, g.length), false)}${son.length ? `<h2 class="bas" style="margin-top:26px">Son girenler</h2><ul class="kisi-liste">${son.map((k) => `<li><span><b>${esc(k.ad)}</b><span class="ince">${saatYaz(k.geldi)}</span></span><div>${kucuk('Geri al', 'p-geldi', e.id, k.kid)}</div></li>`).join('')}</ul>` : ''}`;
}
const kapiSonuc = () => (ui.kapi ? `<div class="kapi-sonuc ${ui.kapi.tur}"><i>${ikon({ tamam: 'tamam', dikkat: 'saat', red: 'kapat' }[ui.kapi.tur], 34, 2.6)}</i><span><b>${esc(ui.kapi.ad)}</b><span>${esc(ui.kapi.alt)}</span></span>${ui.kapi.al ? kucuk(ui.kapi.al[0], 'p-al', ui.kapi.al[1], ui.kapi.al[2], 'ana') : ''}</div>` : '');
function kapiGuncelle(id) { if ($('#kapi-sonuc')) { $('#kapi-sonuc').innerHTML = kapiSonuc(); $('#kapi-sayi').innerHTML = kapiSayi(etk(id)); } }
function okut(id, ham) {
  const no = String(ham).replace(/\D/g, '').slice(-6), kod = `GB-${no}`, e = etk(id), l = katilan(e), i = l.findIndex((k) => k.kod === kod), k = l[i];
  if (no.length < 4) ui.kapi = { tur: 'red', ad: 'Kod eksik', alt: 'Biletteki rakamların hepsini yaz.' };
  else if (!k) { const b = Depo.liste('etkinlik').find((x) => x.id !== id && katilan(x).some((y) => y.kod === kod)); ui.kapi = { tur: 'red', ad: b ? 'Başka etkinliğin bileti' : 'Kod bulunamadı', alt: b ? `${kod}, ${b.ad} için alınmış.` : `${kod} bu listede yok. Adıyla aramayı dene.` }; }
  else if (k.geldi) ui.kapi = { tur: 'dikkat', ad: `${k.ad} zaten içeride`, alt: saatYaz(k.geldi) ? `${saatYaz(k.geldi)} sularında girdi.` : 'Girişi daha önce işlendi.' };
  else if (k.veli === 1) ui.kapi = { tur: 'dikkat', ad: `${k.ad}: veli formu eksik`, alt: '18 yaşından küçük. Form yanındaysa alıp içeri al.', al: ['Form elimde, al', id, k.kid] };
  else if (i >= e.kap) ui.kapi = { tur: 'dikkat', ad: `${k.ad} yedekte, ${i - e.kap + 1}. sırada`, alt: 'Boş yer varsa içeri alabilirsin.', al: ['Yer var, al', id, k.kid] };
  else { Depo.yama('etkinlik', id, { kisiler: { [k.kid]: { geldi: Date.now() } } }); ui.kapi = { tur: 'tamam', ad: `Hoş geldin ${k.ad}`, alt: 'Giriş işlendi. Sıradaki.' }; }
  kapiGuncelle(id);
}
/* Artifact içinde canlı kamera kapalıdır; fotoğraf çekerek okutmak her yerde çalışır */
const canliKamera = !window.claude?.use && !!navigator.mediaDevices?.getUserMedia;
const fotoAl = (not, kim = 'foto') => `<label class="dugme canli">${ikon('kamera', 22)}Bileti çek ve okut<input type="file" id="${kim}" class="gizli" accept="image/*" capture="environment"></label><p>${not}</p>`;
const okuyucu = () => (window.jsQR ? Promise.resolve() : new Promise((t, h) => { const s = document.createElement('script'); s.src = 'js/jsqr.js'; s.onload = t; s.onerror = h; document.head.append(s); }));
async function karedenOku(dosya) {
  let kod = '';
  try {
    const [resim] = await Promise.all([createImageBitmap(dosya), okuyucu()]), t = document.createElement('canvas'), x = t.getContext('2d', { willReadFrequently: true });
    for (const en of [900, 500, 1500]) {
      const o = Math.min(1, en / Math.max(resim.width, resim.height)); t.width = resim.width * o; t.height = resim.height * o; x.drawImage(resim, 0, 0, t.width, t.height);
      kod = jsQR(x.getImageData(0, 0, t.width, t.height).data, t.width, t.height)?.data || ''; if (kod) break;
    }
  } catch (h) { /* okunamayan dosya aşağıda bildirilir */ }
  return kod;
}
async function fotoOku(id, dosya) {
  const kod = await karedenOku(dosya);
  if (/^GB-\d{4,6}$/.test(kod)) okut(id, kod);
  else { ui.kapi = { tur: 'red', ad: kod ? 'Bu bir Genç Burgaz bileti değil' : 'Kod okunamadı', alt: 'Kareyi yakından ve net çek ya da numarayı yaz.' }; kapiGuncelle(id); }
}
let kamera = null;
function kameraKapat() { if (kamera) { kamera.dur = true; kamera.akis?.getTracks().forEach((t) => t.stop()); kamera = null; } }
async function kameraAc(id) {
  const kutu = $('#kamera'), bu = (kamera = { id });
  const olmadi = (y) => { kameraKapat(); if ($('#kamera')) $('#kamera').innerHTML = y; $('#kod-gir')?.focus(); };
  kutu.innerHTML = '<p>Kamera açılıyor…</p>';
  try {
    await okuyucu();
    bu.akis = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
  } catch (h) { return olmadi(fotoAl('Canlı kamera burada kapalı. Fotoğraf çekerek okut ya da numarayı yaz.')); }
  if (bu.dur || !kutu.isConnected) return bu.akis.getTracks().forEach((t) => t.stop());
  kutu.innerHTML = '<video playsinline muted aria-label="Kamera görüntüsü"></video><button class="k-dugme" data-is="p-kamera-kapat">Kamerayı kapat</button>';
  const v = $('video', kutu), t = document.createElement('canvas'), x = t.getContext('2d', { willReadFrequently: true });
  let son = '', sonT = 0;
  v.srcObject = bu.akis; await v.play().catch(() => {});
  (function tara() {
    if (bu.dur) return;
    if (v.videoWidth) {
      const o = Math.min(1, 480 / v.videoWidth); t.width = v.videoWidth * o; t.height = v.videoHeight * o; x.drawImage(v, 0, 0, t.width, t.height);
      const s = jsQR(x.getImageData(0, 0, t.width, t.height).data, t.width, t.height, { inversionAttempts: 'dontInvert' });
      if (s && /^GB-\d{4,6}$/.test(s.data) && (s.data !== son || Date.now() - sonT > 4000)) { son = s.data; sonT = Date.now(); okut(id, s.data); }
    }
    setTimeout(tara, 180);
  })();
}

/* Paylaşım metinleri: aynı duyuru her kanalda, tek seferde */
function paylasim(d) {
  const e = d.git?.startsWith('etkinlik-') ? etk(d.git.split('-')[1]) : null;
  const yerBilgi = e ? `${gunAyGun(e.tarih)}, ${e.bas}\n${e.yer}, Lüleburgaz\nÜcretsiz` : '';
  const erisim = e?.erisim?.length ? `Erişim: ${e.erisim.map((x) => ERISIM[x].toLocaleLowerCase('tr')).join(', ')}` : '';
  return { wa: [`*${d.ad}*`, d.metin, yerBilgi].filter(Boolean).join('\n\n'), ig: [d.ad, d.metin, yerBilgi, erisim, 'Kayıt: Genç Burgaz uygulaması', '#Lüleburgaz #GençBurgaz'].filter(Boolean).join('\n\n') };
}
const kopyaAlan = (ad, id, m) => `<label class="alanlar">${ad}<textarea id="${id}" rows="7" readonly>${esc(m)}</textarea></label><button type="button" class="dugme ikinci" data-is="p-kopya" data-id="${id}">${ikon('kopya', 20)}${ad} metnini kopyala</button>`;
const kutucuk = (ad, v, yazi, isaretli) => `<label><input type="checkbox" name="${ad}" value="${esc(v)}" ${isaretli ? 'checked' : ''}><span>${esc(yazi)}</span></label>`;

Object.assign(PENCERELER, {
  hatirlat(id) {
    const e = etk(id), n = asil(e).filter((k) => !k.onay).length, m = `Merhaba! ${e.ad} ${gunAyGun(e.tarih)} saat ${e.bas}, ${e.yer}.\n\nGeliyorsan uygulamada “Geliyorum” de. Gelemeyeceksen yerini bırak, sıradaki arkadaşın girsin.`;
    return `${pencereBas('Hatırlatma metni', `${n} kişi henüz geleceğini onaylamadı`)}${kopyaAlan('Hatırlatma', 'm-hat', m)}<p class="ince">En iyi zaman: bir hafta önce, bir gün önce ve etkinlik günü.</p>`;
  },
  fyonet(id) {
    const f = Depo.al('fikir', id), g = canli(f.gorus);
    return `${pencereBas('Fikri yönet', `${esc(f.ad)}, ${oy(f)} destek`)}${secimAlan('durum', 'Durum', [['', 'Kendiliğinden'], ['yapiliyor', 'Yapılıyor'], ['bitti', 'Hayata geçti'], ['olmadi', 'Olmadı']], f.durum || '')}
      ${metinAlan('yanit', 'Ekibin yanıtı', f.yanit?.metin, 'maxlength="400"', 'Destekleyen herkese bildirim gider. Olmadıysa nedenini açıkça yaz.')}${alan('adim', 'Yeni gelişme (isteğe bağlı)', '', 'maxlength="140" placeholder="Örneğin: Yer için görüşme yapıldı"')}
      ${g.length ? `<fieldset><legend>Görüşler</legend><ul class="kisi-liste">${g.map(([gid, x]) => `<li><span><b>${x.yon === 1 ? 'Olsun' : 'Dikkat'}: ${esc(x.metin)}</b><span class="ince">${esc(x.ad)}</span></span><div><label class="gizle"><input type="checkbox" name="gsil" value="${esc(gid)}">Kaldır</label></div></li>`).join('')}</ul></fieldset>` : ''}
      <div class="secim">${kutucuk('gizli', '1', 'Fikri gençlerden gizle', f.gizli)}</div><button class="dugme genis">Kaydet</button>`;
  },
  oykapat: () => `${pencereBas('Oylamayı kapat', 'Sonuçlar gençlere açılır')}${metinAlan('sonuc', 'Şimdi ne olacak?', '', 'maxlength="300" placeholder="Örneğin: İlk iki fikir için şubatta çalışma ekibi kuruyoruz."', 'Oy veren herkes önce bunu okur.')}<button class="dugme genis">Kapat ve yayınla</button>`,
  oyac: () => `${pencereBas('Yeni oylama')}${alan('ad', 'Oylamanın adı', '', 'maxlength="40" placeholder="Bahar oylaması"')}<div class="uc iki-uc">${alan('bitis', 'Son gün', gunEkle(isoYaz(new Date()), 14), 'type="date"')}${alan('enAz', 'En az kaç seçim', 3, 'type="number" min="1" max="10"')}</div>
      <fieldset><legend>Aday fikirler</legend><div class="secim dikey">${acikFikirler().map((f, i) => kutucuk('aday', f.id, `${f.ad}, ${oy(f)} destek`, i < 5)).join('')}</div><span class="hata" data-hata="aday"></span></fieldset><button class="dugme genis">Oylamayı aç</button>`,
  gorev(id) {
    const g = id ? Depo.al('gorev', id) : { saat: 3, kisi: 2 }, l = etkinlikler();
    return `${pencereBas(id ? 'Görevi düzenle' : 'Görev ekle')}${alan('ad', 'Görevin adı', g.ad, 'maxlength="40"')}${secimAlan('etk', 'Etkinlik', l.map((e) => [e.id, e.ad]), g.etk || l[0]?.id)}<div class="uc iki-uc">${alan('kisi', 'Kaç kişi', g.kisi, 'type="number" min="1" max="50"')}${alan('saat', 'Kaç saat', g.saat, 'type="number" min="1" max="12"')}</div>${metinAlan('metin', 'Ne yapacak?', g.metin, 'maxlength="140"')}<button class="dugme genis">Görevi kaydet</button>`;
  },
  duyuru(id) {
    const d = id ? Depo.al('duyuru', id) : {};
    return `${pencereBas(id ? 'Duyuruyu düzenle' : 'Duyuru yaz')}${alan('ad', 'Başlık', d.ad, 'maxlength="70"')}${metinAlan('metin', 'Metin', d.metin, 'maxlength="240"')}
      <label class="alanlar">Dokununca nereye gitsin?<select name="git">${[['ana', 'Ana sayfa'], ['fikirler', 'Fikir bankası'], ['oylama', 'Oylama'], ['gonullu', 'Gönüllü görevler'], ...etkinlikler().map((e) => [`etkinlik-${e.id}`, e.ad])].map(([v, y]) => `<option value="${v}" ${(ui.taslak.git ?? d.git) === v ? 'selected' : ''}>${esc(y)}</option>`).join('')}</select></label><button class="dugme genis">${id ? 'Değişiklikleri kaydet' : 'Duyuruyu yayınla'}</button>`;
  },
  paylas(id) { const p = paylasim(Depo.al('duyuru', id)); return `${pencereBas('Paylaşım metni', 'Uygulamada yayında. Diğer kanallar için hazır.')}${kopyaAlan('WhatsApp', 'm-wa', p.wa)}${kopyaAlan('Instagram', 'm-ig', p.ig)}`; },
  anket: () => `${pencereBas('Soru sor', 'Ana sayfada, tek dokunuşla yanıtlanır')}${alan('soru', 'Soru', '', 'maxlength="90"')}${[1, 2, 3, 4].map((i) => alan(`s${i}`, `${i}. seçenek${i > 2 ? ' (isteğe bağlı)' : ''}`, '', 'maxlength="40"')).join('')}<button class="dugme genis">Soruyu yayınla</button>`,
  akapat: (id) => `${pencereBas('Yoklamayı kapat', esc(Depo.al('anket', id).soru))}${metinAlan('sonuc', 'Ne değişti?', '', 'maxlength="240" placeholder="Örneğin: Şubat etkinliklerini cumartesiye aldık."')}<button class="dugme genis">Kapat ve yayınla</button>`,
  kural() { const a = ayar(); return `${pencereBas('Kuralları değiştir')}${alan('esik', 'Kaç destekte gündeme girsin?', a.esik, 'type="number" min="5" max="5000"')}${alan('yanitGun', 'Kaç gün içinde yanıt verilecek?', a.yanitGun, 'type="number" min="3" max="90"', 'Tutabileceğin bir süre seç; gençler bu tarihi görüyor.')}<button class="dugme genis">Kuralları kaydet</button>`; }
});
for (const k of ['fyonet', 'duyuru', 'paylas']) PENCERELER[k].genis = true;

const dolu = (v, ad, yazi, n = 3) => { if ((v[ad] || '').trim().length >= n) return true; hata(ad, yazi); return false; };
const sayi = (x, az, cok) => Math.max(az, Math.min(cok, Math.round(+x) || az));
const bitir = (yazi) => { pencereKapat(); ciz(true); bildir(yazi); };
Object.assign(GONDER, {
  fyonet(v, id, _, f) {
    const e = Depo.al('fikir', id), m = v.yanit.trim(), t = isoYaz(new Date());
    if (v.durum === 'olmadi' && m.length < 10) return hata('yanit', 'Neden olmadığını yaz; destekleyenler bunu okuyacak.');
    const d = { durum: v.durum || null, gizli: v.gizli ? true : null, bakildi: true };
    if (m && m !== e.yanit?.metin) d.yanit = { metin: m, t }; else if (!m) d.yanit = null;
    if (v.adim.trim()) d.adim = [...(e.adim || []), { t, metin: v.adim.trim() }];
    const s = f.getAll('gsil'); if (s.length) d.gorus = Object.fromEntries(s.map((x) => [x, null]));
    Depo.yama('fikir', id, d); bitir(d.yanit ? 'Yanıt yayınlandı' : 'Fikir güncellendi');
  },
  oykapat(v) { if (!dolu(v, 'sonuc', 'Sonuçla ne yapacağını bir cümleyle yaz.', 10)) return; Depo.yama('ayar', 'oylama', { acik: false, sonuc: v.sonuc.trim() }); bitir('Sonuçlar yayında'); },
  oyac(v, _, __, f) {
    if (!dolu(v, 'ad', 'Oylamaya bir ad ver.')) return;
    const aday = f.getAll('aday'), enAz = sayi(v.enAz, 1, 10); if (aday.length <= enAz) { $('[data-hata=aday]').textContent = `En az ${enAz + 1} aday seç.`; return; }
    const eski = oylama(); if (eski) { const { id: _i, ...e } = eski; Depo.yaz('ayar', `eskioylama${Date.now()}`, e); } /* eski oylar puan defterinde kalsın */
    Depo.yaz('ayar', 'oylama', { ad: v.ad.trim(), acik: true, bitis: v.bitis, enAz, aday, taban: {}, kisi: 0, oylar: {} }); bitir('Oylama açıldı');
  },
  gorev(v, id) { if (!dolu(v, 'ad', 'Göreve bir ad ver.')) return; const d = { ad: v.ad.trim(), etk: v.etk, kisi: sayi(v.kisi, 1, 50), saat: sayi(v.saat, 1, 12), metin: v.metin.trim() }; if (id) Depo.yama('gorev', id, d); else Depo.yaz('gorev', `g${Date.now()}`, { ...d, kisiler: {} }); bitir('Görev kaydedildi'); },
  duyuru(v, id) {
    if (!dolu(v, 'ad', 'Başlık yaz.') || !dolu(v, 'metin', 'Bir cümle ekle.')) return;
    const d = { ad: v.ad.trim(), metin: v.metin.trim(), git: v.git }, y = id || `d${Date.now()}`;
    if (id) Depo.yama('duyuru', id, d); else Depo.yaz('duyuru', y, { ...d, t: isoYaz(new Date()) });
    bitir(id ? 'Duyuru güncellendi' : 'Duyuru yayında'); if (!id) pencereAc(`paylas-${y}`);
  },
  anket(v) {
    if (!dolu(v, 'soru', 'Soruyu yaz.', 6) || !dolu(v, 's1', 'En az iki seçenek gerekli.', 1) || !dolu(v, 's2', 'En az iki seçenek gerekli.', 1)) return;
    for (const a of Depo.liste('anket').filter((x) => x.acik)) Depo.yama('anket', a.id, { acik: false });
    Depo.yaz('anket', `a${Date.now()}`, { t: Date.now(), soru: v.soru.trim(), secenek: [v.s1, v.s2, v.s3, v.s4].map((s) => s.trim()).filter(Boolean), taban: [], cevap: {}, acik: true }); bitir('Soru ana sayfada');
  },
  akapat(v, id) { if (!dolu(v, 'sonuc', 'Ne değiştiğini yaz.', 8)) return; Depo.yama('anket', id, { acik: false, sonuc: v.sonuc.trim() }); bitir('Sonuç yayında'); },
  kural(v) { Depo.yama('ayar', 'genel', { esik: sayi(v.esik, 5, 5000), yanitGun: sayi(v.yanitGun, 3, 90) }); bitir('Kurallar kaydedildi'); },
  hatirlat: pencereKapat, paylas: pencereKapat
});

/* İki dokunuşlu silme: ilk dokunuş sorar */
let eminMi = (k) => { if (ui.sil === k) { ui.sil = null; return true; } ui.sil = k; ciz(true); setTimeout(() => { if (ui.sil === k) { ui.sil = null; if (!pencere.open) ciz(true); } }, 4000); return false; };
const kisiYama = (id, kid, d) => Depo.yama('etkinlik', id, { kisiler: { [kid]: d } });
Object.assign(EYLEM, {
  'p-uygun': (id) => { Depo.yama('fikir', id, { bakildi: true }); ciz(true); },
  'p-gizle': (id) => { Depo.yama('fikir', id, { bakildi: true, gizli: true }); ciz(true); bildir('Fikir gizlendi'); },
  'p-veli': (id, d) => { kisiYama(id, d.dataset.no, { veli: 2 }); ciz(true); bildir('Veli formu işlendi, giriş kodu açıldı'); },
  'p-onay': (id, d) => { Depo.yama('gorev', id, { kisiler: { [d.dataset.no]: { durum: 'onay' } } }); ciz(true); bildir('Gönüllü ekibe alındı'); },
  'p-ret': (id, d) => { Depo.yama('gorev', id, { kisiler: { [d.dataset.no]: null } }); ciz(true); bildir('Başvuru geri çevrildi'); },
  'p-gorev-geldi': (id, d) => { const k = Depo.al('gorev', id).kisiler[d.dataset.no]; Depo.yama('gorev', id, { kisiler: { [d.dataset.no]: { geldi: k.geldi ? null : 1 } } }); ciz(true); },
  'p-geldi': (id, d) => { const k = etk(id).kisiler[d.dataset.no]; kisiYama(id, d.dataset.no, { geldi: k.geldi ? null : Date.now() }); if ($('[data-kapi]')) { ui.kapi = null; kapiGuncelle(id); } else ciz(true); },
  'p-al': (id, d) => { const k = etk(id).kisiler[d.dataset.no]; kisiYama(id, d.dataset.no, { geldi: Date.now(), ...(k.veli === 1 ? { veli: 2 } : {}) }); ui.kapi = { tur: 'tamam', ad: `Hoş geldin ${k.ad}`, alt: 'Giriş işlendi. Sıradaki.' }; kapiGuncelle(id); },
  'p-cikar': (id, d) => { if (!eminMi(d.dataset.no)) return; const y = yedek(etk(id))[0]; kisiYama(id, d.dataset.no, null); Depo.yama('etkinlik', id, { kisiler: { [d.dataset.no]: null } }); ciz(true); bildir(y && y.kid !== d.dataset.no && asil(etk(id)).some((k) => k.kid === y.kid) ? `Çıkarıldı. ${y.ad} yedekten içeri alındı` : 'Kayıt çıkarıldı'); },
  'p-yayin': (id) => { Depo.yama('etkinlik', id, { durum: 'yayin' }); ciz(true); bildir('Etkinlik yayında'); },
  'p-duyuru-sil': (id) => { if (!eminMi(id)) return; Depo.sil('duyuru', id); ciz(true); bildir('Duyuru silindi'); },
  'p-temizle': (id) => { if (!eminMi(id)) return; Depo.yama('etkinlik', id, { kisiler: Object.fromEntries(katilan(etk(id)).map((k) => [k.kid, { ad: null, kod: null }])), ...(etk(id).sahne ? { sahne: Object.fromEntries(canli(etk(id).sahne).map(([k]) => [k, { ad: 'Sahneye çıkan', parca: null }])) } : {}) }); ciz(true); bildir('Adlar ve kodlar silindi'); },
  'p-csv': (id) => { const e = etk(id), h = (s) => `"${String(s).replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`; indir(`${e.ad.replace(/[^\p{L}\d]+/gu, '-')}.csv`, '\ufeff' + [['Ad', 'Kod', 'Durum', 'Onay', 'Geldi'], ...katilan(e).map((k, i) => [k.ad || 'Silindi', k.kod || '', i < e.kap ? 'Asıl' : `${i - e.kap + 1}. yedek`, k.onay ? 'Evet' : '', k.geldi ? 'Evet' : ''])].map((s) => s.map(h).join(';')).join('\r\n')); },
  'p-yedek': () => indir('genc-burgaz-veri.json', JSON.stringify(Depo.yedek ? Depo.yedek() : Object.fromEntries(['etkinlik', 'gorev', 'fikir', 'duyuru', 'anket', 'ayar', 'ortak', 'firsat', 'cekilis', 'ilan', 'kulup', 'yer', 'sorun', 'durak', 'is', 'usta', 'gun'].map((k) => [k, Depo.liste(k)])), null, 1)),
  'p-kopya': (id) => { const m = $(`#${id}`); navigator.clipboard.writeText(m.value).then(() => bildirPencere('Kopyalandı')).catch(() => { m.select(); bildirPencere('Metin seçildi, kopyala tuşuna bas'); }); },
  'p-kamera': (id) => kameraAc(id),
  'p-kamera-kapat': () => { kameraKapat(); ciz(true); },
  'p-sifirla-sor': () => { ui.sifirla = true; ciz(true); },
  'p-sifirla-vazgec': () => { ui.sifirla = false; ciz(true); },
  async 'p-sifirla'(id, d) {
    d.disabled = true; d.textContent = 'Hazırlanıyor…';
    try { await Depo.ornegeDon(); if (Depo.ortak) ben = Depo.kisi; } catch (h) { bildir('Tamamlanamadı, yeniden dene'); }
    D.okunan = []; D.yedekti = []; sakla(); Object.assign(ui, { sifirla: false, secim: null, kapi: null, sec: 'otobus' }); ciz(true); bildir('Örnek içerik hazır');
  }
});
/* Açık pencerenin üstünde de görünsün */
function bildirPencere(yazi) { const b = document.activeElement?.closest('button'); if (!b) return; const eski = b.innerHTML; b.textContent = yazi; setTimeout(() => { if (b.isConnected) b.innerHTML = eski; }, 1800); }

document.addEventListener('input', (o) => { const id = o.target.dataset?.ara; if (id) { ui.ara = o.target.value; $('#kisiler').innerHTML = kisiListe(etk(id)); } });
document.addEventListener('change', (o) => { if (o.target.id === 'foto' && o.target.files[0]) { fotoOku($('[data-kapi]').dataset.kapi, o.target.files[0]); o.target.value = ''; } if (o.target.id === 'kapi-sec') { ui.kapi = null; git(`panel-kapi-${o.target.value}`); } });
document.addEventListener('submit', (o) => { if (o.target.id === 'kod-form') { o.preventDefault(); okut($('[data-kapi]').dataset.kapi, $('#kod-gir').value); $('#kod-gir').value = ''; $('#kod-gir').focus(); } });
