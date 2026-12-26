/* Genç Burgaz: usta-çırak. Bir genç, merak ettiği mesleği bir gün ustasının yanında görür. */

/* Kişi kimliğinde tire olabilir; pencere adının kalanı bütünüyle kimliktir */
const kidAl = () => ui.pencere.split('-').slice(2).join('-');
const ustalar_ = () => Depo.liste('usta').filter((u) => u.durum === 'yayin').sort((a, b) => a.t - b.t);
const ciragim = (u) => u.cirak?.[ben];
/* Usta büyük figür, yanındaki kesik çizgili figür sensin; onaylanınca dolar */
const ustaCiz = (u, buyuk) => { const d = ciragim(u)?.durum, ic = YOLLAR[u.ikon] ? u.ikon : 'usta', koyu = [1, 5, 4].includes(u.renk) || !u.renk, z = koyu ? 'var(--art6)' : 'var(--art4)', y = koyu ? 'var(--art3)' : 'var(--art4)'; return `<span class="usta-ciz r${u.renk || 1} ${buyuk ? 'buyuk' : ''}"><svg viewBox="0 0 200 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${figur(48, 130, 46, 110, y)}${d === 'onay' || d === 'bitti' ? figur(112, 130, 32, 72, z) : figur(112, 130, 32, 72, 'none', `stroke="${z}" stroke-width="3.500" stroke-dasharray="7 7"`)}</svg><i style="color:${z}">${ikon(ic, buyuk ? 46 : 32, 1.8)}</i></span>`; };
const CIRAK = { bekliyor: 'Başvurun ekipte', onay: 'Günün belli', bitti: 'Yanında bir gün geçirdin' };

SAYFALAR.ustalar = () => {
  const l = ustalar_();
  return `<div class="lila-alan"><div class="ic">${ustSatir(['kesfet', 'Keşfet'])}<h1 style="margin:22px 0 8px">Usta-çırak</h1><p style="max-width:54ch">Merak ettiğin mesleği bir gün ustasının yanında gör. Çalışmıyorsun, izliyor ve soruyorsun.</p></div></div>
    <div class="ic"><ul class="ustalar">${l.map((u) => `<li><a class="hediye" href="#usta-${u.id}">${ustaCiz(u)}<span class="yazi" style="padding-top:14px"><b>${esc(u.is)}</b><span class="ince">${esc(u.ad)}, ${esc(u.yer)}</span>${ciragim(u) ? `<span class="etiket" style="margin-top:6px">${CIRAK[ciragim(u).durum]}</span>` : ''}</span></a></li>`).join('')}</ul>${l.length ? '' : '<div class="bos" style="margin-top:22px">İlk ustayla görüşüyoruz. Tanıdığın biri varsa aşağıdan yazsın.</div>'}
      <div class="yanit"><h2>Mesleğini bir gence gösterir misin?</h2><p>Yılda bir öğleden sonra yeter. Ekip seninle görüşür, iş yerine gelir, uygun genci birlikte seçersiniz.</p><button class="dugme" data-is="ac" data-id="ustabasvuru">Usta olmak istiyorum</button></div>
      <p class="ince dipnot">Buradaki ustalar örnektir.</p></div>`;
};
SAYFALAR.usta = (id) => {
  const u = Depo.al('usta', id); if (!u || u.durum !== 'yayin') return yok('ustalar', 'Usta-çırak', 'Bu usta şu an listede değil');
  const c_ = ciragim(u), l = canli(u.cirak).filter(([k, x]) => x.ogrendi && (x.ogrOnay || k === ben));
  const durum = !c_ ? `<button class="dugme genis" data-is="ac" data-id="cirak-${id}">Bir gün yanında ol</button>`
    : c_.durum === 'bekliyor' ? `<div class="yanit"><h2>Başvurun ekipte</h2><p>Gün belli olunca bildirim gelecek.${c_.kucuk ? ' Veli izin formunu ekibe ver.' : ''}</p><button class="duz" data-is="cirak-geri" data-id="${id}">Başvurumu geri al</button></div>`
      : c_.durum === 'onay' ? `<div class="yanit"><h2>${gunAyGun(c_.tarih)}, ${esc(c_.saat || '')}</h2><p>${esc(u.yer)}. ${esc(c_.kim || 'Ekipten biri')} seni kapıda karşılayacak.</p><button class="duz" data-is="cirak-geri" data-id="${id}">Gelemiyorum</button></div>`
        : c_.ogrendi ? '' : `<div class="yanit"><h2>Günün nasıldı?</h2><p>Öğrendiğin tek bir şeyi yaz, sıradaki gence yol göstersin.</p><button class="dugme" data-is="ac" data-id="ogrendim-${id}">Ne öğrendim?</button></div>`;
  return `<div class="ic alan">${ustSatir(['ustalar', 'Usta-çırak'])}<div class="is-bas">${ustaCiz(u, true)}<div><h1>${esc(u.is)}</h1><p class="metin" style="font-size:1.08rem">${esc(u.metin)}</p><ul class="kunye" style="margin-top:8px"><li><span>${ikon('profil')}</span><span><b>${esc(u.ad)}</b><span class="ince">${u.yas} yaş ve üstü</span></span></li><li><span>${ikon('saat')}</span><span><b>${esc(u.gun)}</b><span class="ince">${esc(u.yer)}</span></span></li></ul></div></div>
    <div class="ikili"><section class="bolum">${baslik('O gün ne görürsün?')}<ul class="kurallar">${(u.gorur || []).map((x) => `<li>${ikon('tamam', 20, 2.6)}<span>${esc(x)}</span></li>`).join('')}</ul></section>
    <section class="bolum">${baslik('Nasıl oluyor?')}<ul class="kurallar"><li>${ikon('tamam', 20, 2.6)}<span>Buluşma gündüz, yalnızca iş yerinde olur; ekipten biri seninle gelir.</span></li><li>${ikon('tamam', 20, 2.6)}<span>18 yaşından küçüksen veli izni gerekir.</span></li><li>${ikon('tamam', 20, 2.6)}<span>Tehlikeli alet ve makineler yalnızca izlenir.</span></li></ul></section></div>
    <div style="margin-top:24px">${durum}</div>${l.length ? `<section class="bolum">${baslik('Yanında bir gün geçirenler')}<ul class="anilar">${l.map(([, x]) => `<li><p>${esc(x.ogrendi)}</p><span class="ince">${esc(x.ad)}${x.ogrOnay ? '' : '. Ekip onayında'}</span></li>`).join('')}</ul></section>` : ''}</div>`;
};

Object.assign(PENCERELER, {
  cirak(id) { const u = Depo.al('usta', id); return `${pencereBas('Bir gün yanında ol', `${esc(u.is)}, ${esc(u.ad)}`)}${alan('ad', 'Ad soyad', D.ad, 'autocomplete="name" maxlength="40"')}${yasAlani([['ust', '18 ve üstü'], ['alt', `${u.yas} ile 17 arası`]])}<p class="ince" id="veli-notu" ${(ui.taslak.yas || yasim()) === 'alt' ? '' : 'hidden'}>Velinin imzaladığı izin formu gelmeden gün verilmez.</p>${metinAlan('neden', 'Bu mesleği neden merak ediyorsun?', '', 'maxlength="160"', 'Usta bunu okuyup hazırlanır.')}<button class="dugme genis">Başvur</button>`; },
  ogrendim: (id) => `${pencereBas('Ne öğrendim?', esc(Depo.al('usta', id).is))}${metinAlan('metin', 'Aklında kalan tek şey', '', 'maxlength="140"')}<button class="dugme genis">Gönder</button><p class="ince">Ekip onaylayınca ustanın sayfasında “${esc(kisaAd(D.ad))}” adıyla görünür.</p>`,
  ustabasvuru: () => `${pencereBas('Usta olmak istiyorum', 'Ekip seni arar')}<div class="uc iki-uc">${alan('ad', 'Adın', '', 'maxlength="40"')}${alan('is', 'Mesleğin', '', 'maxlength="40"')}</div>${alan('yer', 'İş yerin nerede?', '', 'maxlength="50"')}${alan('iletisim', 'Telefon ya da e-posta', '', 'maxlength="60"', 'Yalnızca ekip görür.')}${metinAlan('metin', 'Bir genç o gün ne görür?', '', 'maxlength="200"')}<button class="dugme genis">Gönder</button>`,
  /* panel */
  ustaduzenle(id) { const u = id ? Depo.al('usta', id) : { yas: 15, gun: 'Hafta içi, 13.00 ile 16.00' }; return `${pencereBas(id ? 'Ustayı düzenle' : 'Usta ekle', u.iletisim ? esc(u.iletisim) : '')}<div class="uc iki-uc">${alan('ad', 'Ad', u.ad, 'maxlength="40"', 'Soyadının baş harfi yeter.')}${alan('is', 'Meslek', u.is, 'maxlength="40"')}</div><div class="uc iki-uc">${alan('yer', 'Yer', u.yer, 'maxlength="50"')}${alan('gun', 'Uygun zaman', u.gun, 'maxlength="50"', 'Gündüz saatleri.')}</div>${alan('yas', 'En az yaş', u.yas, 'type="number" min="14" max="30"')}${metinAlan('metin', 'Kısa davet', u.metin, 'maxlength="200"')}${metinAlan('gorur', 'O gün ne görür?', (u.gorur || []).join('\n'), '', 'Her satıra bir şey.')}<div class="secim">${kutucuk('kontrol', '1', 'Yüz yüze görüştük, iş yerini gördük', u.durum === 'yayin')}</div><span class="hata" data-hata="kontrol"></span><button class="dugme genis">${u.durum === 'yayin' ? 'Kaydet' : 'Listeye al'}</button>`; },
  gunver(id) { const kid = kidAl(), u = Depo.al('usta', id), x = u.cirak[kid]; return `${pencereBas(`${esc(x.ad)} için gün ver`, `${esc(u.is)}, ${esc(u.ad)}. ${esc(u.gun)}`)}<div class="uc iki-uc">${alan('tarih', 'Gün', gunEkle(simdiki(), 7), 'type="date"')}${alan('saat', 'Saat', '14.00', 'maxlength="5"')}</div>${alan('kim', 'Ekipten kim eşlik edecek?', '', 'maxlength="40"')}${x.kucuk ? `<div class="secim">${kutucuk('veli', '1', 'Veli izin formu elimizde', false)}</div><span class="hata" data-hata="veli"></span>` : ''}<button class="dugme genis">Günü onayla</button>`; }
});
Object.assign(GONDER, {
  cirak(v, id) { const a = adGecerli(v); if (!a || !dolu(v, 'neden', 'Bir cümleyle anlat.', 8)) return; Depo.yama('usta', id, { cirak: { [ben]: { ad: kisaAd(a), durum: 'bekliyor', neden: v.neden.trim(), kucuk: v.yas === 'alt', tarih: null, ogrendi: null, ogrOnay: null, t: Date.now() } } }); bitir('Başvurun ekipte'); },
  ogrendim(v, id) { if (!dolu(v, 'metin', 'Bir cümle yaz.', 8)) return; Depo.yama('usta', id, { cirak: { [ben]: { ogrendi: v.metin.trim() } } }); bitir('Teşekkürler, ekip onaylayınca görünecek'); },
  ustabasvuru(v) { if (!dolu(v, 'ad', 'Adını yaz.') || !dolu(v, 'is', 'Mesleğini yaz.') || !dolu(v, 'iletisim', 'Sana nasıl ulaşalım?', 6)) return; if (yasakMi(v.is, v.yer)) return hata('is', 'Alkol, tütün ve bahis işletmeleri gençlerle eşleştirilmez.'); Depo.yaz('usta', `u${Date.now()}`, { ad: v.ad.trim(), is: v.is.trim(), yer: v.yer.trim(), iletisim: v.iletisim.trim(), metin: v.metin.trim(), gun: 'Hafta içi, 13.00 ile 16.00', yas: 15, renk: 1 + (Depo.liste('usta').length % 3), gorur: [], cirak: {}, durum: 'aday', t: Date.now() }); bitir('Teşekkürler, ekip seni arayacak'); },
  ustaduzenle(v, id) {
    if (!dolu(v, 'ad', 'Adını yaz.', 2) || !dolu(v, 'is', 'Mesleği yaz.') || !dolu(v, 'yer', 'Yeri yaz.') || !dolu(v, 'metin', 'Kısa bir davet yaz.', 8)) return;
    if (yasakMi(v.is, v.yer)) return hata('is', 'Alkol, tütün ve bahis işletmeleri gençlerle eşleştirilmez.');
    if (!v.kontrol) { $('[data-hata=kontrol]').textContent = 'Gençleri göndermeden önce ustayla görüş, iş yerini gör.'; return; }
    const d = { ad: v.ad.trim(), is: v.is.trim(), yer: v.yer.trim(), gun: v.gun.trim(), yas: sayi(v.yas, 14, 30), metin: v.metin.trim(), gorur: v.gorur.split('\n').map((s) => s.trim()).filter(Boolean), durum: 'yayin' };
    if (id) Depo.yama('usta', id, d); else Depo.yaz('usta', `u${Date.now()}`, { ...d, renk: 1 + (Depo.liste('usta').length % 3), cirak: {}, t: Date.now() }); bitir('Usta listede');
  },
  gunver(v, id) {
    const kid = kidAl(), x = Depo.al('usta', id).cirak[kid];
    if (!v.tarih || v.tarih < simdiki()) return hata('tarih', 'Bugün ya da sonrası için bir gün seç.');
    if (!/^(0?[89]|1[0-8])[.:][0-5]\d$/.test(v.saat.trim())) return hata('saat', 'Gündüz bir saat yaz: 08.00 ile 18.59 arası.');
    if (!dolu(v, 'kim', 'Gençle kimin gideceğini yaz.')) return;
    if (x.kucuk && !v.veli) { $('[data-hata=veli]').textContent = 'Form gelmeden gün verme.'; return; }
    Depo.yama('usta', id, { cirak: { [kid]: { durum: 'onay', tarih: v.tarih, saat: v.saat.trim().replace(':', '.'), kim: v.kim.trim() } } }); bitir('Gün verildi, gence haber gitti');
  }
});
Object.assign(EYLEM, {
  'cirak-geri': (id) => { Depo.yama('usta', id, { cirak: { [ben]: null } }); ciz(true); bildir('Başvurun geri alındı'); },
  'p-cirak': (id, d) => { const no = d.dataset.no, ne = no.split(':')[0], kid = no.slice(ne.length + 1); Depo.yama('usta', id, { cirak: { [kid]: ne === 'bitti' ? { durum: 'bitti' } : ne === 'cumle' ? { ogrOnay: true } : ne === 'cumlesil' ? { ogrendi: null } : null } }); ciz(true); bildir({ bitti: 'Gün tamamlandı', cumle: 'Cümle yayında', cumlesil: 'Cümle silindi' }[ne] || 'Kayıt kaldırıldı'); },
  'p-usta-gizle': (id) => { const g = Depo.al('usta', id).durum === 'yayin'; Depo.yama('usta', id, { durum: g ? 'ara' : 'yayin' }); ciz(true); bildir(g ? 'Listeden çıkarıldı' : 'Yeniden listede'); },
  'p-usta-sil': (id) => { if (!eminMi(id)) return; Depo.sil('usta', id); ciz(true); bildir('Başvuru silindi'); }
});

/* ---------- Puan, bildirim, iş listesi ---------- */
function yapilanPuanlari(k, P, ekle) {
  for (const u of Depo.liste('usta')) if (u.cirak?.[k]?.durum === 'bitti') ekle(u.cirak[k].tarih, `${u.is}: usta günü`, P.cirak, `usta-${u.id}`);
  for (const e of Depo.liste('etkinlik')) if (e.ani?.[k]?.durum === 'onay') ekle(e.tarih, `${e.ad}: anın yayında`, P.ani, `etkinlik-${e.id}`);
}
function yapilanBildirimleri() {
  const l = [];
  for (const u of Depo.liste('usta')) { const x = ciragim(u); if (x?.durum === 'onay') l.push({ k: `cirak:${u.id}:${x.tarih}`, ad: 'Usta günün belli oldu', metin: `${u.is}, ${gunAy(x.tarih)} ${x.saat || ''}`, git: `usta-${u.id}`, ic: 'usta' }); else if (x?.durum === 'bitti' && !x.ogrendi) l.push({ k: `cirak:${u.id}:bitti`, ad: 'Günün nasıldı?', metin: `${u.is}. Ne öğrendiğini yaz`, git: `usta-${u.id}`, ic: 'usta' }); }
  for (const e of Depo.liste('etkinlik')) if (e.ani?.[ben]?.durum === 'onay') l.push({ k: `ani:${e.id}`, ad: 'Anın yayında', metin: e.ad, git: `etkinlik-${e.id}`, ic: 'kalem' });
  return l;
}
function yapilanIsleri() {
  const l = [];
  if (!hesaplar().length) l.push({ sira: 6, ic: 'megafon', ad: 'Sosyal medya hesapları boş', alt: 'Ekleyince ana sayfada görünür', dugme: [['Ekle', 'ac', 'hesap']] });
  for (const u of Depo.liste('usta')) {
    if (u.durum === 'aday') l.push({ sira: 2, ic: 'usta', ad: `${u.ad} usta olmak istiyor`, alt: `${u.is}. ${u.iletisim}`, dugme: [['Görüştük', 'ac', `ustaduzenle-${u.id}`], [ui.sil === u.id ? 'Emin misin? Sil' : 'Sil', 'p-usta-sil', u.id]] });
    for (const [kid, x] of canli(u.cirak)) {
      if (x.durum === 'bekliyor') l.push({ sira: 2, ic: 'usta', ad: `${x.ad}: ${u.is.toLocaleLowerCase('tr')} yanında bir gün`, alt: `${x.kucuk ? '18 yaş altı. ' : ''}${x.neden || ''}`, dugme: [['Gün ver', 'ac', `gunver-${u.id}-${kid}`], ['Geri çevir', 'p-cirak', u.id, `ret:${kid}`]] });
      if (x.durum === 'onay' && gunFark(x.tarih) <= 0) l.push({ sira: 1, ic: 'usta', ad: `${x.ad}, ${u.is.toLocaleLowerCase('tr')}: gün tamamlandı mı?`, alt: gunAyGun(x.tarih), dugme: [['Tamamlandı', 'p-cirak', u.id, `bitti:${kid}`], ['Gelmedi', 'p-cirak', u.id, `ret:${kid}`]] });
      if (x.ogrendi && !x.ogrOnay) l.push({ sira: 3, ic: 'kalem', ad: x.ogrendi, alt: `${x.ad}, ${u.is}`, dugme: [['Yayınla', 'p-cirak', u.id, `cumle:${kid}`], ['Sil', 'p-cirak', u.id, `cumlesil:${kid}`]] });
    }
  }
  for (const e of Depo.liste('etkinlik')) {
    for (const [kid, a] of canli(e.ani)) if (a.durum === 'bekliyor') l.push({ sira: 3, ic: 'kalem', ad: a.metin, alt: `${a.ad}, ${e.ad}`, dugme: [['Yayınla', 'p-ani', e.id, `onay:${kid}`], ['Sil', 'p-ani', e.id, `sil:${kid}`]] });
    if (e.durum === 'yayin' && !e.ornek && gunFark(e.tarih) < 0 && gunFark(e.tarih) > -21 && gelen(e).length && !canli(e.foto).length) l.push({ sira: 4, ic: 'resim', ad: `${e.ad} fotoğrafsız`, alt: 'Taze iken ekle, albümde görünsün', dugme: [['Fotoğraf ekle', 'ac', `foto-etkinlik.${e.id}`]] });
  }
  for (const kol of ['etkinlik', 'is']) for (const x of Depo.liste(kol)) for (const [fid, f] of canli(x.foto)) if (f.kaldir) l.push({ sira: 0, ic: 'resim', ad: 'Fotoğraf kaldırma isteği', alt: `${x.sonuc || x.ad}. Şu an gizli`, dugme: [['Sil', 'foto-sil', `${kol}.${x.id}`, fid], ['Görünsün', 'foto-kalsin', `${kol}.${x.id}`, fid]] });
  return l;
}
