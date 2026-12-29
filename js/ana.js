/* Genç Burgaz V2: Ana sayfa, Keşfet, Üret ve Topluluk.
   Bu dosya yalnızca ekran çizer; kayıtlar ve hesaplar app.js ile modül dosyalarından gelir. */

/* ---------- Ana sayfa ---------- */
function selam() {
  const s = new Date().getHours(), ad = (D.ad || '').trim().split(/\s+/)[0];
  const ne = s < 5 ? 'İyi geceler' : s < 12 ? 'Günaydın' : s < 18 ? 'İyi günler' : 'İyi akşamlar';
  const b = biletler()[0], l = etkinlikler(), hafta = l.filter((e) => gunFark(e.tarih) < 7).length;
  const gun = (e) => { const n = gunFark(e.tarih); return n ? n === 1 ? 'yarın' : gunAyGun(e.tarih) : 'bugün'; };
  const alt = b ? `${biletim(b).durum === 'hazir' ? (gunFark(b.tarih) ? 'Biletin hazır' : 'Biletin bugün için hazır') : 'Kaydın alındı'}. Burgaz’da önümüzde <b>${l.length} etkinlik</b> var.` : hafta ? `Önümüzdeki yedi günde <b>${hafta} etkinlik</b> var.` : l.length ? `Sıradaki etkinlik <b>${esc(l[0].ad)}</b>, ${gun(l[0])}.` : 'Yeni etkinlikler hazırlanıyor. Bu arada bir fikri destekleyebilirsin.';
  return `<header class="selam"><h1>${ne}${ad ? `, ${esc(ad)}` : ''}</h1><p>${alt}</p></header>`;
}
/* Öne çıkan: yeri olan ve henüz yazılmadığın en yakın etkinlik */
function oneCikan(e) {
  const n = katilan(e).length, b = biletim(e);
  return `<article class="one-cikan s2"><a href="#etkinlik-${e.id}" tabindex="-1" aria-hidden="true">${etkAfis(e)}${gunKutu(e.tarih)}</a>
    <div class="bilgi"><h2><a href="#etkinlik-${e.id}">${esc(e.ad)}</a>${ornekEt(e)}</h2><p>${GUNLER[isoOku(e.tarih).getDay()]} ${esc(e.bas)}, ${esc(e.yer)}</p>
      <div class="doluluk"><i style="--d:${Math.min(100, Math.round((n / e.kap) * 100))}%"></i><span>${kalanYazi(e)}</span></div>
      <div class="p-eylem">${b ? `<a class="dugme canli" href="#bilet-${e.id}">${ikon('bilet', 21)}Biletimi göster</a>` : `<button class="dugme canli" data-is="ac" data-id="kayit-${e.id}">${kalan(e) ? 'Yerimi ayırt' : 'Yedek listeye yazıl'}</button>`}<a class="dugme ikinci" href="#etkinlik-${e.id}">İncele</a></div></div></article>`;
}
function xpSerit() {
  if (!uyelik.var) return `<div class="s3 davetli">${canliSerit()}</div>`;
  const k = kazanc(), s = seviyeNo(k), y = SEVIYE[s + 1], bas = SEVIYE[s][0];
  return `<a class="kart xp s3" href="#profil">${ilgiCiz(s + 1, 32)}<span><b>${SEVIYE[s][1]}</b><span class="ince">${y ? `“${y[1]}” için ${bin(y[0] - k)} puan` : 'En üst seviyedesin'}</span></span><strong>${bin(bakiye())}<small>puan</small></strong><i style="--d:${y ? Math.round(((k - bas) / (y[0] - bas)) * 100) : 100}%"></i></a>`;
}
const etkPano = (e) => `<a class="pano" href="#etkinlik-${e.id}">${etkAfis(e)}${gunKutu(e.tarih)}${biletEtiket(e)}<span class="yazi"><h2>${esc(e.ad)}${ornekEt(e)}</h2><span>${GUNLER[isoOku(e.tarih).getDay()]} ${esc(e.bas)}, ${esc(e.yer)}</span><b class="kalan">${kalanYazi(e)}</b></span></a>`;
const kulupMini = (k) => { const n = canli(k.kisiler).length, b = !!k.kisiler?.[ben]; return `<a class="kart topluluk-kart" href="#kulup-${k.id}"><span><h3>${esc(k.ad)}${ornekEt(k)}</h3><span class="ince">${esc(k.gun)}</span></span><span>${ekipCiz(Math.min(6, Math.max(1, n)), Math.min(6, n) - (b ? 1 : 0), b)}<b class="say">${b ? 'Üyesin' : `${n} üye`}</b></span></a>`; };
/* Eğitim ve fırsatlar tek bölümde, iki sekmede: ana sayfa uzamasın */
function sanaGore() {
  const sec = ui.anaSec || 'egitim', kurs = ilanlar().filter((x) => x.tur === 'Kurs'), is = ilanlar().filter((x) => x.tur !== 'Kurs');
  const usta = ustalar_().filter((u) => !ciragim(u)).slice(0, 2).map((u) => `<li><a class="satir-link" href="#usta-${u.id}"><span><b>Bir gün ${esc(u.is).toLocaleLowerCase('tr')} yanında${ornekEt(u)}</b><span class="ince">${esc(u.ad)}, ${esc(u.yer)}</span></span>${ikon('ileri', 20)}</a></li>`);
  const hediye = hediyeler().filter((h) => kalanStok(h) && !h.alan?.[ben] && uyelik.var && h.puan <= bakiye()).slice(0, 1).map((h) => `<li><a class="satir-link" href="#firsatlar"><span><b>${esc(h.ad)}${ornekEt(h)}</b><span class="ince">${h.puan} puanla alabilirsin</span></span>${ikon('hediye', 20)}</a></li>`);
  const l = sec === 'egitim' ? [...kurs.slice(0, 2).map(ilanSatir), ...usta] : [...is.slice(0, 3).map(ilanSatir), ...hediye];
  return `<section class="s9">${baslik('Sana göre', sec === 'egitim' ? 'ustalar' : 'firsatlar', sec === 'egitim' ? 'Usta-çırak' : 'Fırsatlar')}
    <div class="secenek tam" role="group" aria-label="Öneri türü">${[['egitim', 'Eğitim'], ['firsat', 'Staj, burs, hediye']].map(([k, ad]) => `<button data-is="ana-sec" data-id="${k}" aria-pressed="${k === sec}">${ad}</button>`).join('')}</div>
    <ul class="satirlar">${l.join('') || `<li class="satir-link"><span class="ince">${sec === 'egitim' ? 'Şu an açık kurs yok. Yenisi gelince burada görünür.' : 'Şu an açık ilan yok. Yenisi gelince burada görünür.'}</span></li>`}</ul></section>`;
}
const dipnot = () => `<p class="ic ince dipnot">Lüleburgaz Kent Konseyi Gençlik Meclisi için hazırlanan deneme sürümüdür. “Biz yaptık” bölümündeki işler gerçektir; ${Depo.sunucu ? '“Örnek” etiketli kayıtlar gösterim içindir' : 'diğer etkinlikler, kişiler ve sayılar örnektir'}.</p>`;
const haberler = (n) => { const l = duyurular().slice(0, n); return `<section class="s5">${baslik('Meclisten', 'duyurular')}${l.length ? `<ul class="haberler">${l.map(duyuruSatir).join('')}</ul>` : '<div class="bos">Henüz duyuru yok.</div>'}</section>`; };
const sozSende = () => {
  const p = katildiklarim().find((e) => !e.geri?.[ben]), a = Depo.liste('anket').filter((x) => x.acik).sort((x, y) => y.t - x.t)[0];
  return a || p || oylamaKart() ? `<section class="s7">${baslik('Söz sende')}<div class="soz">${a || p ? `<div class="kart sozluk">${a ? nabiz(a) : ''}${p ? puanla(p) : ''}</div>` : ''}${oylamaKart()}</div></section>` : '';
};

Object.assign(SAYFALAR, {
  ana() {
    const l = etkinlikler(), b = biletler()[0], bb = b && biletim(b), one = l.find((e) => !biletim(e) && kalan(e)) || l[0], diger = l.filter((e) => e !== one), k = kulupler_('yayin').slice(0, 6);
    const soru = b && bb.durum === 'hazir' && !bb.onay && gunFark(b.tarih) <= 3;
    return `<div class="ic ana">${ustSatir()}${selam()}
      <div class="ana-orta">
        ${b && b !== one ? `<section class="s1">${kucukBilet(b)}${soru ? `<div class="gelir"><span>${gunFark(b.tarih) ? `${gunFark(b.tarih)} gün kaldı.` : 'Bugün!'} Geliyor musun?</span><button class="oy" data-is="gelirim" data-id="${b.id}">Geliyorum</button><a class="duz" href="#bilet-${b.id}">Gelemem</a></div>` : ''}</section>` : ''}
        ${one ? oneCikan(one) : ''}
        ${diger.length ? `<section class="s4">${baslik('Yaklaşan etkinlikler', 'etkinlikler')}<div class="serit" id="serit">${diger.map(etkPano).join('')}</div></section>` : ''}
        <section class="siluet fikir-pano s6">${siluet(baslik('Fikirler destekle büyüyor', 'fikirler'), 'Fikirlerin destek sayıları')}</section>
        ${k.length ? `<section class="s8">${baslik('Topluluklar', 'kulupler')}<div class="kaydir">${k.map(kulupMini).join('')}</div></section>` : ''}
      </div>
      <div class="ana-yan">${xpSerit()}${haberler(2)}${sozSende()}${sanaGore()}</div>
    </div>${dipnot()}`;
  },

  kesfet() {
    const d = damgam().length, n = ilanlar().length;
    const kart = (git_, ciz_, ad, alt, sinif = '') => `<a class="k-kart ${sinif}" href="#${git_}">${gorsel(ciz_)}<span><b>${ad}</b><span>${alt}</span></span></a>`;
    return `<div class="ic alan">${ustSatir()}<h1 style="margin:22px 0 16px">Keşfet</h1>
      <div class="arama" role="search">${ikon('ara', 22)}<input type="search" id="arama" aria-label="Uygulamada ara" placeholder="Etkinlik, fikir, kulüp, ilan ara" autocomplete="off" maxlength="40" value="${esc(ui.aranan || '')}"></div>
      <div class="bulunan" id="bulunan" aria-live="polite">${aramaSonucu(ui.aranan)}</div></div>
      <section class="ic">${baslik('Etkinlikler', 'etkinlikler')}<ul class="satirlar cift">${etkinlikler().slice(0, 4).map(etkSatir).join('') || '<li class="satir-link ince">Yeni etkinlikler hazırlanıyor.</li>'}</ul></section>
      ${haftaSeridi()}
      <section class="ic bolum">${baslik('Kentte seni bekleyenler')}<div class="k-izgara">
        ${kart('firsatlar', 'kahve', 'Fırsatlar', 'Hediye, indirim, çekiliş')}
        ${kart('pano', 'k_pano', 'Pano', `${n} staj, iş, burs ve kurs`)}
        ${kart('ustalar', 'k_usta', 'Usta-çırak', 'Bir mesleği bir gün yanında gör')}
        ${kart('pasaport', 'k_pasaport', 'Burgaz pasaportu', d ? `${d} damgan var` : 'Kenti gez, damga topla')}</div>
      <a class="yardim-serit" href="#yardim">${ikon('telefon', 26)}<span><b>Yardıma ihtiyacın mı var?</b><span>Ücretsiz ve resmî destek hatları</span></span>${ikon('ileri', 20)}</a></section>`;
  },

  uret() {
    const benim = fikirler().filter((f) => f.sahip === ben || f.ekip?.[ben]), yapilan = fikirler().filter((f) => evre(f) === 'yapiliyor' && !benim.includes(f)), g = gorevler(), ara = g.reduce((t, x) => t + Math.max(0, x.kisi - ekipte(x)), 0);
    const ekipArayan = acikFikirler().filter((f) => { const n = canli(f.ekip).length; return n && n < 3 && !f.ekip?.[ben]; }).slice(0, 3);
    const yol = (f) => { const d = evre(f), a = d === 'olmadi' ? ['destek', 'gundem', 'yanit', 'olmadi'] : ['destek', 'gundem', 'yanit', 'yapiliyor', 'bitti'], s = a.indexOf(d); return `<li><a class="kart is-kart" href="#fikir-${f.id}"><h3>${esc(f.ad)}${ornekEt(f)}</h3><span class="ince">${oy(f)} destek${canli(f.ekip).length ? `, ekipte ${canli(f.ekip).length} kişi` : ''}</span><ol class="yolculuk az" aria-label="Durum: ${EVRE[d]}">${a.map((x, i) => `<li class="${i < s ? 'gecti' : i === s ? 'simdi' : ''}"><i>${i < s || (i === s && x === 'bitti') ? ikon('tamam', 16, 3) : ''}</i>${EVRE[x]}</li>`).join('')}</ol></a></li>`; };
    const kart = (ic, renk, ad, alt, ek) => `<${ek.startsWith('href') ? 'a' : 'button'} class="kart" ${ek} style="--r:${renk}"><i>${ikon(ic, 23)}</i><span><b>${ad}</b><span>${alt}</span></span></${ek.startsWith('href') ? 'a' : 'button'}>`;
    return `<div class="ic alan">${ustSatir()}<h1 style="margin:22px 0 16px">Üret</h1>
      <div class="uretim"><button class="kart ilk" data-is="ac" data-id="fikir"><i>${ikon('fikir', 25)}</i><span><b>Burgaz’da neyi değiştirelim?</b><span>Fikrini yaz. ${ayar().esik} desteği geçerse ekip ${ayar().yanitGun} gün içinde yanıt verir.</span></span></button>
        ${kart('kisiler', '#7C3AED', 'Kulüp öner', 'Üç kişi yeter', 'data-is="ac" data-id="kulup"')}
        ${kart('kalp', '#EA580C', 'Gönüllü ol', ara ? `${ara} kişi aranıyor` : 'Ekipler tamam', 'href="#gonullu"')}
        ${kart('takvim', '#2563EB', 'Yer ayır', 'Prova odası, tezgâh, ses', 'href="#yerler"')}
        ${kart('lamba', '#0E8BA3', 'Sorun bildir', 'Çözülene kadar izle', 'href="#sorunlar"')}</div></div>
      <div class="ic">
      ${benim.length ? `<section class="bolum" style="padding-top:10px">${baslik('Senin işlerin')}<ul class="is-liste">${benim.map(yol).join('')}</ul></section>` : ''}
      ${yapilan.length ? `<section class="bolum">${baslik('Şu an yapılanlar', 'fikirler', 'Fikir bankası')}<ul class="is-liste">${yapilan.map(yol).join('')}</ul></section>` : ''}
      ${ekipArayan.length ? `<section class="bolum">${baslik('Ekip arkadaşı arayan fikirler')}<ul class="satirlar">${ekipArayan.map((f) => `<li><a class="satir-link" href="#fikir-${f.id}"><span><b>${esc(f.ad)}${ornekEt(f)}</b><span class="ince">Ekip olmak için ${3 - canli(f.ekip).length} kişi daha</span></span>${ikon('ileri', 20)}</a></li>`).join('')}</ul></section>` : ''}
      <section class="bolum">${baslik('Destek bekleyen fikirler', 'fikirler', 'Fikir bankası')}<ul class="satirlar cift">${acikFikirler().filter((f) => evre(f) === 'destek' && !destekli(f)).slice(0, 4).map(fikirSatir).join('') || '<li class="satir-link ince">Hepsini destekledin. Sıradaki fikir senden gelsin.</li>'}</ul></section>
      ${oylamaKart() ? `<section class="bolum">${oylamaKart()}</section>` : ''}</div>`;
  },

  topluluk() {
    const k = kulupler_('yayin'), o = kulupler_('oneri'), g = gorevler().find((x) => !gorevim(x) && ekipte(x) < x.kisi);
    return `<div class="ic alan" style="padding-bottom:0">${ustSatir()}<h1 style="margin:22px 0 0">Topluluk</h1></div>${canliSerit()}
      <div class="ic"><section class="bolum">${baslik('Kulüpler', 'kulupler')}${k.length ? `<ul class="satirlar cift">${k.slice(0, 4).map(kulupKart).join('')}</ul>` : '<div class="bos">Henüz kulüp yok. İlkini sen öner.</div>'}
        ${o.length ? `<a class="satir-link" href="#kulupler"><span><b>${o.length} kulüp kurulmayı bekliyor</b><span class="ince">Üç kişi olunca ekip yer ve gün ayarlar</span></span>${ikon('ileri', 20)}</a>` : ''}<button class="dugme ikinci" style="margin-top:14px" data-is="ac" data-id="kulup">${ikon('arti', 21)}Kulüp öner</button></section></div>
      <div class="ic ikili"><div class="bolum">${haberler(3)}</div>${g ? `<section class="bolum">${baslik('Bir el daha lazım', 'gonullu', 'Görevler')}<ul class="satirlar">${gorevSatir(g)}</ul></section>` : ''}</div>
      ${yaptikBolumu()}
      ${hesapBolumu()}`;
  }
});

/* ---------- Arama ---------- */
const duzYazi = (s) => String(s ?? '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (h) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }[h]));
function aramaSonucu(soz) {
  const k = duzYazi(soz).split(/\s+/).filter(Boolean);
  if (k.join('').length < 2) return '';
  const l = [
    ...etkinlikler().map((e) => ['Etkinlik', e, `etkinlik-${e.id}`, `${e.tur} ${e.yer} ${e.metin}`, `${gunAy(e.tarih)}, ${e.yer}`, 'takvim']),
    ...fikirler().map((f) => ['Fikir', f, `fikir-${f.id}`, `${f.konu} ${f.metin}`, `${oy(f)} destek`, 'fikir']),
    ...kulupler_('yayin').map((x) => ['Kulüp', x, `kulup-${x.id}`, x.metin, x.gun, 'kisiler']),
    ...ilanlar().map((x) => [x.tur, x, `ilan-${x.id}`, `${x.kurum} ${x.metin}`, `${x.kurum}, ${sonGunYazi(x.son).toLocaleLowerCase('tr')}`, 'pano']),
    ...ustalar_().map((u) => ['Usta-çırak', { ...u, ad: u.is }, `usta-${u.id}`, `${u.ad} ${u.metin}`, u.ad, 'cekic']),
    ...Depo.liste('yer').map((y) => ['Yer', y, `yer-${y.id}`, y.metin, y.metin, 'yer']),
    ...Object.entries(BASLIK).filter(([h]) => !['panel', 'sunum', 'kupon', 'yer', 'usta', 'kulup', 'ilan', 'yapilan', 'canli', 'cekilis'].includes(h)).map(([h, ad]) => ['Sayfa', { ad }, h, '', 'Sayfayı aç', 'ileri'])
  ].map((x) => { const ad = duzYazi(x[1].ad), hepsi = `${ad} ${duzYazi(x[0])} ${duzYazi(x[3])}`; return [k.every((s) => hepsi.includes(s)) ? (k.every((s) => ad.includes(s)) ? 2 : 1) : 0, x]; }).filter(([p]) => p).sort((a, b) => b[0] - a[0]).slice(0, 8);
  return l.length ? `<ul class="satirlar">${l.map(([, [tur, x, git_, , alt, ic]]) => `<li><a class="satir-link" href="#${git_}"><span><b>${esc(x.ad)}${ornekEt(x)}</b><span class="ince">${esc(tur)}. ${esc(alt)}</span></span>${ikon(ic, 20)}</a></li>`).join('')}</ul>` : `<div class="bos">“${esc(soz)}” için sonuç yok.<a href="#uret">Aradığını fikir olarak öner</a></div>`;
}
$('#sayfa').addEventListener('input', (o) => { if (o.target.id !== 'arama') return; ui.aranan = o.target.value; $('#bulunan').innerHTML = aramaSonucu(ui.aranan); });
EYLEM['ana-sec'] = (id) => { ui.anaSec = id; ciz(true); };
