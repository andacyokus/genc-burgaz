/* Genç Burgaz: Keşfet. Pano, kulüpler, yer ayırma, Burgaz pasaportu, sorun takibi, yardım, arkadaşınla gel, sahne listesi. */

/* ---------- Hesaplar ---------- */
const ilanlar = () => Depo.liste('ilan').filter((x) => x.durum === 'yayin' && gunFark(x.son) >= 0).sort((a, b) => a.son.localeCompare(b.son));
const sonGunYazi = (s) => { const n = gunFark(s); return n > 1 ? `${n} gün kaldı` : n === 1 ? 'Son gün yarın' : 'Son gün bugün'; };
const kulupler_ = (d) => Depo.liste('kulup').filter((k) => k.durum === d).sort((a, b) => a.t - b.t);
const duraklar = () => Depo.liste('durak').sort((a, b) => a.t - b.t);
const damgam = (k = ben) => duraklar().filter((d) => d.damga?.[k]);
const SORUN = { yeni: 'Bildirildi', bakildi: 'Ekip baktı', iletildi: 'İletildi', cozuldu: 'Çözüldü' };
const gorenSay = (s) => (s.oy || 0) + canli(s.goren).length;
const kisaGun = (iso) => { const t = isoOku(iso); return `${t.getDate()} ${AYLAR[t.getMonth()].slice(0, 3)}`; };
const KISA_GUN = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const noktali = (s) => (/[.!?]$/.test(s) ? s : `${s}.`);
const sikGun = (n) => { const d = bugun(); d.setDate(d.getDate() + n); return isoYaz(d); };
const rezAc = (k) => { const [g, i] = k.split('_'); return { gun: `${g.slice(0, 4)}-${g.slice(4, 6)}-${g.slice(6)}`, i: +i }; };
const rezlerim = () => Depo.liste('yer').flatMap((y) => canli(y.rez).filter(([k, r]) => r.kid === ben && gunFark(rezAc(k).gun) >= 0).map(([k, r]) => ({ y, k, ...r, ...rezAc(k) })));
const sahneListe = (e) => canli(e.sahne).map(([kid, s]) => ({ kid, ...s })).sort((a, b) => a.t - b.t);
const siradakiler = (e) => sahneListe(e).filter((s) => !s.durum);

function kesfetPuanlari(k, P, ekle) {
  const d = damgam(k);
  for (const x of d) ekle(x.damga[k] === 1 ? '' : x.damga[k], `Damga: ${x.ad}`, P.damga, 'pasaport');
  if (d.length && d.length === duraklar().length) ekle('', 'Burgaz pasaportu tamamlandı', P.pasaport, 'pasaport');
  for (const s of Depo.liste('sorun')) if (s.sahip === k && s.durum === 'cozuldu') ekle(s.adim?.at(-1)?.t, `Bildirdiğin sorun çözüldü: ${s.ad}`, P.sorun, 'sorunlar');
  for (const e of Depo.liste('etkinlik')) if (e.sahne?.[k]?.durum === 'bitti') ekle(e.tarih, `${e.ad}: sahneye çıktın`, P.sahne, `etkinlik-${e.id}`);
}
function kesfetBildirimleri() {
  const l = [];
  for (const x of ilanlar()) if (x.kaydeden?.[ben] && gunFark(x.son) <= 3) l.push({ k: `ilan:${x.id}`, ad: `Kaydettiğin ilan: ${sonGunYazi(x.son).toLocaleLowerCase('tr')}`, metin: x.ad, git: `ilan-${x.id}`, ic: 'pano' });
  for (const r of rezlerim()) if (r.durum === 'onay') l.push({ k: `rez:${r.y.id}:${r.k}`, ad: 'Ayırman onaylandı', metin: `${r.y.ad}, ${gunAy(r.gun)} ${r.y.saat[r.i]}`, git: `yer-${r.y.id}`, ic: 'takvim' });
  for (const s of Depo.liste('sorun')) if ((s.goren?.[ben] || s.sahip === ben) && s.adim?.length) l.push({ k: `sorun:${s.id}:${s.durum}`, ad: `Sorunun yeni durumu: ${SORUN[s.durum]}`, metin: s.ad, git: 'sorunlar', ic: 'lamba' });
  for (const e of Depo.liste('etkinlik')) if (e.sahneAcik && e.sahne?.[ben]) {
    if (e.sahne[ben].durum === 'sahnede') l.push({ k: `sahne:${e.id}:0`, ad: 'Sahne senin!', metin: e.ad, git: `etkinlik-${e.id}`, ic: 'mikrofon' });
    else if (sahneListe(e).some((s) => s.durum) && siradakiler(e)[0]?.kid === ben) l.push({ k: `sahne:${e.id}:1`, ad: 'Sıradaki sensin, sahne arkasına gel', metin: e.ad, git: `etkinlik-${e.id}`, ic: 'mikrofon' });
  }
  for (const k of kulupler_('yayin')) if (k.kuran === ben) l.push({ k: `kulup:${k.id}`, ad: 'Kulübün kuruldu', metin: k.ad, git: `kulup-${k.id}`, ic: 'kisiler' });
  return l;
}

/* ---------- Ortak parçalar ---------- */
const ORNEK_K = '<p class="ince">İlanlar, kulüpler ve ayırmalar örnektir.</p>';
const kBas = (ad, alt, sinif = 'lila-alan') => `<div class="${sinif}"><div class="ic">${ustSatir(['kesfet', 'Keşfet'])}<h1 style="margin:22px 0 8px">${ad}</h1><p style="max-width:54ch">${alt}</p></div></div>`;
const ilanSatir = (x) => { const n = gunFark(x.son); return `<li><a class="ilan" href="#ilan-${x.id}"><span class="son ${n <= 7 ? 'yakin' : ''}"><b>${n}</b>gün</span><span><span class="ne">${esc(x.tur)}${x.kaydeden?.[ben] ? ', kaydettin' : ''}</span><h3>${esc(x.ad)}</h3><span class="ince">${esc(noktali(x.kurum))} ${esc(x.karsilik)}</span></span></a></li>`; };
const panodanBolum = () => { const l = ilanlar().slice(0, 3); return l.length ? `<section class="bolum">${baslik('Son günü yaklaşanlar', 'pano', 'Pano')}<ul class="satirlar">${l.map(ilanSatir).join('')}</ul></section>` : ''; };
const kulupKart = (k) => { const n = canli(k.kisiler).length, b = !!k.kisiler?.[ben], oneri = k.durum === 'oneri'; return `<li class="gorev"><a href="#kulup-${k.id}" style="display:grid;gap:2px"><h3>${esc(k.ad)}</h3><span class="ince">${esc(k.gun)}, ${esc(k.yer)}</span><p class="metin">${esc(k.metin)}</p></a><div class="orta"><div style="display:grid;gap:8px">${ekipCiz(oneri ? Math.max(3, Math.min(6, n)) : Math.min(6, n), Math.min(6, n) - (b ? 1 : 0), b)}<b style="font-weight:600">${oneri ? (n >= 3 ? 'Üç kişi oldu, ekip onayında' : `Kurulması için ${3 - n} kişi daha`) : `${n} üye`}</b></div><button class="katil" data-is="kulup-katil" data-id="${k.id}" aria-pressed="${b}" aria-label="${esc(k.ad)}: ${b ? 'ayrıl' : 'katıl'}">${b ? 'Üyesin' : 'Katıl'}</button></div></li>`; };

/* Arkadaşınla gel */
const arkadasAlani = () => `<div class="arkadas"><label class="gizle"><input type="checkbox" name="arkadas" value="1" ${ui.taslak.arkadas ? 'checked' : ''}>Arkadaşım da geliyor</label><div id="arkadas-alani" ${ui.taslak.arkadas ? '' : 'hidden'}>${alan('arkadasAd', 'Arkadaşının adı', '', 'maxlength="40"')}<label class="gizle"><input type="checkbox" name="arkadasKucuk" value="1" ${ui.taslak.arkadasKucuk ? 'checked' : ''}>18 yaşından küçük</label></div></div>`;
function arkadasBileti(e) {
  const l = katilan(e), i = l.findIndex((k) => k.kid === `${ben}~2`), a = l[i]; if (!a) return '';
  const yed = i >= e.kap;
  return `<article class="ark-bilet"><div><span class="ince">Arkadaşının bileti</span><strong>${esc(a.ad)}</strong><span>${yed ? `${i - e.kap + 1}. yedek` : a.veli === 1 ? 'Veli formu bekliyor' : a.kod}</span><button class="duz" data-is="arkadas-birak" data-id="${e.id}">O gelmiyor</button></div>${yed || a.veli === 1 ? '' : `<div class="qr">${qr(a.kod)}</div>`}</article>`;
}

/* Sahne listesi */
function sahneBolumu(e) {
  if (!e.sahneAcik || gunFark(e.tarih) < 0) return '';
  const l = sahneListe(e), b = e.sahne?.[ben], canliMi = l.some((s) => s.durum);
  return `<section>${baslik('Sahne listesi')}${l.length ? `<ol class="sahne-liste">${l.map((s) => `<li class="${s.durum || ''} ${s.kid === ben ? 'benim' : ''}"><i>${s.durum === 'bitti' ? ikon('tamam', 16, 3) : ''}</i><span><b>${esc(s.ad)}</b><span class="ince">${esc(s.ne)}${s.parca ? `: ${esc(s.parca)}` : ''}</span></span>${s.durum === 'sahnede' ? '<em>Sahnede</em>' : canliMi && siradakiler(e)[0]?.kid === s.kid ? '<em>Sıradaki</em>' : ''}</li>`).join('')}</ol>` : '<p class="ince">Liste boş. İlk adı sen yaz.</p>'}
    ${b ? (b.durum ? '' : `<button class="duz" data-is="sahne-cik" data-id="${e.id}">Sahneden vazgeçtim</button>`) : `<button class="dugme ikinci" style="margin-top:12px" data-is="ac" data-id="sahne-${e.id}">${ikon('mikrofon', 21)}Sahneye çıkacağım</button>`}</section>`;
}
const IHTIYAC = ['Vokal mikrofonu', 'Gitar girişi', 'Enstrüman mikrofonu', 'Telefondan altlık', 'Klavye girişi', 'Sandalye'];

/* ---------- Sayfalar ---------- */
Object.assign(SAYFALAR, {
  kesfet() {
    const d = damgam().length, n = ilanlar().length, g = gorevler().reduce((t, x) => t + Math.max(0, x.kisi - ekipte(x)), 0);
    const kart = (git_, ciz_, ad, alt, sinif = '') => `<a class="k-kart ${sinif}" href="#${git_}">${gorsel(ciz_)}<span><b>${ad}</b><span>${alt}</span></span></a>`;
    return `<div class="ic alan">${ustSatir()}<h1 style="margin:22px 0 18px">Keşfet</h1><div class="k-izgara">
        ${kart('pano', 'k_pano', 'Pano', `${n} staj, iş, burs ve kurs`, 'genis')}
        ${kart('ustalar', 'k_usta', 'Usta-çırak', 'Bir mesleği bir gün yanında gör')}
        ${kart('pasaport', 'k_pasaport', 'Burgaz pasaportu', d ? `${d} damgan var` : 'Kenti gez, damga topla')}
        ${kart('kulupler', 'k_kulup', 'Kulüpler', `${kulupler_('yayin').length} kulüp açık`)}
        ${kart('yerler', 'k_yer', 'Yer ayır', 'Prova odası, tezgâh, ses')}
        ${kart('gonullu', 'k_gonullu', 'Gönüllü ol', g ? `${g} kişi aranıyor` : 'Ekipler tamam')}
        ${kart('sorunlar', 'k_sorun', 'Sorun bildir', 'Çözülene kadar izle')}
        ${kart('yaptik', 'k_yaptik', 'Biz yaptık', `Gençlerin bitirdiği ${yapilanlar().length} gerçek iş`, 'genis')}
        ${kart('takvim', 'k_takvim', 'Takvim', 'Etkinlikler, bayramlar, sınavlar', 'genis')}</div>
      <a class="yardim-serit" href="#yardim">${ikon('telefon', 26)}<span><b>Yardıma ihtiyacın mı var?</b><span>Ücretsiz ve resmî destek hatları</span></span>${ikon('ileri', 20)}</a></div>`;
  },

  pano() {
    const f = ui.pano || 'Tümü', l = ilanlar().filter((x) => f === 'Tümü' || (f === 'Kaydettiklerim' ? x.kaydeden?.[ben] : x.tur === f));
    return `${kBas('Pano', 'Staj, iş, burs ve kurslar tek yerde. Son günü yakın olan en üstte.')}<div class="ic"><div class="cipler" role="group" aria-label="İlan türü" style="margin-top:18px">${['Tümü', 'Staj', 'İş', 'Burs', 'Kurs', 'Kaydettiklerim'].map((x) => `<button class="cip" data-is="pano-tur" data-id="${x}" aria-pressed="${x === f}">${x}</button>`).join('')}</div>
      <ul class="satirlar cift" style="margin-top:16px">${l.map(ilanSatir).join('')}</ul>${l.length ? '' : `<div class="bos">${f === 'Kaydettiklerim' ? 'Beğendiğin ilanı kaydet, son günü yaklaşınca haber verelim.' : 'Bu türde açık ilan yok.'}<button class="duz" data-is="pano-tur" data-id="Tümü">Bütün ilanları göster</button></div>`}
      <div class="yanit"><h2>Güvenle başvur</h2><p>Gerçek bir ilan başvuru için para, kart bilgisi ya da kimlik fotoğrafı istemez. Bu panoda 15 yaşından küçükler için iş ilanı yayınlanmaz.</p></div><div style="margin-top:14px">${ORNEK_K}</div></div>`;
  },

  ilan(id) {
    const x = Depo.al('ilan', id); if (!x || x.durum !== 'yayin') return yok('pano', 'Pano', 'Bu ilan yayında değil');
    const k = !!x.kaydeden?.[ben], g = x.son.replace(/-/g, ''), ert = gunEkle(x.son, 1).replace(/-/g, '');
    const link = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Son gün: ${x.ad}`)}&dates=${g}/${ert}`;
    return `<div class="lila-alan"><div class="ic">${ustSatir(['pano', 'Pano'])}<span class="etiket" style="margin-top:20px;padding-left:11px">${esc(x.tur)}</span><h1 style="margin:10px 0 6px">${esc(x.ad)}</h1><p>${esc(x.kurum)}, ${esc(x.yer)}</p></div></div>
      <div class="ic ikili"><section class="bolum"><p class="metin" style="font-size:1.08rem;margin-bottom:18px">${esc(x.metin)}</p><ul class="kunye"><li><span>${ikon('takvim')}</span><span><b>Son gün ${gunAyGun(x.son)}</b><span class="ince">${sonGunYazi(x.son)}</span></span></li><li><span>${ikon('hediye')}</span><span><b>${esc(x.karsilik)}</b><span class="ince">Karşılığı</span></span></li><li><span>${ikon('profil')}</span><span><b>${x.yas} yaş ve üstü</b><span class="ince">Yaş sınırı</span></span></li></ul></section>
      <section class="bolum">${x.sart?.length ? `${baslik('Aranan')}<ul class="kurallar" style="margin-bottom:26px">${x.sart.map((s) => `<li>${ikon('tamam', 20, 2.6)}<span>${esc(s)}</span></li>`).join('')}</ul>` : ''}${baslik('Nasıl başvurulur?')}<p class="metin">${esc(x.nasil)}</p>
        <div class="p-eylem" style="margin-top:22px"><button class="dugme" data-is="ilan-kaydet" data-id="${id}" aria-pressed="${k}">${ikon(k ? 'tamam' : 'yildiz', 20)}${k ? 'Kaydettin' : 'Kaydet ve hatırlat'}</button><a class="dugme ikinci" href="${esc(link)}" target="_blank" rel="noopener">${ikon('takvim', 20)}Takvime ekle</a></div>
        <button class="duz" style="margin-top:14px" data-is="ilan-sikayet" data-id="${id}" ${x.sikayet?.[ben] ? 'disabled' : ''}>${x.sikayet?.[ben] ? 'Ekibe bildirdin' : 'Bu ilanda bir sorun var'}</button></section></div>`;
  },

  kulupler() {
    const o = kulupler_('oneri');
    return `${kBas('Kulüpler', 'Aynı şeyi seven üç kişi bir kulüp eder. Buluşmalar yalnızca herkese açık yerlerde yapılır.')}<div class="ic"><ul class="satirlar cift" style="margin-top:20px">${kulupler_('yayin').map(kulupKart).join('')}</ul>${kulupler_('yayin').length ? '' : '<div class="bos">Henüz kulüp yok. İlkini sen öner.</div>'}
      ${o.length ? `<section class="bolum">${baslik('Kurulmayı bekleyenler')}<ul class="satirlar cift">${o.map(kulupKart).join('')}</ul></section>` : ''}<button class="dugme genis" style="margin-top:26px" data-is="ac" data-id="kulup">${ikon('arti', 21)}Kulüp öner</button></div>`;
  },

  kulup(id) {
    const k = Depo.al('kulup', id); if (!k) return yok('kulupler', 'Kulüpler', 'Bu kulüp artık yok');
    const b = !!k.kisiler?.[ben], g = canli(k.gelen).length, ge = !!k.gelen?.[ben], u = canli(k.kisiler);
    return `<div class="siluet alan"><div class="ic">${ustSatir(['kulupler', 'Kulüpler'])}<h1 style="margin:22px 0 8px">${esc(k.ad)}</h1><p>${esc(k.metin)}</p><div class="kulup-kisi" style="--ekip:var(--koyu-alt);--ben:var(--canli)">${ekipCiz(Math.max(k.durum === 'oneri' ? 3 : 1, u.length), u.length - (b ? 1 : 0), b, 30)}</div><div class="secili" style="padding-top:14px"><p>${u.length} üye. ${esc(k.gun)}, ${esc(k.yer)}</p><button class="oy" data-is="kulup-katil" data-id="${id}" aria-pressed="${b}">${b ? 'Üyesin' : 'Katıl'}</button></div></div></div>
      <div class="ic">${k.bulusma && gunFark(k.bulusma.t) >= 0 ? `<div class="yanit"><h2>${gunAyGun(k.bulusma.t)}</h2><p>${esc(k.bulusma.ne)}</p><p class="ince">${g} kişi geliyor${ge ? ', biri sensin' : ''}</p>${b ? `<button class="dugme" data-is="kulup-gel" data-id="${id}" aria-pressed="${ge}">${ge ? 'Geliyorsun' : 'Bu hafta geliyorum'}</button>` : '<p class="ince">Gelmek için önce kulübe katıl.</p>'}</div>` : k.durum === 'oneri' ? '<div class="yanit"><h2>Henüz kurulmadı</h2><p>Üç kişi olunca ekip yer ve gün ayarlayıp kulübü açacak.</p></div>' : ''}</div>`;
  },

  yerler() {
    const r = rezlerim();
    return `${kBas('Yer ayır', 'Prova yapacak oda, çalışacak tezgâh, etkinliğine ses sistemi. Hepsi ücretsiz.')}<div class="ic">${r.length ? `<section class="bolum">${baslik('Ayırdıkların')}<ul class="satirlar">${r.map((x) => `<li class="satir-link"><span><b>${esc(x.y.ad)}</b><span class="ince">${gunAyGun(x.gun)}, ${esc(x.y.saat[x.i])}. ${x.durum === 'onay' ? 'Onaylandı' : 'Onay bekliyor'}</span></span><button class="duz" data-is="rez-iptal" data-id="${x.y.id}" data-no="${x.k}">Vazgeç</button></li>`).join('')}</ul></section>` : ''}
      <ul class="hediyeler yerler" style="margin-top:24px">${Depo.liste('yer').sort((a, b) => a.t - b.t).map((y) => `<li><a class="hediye" href="#yer-${y.id}">${gorsel(y.cizim)}<span class="yazi" style="padding-top:14px"><b>${esc(y.ad)}</b><span class="ince">${esc(y.metin)}</span></span></a></li>`).join('')}</ul>${Depo.liste('yer').length ? '' : '<div class="bos">Ayrılabilecek bir yer henüz eklenmedi.</div>'}</div>`;
  },

  yer(id) {
    const y = Depo.al('yer', id); if (!y) return yok('yerler', 'Yer ayır', 'Bu yer artık yok');
    const s = ui.rezGun || 1, iso = sikGun(s), k = iso.replace(/-/g, '');
    return `<div class="lila-alan"><div class="ic">${ustSatir(['yerler', 'Yer ayır'])}<div class="cekilis-bas">${gorsel(y.cizim)}<div><h1>${esc(y.ad)}</h1><p>${esc(y.metin)}</p></div></div></div></div>
      <div class="ic"><h2 style="margin:24px 0 12px">Ne zaman?</h2><div class="cipler gunler" role="group" aria-label="Gün">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => { const t = isoOku(sikGun(n)); return `<button class="gun-cip" data-is="rez-gun" data-id="${n}" aria-pressed="${n === s}"><span>${KISA_GUN[t.getDay()]}</span><b>${t.getDate()}</b></button>`; }).join('')}</div>
      <div class="saatler">${y.saat.map((x, i) => { const r = y.rez?.[`${k}_${i}`]; return `<button data-is="ac" data-id="ayir-${id}-${k}_${i}" ${r ? 'disabled' : ''} class="${r?.kid === ben ? 'benim' : ''}"><b>${esc(x)}</b><span>${r ? (r.kid === ben ? (r.durum === 'onay' ? 'Senin' : 'Onay bekliyor') : 'Dolu') : 'Boş'}</span></button>`; }).join('')}</div>
      <div class="yanit"><h2>Kural</h2><p>${esc(y.kural)}</p></div></div>`;
  },

  pasaport() {
    const l = duraklar(), d = damgam(), P = puanKural();
    return `<div class="siluet alan"><div class="ic">${ustSatir(['kesfet', 'Keşfet'])}<h1 style="margin:22px 0 8px">Burgaz pasaportu</h1><p style="max-width:52ch">Durağa git, levhadaki kareyi okut, damganı al. Her damga ${P.damga} puan, altısı birden ${P.pasaport} puan daha.</p><p class="pas-sayi"><b>${d.length}</b> / ${l.length} damga</p></div></div>
      <div class="ic"><ul class="damgalar">${l.map((x, i) => { const v = x.damga?.[ben]; return `<li><button data-is="ac" data-id="durak-${x.id}" class="${ui.yeniDamga === x.id ? 'yeni' : ''}" style="--don:${[-7, 5, -3, 8, -5, 4][i % 6]}deg">${damgaCiz(x.id, !!v)}<b>${esc(x.ad)}</b><span class="ince">${v ? (v === 1 ? 'Alındı' : gunAy(v)) : 'Seni bekliyor'}</span></button></li>`; }).join('')}</ul>${l.length && d.length === l.length ? '<div class="yanit"><h2>Pasaportun tamam</h2><p>Kentin altı durağını da gördün. Yeni rota için fikrini yaz.</p></div>' : ''}<p class="ince dipnot">Durak bilgileri TDV İslâm Ansiklopedisi ve GoTürkiye sayfalarından derlendi. Levhalar henüz yerleştirilmedi.</p></div>`;
  },

  sorunlar() {
    const l = Depo.liste('sorun').filter((s) => !s.gizli).sort((a, b) => (a.durum === 'cozuldu') - (b.durum === 'cozuldu') || gorenSay(b) - gorenSay(a)), y = Object.keys(SORUN);
    return `${kBas('Sorun bildir', 'Aksayan bir şey gördüysen yaz. Ekip bakar, ilgili birime iletir, buradan izlersin.')}<div class="ic"><button class="dugme genis" style="margin-top:22px" data-is="ac" data-id="sorun">${ikon('kalem', 21)}Sorun bildir</button><p class="ince" style="margin-top:10px">Can güvenliği varsa bekleme, 112’yi ara.</p>
      <ul class="satirlar cift" style="margin-top:22px">${l.map((s) => { const n = y.indexOf(s.durum), g = !!s.goren?.[ben], a = s.adim?.at(-1); return `<li class="gorev"><div style="display:grid;gap:2px"><h3>${esc(s.ad)}</h3><span class="ince">${esc(s.yer)}, ${esc(s.tur)}${s.kaynak ? ', raporda da var' : ''}</span></div><ol class="mini-yol" aria-label="Durum: ${SORUN[s.durum]}">${y.map((x, i) => `<li class="${i <= n ? 'gecti' : ''} ${i === n ? 'simdi' : ''}">${SORUN[x]}</li>`).join('')}</ol>${a ? `<p class="metin"><b>${kisaGun(a.t)}:</b> ${esc(a.metin)}</p>` : ''}${s.durum === 'cozuldu' ? '' : `<button class="katiliyorum" style="justify-self:start" data-is="sorun-gor" data-id="${s.id}" aria-pressed="${g}">${g ? 'Sen de gördün' : 'Ben de gördüm'} <b>${gorenSay(s)}</b></button>`}</li>`; }).join('')}</ul><div style="margin-top:18px"><p class="ince">Sayılar ve gelişmeler örnektir. Genç Burgaz resmî şikâyet kanalı değildir.</p></div></div>`;
  },

  yardim() {
    const h = [['112', 'Acil durum', 'Sağlık, polis, itfaiye, jandarma. Tek numara.'], ['183', 'Şiddetle Mücadele Hattı', 'Şiddet, ihmal ya da istismar. 7 gün 24 saat, ücretsiz. Aile ve Sosyal Hizmetler Bakanlığı.'], ['115', 'YEDAM', 'Madde, alkol, tütün, kumar ve teknoloji bağımlılığında danışma. 08.30 ile 00.00 arası, ücretsiz. Yeşilay.'], ['191', 'Uyuşturucuyla Mücadele Hattı', 'Danışma ve destek. 7 gün 24 saat, ücretsiz. Sağlık Bakanlığı.']];
    return `${kBas('Yalnız değilsin', 'Konuşmak zor gelebilir. Bu numaralarda işi dinlemek olan insanlar var.', 'canli-alan yardim')}<div class="ic"><ul class="satirlar hatlar" style="margin-top:14px">${h.map(([n, ad, y]) => `<li><a href="tel:${n}"><strong>${n}</strong><span><b>${ad}</b><span class="ince">${y}</span></span></a></li>`).join('')}</ul>
      <div class="yanit"><h2>Bir yetişkine söylemek istersen</h2><p>Okulundaki rehber öğretmen ya da güvendiğin bir yakının iyi bir başlangıç. Nereden başlayacağını bilmiyorsan “Sana bir şey anlatmak istiyorum” demen yeter.</p></div><p class="ince dipnot">Genç Burgaz bir acil durum ya da danışma hizmeti değildir. Hatlar Aralık 2026’da kontrol edildi.</p></div>`;
  }
});

/* ---------- Pencereler ---------- */
Object.assign(PENCERELER, {
  kulup: () => `${pencereBas('Kulüp öner', 'Üç kişi olunca ekip yer ve gün ayarlar')}${alan('ad', 'Kulübün adı', '', 'maxlength="40"')}${metinAlan('metin', 'Ne yapacaksınız?', '', 'maxlength="140"')}<div class="uc iki-uc">${alan('gun', 'Sana uyan gün ve saat', '', 'maxlength="30" placeholder="Perşembe 18.00"')}${alan('yer', 'Aklındaki yer', '', 'maxlength="40"', 'Herkese açık bir yer olmalı.')}</div><button class="dugme genis">Kulübü öner</button>`,
  ayir(id, k) { const y = Depo.al('yer', id), { gun, i } = rezAc(k); return `${pencereBas(esc(y.ad), `${gunAyGun(gun)}, ${esc(y.saat[i])}`)}${alan('ne', 'Ne için?', '', 'maxlength="60" placeholder="Örneğin: grup provası"')}<p class="ince">${esc(y.kural)}</p><button class="dugme genis">Ayır</button>`; },
  durak(id) {
    const d = Depo.al('durak', id), v = d.damga?.[ben];
    return `${pencereBas(esc(d.ad), v ? 'Damgan alındı' : '')}<div class="durak-ust">${damgaCiz(id, !!v)}<div><p>${esc(d.metin)}</p><p><b>${esc(d.soru)}</b></p></div></div>${v ? '<button class="dugme genis">Kapat</button>' : `<label class="dugme ikinci genis" style="cursor:pointer">${ikon('kamera', 21)}Levhadaki kareyi çek<input type="file" id="foto-durak" data-durak="${id}" class="gizli" accept="image/*" capture="environment"></label>${alan('kod', 'ya da levhadaki dört rakam', '', 'inputmode="numeric" maxlength="7" autocomplete="off"')}<button class="dugme genis">Damgamı al</button><p class="ince">Levhalar henüz yok. Denemek için kod: ${esc(d.kod.slice(3))}</p>`}`;
  },
  sorun: () => `${pencereBas('Sorun bildir')}${alan('ad', 'Ne aksıyor?', '', 'maxlength="60" placeholder="Örneğin: Sokak lambası yanmıyor"')}${alan('yer', 'Nerede?', '', 'maxlength="60"', 'Cadde, park ya da bilinen bir yer yaz. Ev adresi yazma.')}${secimAlan('tur', 'Tür', ['Aydınlatma', 'Ulaşım', 'Mekân', 'Temizlik', 'Erişim', 'Diğer'].map((x) => [x, x]), 'Aydınlatma')}<button class="dugme genis">Bildir</button>`,
  sahne(id) { return `${pencereBas('Sahneye çıkacağım', esc(etk(id).ad))}${alan('ad', 'Sahne adın', D.ad, 'maxlength="40"')}${secimAlan('ne', 'Ne yapacaksın?', ['Şarkı', 'Şiir', 'Hikâye', 'Enstrüman', 'Stand-up'].map((x) => [x, x]), 'Şarkı')}${alan('parca', 'Kısaca anlat (isteğe bağlı)', '', 'maxlength="60" placeholder="Parça adı ya da süre"')}<fieldset><legend>Neye ihtiyacın var?</legend><div class="secim">${IHTIYAC.map((x) => kutucuk('ihtiyac', x, x, x === 'Vokal mikrofonu')).join('')}</div></fieldset><button class="dugme genis">Listeye yaz</button><p class="ince">Sahne adın listede herkese görünür. Ses ekibi ihtiyacına göre sahneyi hazırlar.</p>`; },
  /* panel */
  ilan(id) {
    const x = id ? Depo.al('ilan', id) : { tur: 'Kurs', yas: 15, son: gunEkle(isoYaz(new Date()), 21), durum: 'yayin' };
    return `${pencereBas(id ? 'İlanı düzenle' : 'İlan ekle')}${secimAlan('tur', 'Tür', ['Staj', 'İş', 'Burs', 'Kurs'].map((t) => [t, t]), x.tur)}${alan('ad', 'Başlık', x.ad, 'maxlength="60"')}<div class="uc iki-uc">${alan('kurum', 'Kim veriyor?', x.kurum, 'maxlength="50"')}${alan('yer', 'Yer', x.yer, 'maxlength="40"')}</div><div class="uc iki-uc">${alan('son', 'Son gün', x.son, 'type="date"')}${alan('yas', 'En az yaş', x.yas, 'type="number" min="10" max="35"', '18 yaş altı için ağır, tehlikeli ya da gece işi olmaz.')}</div>${alan('karsilik', 'Karşılığı ne?', x.karsilik, 'maxlength="60"', 'Ücretsiz çalışma varsa açıkça yaz.')}${metinAlan('metin', 'Kısa anlatım', x.metin, 'maxlength="240"')}${metinAlan('sart', 'Aranan', (x.sart || []).join('\n'), '', 'Her satıra bir koşul.')}${metinAlan('nasil', 'Nasıl başvurulur?', x.nasil, 'maxlength="240"')}<div class="secim">${kutucuk('kontrol', '1', 'Kurumla konuştum, ilan gerçek', !!id)}</div><span class="hata" data-hata="kontrol"></span><button class="dugme genis">${id ? 'Değişiklikleri kaydet' : 'İlanı yayınla'}</button>`;
  },
  sorunyonet(id) { const s = Depo.al('sorun', id); return `${pencereBas('Sorunu yönet', `${esc(s.ad)}, ${esc(s.yer)}`)}${secimAlan('durum', 'Durum', Object.entries(SORUN), s.durum)}${metinAlan('metin', 'Gelişme', '', 'maxlength="160" placeholder="Örneğin: Fen işlerine yazılı iletildi"', 'Bildiren ve “ben de gördüm” diyen herkes görür.')}<div class="secim">${kutucuk('gizli', '1', 'Listeden gizle', s.gizli)}</div><button class="dugme genis">Kaydet</button>`; },
  bulusma(id) { const k = Depo.al('kulup', id), b = k.bulusma || {}; return `${pencereBas('Sıradaki buluşma', esc(k.ad))}${alan('t', 'Tarih', b.t || gunEkle(isoYaz(new Date()), 7), 'type="date"')}${alan('ne', 'Ne yapılacak?', '', 'maxlength="80"')}<button class="dugme genis">Buluşmayı duyur</button>`; }
});
for (const k of ['ilan']) PENCERELER[k].genis = true;
Object.assign(GONDER, {
  kulup(v) { if (!dolu(v, 'ad', 'Kulübe bir ad ver.') || !dolu(v, 'metin', 'Ne yapacağınızı yaz.', 8)) return; const id = `k${Date.now()}`; Depo.yaz('kulup', id, { ad: v.ad.trim(), metin: v.metin.trim(), gun: v.gun.trim() || 'Gün belirlenecek', yer: v.yer.trim() || 'Yer belirlenecek', durum: 'oneri', kuran: ben, kisiler: { [ben]: { ad: kisaAd(D.ad) } }, gelen: {}, t: Date.now() }); pencereKapat(); git(`kulup-${id}`); bildir('Önerin yayında, iki kişi daha bul'); },
  ayir(v, id, k) {
    if (!dolu(v, 'ne', 'Ne için kullanacağını yaz.')) return;
    if (Depo.al('yer', id).rez?.[k]) { pencereKapat(); ciz(true); return bildir('Bu saat az önce doldu'); }
    if (rezlerim().filter((r) => r.y.id === id).length >= 2) return hata('ne', 'Aynı yer için en fazla iki ayırman olabilir.');
    Depo.yama('yer', id, { rez: { [k]: { kid: ben, ad: kisaAd(D.ad), ne: v.ne.trim(), durum: 'bekliyor' } } }); pencereKapat(); ciz(true); bildir('Ayırdın, ekip onaylayınca haber gelecek');
  },
  durak(v, id) { if (Depo.al('durak', id).damga?.[ben]) return pencereKapat(); damgaVur(id, v.kod); },
  sorun(v) { if (!dolu(v, 'ad', 'Ne aksadığını yaz.', 5) || !dolu(v, 'yer', 'Nerede olduğunu yaz.')) return; Depo.yaz('sorun', `s${Date.now()}`, { ad: v.ad.trim(), yer: v.yer.trim(), tur: v.tur, oy: 0, goren: { [ben]: 1 }, durum: 'yeni', sahip: ben, adim: [], t: Date.now() }); pencereKapat(); ciz(true); bildir('Bildirimin ekibe ulaştı'); },
  sahne(v, id, _, f) { const a = adGecerli(v); if (!a) return; Depo.yama('etkinlik', id, { sahne: { [ben]: { ad: a, ne: v.ne, parca: v.parca.trim(), ihtiyac: f.getAll('ihtiyac'), t: Date.now(), durum: null } } }); pencereKapat(); ciz(true); bildir('Sahne listesindesin'); },
  ilan(v, id) {
    if (!dolu(v, 'ad', 'Başlık yaz.') || !dolu(v, 'kurum', 'Kimin verdiğini yaz.') || !dolu(v, 'karsilik', 'Karşılığını yaz; genç ne alacağını bilsin.') || !dolu(v, 'nasil', 'Nasıl başvurulacağını yaz.', 5)) return;
    if (v.tur === 'İş' && +v.yas < 15) return hata('yas', 'Bu panoda 15 yaşından küçükler için iş ilanı yayınlanmaz.');
    if (yasakMi(v.ad, v.kurum)) return hata('kurum', 'Alkol, tütün ve bahisle ilgili ilan yayınlanamaz.');
    if (!v.kontrol) { $('[data-hata=kontrol]').textContent = 'Yayınlamadan önce kurumla konuşup ilanı doğrula.'; return; }
    const d = { ...Object.fromEntries(['tur', 'ad', 'kurum', 'yer', 'son', 'karsilik', 'metin', 'nasil'].map((k) => [k, v[k].trim()])), yas: sayi(v.yas, 10, 35), sart: v.sart.split('\n').map((s) => s.trim()).filter(Boolean), durum: 'yayin' };
    if (id) Depo.yama('ilan', id, { ...d, sikayet: null }); else Depo.yaz('ilan', `i${Date.now()}`, { ...d, kaydeden: {}, t: Date.now() }); bitir('İlan yayında');
  },
  sorunyonet(v, id) { const s = Depo.al('sorun', id), m = v.metin.trim(); if (v.durum !== s.durum && m.length < 5) return hata('metin', 'Durumu değiştirirken ne olduğunu yaz.'); Depo.yama('sorun', id, { durum: v.durum, bakildi: true, gizli: v.gizli ? true : null, ...(m ? { adim: [...(s.adim || []), { t: isoYaz(new Date()), metin: m }] } : {}) }); bitir('Sorun güncellendi'); },
  bulusma(v, id) { if (!dolu(v, 'ne', 'Ne yapılacağını yaz.')) return; Depo.yama('kulup', id, { bulusma: { t: v.t, ne: v.ne.trim() }, gelen: Object.fromEntries(canli(Depo.al('kulup', id).gelen).map(([k]) => [k, null])) }); bitir('Buluşma duyuruldu'); }
});

function damgaVur(id, ham) {
  const d = Depo.al('durak', id);
  if (`DR-${String(ham).replace(/\D/g, '').slice(-4)}` !== d.kod) return hata('kod', 'Bu kod bu durağa ait değil. Levhadaki dört rakama bak.');
  Depo.yama('durak', id, { damga: { [ben]: isoYaz(new Date()) } }); ui.yeniDamga = id; pencereKapat(); ciz(true); ui.yeniDamga = null; bildir(`${d.ad} damgası pasaportunda`); puanTazele();
}
document.addEventListener('change', async (o) => { if (o.target.id !== 'foto-durak' || !o.target.files[0]) return; const id = o.target.dataset.durak, kod = await karedenOku(o.target.files[0]); if (/^DR-\d{4}$/.test(kod)) damgaVur(id, kod); else hata('kod', 'Kare okunamadı. Yakından çek ya da rakamları yaz.'); });

const cevir = (kol, id, alan_, v) => { const x = Depo.al(kol, id), var_ = !!x[alan_]?.[ben]; Depo.yama(kol, id, { [alan_]: { [ben]: var_ ? null : v } }); ciz(true); return !var_; };
Object.assign(EYLEM, {
  'pano-tur': (id) => { ui.pano = id; ciz(true); },
  'ilan-kaydet': (id) => bildir(cevir('ilan', id, 'kaydeden', 1) ? 'Kaydedildi, son üç günde hatırlatacağız' : 'Kayıttan çıkarıldı'),
  'ilan-sikayet': (id) => { cevir('ilan', id, 'sikayet', 1); bildir('Teşekkürler, ekip bakacak'); },
  'kulup-katil': (id) => { const v = cevir('kulup', id, 'kisiler', { ad: kisaAd(D.ad) }); if (!v) Depo.yama('kulup', id, { gelen: { [ben]: null } }); ciz(true); bildir(v ? 'Kulübe katıldın' : 'Kulüpten ayrıldın'); },
  'kulup-gel': (id) => bildir(cevir('kulup', id, 'gelen', 1) ? 'Seni bekliyorlar' : 'Bu hafta yoksun, not aldık'),
  'rez-gun': (id) => { ui.rezGun = +id; ciz(true); },
  'rez-iptal': (id, d) => { Depo.yama('yer', id, { rez: { [d.dataset.no]: null } }); ciz(true); bildir('Ayırma iptal edildi'); },
  'sorun-gor': (id) => cevir('sorun', id, 'goren', 1),
  'arkadas-birak': (id) => { Depo.yama('etkinlik', id, { kisiler: { [`${ben}~2`]: null } }); ciz(true); bildir('Arkadaşının yeri bırakıldı'); },
  'sahne-cik': (id) => { Depo.yama('etkinlik', id, { sahne: { [ben]: null } }); ciz(true); bildir('Listeden çıktın'); },
  /* panel */
  'p-rez': (id, d) => { Depo.yama('yer', id, { rez: { [d.dataset.no]: { durum: 'onay' } } }); ciz(true); bildir('Ayırma onaylandı'); },
  'p-rez-ret': (id, d) => { Depo.yama('yer', id, { rez: { [d.dataset.no]: null } }); ciz(true); bildir('Ayırma geri çevrildi'); },
  'p-kulup-ac': (id) => { Depo.yama('kulup', id, { durum: 'yayin' }); ciz(true); bildir('Kulüp açıldı'); },
  'p-ilan-kaldir': (id) => { if (!eminMi(id)) return; Depo.yama('ilan', id, { durum: 'kapali' }); ciz(true); bildir('İlan kaldırıldı'); },
  'p-sahne': (id, d) => {
    const l = sahneListe(etk(id)), s = {}, simdi = l.find((x) => x.durum === 'sahnede'), sonraki = l.find((x) => !x.durum);
    if (d.dataset.no === 'ileri') { if (simdi) s[simdi.kid] = { durum: 'bitti' }; if (sonraki) s[sonraki.kid] = { durum: 'sahnede' }; }
    else if (d.dataset.no.startsWith('sona:')) s[d.dataset.no.slice(5)] = { t: Date.now() };
    else s[d.dataset.no.slice(4)] = null;
    Depo.yama('etkinlik', id, { sahne: s }); ciz(true);
  }
});

/* ---------- Panel ---------- */
function kesfetIsleri() {
  const l = [];
  for (const y of Depo.liste('yer')) for (const [k, r] of canli(y.rez)) { const { gun, i } = rezAc(k); if (r.durum === 'bekliyor' && gunFark(gun) >= 0) l.push({ sira: gunFark(gun), ic: 'takvim', ad: `${y.ad}: ${r.ne}`, alt: `${r.ad}, ${gunAyGun(gun)}, ${y.saat[i]}`, dugme: [['Onayla', 'p-rez', y.id, k], ['Geri çevir', 'p-rez-ret', y.id, k]] }); }
  for (const k of kulupler_('oneri')) if (canli(k.kisiler).length >= 3) l.push({ sira: 4, ic: 'kisiler', ad: `${k.ad} kurulmaya hazır`, alt: `${canli(k.kisiler).length} kişi. ${k.gun}, ${k.yer}`, dugme: [['Kulübü aç', 'p-kulup-ac', k.id]] });
  for (const s of Depo.liste('sorun')) if (s.durum === 'yeni' && !s.gizli) l.push({ sira: 2, ic: 'lamba', ad: s.ad, alt: `${s.yer}. ${gorenSay(s)} kişi gördü`, dugme: [['İncele', 'ac', `sorunyonet-${s.id}`]] });
  for (const x of Depo.liste('ilan')) if (x.durum === 'yayin' && canli(x.sikayet).length) l.push({ sira: 0, ic: 'pano', ad: `İlanda sorun bildirildi: ${x.ad}`, alt: `${canli(x.sikayet).length} bildirim. ${x.kurum}`, dugme: [['İncele', 'ac', `ilan-${x.id}`], ['Kaldır', 'p-ilan-kaldir', x.id]] });
  return l;
}
Object.assign(PANEL, {
  sahne(id) {
    const e = etk(id); if (!e) return pBas('Etkinlik bulunamadı', '', 'panel-etkinlikler');
    const l = sahneListe(e), s = l.find((x) => x.durum === 'sahnede'), r = l.filter((x) => !x.durum), cip = (x) => `<span class="ihtiyac">${(x.ihtiyac || []).map((i) => `<i>${esc(i)}</i>`).join('') || '<i>Ek ihtiyaç yok</i>'}</span>`;
    return `${pBas(`${esc(e.ad)}: sahne`, '', `panel-etkinlik-${id}`)}<div class="akis-sahne"><section class="simdi"><p>${s ? 'Şimdi sahnede' : r.length ? 'Sahne boş' : 'Liste tamamlandı'}</p><h2>${s ? esc(s.ad) : '&nbsp;'}</h2>${s ? `<p>${esc(s.ne)}${s.parca ? `: ${esc(s.parca)}` : ''}</p>${cip(s)}` : ''}</section>
      <section class="sonra"><p>Sıradaki için hazırla</p>${r[0] ? `<h2>${esc(r[0].ad)}</h2><p>${esc(r[0].ne)}${r[0].parca ? `: ${esc(r[0].parca)}` : ''}</p>${cip(r[0])}` : '<h2>Kimse yok</h2>'}</section></div>
      <div class="p-eylem">${s || r.length ? `<button class="dugme" data-is="p-sahne" data-id="${id}" data-no="ileri">${ikon('ileri', 20)}${r.length ? (s ? 'Bitti, sıradakini al' : 'İlk ismi sahneye al') : 'Son isim de bitti'}</button>` : ''}</div>
      <h2 class="bas" style="margin-top:30px">Sıra</h2>${r.length ? `<ul class="kisi-liste">${r.map((x, i) => `<li><span><b>${i + 1}. ${esc(x.ad)}</b><span class="ince">${esc(x.ne)}. ${(x.ihtiyac || []).map(esc).join(', ')}</span></span><div>${kucuk('Sona al', 'p-sahne', id, `sona:${x.kid}`)}${kucuk('Çıkar', 'p-sahne', id, `sil:${x.kid}`)}</div></li>`).join('')}</ul>` : '<p class="ince">Bekleyen yok.</p>'}
      <p class="ince" style="margin-top:16px">Toplam ihtiyaç: ${Object.entries(l.flatMap((x) => x.ihtiyac || []).reduce((t, i) => ({ ...t, [i]: (t[i] || 0) + 1 }), {})).map(([i, n]) => `${esc(i)} ${n}`).join(', ') || 'yok'}.</p>`;
  }
});
