/* Genç Burgaz: puan, seviye, genç kart, hediye, esnaf indirimi, çekiliş ve destekçiler.
   Kurallar:
   - Puan kayıtlardan hesaplanır, elle yazılmaz. Fikre destek vermek puan kazandırmaz; oylar gerçek kalsın.
   - Hediye, puanı yeten herkese verilir; çekiliş değildir.
   - Salon çekilişi etkinlik içinde başlar ve biter, yalnızca kapıda girişi işlenenler katılır.
   - Bunun dışındaki çekiliş izin tarihi ve sayısı girilmeden yayınlanamaz. */

const bin = (n) => n.toLocaleString('tr-TR');

/* ---------- Puan ---------- */
const SEVIYE = [[0, 'Yeni yüz'], [150, 'Tanıdık'], [400, 'El veren'], [900, 'Omuz veren'], [1800, 'Yol açan']];
const puanKural = () => ({ etkinlik: 50, saat: 30, fikir: 20, gundem: 60, hayat: 150, oylama: 15, degerlendirme: 10, gorus: 5, nabiz: 5, damga: 10, pasaport: 40, sorun: 20, sahne: 20, cirak: 40, ani: 10, ilgi: 10, ...Depo.al('ayar', 'puan') });
function defter(k = ben) {
  const P = puanKural(), l = [], ekle = (t, ad, puan, git) => puan && l.push({ t: t || '', ad, puan, git });
  let gorusSay = 0;
  for (const e of Depo.liste('etkinlik')) {
    if (e.kisiler?.[k]?.geldi) ekle(e.tarih, `${e.ad}: katıldın`, P.etkinlik, `etkinlik-${e.id}`);
    if (e.geri?.[k]) ekle(e.tarih, `${e.ad}: puan verdin`, P.degerlendirme, `etkinlik-${e.id}`);
  }
  for (const g of Depo.liste('gorev')) if (g.kisiler?.[k]?.geldi) ekle(etk(g.etk)?.tarih, `${g.ad}: ${g.saat} saat gönüllü`, g.saat * P.saat, 'ozet');
  for (const f of Depo.liste('fikir')) {
    const t = f.tarih || (f.t > 1e12 ? isoYaz(new Date(f.t)) : '');
    if (f.sahip === k && f.bakildi && !f.gizli) {
      ekle(t, `Fikrin yayında: ${f.ad}`, P.fikir, `fikir-${f.id}`);
      if (evre(f) !== 'destek') ekle(f.esikTarih || t, `Fikrin gündeme girdi: ${f.ad}`, P.gundem, `fikir-${f.id}`);
      if (evre(f) === 'bitti') ekle(f.adim?.at(-1)?.t || t, `Fikrin hayata geçti: ${f.ad}`, P.hayat, `fikir-${f.id}`);
    }
    for (const [, x] of canli(f.gorus)) if (x.kisi === k && gorusSay++ < 10) ekle(t, `Görüş yazdın: ${f.ad}`, P.gorus, `fikir-${f.id}`);
  }
  for (const o of Depo.liste('ayar')) if (o.oylar?.[k]) ekle('', `${o.ad}: oy verdin`, P.oylama, 'oylama');
  for (const a of Depo.liste('anket')) if (a.cevap?.[k] !== undefined && a.cevap[k] !== null) ekle('', `Nabız: ${a.soru}`, P.nabiz);
  kesfetPuanlari(k, P, ekle);
  yapilanPuanlari(k, P, ekle);
  if (k === ben && !kamuHesabi) ilgiPuanlari(P, ekle);
  for (const h of Depo.liste('firsat')) if (h.alan?.[k]) ekle(h.alan[k].t, `Hediye: ${h.ad}`, -h.alan[k].puan, `kupon-${h.id}`);
  return l.sort((a, b) => (b.t || '9').localeCompare(a.t || '9'));
}
const bakiye = (k) => defter(k).reduce((t, x) => t + x.puan, 0);
const kazanc = (k) => defter(k).reduce((t, x) => t + Math.max(0, x.puan), 0);
const seviyeNo = (n) => SEVIYE.reduce((s, [az], i) => (n >= az ? i : s), 0);
/* Ortak hedef: herkesin kazandığı puanın toplamı */
/* Ortak hedef her telefonda aynı çıksın: yalnızca herkesin gördüğü kayıtlardan */
let kamuHesabi = false;
const toplamPuan = () => { kamuHesabi = true; try { return Depo.kamuyla(toplamHesap); } finally { kamuHesabi = false; } };
function toplamHesap() {
  const k = new Set();
  for (const kol of ['etkinlik', 'gorev']) for (const x of Depo.liste(kol)) canli(x.kisiler).forEach(([id, y]) => y.geldi && k.add(id));
  for (const f of Depo.liste('fikir')) if (f.sahip) k.add(f.sahip);
  if (!Depo.sunucu) k.add(ben);
  return [...k].reduce((t, id) => t + kazanc(id), 0);
}

let sonPuan = 0;
function puanBasla(sifirdan) { sonPuan = bakiye(); const s = seviyeNo(kazanc()); D.seviye = sifirdan ? s : Math.max(D.seviye ?? s, s); sakla(); }
/* Her eylemden sonra: üstteki sayı değişir, seviye atlandıysa kutlanır */
function puanTazele() {
  const p = bakiye(), fark = p - sonPuan;
  if (!fark) return;
  sonPuan = p;
  $$('.puan-cip').forEach((c_) => { $('b', c_).textContent = bin(p); c_.setAttribute('aria-label', `Profilin, ${p} puan`); if (fark > 0) { c_.dataset.arti = `+${fark}`; c_.classList.remove('artti'); void c_.offsetWidth; c_.classList.add('artti'); } });
  const s = seviyeNo(kazanc());
  if (s > (D.seviye ?? 0) && !GB.panel) { D.seviye = s; sakla(); if (pencere.open) pencereKapat(); setTimeout(() => pencereAc(`seviye-${s}`), 500); }
}

/* ---------- Ortak parçalar ---------- */
const ortakAl = (id) => (id ? Depo.al('ortak', id) : undefined);
const anlasmali = () => Depo.liste('ortak').filter((o) => o.asama === 'anlasma');
const rozet = (o) => `<span class="rozet r${o?.renk || 1}" aria-hidden="true">${o ? esc(o.ad[0]) : LOGO(26)}</span>`;
const hediyeler = () => Depo.liste('firsat').filter((h) => h.tip === 'hediye' && !h.kapali).sort((a, b) => a.puan - b.puan);
const indirimler = () => Depo.liste('firsat').filter((h) => h.tip === 'indirim' && !h.kapali && ortakAl(h.ortak)?.asama === 'anlasma').sort((a, b) => a.t - b.t);
const kalanStok = (h) => Math.max(0, h.stok - canli(h.alan).length);
const kuponlarim = () => Depo.liste('firsat').filter((h) => h.alan?.[ben]);
const cekilisler = () => Depo.liste('cekilis').filter((x) => x.durum !== 'taslak').sort((a, b) => (a.durum === 'bitti') - (b.durum === 'bitti') || b.t - a.t);
const ORNEK_NOT = '<p class="ince">İşletmeler, hediyeler ve çekilişler örnektir; henüz gerçek bir anlaşma yok.</p>';

const hediyeKart = (h) => {
  const o = ortakAl(h.ortak), var_ = h.alan?.[ben], n = kalanStok(h), eksik = h.puan - bakiye();
  return `<li><button class="hediye" data-is="${var_ ? 'kupona' : 'ac'}" data-id="${var_ ? h.id : `hediye-${h.id}`}">${gorsel(h.gorsel)}<span class="puan-etiket">${h.puan} puan</span><span class="yazi"><b>${esc(h.ad)}</b><span class="ince">${esc(o?.ad || 'Genç Burgaz')}</span><span class="durumu">${var_ ? (var_.kullanildi ? 'Kullandın' : 'Kuponun hazır') : !n ? 'Tükendi' : eksik > 0 ? `${eksik} puan daha` : `Alabilirsin, ${n} tane kaldı`}</span></span></button></li>`;
};
function hediyeSeridi() {
  const l = hediyeler().filter((h) => kalanStok(h) && !h.alan?.[ben]).slice(0, 5);
  return l.length ? `<section class="bolum"><div class="ic">${baslik('Puanınla alabileceklerin', 'firsatlar')}</div><ul class="hediye-serit">${l.map(hediyeKart).join('')}</ul></section>` : '';
}
function seviyeBlok() {
  const k = kazanc(), s = seviyeNo(k), sonraki = SEVIYE[s + 1];
  return `<div class="seviye">${merdiven(s)}<ol>${SEVIYE.map(([, ad], i) => `<li ${i === s ? 'aria-current="true"' : ''}>${ad}</li>`).join('')}</ol></div>
    <p>${sonraki ? `“${sonraki[1]}” olmana ${sonraki[0] - k} puan kaldı. Harcadığın puan seviyeni düşürmez.` : 'En üst seviyedesin. Yolu sen açıyorsun.'}</p>
    <div class="bakiye"><span><b>${bin(bakiye())}</b> harcanabilir puan</span><a class="dugme" href="#kart">${ikon('kart', 21)}Genç kartım</a><a class="dugme ikinci" href="#puan">Nasıl kazanılır?</a></div>`;
}
const kuponBolumu = () => { const l = kuponlarim().filter((h) => !h.alan[ben].kullanildi); return l.length ? `<section class="bolum">${baslik('Kuponlarım')}<div style="display:grid;gap:12px">${l.map((h) => `<a class="kucuk-bilet" href="#kupon-${h.id}"><span><small>${esc(ortakAl(h.ortak)?.ad || 'Genç Burgaz')}</small><strong>${esc(h.ad)}</strong></span><i>${ikon('hediye', 28)}Göster</i></a>`).join('')}</div></section>` : ''; };
function destekBolumu(e) {
  const d = (e.destek || []).map((x) => ({ ...x, o: ortakAl(x.ortak) })).filter((x) => x.o), c_ = Depo.liste('cekilis').filter((x) => x.etk === e.id && x.durum !== 'taslak');
  return `${c_.length ? `<section>${baslik('Salon çekilişi')}<ul class="satirlar">${c_.map((x) => `<li><a class="satir-link" href="#cekilis-${x.id}"><span><b>${x.adet > 1 ? `${x.adet} ` : ''}${esc(x.ad)}</b><span class="ince">${x.durum === 'bitti' ? `Kazanan: ${x.kazanan.map((k) => esc(k.ad)).join(', ')}` : 'Etkinlik sırasında, kapıdan giren herkes arasında'}</span></span>${ikon('ileri', 20)}</a></li>`).join('')}</ul></section>` : ''}
    ${d.length ? `<section>${baslik('Destekleyenler', 'ortaklar')}<ul class="destekler">${d.map((x) => `<li>${rozet(x.o)}<span><b>${esc(x.o.ad)}</b><span class="ince">${esc(x.katki)}</span></span></li>`).join('')}</ul></section>` : ''}`;
}
function hedefKart() {
  const h = Depo.al('ayar', 'hedef'); if (!h) return '';
  const t = toplamPuan(), n = Math.min(24, Math.floor((t / h.hedef) * 24)), boy = [44, 60, 52, 66, 48, 58];
  return `<div class="hedef"><div><h2>${esc(h.ad)}</h2><p>${t >= h.hedef ? 'Hedefe birlikte ulaştık. Tarih yakında duyurulacak.' : `Herkesin puanı birlikte sayılıyor. ${bin(h.hedef - t)} puan daha toplarsak gerçekleşiyor.`} ${ortakAl(h.ortak) ? `Destekleyen: ${esc(ortakAl(h.ortak).ad)}.` : ''}</p></div>
    <svg viewBox="0 0 ${24 * 24} 68" role="img" aria-label="${h.hedef} puanlık hedefin ${t} puanı toplandı">${Array.from({ length: 24 }, (_, i) => figur(i * 24 + 2, 68, 20, boy[i % 6], i < n ? 'var(--canli)' : 'var(--koyu-aktif)')).join('')}</svg>
    <p class="hedef-sayi"><b>${bin(t)}</b> / ${bin(h.hedef)} puan<span>Son gün ${gunAy(h.bitis)}</span></p></div>`;
}

/* ---------- Sayfalar ---------- */
Object.assign(SAYFALAR, {
  firsatlar() {
    const f = ui.firsat || 'Hepsi', goster = (x) => f === 'Hepsi' || f === x, i = indirimler(), h = hediyeler(), c_ = cekilisler();
    return `<div class="lila-alan"><div class="ic">${ustSatir()}<h1 style="margin:22px 0 8px">Fırsatlar</h1><p style="max-width:52ch;margin-bottom:6px">Katıldıkça puan kazan, Burgaz esnafında ve sahnede kullan.</p>${ORNEK_NOT}</div></div>
      <div class="ic"><div style="margin-top:22px">${hedefKart()}</div>
      <div class="cipler" role="group" aria-label="Fırsat türü" style="margin-top:18px">${['Hepsi', 'Hediyeler', 'İndirimler', 'Çekilişler'].map((x) => `<button class="cip" data-is="firsat-tur" data-id="${x}" aria-pressed="${x === f}">${x}</button>`).join('')}</div>
      ${goster('Hediyeler') ? `<section class="bolum">${baslik('Hediyeler')}<ul class="hediyeler">${h.map(hediyeKart).join('')}</ul></section>` : ''}
      ${goster('İndirimler') ? `<section class="bolum">${baslik('Esnaf indirimleri', 'kart', 'Kartım')}<p class="metin">Puan harcamazsın. Ödeme yaparken genç kartını göster.</p><ul class="satirlar cift" style="margin-top:12px">${i.map((x) => { const o = ortakAl(x.ortak); return `<li class="indirim">${rozet(o)}<span><b>${esc(x.ad)}</b><span class="ince">${esc(o.ad)}, ${esc(o.yer)}${x.kosul ? `. ${esc(x.kosul)}` : ''}</span></span></li>`; }).join('')}</ul></section>` : ''}
      ${goster('Çekilişler') ? `<section class="bolum">${baslik('Çekilişler')}<ul class="satirlar cift">${c_.map((x) => `<li><a class="cekilis-satir" href="#cekilis-${x.id}">${gorsel(x.gorsel)}<span><b>${x.adet > 1 ? `${x.adet} ` : ''}${esc(x.ad)}</b><span class="ince">${x.durum === 'bitti' ? `Kazanan: ${x.kazanan.map((k) => esc(k.ad)).join(', ')}` : x.tip === 'salon' ? `${esc(etk(x.etk)?.ad || '')} sırasında, ${gunAy(etk(x.etk).tarih)}` : `Son katılım ${gunAy(x.bitis)}`}</span></span></a></li>`).join('')}</ul></section>` : ''}
      <a class="oylama-kart" style="margin-top:36px" href="#ortaklar"><span><strong>Destekçilerimiz</strong><span>Kim ne veriyor, açıkça yazıyor. İşletmen varsa sen de katıl.</span></span>${ikon('magaza', 40, 1.7)}</a></div>`;
  },

  puan() {
    const P = puanKural(), l = defter(), yol = [['Fikrin hayata geçince', P.hayat], ['Fikrin gündeme girince', P.gundem], ['Etkinliğe katılınca', P.etkinlik, 'Kapıda kodun okutulunca işlenir'], ['Gönüllü çalıştığın her saat', P.saat, 'Ekip onaylayınca işlenir'], ['Fikrin yayına alınınca', P.fikir], ['Oylamaya katılınca', P.oylama], ['Bir ustanın yanında gün geçirince', P.cirak], ['Sahneye çıkınca', P.sahne], ['Bildirdiğin sorun çözülünce', P.sorun], ['Pasaportta her damga', P.damga, `Altısı tamamlanınca +${P.pasaport} daha`], ['Etkinliği değerlendirince', P.degerlendirme], ['Anın yayınlanınca', P.ani], ['Gerekçeli görüş yazınca', P.gorus, 'En fazla on görüş'], ['Nabız sorusunu yanıtlayınca', P.nabiz]];
    return `<div class="lila-alan"><div class="ic">${ustSatir(['profil', 'Profil'])}<h1 style="margin:22px 0 8px">${bin(bakiye())} puanın var</h1><p>Toplam ${bin(kazanc())} puan kazandın.</p></div></div>
      <div class="ic ikili"><section class="bolum">${baslik('Nasıl kazanılır?')}<ul class="satirlar puan-yol">${yol.map(([ad, p, not]) => `<li><span><b>${ad}</b>${not ? `<span class="ince">${not}</span>` : ''}</span><strong>+${p}</strong></li>`).join('')}</ul>
        <p class="ince" style="margin-top:14px">Bir fikri desteklemek puan kazandırmaz; oylar yalnızca inandığın için verilsin. Puan para değildir, satılmaz ve başkasına aktarılmaz.</p></section>
      <section class="bolum">${baslik('Hareketlerin')}${l.length ? `<ul class="satirlar puan-yol">${l.map((x) => `<li><span><b>${esc(x.ad)}</b>${x.t ? `<span class="ince">${gunAy(x.t)}</span>` : ''}</span><strong class="${x.puan < 0 ? 'eksi' : ''}">${x.puan > 0 ? '+' : '−'}${Math.abs(x.puan)}</strong></li>`).join('')}</ul>` : '<div class="bos">Henüz hareket yok. İlk puanın bir soru uzağında.<a href="#ana">Nabız sorusunu yanıtla</a></div>'}</section></div>`;
  },

  kart() {
    const s = seviyeNo(kazanc()), no = `GK-${String([...ben].reduce((h, c_) => Math.imul(h ^ c_.charCodeAt(0), 16777619) >>> 0, 2166136261) % 90000 + 10000)}`;
    return `<div class="lila-alan" style="min-height:100vh"><div class="ic">${ustSatir(['firsatlar', 'Fırsatlar'])}
      <article class="genc-kart"><div><span class="kart-marka">${LOGO(34)}Genç kart</span><strong>${esc(D.ad)}</strong><span>${SEVIYE[s][1]}</span></div><div class="qr">${qr(no)}</div><span class="kart-no">${no}</span>
        <svg class="kart-siluet" viewBox="0 0 400 90" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${[40, 62, 50, 74, 44, 66, 54, 80, 48, 60].map((h, i) => figur(i * 40 + 2, 90, 36, h, 'var(--koyu-aktif)')).join('')}</svg></article>
      <p style="text-align:center;margin-top:14px">Ödeme yaparken bu ekranı göster.</p>
      <section style="max-width:560px;margin:26px auto 0">${baslik('Geçtiği yerler')}<ul class="satirlar">${indirimler().map((x) => { const o = ortakAl(x.ortak); return `<li class="indirim">${rozet(o)}<span><b>${esc(o.ad)}</b><span class="ince">${esc(x.ad)}. ${esc(x.kosul || '')}</span></span></li>`; }).join('')}</ul><div style="margin-top:12px">${ORNEK_NOT}</div></section></div></div>`;
  },

  kupon(id) {
    const h = Depo.al('firsat', id), k = h?.alan?.[ben];
    if (!k) return yok('firsatlar', 'Fırsatlar', 'Bu kupon sende değil');
    const o = ortakAl(h.ortak), yeni = ui.yeniBilet === `k${id}`; ui.yeniBilet = null;
    return `<div class="lila-alan" style="min-height:100vh"><div class="ic" style="display:grid;gap:18px">${ustSatir(['firsatlar', 'Fırsatlar'])}
      <article class="bilet ${yeni ? 'yeni' : ''}">${gorsel(h.gorsel)}<div class="ustu"><span class="etiket">${ikon('tamam', 16, 2.8)}${k.kullanildi ? 'Kullanıldı' : 'Hazır'}</span><h2>${esc(h.ad)}</h2><p>${esc(o ? `${o.ad}, ${o.yer}` : 'Genç Burgaz ekibi')}</p><p>${esc(h.metin || '')}</p></div><div class="koparma"><i></i></div>
        <div class="alti">${k.kullanildi ? `${ikon('tamam', 60, 2)}<p>Afiyetle. Yeni hediyeler için puan toplamaya devam.</p>` : `<div class="qr">${qr(k.kod)}</div><span class="kod">${k.kod}</span><p>Kasada bu kodu göster. Bir kez geçer.</p>`}</div></article>
      ${k.kullanildi ? '' : `<div style="text-align:center"><button class="duz" data-is="iade" data-id="${id}">Vazgeçtim, ${k.puan} puanımı geri ver</button></div>`}</div></div>`;
  },

  cekilis(id) {
    const x = Depo.al('cekilis', id);
    if (!x || x.durum === 'taslak') return yok('firsatlar', 'Fırsatlar', 'Bu çekiliş yayında değil');
    const o = ortakAl(x.ortak), e = x.etk && etk(x.etk), salonda = x.tip === 'salon', bitti = x.durum === 'bitti', icerde = e?.kisiler?.[ben]?.geldi, kaz = x.kazanan.some((k) => k.kid === ben);
    const kural = salonda ? ['Yalnızca kapıda girişi işlenenler katılır. Kayıt yaptırıp gelmeyenler katılmaz.', 'Herkesin tek hakkı var. Puan harcanmaz, puanı çok olan avantajlı olmaz.', 'Çekiliş etkinlik sırasında, herkesin önünde yapılır.', 'Kazanan salonda değilse yeniden çekilir.'] : [`İzin: ${x.izin}`, '18 yaşından küçükler katılamaz; kazansa bile hediye verilmez.', 'Çekiliş noter huzurunda yapılır, kazananlar burada açıklanır.'];
    return `<div class="siluet alan"><div class="ic">${ustSatir(['firsatlar', 'Fırsatlar'])}<div class="cekilis-bas">${gorsel(x.gorsel)}<div><h1>${x.adet > 1 ? `${x.adet} ` : ''}${esc(x.ad)}</h1><p>${o ? `${esc(o.ad)} hediyesi. ` : ''}${e ? `${esc(e.ad)}, ${gunAyGun(e.tarih)}` : `Son katılım ${gunAy(x.bitis)}`}</p></div></div></div></div>
      <div class="ic">${bitti ? `<div class="yanit"><h2>${kaz ? 'Kazandın!' : `Kazanan: ${x.kazanan.map((k) => esc(k.ad)).join(', ')}`}</h2><p>${kaz ? 'Hediyeni ekipten al.' : `${x.kisi ? `${x.kisi} kişi arasından çekildi.` : ''}`}</p></div>` : salonda ? `<div class="yanit"><h2>${icerde ? 'Çekiliştesin' : biletim(e) ? 'Kapıdan girince çekiliştesin' : 'Katılmak için etkinliğe gel'}</h2><p>${icerde ? 'Ekranı takip et, adın çıkabilir.' : biletim(e) ? 'Ayrıca bir şey yapmana gerek yok.' : ''}</p>${icerde ? '' : `<a class="dugme" href="#${biletim(e) ? 'bilet' : 'etkinlik'}-${x.etk}">${biletim(e) ? 'Biletimi göster' : 'Etkinliğe bak'}</a>`}</div>` : `<div class="yanit"><h2>${x.katilan?.[ben] ? 'Katılımın alındı' : 'Katılım ücretsiz'}</h2>${x.katilan?.[ben] ? '<p>Sonuç açıklanınca bildirim gelecek.</p>' : `<button class="dugme" data-is="cekilise-katil" data-id="${id}">18 yaşımdan büyüğüm, katıl</button>`}</div>`}
      <section class="bolum">${baslik('Kurallar')}<ul class="kurallar">${kural.map((k) => `<li>${ikon('tamam', 20, 2.6)}<span>${esc(k)}</span></li>`).join('')}</ul></section></div>`;
  },

  ortaklar() {
    const l = anlasmali();
    return `<div class="lila-alan"><div class="ic">${ustSatir(['firsatlar', 'Fırsatlar'])}<h1 style="margin:22px 0 8px">Destekçilerimiz</h1><p style="max-width:54ch;margin-bottom:6px">Kim ne veriyor, karşılığında ne alıyor: hepsi açık. Destekçilere kişisel bilgi verilmez, içeriğe karışamazlar.</p>${ORNEK_NOT}</div></div>
      <div class="ic"><ul class="satirlar cift" style="margin-top:20px">${l.map((o) => { const e = Depo.liste('etkinlik').filter((x) => x.destek?.some((d) => d.ortak === o.id)); return `<li class="ortak-satir">${rozet(o)}<div><h3>${esc(o.ad)}</h3><span class="ince">${esc(o.tur)}, ${esc(o.yer)}</span><p><b>Verdiği:</b> ${esc(o.katki)}</p>${e.length ? `<p><b>Desteklediği:</b> ${e.map((x) => esc(x.ad)).join(', ')}</p>` : ''}</div></li>`; }).join('')}</ul>
      <section class="bolum"><div class="yanit"><h2>İşletmen mi var?</h2><p>Bir indirim, birkaç ürün, bir salon ya da bir günlük iş deneyimi yeter. Alkol, tütün ve bahis markaları destekçi olamaz.</p><button class="dugme" data-is="ac" data-id="basvuru">Destek olmak istiyorum</button></div></section></div>`;
  }
});

function odulBildirimleri() {
  const l = [], P = puanKural();
  for (const e of Depo.liste('etkinlik')) if (e.kisiler?.[ben]?.geldi) l.push({ k: `puan:${e.id}`, ad: `Katılımın işlendi, +${P.etkinlik} puan`, metin: e.ad, git: 'puan', ic: 'hediye' });
  for (const g of Depo.liste('gorev')) if (g.kisiler?.[ben]?.geldi) l.push({ k: `saat:${g.id}`, ad: `Gönüllü saatin işlendi, +${g.saat * P.saat} puan`, metin: g.ad, git: 'puan', ic: 'hediye' });
  for (const h of kuponlarim()) if (h.alan[ben].kullanildi) l.push({ k: `kupon:${h.id}`, ad: 'Hediyen teslim edildi', metin: h.ad, git: `kupon-${h.id}`, ic: 'hediye' });
  for (const x of Depo.liste('cekilis')) if (x.durum === 'bitti' && x.kazanan?.some((k) => k.kid === ben)) l.push({ k: `kazandi:${x.id}`, ad: 'Çekilişi kazandın!', metin: x.ad, git: `cekilis-${x.id}`, ic: 'hediye' });
  return l;
}

/* ---------- Pencereler (genç) ---------- */
const YASAKLI = /(?<!\p{L})(tekel\p{L}*|alkol(?!süz)\p{L}*|bira|birahane\p{L}*|şarap\p{L}*|rakı|viski|votka|meyhane\p{L}*|tütün\p{L}*|sigara\p{L}*|nargile\p{L}*|puro|bahis\p{L}*|iddaa|casino|kumar\p{L}*)(?!\p{L})/iu;
const yasakMi = (...s) => YASAKLI.test(s.join(' ').toLocaleLowerCase('tr'));
const YASAK_YAZI = 'Alkol, tütün ve bahisle ilgili işletmeler gençlik etkinliklerine destekçi olamaz.';
const ISTURU = ['Kafe', 'Yeme içme', 'Kitap ve kırtasiye', 'Spor', 'Eğlence', 'Hizmet', 'Kurumsal marka'];
const KATKI = ['Ürün', 'İndirim', 'Hizmet', 'Mekân', 'Para'];
Object.assign(PENCERELER, {
  hediye(id) {
    const h = Depo.al('firsat', id), o = ortakAl(h.ortak), b = bakiye(), eksik = h.puan - b, n = kalanStok(h);
    return `${pencereBas(esc(h.ad), esc(o ? `${o.ad}, ${o.yer}` : 'Genç Burgaz ekibinden'))}<div class="hediye-buyuk">${gorsel(h.gorsel)}</div><p>${esc(h.metin || '')}</p>
      <dl class="hesap"><div><dt>Puanın</dt><dd>${b}</dd></div><div><dt>${esc(h.ad)}</dt><dd>−${h.puan}</dd></div><div><dt>${eksik > 0 ? 'Eksik' : 'Kalacak'}</dt><dd>${Math.abs(b - h.puan)}</dd></div></dl>
      ${!n ? '<button class="dugme genis" disabled>Tükendi</button>' : eksik > 0 ? `<a class="dugme genis" href="#puan">${eksik} puanı nasıl kazanırım?</a>` : `<button class="dugme genis">${h.puan} puanla al</button>`}<p class="ince">Kişi başı bir tane. ${n} tane kaldı. Kullanmadan vazgeçersen puanın geri gelir.</p>`;
  },
  seviye(no) {
    const s = +no;
    return `${pencereBas('Boyun uzadı')}<div class="seviye kutla">${merdiven(s)}<ol>${SEVIYE.map(([, ad], i) => `<li ${i === s ? 'aria-current="true"' : ''}>${ad}</li>`).join('')}</ol></div><p style="font-size:1.1rem">Artık “${SEVIYE[s][1]}” seviyesindesin. ${['', 'Burgaz seni tanımaya başladı.', 'Elinin değdiği işler görünüyor.', 'Bu işleri birlikte taşıyoruz.', 'Arkandan gelenlere yol açıyorsun.'][s]}</p><button class="dugme genis">Devam et</button>`;
  },
  basvuru: () => `${pencereBas('Destek olmak istiyorum', 'Ekip inceleyip sana döner')}${alan('ad', 'İşletmenin adı', '', 'maxlength="50"')}${secimAlan('tur', 'Ne iş yapıyorsunuz?', ISTURU.map((x) => [x, x]), 'Kafe')}${alan('yer', 'Nerede?', '', 'maxlength="40" placeholder="Mahalle ya da cadde"')}${metinAlan('katki', 'Ne sunmak istersin?', '', 'maxlength="160" placeholder="Örneğin: öğrencilere %15 indirim"')}${alan('iletisim', 'İşletmenin telefonu ya da e-postası', '', 'maxlength="60"', 'Yalnızca ekip görür.')}<button class="dugme genis">Başvuruyu gönder</button><p class="ince">${YASAK_YAZI}</p>`
});
Object.assign(GONDER, {
  hediye(_, id) {
    const h = Depo.al('firsat', id); if (!kalanStok(h) || bakiye() < h.puan || h.alan?.[ben]) return pencereKapat();
    const var_ = new Set(Depo.liste('firsat').flatMap((x) => canli(x.alan).map(([, a]) => a.kod)));
    const kod = yeniKod('HD', var_);
    Depo.yama('firsat', id, { alan: { [ben]: { kod, puan: h.puan, t: isoYaz(new Date()), ad: kisaAd(D.ad), kullanildi: null } } });
    ui.yeniBilet = `k${id}`; pencereKapat(); git(`kupon-${id}`); bildir('Kuponun hazır');
  },
  seviye: () => pencereKapat(),
  basvuru(v) {
    if (!dolu(v, 'ad', 'İşletmenin adını yaz.') || !dolu(v, 'katki', 'Ne sunmak istediğini bir cümleyle yaz.', 5) || !dolu(v, 'iletisim', 'Sana dönebilmemiz için bir iletişim yaz.', 6)) return;
    if (yasakMi(v.ad, v.katki)) return hata('ad', YASAK_YAZI);
    Depo.yaz('ortak', `o${Date.now()}`, { ad: v.ad.trim(), tur: v.tur, yer: v.yer.trim() || 'Lüleburgaz', katki: v.katki.trim(), turu: 'İndirim', iletisim: v.iletisim.trim(), renk: 1 + Math.floor(Math.random() * 2), asama: 'aday', basvuru: true });
    pencereKapat(); bildir('Başvurun ekibe ulaştı');
  }
});
Object.assign(EYLEM, {
  'firsat-tur': (id) => { ui.firsat = id; ciz(true); },
  kupona: (id) => git(`kupon-${id}`),
  iade: (id) => { Depo.yama('firsat', id, { alan: { [ben]: null } }); git('firsatlar'); bildir('Puanın geri geldi'); },
  'cekilise-katil': (id) => { Depo.yama('cekilis', id, { katilan: { [ben]: { ad: kisaAd(D.ad), t: Date.now() } } }); ciz(true); bildir('Katılımın alındı'); }
});

/* ---------- Panel ---------- */
const ASAMA = { aday: 'Aday', gorusme: 'Görüşülüyor', anlasma: 'Anlaşıldı' };
const odulIsleri = () => Depo.liste('ortak').filter((o) => o.basvuru && o.asama === 'aday').map((o) => ({ sira: 3, ic: 'magaza', ad: `${o.ad} destek olmak istiyor`, alt: `${o.katki}. ${o.iletisim || ''}`, dugme: [['Görüşmeye al', 'p-ileri', o.id], ['Geri çevir', 'p-ortak-sil', o.id]] }));
const bosluklar = (s) => esc(s || '');
Object.assign(PANEL, {
  kasa(id) {
    const o = ortakAl(id); if (!o) return pBas('İşletme bulunamadı', '', 'panel-ortaklar');
    const h = Depo.liste('firsat').filter((x) => x.ortak === id && x.tip === 'hediye'), i = Depo.liste('firsat').filter((x) => x.ortak === id && x.tip === 'indirim'), tes = h.reduce((t, x) => t + canli(x.alan).filter(([, a]) => a.kullanildi).length, 0), bek = h.reduce((t, x) => t + canli(x.alan).filter(([, a]) => !a.kullanildi).length, 0);
    return `${pBas(`${esc(o.ad)}: kasa`, '', 'panel-ortaklar')}<div class="p-iki kapi" data-kasa="${id}"><section><div class="kamera">${fotoAl('Müşterinin kuponundaki kareyi çek ya da numarayı yaz.', 'foto-kasa').replace('Bileti çek ve okut', 'Kuponu çek ve okut')}</div>
      <form id="kasa-form" class="kod-form" novalidate><label for="kasa-gir" class="gizli">Kupon numarası</label><span>HD-</span><input id="kasa-gir" inputmode="numeric" maxlength="9" placeholder="000000" autocomplete="off"><button class="dugme">Kontrol et</button></form>
      <div id="kapi-sonuc" role="status">${kapiSonuc()}</div></section>
      <section><h2>${tes} hediye teslim edildi</h2><p class="ince">${bek} kupon daha kullanılmayı bekliyor.</p>${i.length ? `<div class="p-bolum" style="margin-top:28px"><h2 class="bas">İndirim</h2><p>${i.map((x) => esc(x.ad)).join(', ')}. Bugüne kadar <b>${o.indirimSay || 0}</b> kez uygulandı.</p><div class="p-eylem">${kucuk('İndirim uyguladım', 'p-indirim', id, '', 'ana')}</div></div>` : ''}</section></div>`;
  },

  cekilis(id) {
    const x = Depo.al('cekilis', id), e = x && etk(x.etk); if (!e) return pBas('Çekiliş bulunamadı', '', 'panel-oduller');
    const l = gelen(e), bitti = x.kazanan.length >= x.adet;
    return `${pBas(`${x.adet > 1 ? `${x.adet} ` : ''}${esc(x.ad)}`, '', 'panel-oduller')}<div class="sahne" data-sahne="${id}"><p id="sahne-ust">${l.length ? (bitti ? 'Çekiliş tamamlandı' : `${l.length} kişi salonda, herkesin tek hakkı var`) : 'Kapıdan henüz kimse girmedi'}</p>
      <div class="sahne-kisi">${l.map((k, i) => `<span data-kid="${esc(k.kid)}" class="${x.kazanan.some((y) => y.kid === k.kid) ? 'kazanan' : ''}"><svg viewBox="0 0 26 60" aria-hidden="true">${figur(1, 60, 24, [48, 58, 53, 44][i % 4], 'currentColor')}</svg></span>`).join('')}</div>
      <h2 id="sahne-ad" role="status">${x.kazanan.map((k) => esc(k.ad)).join(', ')}</h2>
      <div class="p-eylem">${l.length > x.kazanan.length && !bitti ? `<button class="dugme canli" data-is="p-cek" data-id="${id}">${x.kazanan.length ? 'Sıradaki kazananı çek' : 'Çek'}</button>` : ''}${x.kazanan.length ? kucuk('Salonda değil, yeniden çek', 'p-yeniden', id) : ''}${bitti && x.durum !== 'bitti' ? `<button class="dugme" data-is="p-cekilis-bitir" data-id="${id}">Sonucu yayınla</button>` : ''}</div></div>
      ${l.length ? '' : `<div class="bos" style="margin-top:18px">Çekilişe yalnızca kapıda girişi işlenenler katılır.<a href="#panel-kapi-${x.etk}">Kapıyı aç</a></div>`}`;
  }
});

const ortakSecim = (ad, etiket, v, bos) => `<label class="alanlar">${etiket}<select name="${ad}">${bos ? `<option value="">${bos}</option>` : ''}${anlasmali().map((o) => `<option value="${o.id}" ${(ui.taslak[ad] ?? v) === o.id ? 'selected' : ''}>${esc(o.ad)}</option>`).join('')}</select></label>`;
const gorselSec = (v) => `<fieldset><legend>Görsel</legend><div class="afis-sec">${[...Object.keys(HEDIYE).filter((k) => !/^(k|is)_|^(prova|tezgah)$/.test(k)), 'ses', 'satranc'].map((k) => `<label><input type="radio" name="gorsel" value="${k}" ${k === (v || 'kahve') ? 'checked' : ''}><span>${gorsel(k)}</span></label>`).join('')}</div></fieldset>`;
Object.assign(PENCERELER, {
  ortak(id) {
    const o = id ? ortakAl(id) : { tur: 'Kafe', turu: 'İndirim', asama: 'aday' };
    return `${pencereBas(id ? 'İşletmeyi düzenle' : 'İşletme ekle')}${alan('ad', 'Adı', o.ad, 'maxlength="50"')}${secimAlan('tur', 'Alanı', ISTURU.map((x) => [x, x]), o.tur)}<div class="uc iki-uc">${alan('yer', 'Yer', o.yer, 'maxlength="40"')}${alan('iletisim', 'İletişim', o.iletisim, 'maxlength="60"')}</div>${secimAlan('turu', 'Destek türü', KATKI.map((x) => [x, x]), o.turu || 'İndirim')}<p class="ince">Para seçersen: doğrudan alınmaz, dernek ya da belediye üzerinden belgeli alınır.</p>${metinAlan('katki', 'Ne veriyor?', o.katki, 'maxlength="160"')}${alan('not_', 'Sıradaki adım', o.not_, 'maxlength="80" placeholder="Örneğin: Salı günü uğranacak"')}${secimAlan('asama', 'Aşama', Object.entries(ASAMA), o.asama)}<button class="dugme genis">Kaydet</button>`;
  },
  teklif(id) {
    const o = ortakAl(id), m = o.tur === 'Kurumsal marka'
      ? `Merhaba,\n\nLüleburgaz’da gençlerin etkinlik düzenlediği, fikirlerini paylaştığı ve gönüllü çalıştığı Genç Burgaz’ı kuruyoruz. ${o.ad} ile bir gençlik etkinliğini birlikte yapmak istiyoruz.\n\nSizden ricamız: ${o.katki}.\n\nKarşılığında etkinlik sayfasında, duyurularda ve salonda destekçi olarak adınız geçer. Etkinlikten sonra kaç gencin katıldığını ve ne düşündüğünü özetleyen bir rapor göndeririz. Gençlerin kişisel bilgilerini paylaşmayız; içerik kararları gençlerde kalır.\n\nUygun olduğunuz bir gün yirmi dakikalık bir görüşme yapabilir miyiz?`
      : `Merhaba,\n\nBiz Genç Burgaz ekibiyiz. Gönüllü çalışan, etkinliklere katılan gençlere mahallenin esnafıyla teşekkür etmek istiyoruz.\n\n${o.ad} için düşündüğümüz: ${o.katki}.\n\nSize masrafı, belirlediğiniz sayıyla sınırlı kalır. Kuponlar tek kullanımlık; kasada numarayı yazmanız yeterli. Uygulamada ve etkinliklerde adınız geçer, her ay kaç gencin geldiğini gösteren kısa bir özet alırsınız. İstediğiniz zaman bırakabilirsiniz.\n\nBu hafta uğrayıp beş dakikada göstersek olur mu?`;
    return `${pencereBas('Teklif metni', esc(o.ad))}${kopyaAlan('Teklif', 'm-teklif', m)}<p class="ince">Göndermeden önce ekibin adını ve bağlı olduğunuz kurumu ekle.</p>`;
  },
  rapor(id) {
    const o = ortakAl(id), h = Depo.liste('firsat').filter((x) => x.ortak === id && x.tip === 'hediye'), t = h.reduce((s, x) => s + canli(x.alan).filter(([, a]) => a.kullanildi).length, 0), e = Depo.liste('etkinlik').filter((x) => x.destek?.some((d) => d.ortak === id));
    const m = [`${o.ad} ve Genç Burgaz: destek özeti`, `Teslim edilen hediye: ${t}`, `Uygulanan indirim: ${o.indirimSay || 0}`, ...e.map((x) => (gunFark(x.tarih) < 0 ? `${x.ad} (${gunAy(x.tarih)}): ${gelen(x).length} genç katıldı` : `${x.ad} (${gunAy(x.tarih)}): ${asil(x).length} kayıt, henüz yapılmadı`)), 'Bu özet kişisel bilgi içermez. Desteğiniz için teşekkürler.'].join('\n');
    return `${pencereBas('Destek raporu', esc(o.ad))}${kopyaAlan('Rapor', 'm-rapor', m)}<p class="ince">Örnek içerikteki sayılar gerçek değildir; gerçek kayıtlar gelmeden paylaşma.</p>`;
  },
  firsat(id) {
    const h = id ? Depo.al('firsat', id) : { tip: 'hediye', puan: 100, stok: 10 };
    return `${pencereBas(id ? 'Fırsatı düzenle' : 'Fırsat ekle')}${id ? '' : secimAlan('tip', 'Tür', [['hediye', 'Puanla hediye'], ['indirim', 'Kartla indirim']], 'hediye', 'iki')}${alan('ad', 'Ne veriliyor?', h.ad, 'maxlength="40"')}${ortakSecim('ortak', 'İşletme', h.ortak, 'Genç Burgaz')}${alan('kosul', 'Koşul (isteğe bağlı)', h.kosul || h.metin, 'maxlength="100"')}
      <div class="uc iki-uc" id="hediye-alani" ${(ui.taslak.tip || h.tip) === 'indirim' ? 'hidden' : ''}>${alan('puan', 'Kaç puan?', h.puan, 'type="number" min="10" max="5000"', 'Etkinliğe bir katılım ' + puanKural().etkinlik + ' puan.')}${alan('stok', 'Kaç tane?', h.stok, 'type="number" min="1" max="1000"')}</div>${gorselSec(h.gorsel)}<div class="secim">${kutucuk('kapali', '1', 'Yayından kaldır', h.kapali)}</div><button class="dugme genis">Kaydet</button>`;
  },
  cekilis(id) {
    const x = id ? Depo.al('cekilis', id) : { tip: 'salon', adet: 1, bitis: gunEkle(isoYaz(new Date()), 30) }, l = etkinlikler();
    return `${pencereBas(id ? 'Çekilişi düzenle' : 'Çekiliş ekle')}${secimAlan('tip', 'Nerede yapılacak?', [['salon', 'Etkinlikte, salonda'], ['izinli', 'Uygulamada, izinle']], x.tip, 'iki')}<div class="uc iki-uc">${alan('ad', 'Hediye', x.ad, 'maxlength="40"')}${alan('adet', 'Kaç kişiye?', x.adet, 'type="number" min="1" max="50"')}</div>${ortakSecim('ortak', 'Hediyeyi veren', x.ortak, 'Genç Burgaz')}
      <label class="alanlar">Etkinlik (salon çekilişi için)<select name="etk">${l.map((e) => `<option value="${e.id}" ${e.id === x.etk ? 'selected' : ''}>${esc(e.ad)}</option>`).join('')}</select></label>
      <div class="uc iki-uc">${alan('izin', 'İzin tarihi ve sayısı (izinli çekiliş için)', x.izin, 'maxlength="80"', 'Bu bilgi olmadan yayınlanmaz.')}${alan('bitis', 'Son katılım', x.bitis, 'type="date"')}</div>${gorselSec(x.gorsel || 'kulaklik')}${secimAlan('durum', 'Durum', [['taslak', 'Taslak'], ['acik', 'Yayında']], x.durum || 'taslak')}<button class="dugme genis">Kaydet</button>`;
  },
  sonuc: (id) => `${pencereBas('Sonucu gir', esc(Depo.al('cekilis', id).ad))}${metinAlan('kazanan', 'Kazananlar', '', 'maxlength="300" placeholder="Her satıra bir ad"', 'Noter tutanağındaki adları kısaltarak yaz: Ada K.')}<button class="dugme genis">Sonucu yayınla</button>`,
  hedef() { const h = Depo.al('ayar', 'hedef') || { hedef: 3000, bitis: gunEkle(isoYaz(new Date()), 45) }; return `${pencereBas('Ortak hedef', `Şu ana kadar toplam ${toplamPuan()} puan`)}${alan('ad', 'Ulaşınca ne olacak?', h.ad, 'maxlength="60"')}${ortakSecim('ortak', 'Destekleyen', h.ortak, 'Yok')}<div class="uc iki-uc">${alan('hedef', 'Hedef puan', h.hedef, 'type="number" min="100" max="1000000"')}${alan('bitis', 'Son gün', h.bitis, 'type="date"')}</div><button class="dugme genis">Hedefi kaydet</button>`; },
  puanlar() { const P = puanKural(); return `${pencereBas('Puan değerleri', 'Değişiklik geçmiş puanları da yeniden hesaplar')}<div class="uc puan-uc">${[['etkinlik', 'Etkinliğe katılım'], ['saat', 'Gönüllü saat'], ['fikir', 'Yayına alınan fikir'], ['gundem', 'Gündeme giren fikir'], ['hayat', 'Hayata geçen fikir'], ['oylama', 'Oylama'], ['degerlendirme', 'Değerlendirme'], ['gorus', 'Görüş'], ['nabiz', 'Nabız'], ['sahne', 'Sahneye çıkma'], ['sorun', 'Çözülen sorun'], ['damga', 'Pasaport damgası'], ['cirak', 'Usta günü'], ['ani', 'Yayınlanan anı'], ['ilgi', 'Atlanan ilgi seviyesi']].map(([k, y]) => alan(k, y, P[k], 'type="number" min="0" max="1000"')).join('')}</div><button class="dugme genis">Değerleri kaydet</button>`; }
});
for (const k of ['ortak', 'teklif', 'firsat', 'cekilis', 'puanlar']) PENCERELER[k].genis = true;
Object.assign(GONDER, {
  ortak(v, id) {
    if (!dolu(v, 'ad', 'İşletmenin adını yaz.') || !dolu(v, 'katki', 'Ne verdiğini yaz.')) return;
    if (yasakMi(v.ad, v.katki)) return hata('ad', YASAK_YAZI);
    const d = Object.fromEntries(['ad', 'tur', 'yer', 'iletisim', 'turu', 'katki', 'not_', 'asama'].map((k) => [k, (v[k] || '').trim()]));
    if (id) Depo.yama('ortak', id, d); else Depo.yaz('ortak', `o${Date.now()}`, { ...d, renk: 1 + Math.floor(Math.random() * 2) }); bitir('İşletme kaydedildi');
  },
  firsat(v, id) {
    if (!dolu(v, 'ad', 'Ne verildiğini yaz.')) return;
    const h = id && Depo.al('firsat', id), tip = h?.tip || v.tip, d = { tip, ad: v.ad.trim(), ortak: v.ortak || null, gorsel: v.gorsel, kapali: v.kapali ? true : null, ...(tip === 'hediye' ? { metin: v.kosul.trim(), puan: sayi(v.puan, 10, 5000), stok: sayi(v.stok, 1, 1000) } : { kosul: v.kosul.trim() }) };
    if (tip === 'indirim' && !v.ortak) return hata('ad', 'İndirim için bir işletme seç.');
    if (id) Depo.yama('firsat', id, d); else Depo.yaz('firsat', `f${Date.now()}`, { ...d, alan: {}, t: Date.now() }); bitir('Fırsat kaydedildi');
  },
  cekilis(v, id) {
    if (!dolu(v, 'ad', 'Hediyeyi yaz.')) return;
    if (v.tip === 'izinli' && v.durum === 'acik' && v.izin.trim().length < 6) return hata('izin', 'İzin tarihi ve sayısı olmadan yayınlanamaz.');
    const d = { tip: v.tip, ad: v.ad.trim(), adet: sayi(v.adet, 1, 50), ortak: v.ortak || null, etk: v.tip === 'salon' ? v.etk : null, izin: v.izin.trim(), bitis: v.bitis, gorsel: v.gorsel, durum: v.durum };
    if (id) Depo.yama('cekilis', id, d); else Depo.yaz('cekilis', `c${Date.now()}`, { ...d, kazanan: [], katilan: {}, t: Date.now() }); bitir('Çekiliş kaydedildi');
  },
  sonuc(v, id) { const k = v.kazanan.split('\n').map((s) => s.trim()).filter(Boolean); if (!k.length) return hata('kazanan', 'En az bir ad yaz.'); const kt = canli(Depo.al('cekilis', id).katilan); Depo.yama('cekilis', id, { durum: 'bitti', kisi: kt.length, kazanan: k.map((ad) => ({ kid: kt.find(([, y]) => y.ad === ad)?.[0] || '', ad })) }); bitir('Sonuç yayında'); },
  hedef(v) { if (!dolu(v, 'ad', 'Hedefi yaz.')) return; Depo.yama('ayar', 'hedef', { ad: v.ad.trim(), ortak: v.ortak || null, hedef: sayi(v.hedef, 100, 1e6), bitis: v.bitis }); bitir('Hedef kaydedildi'); },
  puanlar(v) { Depo.yama('ayar', 'puan', Object.fromEntries(Object.entries(v).map(([k, n]) => [k, sayi(n, 0, 1000)]))); bitir('Puan değerleri kaydedildi'); },
  teklif: pencereKapat, rapor: pencereKapat
});
pencere.addEventListener('input', (o) => { if (o.target.name === 'tip' && $('#hediye-alani')) $('#hediye-alani').hidden = o.target.value === 'indirim'; });

/* Tarafsız seçim: tarayıcının güvenli rastgele üreteci, artık değer atılarak */
function rastgele(n) { const s = Math.floor(2 ** 32 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= s); return a[0] % n; }
function kasaOkut(id, ham) {
  const no = String(ham).replace(/\D/g, '').slice(-6), kod = `HD-${no}`;
  let h, kid; for (const x of Depo.liste('firsat')) for (const [k, a] of canli(x.alan)) if (a.kod === kod) { h = x; kid = k; }
  if (no.length < 4) ui.kapi = { tur: 'red', ad: 'Numara eksik', alt: 'Kupondaki dört rakamı yaz.' };
  else if (!h) ui.kapi = { tur: 'red', ad: 'Kupon bulunamadı', alt: `${kod} geçerli değil ya da iade edilmiş.` };
  else if (h.ortak !== id) ui.kapi = { tur: 'red', ad: 'Başka işletmenin kuponu', alt: `${h.ad}, ${ortakAl(h.ortak)?.ad || 'Genç Burgaz ekibi'} için.` };
  else if (h.alan[kid].kullanildi) ui.kapi = { tur: 'dikkat', ad: 'Bu kupon kullanılmış', alt: `${h.ad}, ${h.alan[kid].ad}` };
  else ui.kapi = { tur: 'tamam', ad: h.ad, alt: `${h.alan[kid].ad} için geçerli.`, al: ['Teslim ettim', h.id, kid, 'p-teslim'] };
  $('#kapi-sonuc').innerHTML = kapiSonuc().replace('data-is="p-al"', 'data-is="p-teslim"');
}
Object.assign(EYLEM, {
  'p-ileri': (id) => { const o = ortakAl(id), y = o.asama === 'aday' ? 'gorusme' : 'anlasma'; Depo.yama('ortak', id, { asama: y, basvuru: null }); ciz(true); bildir(y === 'anlasma' ? `${o.ad} artık destekçi` : 'Görüşmeye alındı'); },
  'p-ortak-sil': (id) => { Depo.sil('ortak', id); ciz(true); bildir('Başvuru geri çevrildi'); },
  'p-indirim': (id) => { Depo.yama('ortak', id, { indirimSay: (ortakAl(id).indirimSay || 0) + 1 }); ciz(true); },
  'p-teslim': (id, d) => { Depo.yama('firsat', id, { alan: { [d.dataset.no]: { kullanildi: Date.now() } } }); ui.kapi = null; ciz(true); bildir('Hediye teslim edildi'); },
  'p-cek': (id, d) => {
    const x = Depo.al('cekilis', id), l = gelen(etk(x.etk)).filter((k) => !x.kazanan.some((y) => y.kid === k.kid) && !(x.elenen || []).includes(k.kid)); if (!l.length) return bildir('Çekilecek kimse kalmadı');
    const k = l[rastgele(l.length)], kutu = (kid) => $(`[data-kid="${CSS.escape(kid)}"]`);
    d.disabled = true; $('#sahne-ad').textContent = '';
    const bit = () => { Depo.yama('cekilis', id, { kazanan: [...x.kazanan, { kid: k.kid, ad: kisaAd(k.ad || 'Katılımcı') }], kisi: gelen(etk(x.etk)).length }); if ($('[data-sahne]')) ciz(true); };
    if (sakin.matches) return bit();
    let n = 0; const tur = Math.min(26, 10 + l.length);
    (function don() { $$('.sahne-kisi .yandi').forEach((y) => y.classList.remove('yandi')); const s = n >= tur ? k : l[rastgele(l.length)]; kutu(s.kid)?.classList.add('yandi'); if (n++ < tur) setTimeout(don, 50 + (n / tur) ** 3 * 380); else setTimeout(bit, 700); })();
  },
  'p-yeniden': (id) => { const x = Depo.al('cekilis', id), son = x.kazanan.at(-1); Depo.yama('cekilis', id, { kazanan: x.kazanan.slice(0, -1), elenen: [...(x.elenen || []), son.kid], durum: 'acik' }); ciz(true); bildir(`${son.ad} elendi, yeniden çek`); },
  'p-cekilis-bitir': (id) => { Depo.yama('cekilis', id, { durum: 'bitti', t: Date.now() }); ciz(true); bildir('Sonuç yayında'); }
});
document.addEventListener('submit', (o) => { if (o.target.id === 'kasa-form') { o.preventDefault(); kasaOkut($('[data-kasa]').dataset.kasa, $('#kasa-gir').value); $('#kasa-gir').value = ''; } });
document.addEventListener('change', async (o) => { if (o.target.id === 'foto-kasa' && o.target.files[0]) { const id = $('[data-kasa]').dataset.kasa, kod = await karedenOku(o.target.files[0]); o.target.value = ''; if (/^HD-\d{4,6}$/.test(kod)) kasaOkut(id, kod); else { ui.kapi = { tur: 'red', ad: 'Kupon okunamadı', alt: 'Yakından ve net çek ya da numarayı yaz.' }; $('#kapi-sonuc').innerHTML = kapiSonuc(); } } });
