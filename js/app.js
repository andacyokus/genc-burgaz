/* Genç Burgaz: genç tarafı. Yönetim paneli panel.js içinde, veri depo.js içinde. */

const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (h) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[h]));
const kok = document.documentElement;
const sakin = matchMedia('(prefers-reduced-motion: reduce)');

/* Kişisel tercihler bu cihazda kalır */
const ANAHTAR = window.GB?.gosterim ? 'genc-burgaz-1-gosterim' : 'genc-burgaz-1';
let D = { tema: 'mor', buyuk: false, ad: 'Deniz Kaya', okunan: [], yedekti: [] };
try { D = { ...D, ...JSON.parse(localStorage.getItem(ANAHTAR) || '{}') }; } catch (e) { /* tercih yoksa varsayılanla başla */ }
const sakla = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); } catch (e) { /* gizli pencere */ } };
let ben = Depo.sunucu ? 'ziyaretci' : 'ben', indirici = null, varlik = null;
if (Depo.sunucu) D.ad = '';
const ornekEt = (x) => (x?.ornek && Depo.sunucu ? '<span class="ornek">Örnek</span>' : '');

/* İlk sürümde bu tarayıcıya kaydedilenleri yeni düzene taşı */
if (D.bilet && !Depo.sunucu) {
  for (const [id, b] of Object.entries(D.bilet)) if (id !== 'fikir' && Depo.al('etkinlik', id)) Depo.yama('etkinlik', id, { kisiler: { ben: { ad: b.ad, kod: b.kod, t: Date.now(), veli: b.durum === 'bekliyor' ? 1 : null } } });
  for (const id of Object.keys(D.gorev || {})) { const y = id === 'ses' ? 'teknik' : id; if (Depo.al('gorev', y)) Depo.yama('gorev', y, { kisiler: { ben: { ad: D.ad, durum: 'bekliyor' } } }); }
  for (const f of D.benim || []) Depo.yaz('fikir', f.id, { ad: f.ad, konu: f.konu, metin: f.metin, oy: 0, t: Date.now(), destek: { ben: 1 }, ekip: {}, gorus: {}, adim: [], sahip: 'ben' });
  if (D.destek?.otobus) Depo.yama('fikir', 'otobus', { destek: { ben: 1 }, esikTarih: isoYaz(new Date()) });
  for (const k of ['bilet', 'gorev', 'benim', 'destek', 'okundu']) delete D[k];
  sakla();
}

const ui = { tur: 'Tümü', tAy: 0, tGun: null, tSuz: 'Hepsi', yapSec: null, slayt: 0, oto: false, konu: 'Tümü', sec: 'otobus', pencere: null, taslak: {}, secim: null, yeniBilet: null, birak: false, sifirla: false, ara: '', kapi: null };

/* Hesaplar */
const canli = (o) => Object.entries(o || {}).filter(([, v]) => v);
const ayar = () => ({ esik: 100, yanitGun: 30, ...Depo.al('ayar', 'genel') });
const etk = (id) => Depo.al('etkinlik', id);
const etkSirala = (a, b) => (a.tarih + a.bas).localeCompare(b.tarih + b.bas);
const etkinlikler = () => Depo.liste('etkinlik').filter((e) => e.durum === 'yayin' && gunFark(e.tarih) >= 0).sort(etkSirala);
const katilan = (e) => canli(e.kisiler).map(([kid, k]) => ({ kid, ...k })).sort((a, b) => a.t - b.t);
const asil = (e) => katilan(e).slice(0, e.kap);
const yedek = (e) => katilan(e).slice(e.kap);
const biletim = (e) => {
  const l = katilan(e), i = l.findIndex((k) => k.kid === ben);
  return i < 0 ? null : { ...l[i], sira: i - e.kap + 1, durum: i >= e.kap ? 'yedek' : l[i].veli === 1 ? 'veli' : 'hazir' };
};
const kalan = (e) => Math.max(0, e.kap - katilan(e).length);
const kalanYazi = (e) => (kalan(e) ? `${kalan(e)} yer kaldı` : `Dolu, yedek liste açık`);
const oy = (f) => (f.oy || 0) + canli(f.destek).length;
const destekli = (f) => !!f.destek?.[ben];
const evre = (f) => f.durum || (f.yanit ? 'yanit' : oy(f) >= ayar().esik ? 'gundem' : 'destek');
const EVRE = { destek: 'Destek topluyor', gundem: 'Gündemde', yanit: 'Yanıtlandı', yapiliyor: 'Yapılıyor', bitti: 'Hayata geçti', olmadi: 'Olmadı' };
const gunEkle = (s, n) => { const t = isoOku(s); t.setDate(t.getDate() + n); return isoYaz(t); };
const sonYanit = (f) => gunEkle(f.esikTarih || isoYaz(new Date()), ayar().yanitGun);
const fikirler = () => Depo.liste('fikir').filter((f) => !f.gizli).sort((a, b) => (b.oy || 0) - (a.oy || 0) || a.t - b.t);
const acikFikirler = () => fikirler().filter((f) => !['bitti', 'olmadi'].includes(evre(f)));
const biletler = () => Depo.liste('etkinlik').filter((e) => e.durum === 'yayin' && gunFark(e.tarih) >= 0 && biletim(e)).sort(etkSirala);
const katildiklarim = () => Depo.liste('etkinlik').filter((e) => e.kisiler?.[ben]?.geldi && gunFark(e.tarih) <= 0).sort(etkSirala);
const ekipte = (g) => canli(g.kisiler).filter(([, k]) => k.durum === 'onay').length;
const gorevim = (g) => g.kisiler?.[ben];
const gorevler = () => Depo.liste('gorev').filter((g) => { const e = etk(g.etk); return e && e.durum === 'yayin' && gunFark(e.tarih) >= 0; });
const gorevlerim = () => Depo.liste('gorev').filter((g) => gorevim(g) && etk(g.etk));
const duyurular = () => Depo.liste('duyuru').sort((a, b) => b.t.localeCompare(a.t) || (b.id > a.id ? 1 : -1));
const oylama = () => Depo.al('ayar', 'oylama');
/* Küçük mecliste de fark görünsün: ölçek, gündem eşiğine ve en çok desteklenen fikre göre ayarlanır */
const govde = (n) => { const ref = Math.max(ayar().esik * 1.6, ...Depo.liste('fikir').map((f) => (f.gizli ? 0 : oy(f)))); return Math.round(18 + (Math.min(n, ref) / ref) * 150); };

/* Sana özel bildirimler kayıtlardan türetilir */
function bildirimler() {
  const l = [];
  for (const f of Depo.liste('fikir')) if ((destekli(f) || f.sahip === ben) && !f.gizli) {
    if (f.yanit) l.push({ k: `yanit:${f.id}:${f.yanit.t}`, ad: 'Desteklediğin fikre yanıt geldi', metin: f.ad, git: `fikir-${f.id}`, ic: 'fikir' });
    if (f.durum) l.push({ k: `durum:${f.id}:${f.durum}`, ad: `Fikrin yeni durumu: ${EVRE[f.durum]}`, metin: f.ad, git: `fikir-${f.id}`, ic: 'fikir' });
  }
  for (const g of gorevlerim()) if (gorevim(g).durum === 'onay') l.push({ k: `gorev:${g.id}`, ad: `${g.ad} ekibindesin`, metin: `${etk(g.etk).ad}, ${gunAy(etk(g.etk).tarih)}`, git: 'gonullu', ic: 'kalp' });
  for (const e of biletler()) {
    const b = biletim(e);
    if (b.veli === 2 && b.durum === 'hazir') l.push({ k: `veli:${e.id}`, ad: 'Veli onayın işlendi, giriş kodun hazır', metin: e.ad, git: `bilet-${e.id}`, ic: 'bilet' });
    if (D.yedekti.includes(e.id) && b.durum !== 'yedek') l.push({ k: `asil:${e.id}`, ad: 'Yer açıldı, yedekten çıktın', metin: e.ad, git: `bilet-${e.id}`, ic: 'bilet' });
  }
  l.push(...odulBildirimleri(), ...kesfetBildirimleri(), ...yapilanBildirimleri(), ...ilgiBildirimleri());
  return l;
}
const okunmamis = () => [...bildirimler().map((b) => b.k), ...duyurular().map((d) => `duyuru:${d.id}`)].filter((k) => !D.okunan.includes(k));

/* Ortak parçalar */
const ustSatir = (geri) => geri
  ? `<div class="ust"><a class="yuvarlak" href="#${geri[0]}" aria-label="${geri[1]} sayfasına dön">${ikon('geri')}</a><span class="yol">${geri[1]}</span></div>`
  : `<div class="ust"><a class="marka" href="#ana">${LOGO()}Genç Burgaz</a>
      <a class="yuvarlak" href="#duyurular" aria-label="Bildirimler">${ikon('zil')}${okunmamis().length ? '<i class="okunmadi"></i>' : ''}</a>
      ${Depo.sunucu && !uyelik.var ? uyeCip() : `<a class="puan-cip" href="#profil" aria-label="Profilin, ${bakiye()} puan"><svg width="17" height="24" viewBox="0 0 17 24" aria-hidden="true">${figur(1, 24, 15, 23, 'currentColor')}</svg><b>${bin(bakiye())}</b></a>`}</div>`;
const gunKutu = (s) => { const t = isoOku(s); return `<span class="gun"><b>${t.getDate()}</b>${AYLAR[t.getMonth()]}</span>`; };
const BILET_DURUM = { hazir: ['tamam', 'Yerin hazır'], veli: ['saat', 'Veli onayı bekliyor'], yedek: ['saat', 'Yedek listedesin'] };
const biletEtiket = (e) => { const b = biletim(e); return b ? `<span class="etiket">${ikon(BILET_DURUM[b.durum][0], 16, 2.8)}${b.durum === 'yedek' ? `${b.sira}. yedeksin` : BILET_DURUM[b.durum][1]}</span>` : ''; };
/* Kapak fotoğrafı varsa o, yoksa seçilen çizim */
const etkAfis = (e) => { const s = e.kapak && fotoKaynak(e.kapak); return s ? `<img class="afis" src="${esc(s)}" alt="" data-afis="${esc(e.afis || 'fikir')}">` : afis(e.afis); };
const etkSatir = (e) => `<li><a class="etk" href="#etkinlik-${e.id}">${etkAfis(e)}<span><span class="ne">${gunAyGun(e.tarih)}, ${esc(e.bas)}</span><h3>${esc(e.ad)}${ornekEt(e)}</h3><span class="ince">${esc(e.yer)}</span>${biletEtiket(e) || `<b class="kalan">${kalanYazi(e)}</b>`}</span></a></li>`;
const oyIc = (f) => (destekli(f) ? `${ikon('tamam', 19, 2.8)}Destekledin` : 'Destekle');
const oyDugme = (f) => `<button class="oy" data-is="destek" data-id="${f.id}" aria-pressed="${destekli(f)}">${oyIc(f)}</button>`;
const durumYazi = (f) => {
  const d = evre(f);
  if (d === 'destek') return `Gündeme girmesi için ${ayar().esik - oy(f)} destek daha`;
  if (d === 'gundem') return gunFark(sonYanit(f)) >= 0 ? `Gündemde. Ekip en geç ${gunAy(sonYanit(f))} günü yanıtlayacak` : 'Gündemde. Yanıt gecikti, ekip uyarıldı';
  return { yanit: 'Ekip yanıtladı', yapiliyor: 'Yapılıyor', bitti: 'Hayata geçti', olmadi: 'Olmadı, nedeni yazıldı' }[d];
};
const baslik = (ad, git, yazi = 'Hepsi') => `<div class="bas"><h2>${ad}</h2>${git ? `<a href="#${git}">${yazi}${ikon('ileri', 18)}</a>` : ''}</div>`;

function siluet(ust, etiket) {
  const liste = acikFikirler().slice(0, 7), s = liste.find((f) => f.id === ui.sec) || liste[0];
  if (!s) return `<div class="ic">${ust}<p style="padding-block:24px">Henüz destek toplayan fikir yok. İlkini sen yaz.</p></div>`;
  return `<div class="ic">${ust}
    <div class="kuleler" style="--e:${govde(ayar().esik)}px" role="group" aria-label="${etiket}">
      <span class="esik"><em>${ayar().esik} destekte gündeme girer</em></span>
      ${liste.map((f) => `<button class="kule ${destekli(f) ? 'destekli' : ''} ${onemli(`fikir_${f.id}`) ? 'yildizli' : ''}" data-is="sec" data-id="${f.id}" aria-pressed="${f.id === s.id}" aria-label="${esc(f.ad)}, ${oy(f)} destek" style="--h:${govde(oy(f))}px"><b>${oy(f)}</b><i></i><u></u></button>`).join('')}
    </div>
    <div class="secili">${seciliIc(s)}</div></div>`;
}
const seciliIc = (f) => `<a href="#fikir-${f.id}"><h3>${esc(f.ad)}</h3><p data-durum="${f.id}">${durumYazi(f)}</p></a>${oyDugme(f)}`;

function nabiz(a) {
  const benimki = a.cevap?.[ben], cevapli = benimki !== undefined && benimki !== null;
  const say = a.secenek.map((_, i) => (a.taban?.[i] || 0) + canli(Object.fromEntries(Object.entries(a.cevap || {}).map(([k, v]) => [k, v === i]))).length), top = say.reduce((x, y) => x + y, 0) || 1;
  return `<div class="nabiz" data-anket="${a.id}"><h3>${esc(a.soru)}</h3>${cevapli || !a.acik
    ? `<ul class="cubuklar">${a.secenek.map((s, i) => `<li class="${benimki === i ? 'benim' : ''}"><span>${esc(s)}</span><b>%${Math.round((say[i] / top) * 100)}</b><i style="width:${(say[i] / top) * 100}%"></i></li>`).join('')}</ul>${a.sonuc ? `<p class="sonuc"><b>Ne değişti?</b> ${esc(a.sonuc)}</p>` : `<p class="ince">${top} kişi yanıtladı</p>`}`
    : `<div class="secenekler">${a.secenek.map((s, i) => `<button data-is="cevap" data-id="${a.id}" data-no="${i}">${esc(s)}</button>`).join('')}</div>`}</div>`;
}
const oylamaKart = () => {
  const o = oylama();
  if (!o || (!o.acik && !o.sonuc)) return '';
  const verdi = o.oylar?.[ben];
  return `<a class="oylama-kart" href="#oylama"><span><strong>${esc(o.ad)}</strong><span>${o.acik ? (verdi ? 'Oyun alındı. Kapanana kadar değiştirebilirsin.' : `${o.aday.length} fikirden en az ${o.enAz} tanesini seç. Son gün ${gunAy(o.bitis)}.`) : 'Sonuçlar açıklandı'}</span></span>${ikon(o.acik ? 'oy' : 'cubuk', 40, 1.7)}</a>`;
};
const puanla = (e) => `<div class="puanla"><div><h3>${esc(e.ad)} nasıldı?</h3><p class="ince">Yanıtın adsız, yalnızca ekip görür.</p></div><div role="group" aria-label="1 ile 5 arası puan">${[1, 2, 3, 4, 5].map((n) => `<button data-is="puan" data-id="${e.id}" data-no="${n}" aria-label="5 üzerinden ${n}"><svg width="34" height="70" viewBox="0 0 34 70" aria-hidden="true">${figur(4, 70, 26, 34 + n * 7, 'currentColor')}</svg>${n}</button>`).join('')}</div></div>`;

/* Sayfalar */
const SAYFALAR = {
  ana() {
    const l = etkinlikler(), b = biletler()[0], bb = b && biletim(b), g = gorevler().find((x) => !gorevim(x) && ekipte(x) < x.kisi);
    const soru = b && bb.durum === 'hazir' && !bb.onay && gunFark(b.tarih) <= 3;
    const p = katildiklarim().find((e) => !e.geri?.[ben]), a = Depo.liste('anket').filter((x) => x.acik).sort((x, y) => y.t - x.t)[0];
    return `<div class="duvar"><div class="ic">${ustSatir()}
        <div class="bas"><h1>Burgaz’da<br>sırada ne var?</h1><div class="oklar"><button class="yuvarlak" data-is="kaydir" data-yon="-1" aria-label="Önceki afişler">${ikon('geri')}</button><button class="yuvarlak" data-is="kaydir" data-yon="1" aria-label="Sonraki afişler">${ikon('ileri')}</button></div></div></div>
      <div class="serit" id="serit">${l.map((e) => `<a class="pano" href="#etkinlik-${e.id}">${etkAfis(e)}${gunKutu(e.tarih)}${biletEtiket(e)}<span class="yazi"><h2>${esc(e.ad)}${ornekEt(e)}</h2><span>${GUNLER[isoOku(e.tarih).getDay()]} ${esc(e.bas)}, ${esc(e.yer)}</span><b class="kalan">${kalanYazi(e)}</b></span></a>`).join('')}</div>
      ${l.length ? '' : '<p class="ic">Yeni etkinlikler hazırlanıyor. Bu arada bir fikri destekleyebilirsin.</p>'}</div>
      ${canliSerit()}
      ${b ? `<section class="ic bolum">${baslik('Sıradaki biletin')}${kucukBilet(b)}${soru ? `<div class="gelir"><span>${gunFark(b.tarih) ? `${gunFark(b.tarih)} gün kaldı.` : 'Bugün!'} Geliyor musun?</span><button class="oy" data-is="gelirim" data-id="${b.id}">Geliyorum</button><a class="duz" href="#bilet-${b.id}">Gelemem</a></div>` : ''}</section>` : ''}
      <section class="siluet alan" style="margin-top:34px">${siluet(baslik('Fikirler destekle büyüyor', 'fikirler'), 'Fikirlerin destek sayıları')}</section>
      ${haftaSeridi()}
      ${hediyeSeridi()}
      <div class="ic"><section class="bolum">${baslik('Söz sende')}<div class="soz">${a ? nabiz(a) : ''}${oylamaKart()}${p ? puanla(p) : ''}</div></section></div>
      <div class="ic ikili">
        ${g ? `<section class="bolum">${baslik('Bir el daha lazım', 'gonullu', 'Görevler')}<ul class="satirlar">${gorevSatir(g)}</ul></section>` : ''}
        ${panodanBolum()}
        <section class="bolum">${baslik('Duyurular', 'duyurular')}<ul class="satirlar">${duyurular().slice(0, 3).map(duyuruSatir).join('')}</ul></section>
      </div>
      ${yaptikBolumu()}
      ${hesapBolumu()}
      <p class="ic ince dipnot">Lüleburgaz Kent Konseyi Gençlik Meclisi için hazırlanan deneme sürümüdür. “Biz yaptık” bölümündeki işler gerçektir; ${Depo.sunucu ? '“Örnek” etiketli kayıtlar gösterim içindir' : 'diğer etkinlikler, kişiler ve sayılar örnektir'}.</p>`;
  },

  etkinlikler() {
    const hepsi = etkinlikler(), turler = ['Tümü', ...new Set(hepsi.map((e) => e.tur)), 'Rampa var'];
    const uyar = (e) => ui.tur === 'Tümü' || e.tur === ui.tur || (ui.tur === 'Rampa var' && e.erisim?.includes('rampa'));
    const liste = hepsi.filter(uyar);
    return `<div class="ic alan">${ustSatir()}
      <div class="bas" style="margin:22px 0 14px"><h1>Etkinlikler</h1><a class="takvim-git" href="#takvim">${ikon('takvim', 20)}Takvim</a></div>
      <div class="cipler" role="group" aria-label="Etkinlik türü">${turler.map((t) => `<button class="cip" data-is="tur" data-id="${esc(t)}" aria-pressed="${t === ui.tur}">${esc(t)}</button>`).join('')}</div>
      <ul class="satirlar cift" style="margin-top:18px">${liste.map(etkSatir).join('')}</ul>
      ${liste.length ? '' : '<div class="bos">Bu seçimde etkinlik yok.<button class="duz" data-is="tur" data-id="Tümü">Bütün türleri göster</button></div>'}</div>`;
  },

  fikirler() {
    const acik = acikFikirler(), biten = fikirler().filter((f) => ['bitti', 'olmadi'].includes(evre(f))), konular = ['Tümü', ...new Set(acik.map((f) => f.konu))];
    const liste = acik.filter((f) => ui.konu === 'Tümü' || f.konu === ui.konu);
    return `<div class="siluet alan">${siluet(`${ustSatir()}<h1 style="margin:22px 0 6px">Fikir bankası</h1><p>Her figür bir fikir. Destek geldikçe boyu uzar; ${ayar().esik} desteği geçene ekip ${ayar().yanitGun} gün içinde yanıt verir.</p>`, 'Fikirlerin destek sayıları')}</div>
      <div class="ic"><div style="padding-top:22px"><button class="dugme genis" data-is="ac" data-id="fikir">${ikon('kalem', 21)}Fikrini yaz</button></div>
      <div style="margin-top:14px">${oylamaKart()}</div>
      <div class="cipler" role="group" aria-label="Konu" style="margin-block:18px 14px">${konular.map((k) => `<button class="cip" data-is="konu" data-id="${esc(k)}" aria-pressed="${k === ui.konu}">${esc(k)}</button>`).join('')}</div>
      <ul class="satirlar cift">${liste.map(fikirSatir).join('')}</ul>
      ${biten.length ? `<section class="bolum">${baslik('Sonuçlananlar')}<ul class="satirlar cift">${biten.map((f) => `<li><a class="satir-link" href="#fikir-${f.id}"><span><b>${esc(f.ad)}</b><span class="ince">${EVRE[evre(f)]}, ${oy(f)} destek</span></span><span class="isaret ${evre(f)}">${ikon(evre(f) === 'bitti' ? 'tamam' : 'kapat', 20, 2.6)}</span></a></li>`).join('')}</ul></section>` : ''}
      <p class="ince dipnot">“Raporda da var” işaretli konular ${RAPOR.kim} tarihli <a href="${RAPOR.adres}" target="_blank" rel="noopener" style="text-decoration:underline">${RAPOR.ad}</a> çalışmasında geçiyor.${Depo.sunucu ? '' : ' Destek sayıları örnektir.'}</p></div>`;
  },

  fikir(id) {
    const f = Depo.al('fikir', id);
    if (!f || f.gizli) return yok('fikirler', 'Fikirler', 'Bu fikir yayında değil');
    const d = evre(f), adimlar = d === 'olmadi' ? ['destek', 'gundem', 'yanit', 'olmadi'] : ['destek', 'gundem', 'yanit', 'yapiliyor', 'bitti'], simdi = adimlar.indexOf(d);
    const g = canli(f.gorus).map(([gid, x]) => ({ gid, ...x, n: (x.oy || 0) + canli(x.begeni).length })).sort((a, b) => b.n - a.n);
    const sutun = (yon, ad, dugme) => `<section><h2 class="bas">${ad}</h2><ul class="gorusler">${g.filter((x) => x.yon === yon).map((x) => `<li><p>${esc(x.metin)}</p>${ilgiCip(gorusIlgi(x))}<div><span class="ince">${esc(x.ad)}</span><button class="katiliyorum" data-is="katiliyorum" data-id="${id}" data-no="${esc(x.gid)}" aria-pressed="${!!x.begeni?.[ben]}">Katılıyorum <b>${x.n}</b></button></div></li>`).join('') || `<li class="ince">Henüz yazılmadı.</li>`}</ul><button class="dugme ikinci" data-is="ac" data-id="gorus-${id}-${yon === 1 ? 'arti' : 'eksi'}">${dugme}</button></section>`;
    const ekip = canli(f.ekip), dizi = Math.max(3, ekip.length + (ekip.length >= 3 && !f.ekip?.[ben] ? 1 : 0));
    const ekipSay = ekip.length - (f.ekip?.[ben] ? 1 : 0);
    return `<div class="siluet alan"><div class="ic">${ustSatir(['fikirler', 'Fikirler'])}<div class="fikir-bas"><div><h1>${esc(f.ad)}${ornekEt(f)}</h1><p>${esc(f.metin)}</p>${f.kaynak ? `<p class="raporda">${ikon('tamam', 16, 2.8)}Raporda da var: ${RAPOR.kim}</p>` : ''}${muhur(`fikir_${id}`)}${uyelik.yonetici ? onemDugme(`fikir_${id}`) : ''}${['bitti', 'olmadi'].includes(d) ? '' : ilgiYol(oy(f))}</div>
        <div class="tek-kule" style="--h:${Math.round(govde(oy(f)) * .8)}px"><button class="kule ${destekli(f) ? 'destekli' : ''}" data-is="destek" data-id="${id}" data-kucuk="1" tabindex="-1" aria-hidden="true"><b>${oy(f)}</b><i></i><u></u></button></div></div>
        <div class="secili" style="padding-top:18px"><p data-durum="${id}">${durumYazi(f)}</p>${['bitti', 'olmadi'].includes(d) ? '' : oyDugme(f)}</div></div></div>
      <div class="ic"><ol class="yolculuk" aria-label="Fikrin yolculuğu">${adimlar.map((a, i) => `<li class="${i < simdi ? 'gecti' : i === simdi ? 'simdi' : ''}" ${i === simdi ? 'aria-current="step"' : ''}><i>${i < simdi || (i === simdi && a === 'bitti') ? ikon('tamam', 16, 3) : ''}</i>${EVRE[a]}</li>`).join('')}</ol>
      ${f.yanit ? `<article class="yanit"><h2>Ekibin yanıtı</h2><p>${esc(f.yanit.metin)}</p><span class="ince">${gunAy(f.yanit.t)}</span>${f.adim?.length ? `<ol class="akis">${f.adim.map((a) => `<li><b>${gunAy(a.t).replace(/(\S+ \S{3})\S*/, '$1')}</b><span>${esc(a.metin)}</span></li>`).join('')}</ol>` : ''}</article>` : ''}
      <div class="ikili bolum">${sutun(1, 'Neden olsun?', 'Olsun, çünkü…')}${sutun(-1, 'Neye dikkat edelim?', 'Dikkat, çünkü…')}</div>
      <p class="ince" style="margin-top:14px">Kişiye yanıt yazılmaz; katılmadığın bir görüş varsa karşısına kendi görüşünü yazarsın.</p>
      ${['bitti', 'olmadi'].includes(d) ? '' : `<section class="bolum">${baslik('Bu fikre emek verenler')}<div class="gorev orta">${`<div style="display:grid;gap:8px">${ekipCiz(dizi, ekipSay, !!f.ekip?.[ben], 34)}<span class="ince">${ekip.length >= 3 ? `${ekip.length} kişilik ekip kuruldu` : `Ekip olmak için ${3 - ekip.length} kişi daha gerekiyor`}</span></div>`}<button class="katil" data-is="emek" data-id="${id}" aria-pressed="${!!f.ekip?.[ben]}">${f.ekip?.[ben] ? 'Ekiptesin' : 'Ben de varım'}</button></div></section>`}</div>`;
  },

  oylama() {
    const o = oylama();
    if (!o) return yok('fikirler', 'Fikirler', 'Şu an açık oylama yok');
    const adaylar = o.aday.map((i) => Depo.al('fikir', i)).filter(Boolean);
    if (!o.acik) {
      const say = oylamaSay(o), enCok = say[0]?.n || 1;
      return `<div class="lila-alan"><div class="ic">${ustSatir(['fikirler', 'Fikirler'])}<h1 style="margin:22px 0 8px">${esc(o.ad)}: sonuçlar</h1><p>${o.kisi + canli(o.oylar).length} kişi oy verdi.</p></div></div>
        <div class="ic"><ul class="cubuklar buyuk" style="margin-top:24px">${say.map((s, i) => `<li class="${i < 1 ? 'benim' : ''}"><span>${esc(s.f.ad)}</span><b>${s.n}</b><i style="width:${(s.n / enCok) * 100}%"></i></li>`).join('')}</ul>${o.sonuc ? `<p class="sonuc" style="margin-top:20px"><b>Şimdi ne olacak?</b> ${esc(o.sonuc)}</p>` : ''}</div>`;
    }
    ui.secim ??= [...(o.oylar?.[ben] || [])];
    /* Sıra kişiden kişiye değişir; listenin başındaki kimse avantaj kazanmaz */
    const karma = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
    const eksik = o.enAz - ui.secim.length;
    return `<div class="lila-alan"><div class="ic">${ustSatir(['fikirler', 'Fikirler'])}<h1 style="margin:22px 0 8px">${esc(o.ad)}</h1>
        <p style="max-width:56ch">En az ${o.enAz} fikir seç. Böylece oylar yalnızca tanıdıklara gitmez. Son gün ${gunAy(o.bitis)}; sonuçlar kapanınca açıklanır.</p></div></div>
      <div class="ic" style="padding-bottom:20px"><ul class="satirlar adaylar" style="margin-top:20px">${adaylar.sort((a, b) => karma(ben + a.id) - karma(ben + b.id)).map((f) => `<li><button data-is="aday" data-id="${f.id}" aria-pressed="${ui.secim.includes(f.id)}"><i>${ikon('tamam', 20, 3)}</i><span><b>${esc(f.ad)}</b><span class="ince">${esc(f.metin)}</span></span></button></li>`).join('')}</ul></div>
      <div class="eylem alt-eylem"><button class="dugme genis" data-is="oyver" ${eksik > 0 ? 'disabled' : ''}>${eksik > 0 ? `${eksik} fikir daha seç` : o.oylar?.[ben] ? 'Oyumu güncelle' : 'Oyumu ver'}</button></div>`;
  },

  gonullu() {
    const l = gorevler(), kisi = l.reduce((t, g) => t + g.kisi, 0), dolu = l.reduce((t, g) => t + Math.min(g.kisi, ekipte(g)), 0);
    return `<div class="canli-alan"><div class="ic">${ustSatir(['kesfet', 'Keşfet'])}<h1 style="margin:22px 0 8px">Bir işin<br>ucundan tut</h1>
        <p id="ekip-yazi">${ekipYazi(kisi, dolu)}</p><div class="tum-ekip" id="tum-ekip">${tumEkip(l)}</div></div></div>
      <div class="ic"><ul class="satirlar cift" style="margin-top:22px">${l.map(gorevSatir).join('')}</ul>${l.length ? '' : '<div class="bos">Şu an açık görev yok. Yeni etkinliklerle birlikte burada görünecek.</div>'}</div>`;
  },

  profil() {
    if (Depo.sunucu && !uyelik.var) return ziyaretciProfil();
    const bl = biletler(), gl = gorevlerim(), benim = fikirler().filter((f) => f.sahip === ben);
    return `<div class="lila-alan"><div class="ic">${ustSatir()}
        <div class="kisi">${kisiSimge()}<div><h1>${esc(D.ad)}</h1><button class="duz" data-is="ac" data-id="ad">Adını değiştir</button></div></div>
        ${seviyeBlok()}</div></div>
      <div class="ic ikili">${kuponBolumu()}<section class="bolum">${baslik('Biletlerim')}${bl.length ? `<div style="display:grid;gap:12px">${bl.map(kucukBilet).join('')}</div>` : '<div class="bos">Yaklaşan bir etkinliğe kaydın yok.<a href="#etkinlikler">Etkinliklere bak</a></div>'}</section>
      <section class="bolum">${baslik('Görevlerim')}${gl.length ? `<ul class="satirlar">${gl.map((g) => `<li><a class="satir-link" href="#gonullu"><span><b>${esc(g.ad)}</b><span class="ince">${esc(etk(g.etk).ad)}, ${gorevim(g).geldi ? `${g.saat} saat tamamlandı` : gorevim(g).durum === 'onay' ? 'ekiptesin' : 'onay bekliyor'}</span></span>${ikon('ileri', 20)}</a></li>`).join('')}</ul>` : '<div class="bos">Bir görev al, ekipteki yerin burada görünsün.<a href="#gonullu">Görevlere bak</a></div>'}</section>
      <section class="bolum">${baslik('Fikirlerim')}${benim.length ? `<ul class="satirlar">${benim.map((f) => `<li><a class="satir-link" href="#fikir-${f.id}"><span><b>${esc(f.ad)}</b><span class="ince">${oy(f)} destek, ${EVRE[evre(f)].toLocaleLowerCase('tr')}</span></span>${ikon('ileri', 20)}</a></li>`).join('')}</ul>` : '<div class="bos">Burgaz’da neyi değiştirirdin?<a href="#fikirler">Fikrini yaz</a></div>'}</section>
      <section class="bolum">${baslik('Uygulama')}<ul class="satirlar"><li><a class="satir-link" href="#ayarlar"><span><b>Ayarlar</b><span class="ince">Tema, yazı boyutu, gizlilik</span></span>${ikon('ileri', 20)}</a></li><li><a class="satir-link" href="#ozet"><span><b>Katılım özeti</b><span class="ince">Onaylanan etkinlik ve gönüllü saatlerin</span></span>${ikon('ileri', 20)}</a></li></ul></section>${hesapSatirlari()}</div>`;
  },

  ozet() {
    const kt = katildiklarim(), gl = gorevlerim().filter((g) => gorevim(g).geldi), saat = gl.reduce((t, g) => t + g.saat, 0);
    return `<div class="lila-alan" style="min-height:100vh"><div class="ic">${ustSatir(['profil', 'Profil'])}<article class="ozet">${LOGO(56)}<h1>Katılım özeti</h1><p class="ozet-ad">${esc(D.ad)}</p>
      <p>${kt.length || gl.length ? `${kt.length} etkinliğe katıldı${saat ? `, ${saat} saat gönüllü çalıştı` : ''}.` : 'Henüz onaylanmış katılım yok. Kapıda kodun okutulunca burada görünür.'}</p>
      <ul>${kt.map((e) => `<li><span>${esc(e.ad)}</span><span>${gunAy(e.tarih)} ${isoOku(e.tarih).getFullYear()}</span></li>`).join('')}${gl.map((g) => `<li><span>${esc(g.ad)}, gönüllü</span><span>${g.saat} saat</span></li>`).join('')}</ul>
      <p class="ince">Yalnızca kapıda okutulan kayıtlar ve ekibin onayladığı görevler yazılır. Resmî belge değildir${Depo.ortak ? '' : '; bu ön gösterimdeki içerik örnektir'}.</p></article>
      ${indirici && (kt.length || gl.length) ? `<button class="dugme" style="margin:18px auto 0;display:flex" data-is="ozet-indir">${ikon('indir', 21)}Görsel olarak indir</button>` : ''}</div></div>`;
  },

  duyurular() {
    const yeni = okunmamis(), ozel = bildirimler().reverse(), l = duyurular();
    D.okunan = [...new Set([...D.okunan, ...yeni])].slice(-200); sakla();
    return `<div class="ic alan">${ustSatir(['ana', 'Ana sayfa'])}<h1 style="margin:22px 0 18px">Bildirimler</h1>
      ${ozel.length ? `<ul class="ozel">${ozel.map((b) => `<li><a href="#${b.git}" class="${yeni.includes(b.k) ? 'yeni' : ''}"><i>${ikon(b.ic, 22)}</i><span><b>${esc(b.ad)}</b><span>${esc(b.metin)}</span></span></a></li>`).join('')}</ul>` : ''}
      <section style="padding-top:26px">${baslik('Duyurular')}<ul class="satirlar">${l.map(duyuruSatir).join('')}</ul></section></div>`;
  },

  ayarlar() {
    const T = [['mor', 'Mor', '#FFFFFF', '#1E0F45', '#E8E0FF', '#3B1A8F', '#7A56DB', '#2BD4C0'], ['gece', 'Gece', '#0D1733', '#FFFFFF', '#1F3166', '#33488A', '#5672C4', '#FFB84D'], ['canli', 'Canlı', '#FFFFFF', '#14110F', '#FFDC73', '#1B3FD8', '#FF8A6E', '#FF5A36'], ['doga', 'Doğa', '#FFFFFF', '#123C2E', '#DDEFE3', '#1C6B4F', '#5FA483', '#FF7A59']];
    return `<div class="ic alan">${ustSatir(['profil', 'Profil'])}<h1 style="margin:22px 0 22px">Ayarlar</h1>
      ${baslik('Tema')}<div class="temalar">${T.map(([id, ad, z, m, y, a, o, v]) => `<button class="tema" data-is="tema" data-id="${id}" aria-pressed="${D.tema === id}"><svg class="on" viewBox="0 0 160 118" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="118" fill="${z}"/><rect width="160" height="78" fill="${y}"/><rect x="14" y="13" width="70" height="9" rx="4.500" fill="${m}"/><rect x="14" y="32" width="66" height="60" rx="10" fill="${a}"/><circle cx="47" cy="60" r="17" fill="${o}"/><circle cx="47" cy="60" r="8" fill="${v}"/><rect x="88" y="32" width="66" height="60" rx="10" fill="${v}"/>${figur(100, 92, 16, 38, a)}${figur(122, 92, 16, 48, m)}<rect x="14" y="101" width="92" height="7" rx="3.500" fill="${m}" opacity=".45"/></svg><span>${ad}${D.tema === id ? `<em>${ikon('tamam', 17, 3)}</em>` : ''}</span></button>`).join('')}</div>
      <section class="bolum">${baslik('Yazı boyutu')}<div class="secenek" role="group" aria-label="Yazı boyutu" style="width:max-content"><button data-is="yazi" data-id="0" aria-pressed="${!D.buyuk}">Normal</button><button data-is="yazi" data-id="1" aria-pressed="${D.buyuk}">Büyük</button></div></section>
      <section class="bolum">${baslik('Gizlilik')}
        <details><summary>Hangi bilgilerimi istiyorsunuz?${ikon('ileri', 20)}</summary><p class="metin">Yalnızca adını ve 18 yaşından küçük olup olmadığını. Fotoğraf eklemek sana kalmış. Doğum tarihi, kimlik numarası, telefon ya da konum istenmez.</p></details>
        <details><summary>Bilgilerim nerede duruyor?${ikon('ileri', 20)}</summary><p class="metin">${Depo.sunucu ? 'Deneme sürümünde Google Firebase üzerinde, Belçika’daki bir veritabanında. Katıldığın etkinlikleri başka üyeler göremez; yalnızca kaç kişi olduğu görünür.' : Depo.ortak ? 'Kayıtlar bu sayfanın ortak veri alanında durur; yalnızca sayfanın sahibi ve davet ettiği düzenleyiciler görür.' : 'Bu ön gösterimde yazdıkların yalnızca bu tarayıcıda kalır; başka kimse görmez, bir sunucuya gitmez.'}</p></details>
        <details><summary>Bu uygulamayı kim yapıyor?${ikon('ileri', 20)}</summary><p class="metin">Lüleburgaz Kent Konseyi Gençlik Meclisi için hazırlanan deneme sürümüdür. “Biz yaptık” bölümündeki işler gerçektir; ${Depo.sunucu ? '“Örnek” etiketli kayıtlar gösterim içindir' : 'diğer etkinlikler, kişiler ve sayılar örnektir'}.</p></details>
        <ul class="satirlar"><li><a class="satir-link" href="#kvkk"><span><b>Aydınlatma metni</b><span class="ince">KVKK kapsamında haklarının tamamı</span></span>${ikon('ileri', 20)}</a></li></ul></section></div>`;
  },

  etkinlik(id) {
    const e = etk(id);
    if (!e || e.durum !== 'yayin') return yok('etkinlikler', 'Etkinlikler', 'Bu etkinlik yayında değil');
    const g = gorevler().filter((x) => x.etk === id), b = biletim(e), gecti = gunFark(e.tarih) < 0, a = asil(e), y = yedek(e).length, oran = canli(e.geri).map(([, n]) => n);
    return `<div class="detay-sar"><div class="detay-afis">${etkAfis(e)}<a class="yuvarlak" href="#etkinlikler" aria-label="Etkinliklere dön">${ikon('geri')}</a></div>
      <div class="ic detay"><div style="display:grid;gap:12px;justify-items:start">${gecti ? '' : biletEtiket(e)}${ornekEt(e)}<h1>${esc(e.ad)}</h1><p class="metin" style="font-size:1.08rem">${esc(e.metin)}</p></div>
        <ul class="kunye"><li><span>${ikon('takvim')}</span><span><b>${gunAyGun(e.tarih)}</b><span class="ince">${esc(e.bas)} ile ${esc(e.son)} arası</span></span></li><li><span>${ikon('yer')}</span><span><b>${esc(e.yer)}</b><span class="ince">${e.erisim?.length ? e.erisim.map((x, i) => (i ? ERISIM[x].toLocaleLowerCase('tr') : ERISIM[x])).join(', ') : 'Erişim bilgisi henüz girilmedi'}</span></span></li></ul>
        ${gecti ? aniBolumu(e) : fotoIzgara('etkinlik', e, fotolar(e)).replace('class="bolum"', '')}
        <section><h2>${gecti ? `${a.filter((k) => k.geldi).length} kişi geldi` : kalanYazi(e)}</h2><p class="ince">Her figür bir kişilik yer. ${a.length} kişi kayıtlı${b && b.durum !== 'yedek' ? ', biri sensin' : ''}${y ? `, ${y} kişi yedekte` : ''}.</p>${salon(e.kap, a.length - (b && b.durum !== 'yedek' ? 1 : 0), !!b && b.durum !== 'yedek')}</section>
        ${gecti && oran.length ? `<section><h2>5 üzerinden ${(oran.reduce((x, n) => x + n, 0) / oran.length).toFixed(1).replace('.', ',')}</h2><p class="ince">${oran.length} katılımcının puanı</p></section>` : ''}
        ${e.akis?.length ? `<section>${baslik('Akış')}<ol class="akis">${e.akis.map(([s, n]) => `<li><b>${esc(s)}</b><span>${esc(n)}</span></li>`).join('')}</ol></section>` : ''}
        ${g.length ? `<section>${baslik('Bu etkinlikte gönüllü ol')}<ul class="satirlar">${g.map(gorevSatir).join('')}</ul></section>` : ''}
        ${sahneBolumu(e)}
        ${destekBolumu(e)}
        ${yorumBolumu(`etkinlik-${id}`)}
        ${gecti ? '' : `<div class="eylem">${b ? `<a class="dugme genis" href="#bilet-${id}">${ikon('bilet', 22)}Biletimi göster</a>` : `<button class="dugme genis" data-is="ac" data-id="kayit-${id}">${kalan(e) ? 'Yerimi ayırt' : 'Yedek listeye yazıl'}</button>`}<p class="ince">${kalan(e) || b ? 'Ücretsiz.' : 'Biri vazgeçince sıra kendiliğinden ilerler.'}</p></div>`}</div></div>`;
  },

  bilet(id) {
    const e = etk(id), b = e && biletim(e);
    if (!b) return yok(e ? `etkinlik-${id}` : 'etkinlikler', 'Etkinlik', 'Bu etkinlikte yerin yok');
    const yeni = ui.yeniBilet === id; ui.yeniBilet = null;
    const z = (s) => `${e.tarih.replace(/-/g, '')}T${s.replace('.', '')}00`;
    const link = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.ad)}&dates=${z(e.bas)}/${z(e.son)}&ctz=Europe/Istanbul&location=${encodeURIComponent(e.yer + ', Lüleburgaz')}`;
    const alt = {
      hazir: () => `<div class="qr">${qr(b.kod)}</div><span class="kod">${b.kod}</span><p>${b.geldi ? 'İçeridesin, iyi eğlenceler.' : 'Kapıda bu kodu göster.'}</p>`,
      veli: () => `${ikon('saat', 60, 1.6)}<p>18 yaşından küçüksün. Velinin imzaladığı izin formunu ekibe ver; onay işlenince giriş kodun burada görünür.</p>`,
      yedek: () => `<span class="kod" style="font-size:3.4rem">${b.sira}.</span><p>sıradasın. Biri yerini bırakınca sıra ilerler, yer açılınca bildirim gelir.</p>`
    }[b.durum]();
    return `<div class="lila-alan" style="min-height:100vh"><div class="ic" style="display:grid;gap:18px">${ustSatir(['profil', 'Biletlerim'])}
      <article class="bilet ${yeni ? 'yeni' : ''}">${etkAfis(e)}<div class="ustu">${biletEtiket(e)}<h2>${esc(e.ad)}</h2><p>${gunAyGun(e.tarih)} ${esc(e.bas)}, ${esc(e.yer)}</p><p>${esc(b.ad)}</p></div><div class="koparma"><i></i></div><div class="alti">${alt}</div></article>
      ${arkadasBileti(e)}
      <div style="width:100%;max-width:420px;margin-inline:auto;display:grid;gap:10px;text-align:center">${b.durum === 'yedek' ? '' : `<a class="dugme" href="${esc(link)}" target="_blank" rel="noopener">${ikon('takvim', 21)}Google Takvim’e ekle</a>`}
      ${ui.birak ? `<div class="onay" style="background:var(--zemin)"><span>${yedek(e).length && b.durum !== 'yedek' ? 'Yerin ilk yedeğe geçecek.' : 'Yerin başka birine açılacak.'}</span><div><button class="dugme" data-is="birak" data-id="${id}">Yerimi bırak</button><button class="dugme ikinci" data-is="birak-vazgec">Vazgeç</button></div></div>` : '<button class="duz" data-is="birak-sor">Gelemiyorum, yerimi bırak</button>'}</div></div></div>`;
  }
};

const yok = (git, ad, yazi) => `<div class="lila-alan" style="min-height:100vh"><div class="ic">${ustSatir([git, ad])}<h1 style="margin:22px 0 16px">${yazi}</h1><a class="dugme" href="#${git}">Geri dön</a></div></div>`;
const kucukBilet = (e) => { const b = biletim(e); return `<a class="kucuk-bilet" href="#bilet-${e.id}"><span><small>${gunAyGun(e.tarih)}, ${esc(e.bas)}</small><strong>${esc(e.ad)}</strong><small>${esc(e.yer)}</small></span><i>${ikon('bilet', 30)}${b.durum === 'hazir' ? 'Kodu aç' : b.durum === 'yedek' ? `${b.sira}. yedek` : 'Bekliyor'}</i></a>`; };
const duyuruSatir = (d) => `<li><a class="duyuru" href="#${esc(d.git || 'ana')}"><span class="ince">${gunAy(d.t)}</span><h3>${esc(d.ad)}${ornekEt(d)}</h3><span class="metin">${esc(d.metin)}</span>${ikon('ileri', 20)}</a></li>`;
const fikirSatir = (f) => `<li class="fikir ${onemli(`fikir_${f.id}`) ? 'onemli-fikir' : ''}"><a href="#fikir-${f.id}">${onemli(`fikir_${f.id}`) || ilgiNo(oy(f)) ? `<span class="isaretler">${muhur(`fikir_${f.id}`, true)}${ilgiCip(oy(f))}</span>` : ''}<h3>${esc(f.ad)}${ornekEt(f)}</h3>${f.metin ? `<p class="metin">${esc(f.metin)}</p>` : ''}</a><div class="alt"><span class="ince"><b data-oy="${f.id}" style="color:var(--ink)">${oy(f)} destek</b>, ${EVRE[evre(f)].toLocaleLowerCase('tr')}<br>${esc(f.konu)}${f.sahip === ben ? ', senin fikrin' : f.kaynak ? ', raporda da var' : ''}</span>${oyDugme(f)}</div></li>`;
const ekipCiz = ekip;
const gorevSatir = (g) => `<li class="gorev" data-gorev="${g.id}">${gorevIc(g)}</li>`;
function gorevIc(g) {
  const e = etk(g.etk), b = gorevim(g), onayli = b?.durum === 'onay', n = ekipte(g) - (onayli ? 1 : 0), bos = g.kisi - ekipte(g);
  return `<div style="display:grid;gap:3px"><h3>${esc(g.ad)}</h3><span class="ince">${esc(e.ad)}, ${gunAy(e.tarih)}, ${g.saat} saat</span><p class="metin">${esc(g.metin)}</p></div>
    <div class="orta"><div style="display:grid;gap:8px">${ekipCiz(g.kisi, n, onayli)}<b style="font-weight:600">${onayli ? 'Ekiptesin' : b ? 'Başvurun ekipte, onay bekliyor' : bos > 0 ? `${bos} kişi aranıyor` : 'Ekip tamam'}</b></div>${b || bos > 0 ? `<button class="katil" data-is="katil" data-id="${g.id}" aria-pressed="${!!b}" aria-label="${esc(g.ad)}: ${b ? 'başvurunu geri al' : 'katıl'}">${onayli ? 'Ayrıl' : b ? 'Geri al' : 'Katıl'}</button>` : ''}</div>`;
}
const ekipYazi = (kisi, dolu) => `Etkinlikler için ${kisi} kişi gerekiyor, ${dolu} kişi hazır. Boş figürlerden biri sen ol.`;
function tumEkip(l) {
  const dizi = l.flatMap((g) => { const n = Math.min(g.kisi, ekipte(g)), b = gorevim(g)?.durum === 'onay'; return Array.from({ length: g.kisi }, (_, i) => (i < n ? (b && i === n - 1 ? 2 : 1) : 0)); }).sort((a, b) => (b > 0) - (a > 0)), boy = [58, 84, 70, 92, 62, 78];
  return `<svg class="ekip" viewBox="0 0 ${Math.max(1, dizi.length) * 34} 96" aria-hidden="true">${dizi.map((d, i) => d ? figur(i * 34 + 3, 97, 28, boy[i % 6], d === 2 ? '#FFFFFF' : 'var(--ekip)') : figur(i * 34 + 3, 97, 28, boy[i % 6], 'none', 'stroke="var(--ekip)" stroke-width="2.200" stroke-dasharray="4 4"')).join('')}</svg>`;
}
const oylamaSay = (o) => o.aday.map((i) => ({ f: Depo.al('fikir', i), n: (o.taban?.[i] || 0) + canli(o.oylar).filter(([, l]) => l.includes(i)).length })).filter((x) => x.f).sort((a, b) => b.n - a.n);

function qr(kod) {
  const q = qrcode(0, 'M'); q.addData(kod); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="Giriş kodu ${esc(kod)}"><path d="${d}" fill="#1E0F45"/></svg>`;
}

/* Pencereler: PENCERELER çizer, GONDER formu işler */
const deger = (k, v = '') => esc(ui.taslak[k] ?? v);
const secili = (k, v, ilk) => ((ui.taslak[k] ?? ilk) === v ? 'checked' : '');
const pencereBas = (b, alt) => `<div class="bas"><div style="display:grid;gap:6px"><h2 id="pencere-baslik">${b}</h2>${alt ? `<span class="ince">${alt}</span>` : ''}</div><button type="button" class="yuvarlak" data-is="kapat" aria-label="Kapat">${ikon('kapat')}</button></div>`;
const alan = (ad, etiket, v = '', ek = '', not = '') => `<label class="alanlar">${etiket}<input id="f-${ad}" name="${ad}" value="${deger(ad, v)}" ${ek}>${not ? `<small>${not}</small>` : ''}<span class="hata" data-hata="${ad}"></span></label>`;
const metinAlan = (ad, etiket, v = '', ek = '', not = '') => `<label class="alanlar">${etiket}<textarea id="f-${ad}" name="${ad}" ${ek}>${deger(ad, v)}</textarea>${not ? `<small>${not}</small>` : ''}<span class="hata" data-hata="${ad}"></span></label>`;
const secimAlan = (ad, etiket, l, ilk, sinif = '') => `<fieldset><legend>${etiket}</legend><div class="secim ${sinif}">${l.map(([v, y]) => `<label><input type="radio" name="${ad}" value="${esc(v)}" ${secili(ad, v, ilk)}><span>${esc(y)}</span></label>`).join('')}</div></fieldset>`;
/* Üyenin yaş grubu hesabında yazılı; yeniden sorulmaz */
const yasim = () => (Depo.sunucu ? (uyelik.hesap?.yas === 'alt' ? 'alt' : 'ust') : '');
const yasAlani = (l) => (Depo.sunucu ? `<input type="hidden" name="yas" value="${yasim()}">` : secimAlan('yas', 'Yaşın', l, 'ust', 'iki'));
const yeniKod = (onek, var_) => { const n = Depo.sunucu ? 1e5 : 1e3; let k; do k = `${onek}-${n + Math.floor(Math.random() * 9 * n)}`; while (var_.has(k)); return k; };
const PENCERELER = {
  kayit(id) {
    const e = etk(id);
    return `${pencereBas(kalan(e) ? 'Yerini ayırtalım' : 'Yedek listeye yazıl', `${esc(e.ad)}, ${gunAy(e.tarih)} ${esc(e.bas)}`)}${alan('ad', 'Ad soyad', D.ad, 'autocomplete="name" maxlength="40"')}
      ${yasAlani([['ust', '18 ve üstü'], ['alt', '18 yaş altı']])}
      <p class="ince" id="veli-notu" ${(ui.taslak.yas || yasim()) === 'alt' ? '' : 'hidden'}>Yerin ayrılır; giriş kodun, velinin imzaladığı izin formunu ekibe verince açılır.</p>
      ${arkadasAlani()}
      <button class="dugme genis">${kalan(e) ? 'Kaydı tamamla' : 'Sıraya gir'}</button><p class="ince">Adını yalnızca ekip görür. Etkinlikten sonra kişisel kayıtlar silinir.</p>`;
  },
  fikir: () => `${pencereBas('Burgaz’da neyi değiştirelim?')}${alan('baslik', 'Fikrin', '', 'maxlength="60" placeholder="Örneğin: Parka açık hava satrancı"')}
      ${secimAlan('konu', 'Konu', KONULAR.map((k) => [k, k]), KONULAR[0])}${metinAlan('metin', 'Nasıl olsun? (isteğe bağlı)', '', 'maxlength="240" placeholder="Ne eksik, ne iyi olur?"', 'Başkalarının adını ya da telefonunu yazma.')}<div id="benzer"></div><button class="dugme genis">Fikri paylaş</button>`,
  ad: () => `${pencereBas('Adını değiştir')}${alan('ad', 'Ad soyad', D.ad, 'autocomplete="name" maxlength="40"')}<button class="dugme genis">Adı kaydet</button>`,
  gorus: (id, yon) => `${pencereBas(yon === 'arti' ? 'Neden olsun?' : 'Neye dikkat edelim?', esc(Depo.al('fikir', id).ad))}${metinAlan('metin', 'Görüşün', '', 'maxlength="160"', 'Tek bir neden yaz. Kişiyi değil fikri konuş.')}<button class="dugme genis">Görüşümü ekle</button>`
};
const adGecerli = (v) => { const a = (v.ad || '').trim(); if (a.length < 2) { hata('ad', 'Adını yaz, bilette görünecek.'); return ''; } return a; };
const kisaAd = (a) => { const p = a.trim().split(/\s+/); return p.length > 1 ? `${p[0]} ${p.at(-1)[0].toLocaleUpperCase('tr')}.` : p[0]; };
const GONDER = {
  ad(v) { const a = adGecerli(v); if (!a) return; D.ad = a; sosyal.profil({ ad: a }); sakla(); pencereKapat(); ciz(true); bildir('Adın kaydedildi'); },
  kayit(v, id) {
    const a = adGecerli(v); if (!a) return;
    const e = etk(id), kucuk = v.yas === 'alt', kodlar = new Set(Depo.liste('etkinlik').flatMap((x) => katilan(x).map((k) => k.kod)));
    const kod = yeniKod('GB', kodlar);
    const dolu = !kalan(e), ark = v.arkadas ? (v.arkadasAd || '').trim() : '';
    if (v.arkadas && ark.length < 2) return hata('arkadasAd', 'Arkadaşının adını yaz.');
    const kod2 = yeniKod('GB', new Set([...kodlar, kod]));
    if (!Depo.sunucu) D.ad = a; if (dolu) D.yedekti = [...new Set([...D.yedekti, id])]; sakla();
    Depo.yama('etkinlik', id, { kisiler: { [ben]: { ad: a, kod, t: Date.now(), veli: kucuk ? 1 : null, geldi: null, onay: null }, ...(ark ? { [`${ben}~2`]: { ad: ark, kod: kod2, t: Date.now() + 1, davet: ben, veli: v.arkadasKucuk ? 1 : null, geldi: null } } : {}) } });
    ui.yeniBilet = id; pencereKapat(); git(`bilet-${id}`);
    bildir(dolu ? 'Yedek listeye yazıldın' : kucuk ? 'Yerin ayrıldı, veli onayı bekleniyor' : 'Yerin ayrıldı');
  },
  fikir(v) {
    const b = v.baslik.trim(); if (b.length < 6) return hata('baslik', 'Fikrini birkaç kelimeyle yaz.');
    const id = `b${Date.now()}`;
    Depo.yaz('fikir', id, { ad: b, konu: v.konu, metin: v.metin.trim(), oy: 0, t: Date.now(), destek: { [ben]: 1 }, ekip: {}, gorus: {}, adim: [], sahip: ben });
    ui.sec = id; ui.konu = 'Tümü'; pencereKapat(); git(`fikir-${id}`); bildir('Fikrin paylaşıldı, ilk destek senden');
  },
  gorus(v, id, yon) {
    const m = v.metin.trim(); if (m.length < 8) return hata('metin', 'Nedenini bir cümleyle yaz.');
    Depo.yama('fikir', id, { gorus: { [`g${Date.now()}`]: { yon: yon === 'arti' ? 1 : -1, metin: m, ad: kisaAd(D.ad), kisi: ben, oy: 0, begeni: { [ben]: 1 } } } });
    pencereKapat(); ciz(true); bildir('Görüşün eklendi');
  }
};
const pencere = $('#pencere');
function pencereAc(ad) {
  const [tur, id, alt] = ad.split('-');
  ui.pencere = ad;
  pencere.classList.toggle('genis', !!PENCERELER[tur].genis);
  pencere.innerHTML = `<form novalidate>${PENCERELER[tur](id, alt)}</form>`;
  if (!pencere.open) pencere.showModal();
}
let bekleyen = false;
function pencereKapat() { ui.pencere = null; ui.taslak = {}; if (pencere.open) pencere.close(); }
pencere.addEventListener('close', () => { if (pencere.open) return; ui.pencere = null; ui.taslak = {}; ui.sonra = null; ui.fotoTaslak = null; if (bekleyen) { bekleyen = false; ciz(true); } });
pencere.addEventListener('click', (o) => { if (o.target === pencere) pencereKapat(); });
pencere.addEventListener('input', (o) => {
  const { name, value, type, checked } = o.target;
  if (name === 'sifre' || type === 'file') return hata(name, '');
  ui.taslak[name] = type === 'checkbox' ? checked : value;
  if (name === 'arkadas') $('#arkadas-alani').hidden = !checked;
  if (name === 'yas' && $('#veli-notu')) $('#veli-notu').hidden = value !== 'alt';
  if (name === 'baslik' && $('#benzer')) benzerGoster(value);
  hata(name, '');
});
/* Aynı fikir ikinci kez yazılmasın: benzeri varsa onu göster */
function benzerGoster(yazi) {
  const kok5 = (s) => s.toLocaleLowerCase('tr').split(/[^\p{L}\d]+/u).filter((k) => k.length > 3).map((k) => k.slice(0, 5)).filter((k) => !['olsun', 'olsa', 'daha', 'için', 'bence', 'güzel', 'burga', 'lüleb', 'istiy', 'yapıl', 'gençl', 'açık'].includes(k)), k = kok5(yazi);
  const f = acikFikirler().map((x) => { const y = kok5(x.ad); return [x, k.filter((a) => y.includes(a)).length]; }).filter(([, n]) => n).sort((a, b) => b[1] - a[1])[0]?.[0];
  $('#benzer').innerHTML = f ? `<div class="bos"><span class="ince">Buna benzer bir fikir var. Destek vermek daha hızlı sonuç getirebilir.</span><a href="#fikir-${f.id}">${esc(f.ad)}, ${oy(f)} destek</a></div>` : '';
}
function hata(ad, yazi) {
  const y = $(`[data-hata="${ad}"]`, pencere), g = $(`[name="${ad}"]`, pencere);
  if (!y) return;
  y.textContent = yazi; g.setAttribute('aria-invalid', !!yazi);
  if (yazi) g.focus();
}
pencere.addEventListener('submit', (o) => {
  o.preventDefault();
  const f = new FormData(o.target), v = Object.fromEntries(f), [tur, id, alt] = ui.pencere.split('-');
  GONDER[tur](v, id, alt, f);
  puanTazele();
});

/* Eylemler */
const EYLEM = {
  ac: (id) => { ui.sil = null; pencereAc(id); },
  kapat: pencereKapat,
  atla: () => $('#sayfa').focus(),
  tur: (id) => { ui.tur = id; ciz(true); },
  konu: (id) => { ui.konu = id; ciz(true); },
  kaydir: (id, d) => { $('#serit').scrollBy({ left: d.dataset.yon * 334, behavior: sakin.matches ? 'auto' : 'smooth' }); },
  sec(id) {
    ui.sec = id;
    $$('.kuleler .kule').forEach((k) => k.setAttribute('aria-pressed', k.dataset.id === id));
    $('.secili').innerHTML = seciliIc(Depo.al('fikir', id));
  },
  destek(id) {
    const f = Depo.al('fikir', id), once = oy(f), var_ = destekli(f);
    Depo.yama('fikir', id, { destek: { [ben]: var_ ? null : 1 }, ...(!var_ && once + 1 >= ayar().esik && !f.esikTarih ? { esikTarih: isoYaz(new Date()) } : {}) });
    const y = Depo.al('fikir', id);
    if ($('.kuleler') && ui.sec !== id) EYLEM.sec(id);
    $$(`.kule[data-id="${id}"]`).forEach((k) => {
      k.classList.toggle('destekli', !var_); $('b', k).textContent = oy(y);
      (k.dataset.kucuk ? k.parentElement : k).style.setProperty('--h', `${Math.round(govde(oy(y)) * (k.dataset.kucuk ? .8 : 1))}px`);
      if (!k.dataset.kucuk) k.setAttribute('aria-label', `${y.ad}, ${oy(y)} destek`);
    });
    $$(`.oy[data-id="${id}"]`).forEach((b) => { b.setAttribute('aria-pressed', !var_); b.innerHTML = oyIc(y); });
    $$(`[data-oy="${id}"]`).forEach((b) => { b.textContent = `${oy(y)} destek`; });
    $$(`[data-durum="${id}"]`).forEach((b) => { b.textContent = durumYazi(y); });
    if (once < ayar().esik && oy(y) >= ayar().esik) bildir(`${ayar().esik} destek oldu, fikir gündeme girdi`);
  },
  katiliyorum(id, d) { const g = Depo.al('fikir', id).gorus[d.dataset.no]; Depo.yama('fikir', id, { gorus: { [d.dataset.no]: { begeni: { [ben]: g.begeni?.[ben] ? null : 1 } } } }); ciz(true); },
  emek(id) { const v = Depo.al('fikir', id).ekip?.[ben]; Depo.yama('fikir', id, { ekip: { [ben]: v ? null : kisaAd(D.ad) } }); ciz(true); bildir(v ? 'Ekipten ayrıldın' : 'Bu fikrin ekibindesin'); },
  cevap(id, d) { Depo.yama('anket', id, { cevap: { [ben]: +d.dataset.no } }); $(`[data-anket="${id}"]`).outerHTML = nabiz(Depo.al('anket', id)); },
  puan(id, d) { Depo.yama('etkinlik', id, { geri: { [ben]: +d.dataset.no } }); ciz(true); bildir('Teşekkürler, ekibe iletildi'); },
  gelirim(id) { Depo.yama('etkinlik', id, { kisiler: { [ben]: { onay: 1 } } }); ciz(true); bildir('Harika, seni bekliyoruz'); },
  aday(id) { ui.secim = ui.secim.includes(id) ? ui.secim.filter((x) => x !== id) : [...ui.secim, id]; ciz(true); },
  oyver() { Depo.yama('ayar', 'oylama', { oylar: { [ben]: ui.secim } }); ciz(true); bildir('Oyun alındı'); },
  katil(id) {
    const g = Depo.al('gorev', id), v = gorevim(g);
    Depo.yama('gorev', id, { kisiler: { [ben]: v ? null : { ad: D.ad, durum: 'bekliyor', geldi: null } } });
    $$(`[data-gorev="${id}"]`).forEach((l) => { l.innerHTML = gorevIc(Depo.al('gorev', id)); $('.katil', l)?.focus({ preventScroll: true }); });
    if ($('#tum-ekip')) { const l = gorevler(); $('#tum-ekip').innerHTML = tumEkip(l); $('#ekip-yazi').textContent = ekipYazi(l.reduce((t, x) => t + x.kisi, 0), l.reduce((t, x) => t + Math.min(x.kisi, ekipte(x)), 0)); }
    bildir(v ? 'Başvurun geri alındı' : 'Başvurun ekibe gitti');
  },
  'birak-sor': () => { ui.birak = true; ciz(true); },
  'birak-vazgec': () => { ui.birak = false; ciz(true); },
  birak(id) { ui.birak = false; D.yedekti = D.yedekti.filter((x) => x !== id); sakla(); Depo.yama('etkinlik', id, { kisiler: { [ben]: null, [`${ben}~2`]: null } }); git(`etkinlik-${id}`); bildir('Yerin bırakıldı'); },
  yazi(id) { D.buyuk = id === '1'; sakla(); gorunumUygula(); ciz(true); },
  tema(id, d, o) {
    if (id === D.tema) return;
    const uygula = () => { D.tema = id; sakla(); gorunumUygula(); ciz(true); $(`.tema[data-id="${id}"]`)?.focus({ preventScroll: true }); };
    if (!document.startViewTransition || sakin.matches) return uygula();
    const r = d.getBoundingClientRect(), x = o.clientX || r.x + r.width / 2, y = o.clientY || r.y + r.height / 2;
    const cap = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(uygula).ready.then(() => kok.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${cap}px at ${x}px ${y}px)`] }, { duration: 480, easing: 'ease-out', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  },
  async 'ozet-indir'() {
    const kt = katildiklarim(), gl = gorevlerim().filter((g) => gorevim(g).geldi), satir = [...kt.map((e) => [e.ad, `${gunAy(e.tarih)} ${isoOku(e.tarih).getFullYear()}`]), ...gl.map((g) => [`${g.ad}, gönüllü`, `${g.saat} saat`])].slice(0, 12);
    const t = document.createElement('canvas'); t.width = 1080; t.height = 1350;
    const x = t.getContext('2d'), renk = (n) => getComputedStyle(kok).getPropertyValue(n).trim(), yaz = (s, px, py, font, r, hiza = 'left') => { x.font = font; x.fillStyle = r; x.textAlign = hiza; x.fillText(s, px, py, 900); };
    x.fillStyle = renk('--koyu'); x.fillRect(0, 0, 1080, 1350);
    [[90, 150, 60], [160, 110, 100], [230, 130, 80]].forEach(([px, ust, h]) => { x.fillStyle = renk('--canli'); x.beginPath(); x.arc(px + 25, ust, 20, 0, 7); x.fill(); x.beginPath(); x.roundRect(px, ust + 28, 50, h, [25, 25, 0, 0]); x.fill(); });
    yaz('Katılım özeti', 90, 350, "800 84px 'Bricolage Grotesque'", renk('--koyu-ust')); yaz(D.ad, 90, 425, "600 46px Figtree", renk('--canli'));
    satir.forEach(([a, b], i) => { const y = 520 + i * 58; yaz(a, 90, y, '500 34px Figtree', renk('--koyu-ust')); yaz(b, 990, y, '500 34px Figtree', renk('--koyu-alt'), 'right'); });
    yaz(`Genç Burgaz. Resmî belge değildir${Depo.ortak ? '' : ', örnek içeriktir'}.`, 90, 1280, '500 28px Figtree', renk('--koyu-alt'));
    indir('katilim-ozeti.png', await new Promise((r) => t.toBlob(r, 'image/png')));
  }
};
async function indir(filename, data) {
  if (!indirici) return bildir('İndirme bu görünümde kapalı');
  try { await indirici.save({ filename, data }); bildir('Dosya kaydedildi'); } catch (h) { if (h?.code !== 'declined') bildir('Dosya kaydedilemedi, yeniden dene'); }
}
document.addEventListener('click', (o) => {
  const a_ = o.target.closest('a[href^="#"]');
  /* Panelden gençlerin gördüğü sayfaya giden bağlantı, uygulamayı ayrı sekmede açar */
  if (a_ && GB.panel && !/^#(panel|canli|sunum)/.test(a_.getAttribute('href'))) { o.preventDefault(); return void window.open(`${GB.uygulama || './'}${a_.getAttribute('href')}`, '_blank', 'noopener'); }
  if (a_) { ileri = true; if (pencere.contains(o.target)) pencereKapat(); }
  const d = o.target.closest('[data-is]');
  if (!d) return;
  if (uyelikGerek(d)) return;
  ui.sonTik = { is: d.dataset.is, id: d.dataset.id, no: d.dataset.no };
  EYLEM[d.dataset.is](d.dataset.id, d, o);
  puanTazele();
  /* Sayfa yeniden çizildiyse klavye odağı aynı düğmede kalsın */
  if (!d.isConnected && document.activeElement === document.body && d.dataset.id) $$(`[data-is="${d.dataset.is}"][data-id="${CSS.escape(d.dataset.id)}"]`).find((x) => x.dataset.no === d.dataset.no)?.focus({ preventScroll: true });
});

let bildirimSaati;
function bildir(yazi) {
  const b = $('#bildirim');
  b.textContent = yazi; b.classList.add('var');
  clearTimeout(bildirimSaati); bildirimSaati = setTimeout(() => b.classList.remove('var'), 2600);
}

/* Gezinme */
const MENU = [['ana', 'Ana sayfa', 'ana'], ['etkinlikler', 'Etkinlik', 'takvim'], ['fikirler', 'Fikirler', 'fikir'], ['kesfet', 'Keşfet', 'pusula'], ['firsatlar', 'Fırsatlar', 'hediye']];
const AIT = { etkinlik: 'etkinlikler', bilet: 'profil', ozet: 'profil', fikir: 'fikirler', oylama: 'fikirler', duyurular: 'ana', ayarlar: 'profil', kupon: 'firsatlar', kart: 'firsatlar', cekilis: 'firsatlar', ortaklar: 'firsatlar', puan: 'profil', gonullu: 'kesfet', pano: 'kesfet', ilan: 'kesfet', kulupler: 'kesfet', kulup: 'kesfet', yerler: 'kesfet', yer: 'kesfet', pasaport: 'kesfet', sorunlar: 'kesfet', yardim: 'kesfet', takvim: 'etkinlikler', yaptik: 'kesfet', yapilan: 'kesfet', ustalar: 'kesfet', usta: 'kesfet', sunum: 'kesfet', kvkk: 'profil', canli: 'ana' };
const BASLIK = { etkinlikler: 'Etkinlikler', fikirler: 'Fikir bankası', gonullu: 'Gönüllü', profil: 'Profil', ozet: 'Katılım özeti', duyurular: 'Bildirimler', ayarlar: 'Ayarlar', oylama: 'Oylama', panel: 'Yönetim', firsatlar: 'Fırsatlar', kupon: 'Kupon', kart: 'Genç kart', cekilis: 'Çekiliş', ortaklar: 'Destekçiler', puan: 'Puan', kesfet: 'Keşfet', pano: 'Pano', ilan: 'İlan', kulupler: 'Kulüpler', kulup: 'Kulüp', yerler: 'Yer ayır', yer: 'Yer ayır', pasaport: 'Burgaz pasaportu', sorunlar: 'Sorunlar', yardim: 'Yardım', takvim: 'Takvim', yaptik: 'Biz yaptık', yapilan: 'Biz yaptık', ustalar: 'Usta-çırak', usta: 'Usta-çırak', sunum: 'Sunum', kvkk: 'Aydınlatma metni', canli: 'Canlı ekran' };
let ileri = false, onceki = null, cizili = null;
const konumlar = {};
const yer = () => { const p = location.hash.slice(1).split('-'); if (GB.panel) return ['panel', 'canli', 'sunum'].includes(p[0]) ? p : ['panel']; return SAYFALAR[p[0]] && p[0] !== 'panel' ? p : ['ana']; };
let sonHtml = '';
function git(h) { ileri = true; if (location.hash === `#${h}`) ciz(); else location.hash = h; }
/* Örnek kayıt gösteren sayfaların başındaki ince şerit */
const ORNEK_SAYFA = { ortaklar: ['ortak', 'Buradaki işletmeler örnek'], cekilis: ['cekilis', 'Çekiliş örnek'], pano: ['ilan', 'Buradaki ilanlar örnek, başvuru alınmıyor'], ilan: ['ilan', 'İlan örnek, başvuru alınmıyor'], kulupler: ['kulup', 'Örnek kulüplerle gösteriliyor'], kulup: ['kulup', 'Kulüp örnek'], yerler: ['yer', 'Yerler ve saatler örnek'], yer: ['yer', 'Yer ve saatler örnek'], ustalar: ['usta', 'Buradaki ustalar örnek'], usta: ['usta', 'Usta örnek'], gonullu: ['gorev', 'Örnek görevlerle gösteriliyor'], sorunlar: ['sorun', 'Örnek kayıtlarla gösteriliyor'], oylama: ['ayar', 'Oylamadaki sayılar örnek'] };
const ornekSerit = (s, id) => { const x = ORNEK_SAYFA[s]; if (!Depo.sunucu || !x || !(id && Depo.al(x[0], id) ? Depo.al(x[0], id).ornek : Depo.liste(x[0]).some((d) => d.ornek))) return ''; return `<p class="ornek-serit">${x[1]}</p>`; };
function ciz(yerinde) {
  const [s, id, alt] = yer(), kaydi = scrollY, ayni = cizili === location.hash, serit = $('#serit')?.scrollLeft, cipler = ayni ? $('.cipler')?.scrollLeft : 0, panelde = s === 'panel';
  if (GB.panel && Depo.sunucu && !uyelik.yonetici) { if (yerinde && $('.p-giris') && ui.girisDurum === `${uyelik.var}${uyelik.ilkYonetici}`) return; ui.girisDurum = `${uyelik.var}${uyelik.ilkYonetici}`; document.body.className = 'girissiz'; $('#menu').innerHTML = ''; $('#sayfa').innerHTML = panelGiris(); cizili = null; document.title = 'Yönetim | Genç Burgaz'; return; }
  if (s === 'canli' && ayni && yerinde && $('#c-kisiler')) return canliGuncelle();
  cizili = location.hash;
  document.body.className = [s === 'etkinlik' || s === 'bilet' ? 'tam' : '', panelde ? 'panelde' : '', s === 'canli' ? 'canlida' : ''].join(' ').trim();
  const h_ = `${GB.panel ? '' : ornekSerit(s, id)}${SAYFALAR[s](id, alt, yer()[3])}`, degisti = !(yerinde && ayni && h_ === sonHtml && $('#sayfa').firstChild);
  if (degisti) { $('#sayfa').innerHTML = h_; sonHtml = h_; }
  if (s === 'canli') canliGuncelle();
  if (GB.panel) { const m = panelMenu(ui.bolum); if ($('#menu')._son !== m) { $('#menu').innerHTML = m; $('#menu')._son = m; } }
  else { const aktif = AIT[s] || s; $('#menu').innerHTML = `<a class="marka" href="#ana">${LOGO(40)}Genç Burgaz</a><ul>${MENU.map(([h, ad, ic]) => `<li><a href="#${h}" ${h === aktif ? 'aria-current="page"' : ''}><span>${ikon(ic)}</span>${ad}</a></li>`).join('')}</ul><p class="dip">Lüleburgaz Kent Konseyi Gençlik Meclisi için hazırlanan deneme sürümü.</p>`; }
  const ad = s === 'etkinlik' || s === 'bilet' ? etk(id)?.ad : s === 'fikir' ? Depo.al('fikir', id)?.ad : BASLIK[s];
  document.title = ad ? `${ad} | Genç Burgaz` : 'Genç Burgaz';
  if (!degisti) return;
  if (s === 'ana' && serit) $('#serit').scrollLeft = serit;
  if (cipler) $('.cipler').scrollLeft = cipler;
  if (yerinde) scrollTo(0, kaydi);
}
addEventListener('scroll', () => { if (onceki !== null) konumlar[onceki] = scrollY; }, { passive: true });
addEventListener('hashchange', () => {
  ui.birak = ui.sifirla = false; ui.secim = null;
  if (typeof kameraKapat === 'function') kameraKapat();
  if (pencere.open) pencereKapat();
  const h = location.hash, hedef = ileri ? 0 : konumlar[h] || 0;
  onceki = null; ciz(); scrollTo(0, hedef); onceki = h; ileri = false;
  $('#sayfa').focus({ preventScroll: true });
});
document.addEventListener('keydown', (o) => {
  if (!pencere.open && o.target.closest?.('#serit') && (o.key === 'ArrowRight' || o.key === 'ArrowLeft')) {
    const p = o.target.closest('.pano'), k = o.key === 'ArrowRight' ? p?.nextElementSibling : p?.previousElementSibling;
    if (k) { o.preventDefault(); k.focus(); k.scrollIntoView({ inline: 'start', block: 'nearest' }); }
  }
});
function gorunumUygula() { kok.dataset.tema = GB.panel ? 'mor' : D.tema; kok.classList.toggle('buyuk', D.buyuk); }
