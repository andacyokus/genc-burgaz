/* Genç Burgaz: canlı ekran. Toplantıda perdede, aynı anda herkesin telefonunda.
   Her üye siluete bir figür olarak eklenir; yorum yazdıkça, beğendikçe boyu uzar. */

const canliAdres = () => (Depo.sunucu ? new URL('./', location.href.split('#')[0]).href : 'https://andacyokus.github.io/genc-burgaz/');
const kisaAdres = () => canliAdres().replace(/^https?:\/\//, '').replace(/\/$/, '');
/* Kişinin görünen katkısı: yalnızca üyelerin zaten gördüğü yorum, beğeni, tepki */
function katkilar() {
  const k = {}, art = (u, n) => { if (u) k[u] = (k[u] || 0) + n; };
  for (const y of sosyal.yorumlar()) { if (y.durum) continue; art(y.uye, 3); y.begeni.forEach((u) => art(u, 1)); Object.keys(y.tepki).forEach((u) => art(u, 1)); art(y.uye, y.onem.length * 3); }
  for (const f of Depo.liste('fikir')) { for (const [, g] of canli(f.gorus)) art(g.kisi === ben ? sosyal.ben() : g.kisi, 2); for (const [u] of canli(f.ekip)) art(u === ben ? sosyal.ben() : u, 2); }
  return k;
}
function hareketler(n = 6) {
  const l = [];
  for (const u of sosyal.uyeler()) l.push({ t: u.t, u: u.uid, y: 'katıldı' });
  for (const y of sosyal.yorumlar()) if (!y.durum && gercek(y.uye)) { const e = etk(y.yer.split('-')[1]); l.push({ t: y.t, u: y.uye, y: `yorum yazdı${e ? `: ${e.ad}` : ''}` }); for (const o of y.onem) l.push({ t: o.t, u: y.uye, y: `, yorumuyla yıldız aldı`, bitisik: 1 }); }
  for (const f of fikirler()) { if (Depo.sunucu && f.ornek) continue; if (f.t > 1e12 && f.sahip) l.push({ t: f.t, y: `Yeni fikir: ${f.ad}` }); for (const o of sosyal.onem(`fikir_${f.id}`)) l.push({ t: o.t, y: `Bir fikir yıldız aldı: ${f.ad}` }); }
  for (const e of etkinlikler()) for (const k of katilan(e)) if (k.t > 1e12 && gercek(k.kid) && !String(k.kid).includes('~')) l.push({ t: k.t, y: `Bir kişi yer ayırttı: ${e.ad}` });
  return l.filter((x) => x.t > 1e12).sort((a, b) => b.t - a.t).slice(0, n);
}
/* Canlı ekran yalnızca gerçek katılımı sayar; gösterim kayıtları (“ornek_”) dışarıda kalır */
const gercek = (u) => !String(u).startsWith('ornek_');
const canliSayilar = () => { const y = sosyal.yorumlar().filter((x) => !x.durum); return [[y.filter((x) => gercek(x.uye)).length, 'yorum'], [y.reduce((t, x) => t + x.begeni.filter(gercek).length + Object.keys(x.tepki).filter(gercek).length, 0), 'beğeni ve emoji'], [Depo.liste('fikir').reduce((t, f) => t + oy(f) - (Depo.sunucu && f.ornek ? (f.oy || 0) + canli(f.destek).filter(([k]) => !gercek(k)).length : 0), 0), 'fikir desteği'], [etkinlikler().reduce((t, e) => t + katilan(e).filter((k) => gercek(k.kid)).length, 0), 'ayrılan yer']]; };

SAYFALAR.canli = () => {
  if (!uyelik.var && !GB.panel) return `<div class="canli-sahne"><div class="c-ic"><div class="c-ust"><a class="marka" href="#ana">${LOGO(34)}Genç Burgaz</a></div><div class="davet"><h1>Canlı ekranı üyeler görür</h1><p>Yarım dakikada üye ol, figürün siluete eklensin.</p><button class="dugme canli genis" data-is="ac" data-id="uyeol">Üye ol</button><button class="duz" data-is="ac" data-id="giris">Giriş yap</button></div></div></div>`;
  return `<div class="canli-sahne"><div class="c-ic">
    <div class="c-ust"><a class="marka" href="#${GB.panel ? 'panel' : 'ana'}">${LOGO(34)}Genç Burgaz</a><span class="c-acik" id="c-acik"></span>${GB.panel ? `<a class="yuvarlak" href="#panel-canli" aria-label="Canlı ekranı kapat">${ikon('kapat', 20)}</a>` : ''}</div>
    <div class="c-orta"><div><p class="c-buyuk"><b id="c-uye">0</b><span>kişi Burgaz’ın<br>siluetinde</span></p><ul class="c-sayi" id="c-sayi"></ul></div>
      <figure class="c-qr">${qr(canliAdres())}<figcaption>${Depo.sunucu ? 'Okut, sen de katıl' : 'Canlı adres kurulunca çalışır'}<span>${esc(kisaAdres())}</span></figcaption></figure></div>
    <ul class="c-kisiler" id="c-kisiler"></ul>
    <ol class="c-hareket" id="c-hareket" aria-live="polite" aria-label="Son hareketler"></ol></div></div>`;
};
/* Sayfa baştan çizilmez: yeni gelen figür yerden yükselir, var olanların boyu yumuşakça değişir */
function canliGuncelle() {
  const k = $('#c-kisiler'); if (!k) return;
  const l = sosyal.uyeler(), kat = katkilar(), acik = new Set(sosyal.acik()), ilk = !k.dataset.hazir;
  const yaz = (sec, h) => { const e = $(sec); if (e && e._son !== h) { e.innerHTML = h; e._son = h; } };
  yaz('#c-uye', String(l.length));
  yaz('#c-acik', Depo.bagli === false ? 'Bağlantı bekleniyor' : `${acik.size} kişi çevrimiçi`);
  yaz('#c-sayi', canliSayilar().map(([n, ad]) => `<li><b>${bin(n)}</b>${ad}</li>`).join(''));
  const var_ = new Map($$('li', k).map((x) => [x.dataset.u, x]));
  /* Perdede figürler tek sırayı doldurur: kalabalık arttıkça incelir */
  const en = k.clientWidth, bosluk = innerWidth >= 760 ? 14 : 8, w = innerWidth >= 760 ? Math.max(58, Math.min(136, (en - bosluk * (l.length - 1)) / Math.max(1, l.length))) : (en - bosluk * 4) / 5;
  const tek = l.length * (w + bosluk) - bosluk <= en + 1, oran = tek && innerWidth >= 760 ? Math.max(1, Math.min(2.3, (innerHeight - 560) / 190)) : 1;
  k.style.setProperty('--w', `${Math.floor(w)}px`); k.style.gap = `22px ${bosluk}px`;
  for (const u of l) {
    let li = var_.get(u.uid); var_.delete(u.uid);
    if (!li) { li = document.createElement('li'); li.dataset.u = u.uid; li.innerHTML = '<span class="c-kafa"></span><u></u><em></em>'; if (!ilk) li.className = 'yeni'; k.append(li); }
    li.style.setProperty('--b', Math.round(Math.min(150, 34 + (avRenk(u.uid) * 7) + Math.min(24, kat[u.uid] || 0) * 4.5) * oran));
    li.classList.toggle('acik', acik.has(u.uid)); li.classList.toggle('yon', !!u.yonetici);
    const a = avatar(u.uid, 76); if (li._a !== a) { $('.c-kafa', li).innerHTML = a; li._a = a; }
    const ad = u.unvan ? `${u.ad}, ${u.unvan}` : u.ad; if (li._ad !== ad) { $('em', li).textContent = u.ad; li.title = ad; li._ad = ad; }
  }
  for (const li of var_.values()) li.remove();
  k.dataset.hazir = 1;
  yaz('#c-hareket', hareketler().map((x) => `<li>${x.u ? `${avatar(x.u, 30)}<span><b>${esc(uyeAd(x.u))}</b>${x.bitisik ? '' : ' '}${esc(x.y)}</span>` : `<i>${LOGO(22)}</i><span>${esc(x.y)}</span>`}<time>${nezaman(x.t)}</time></li>`).join(''));
}
/* Ana sayfadaki ince şerit */
const canliSerit = () => {
  if (!uyelik.var) return Depo.sunucu ? `<div class="ic"><button class="canli-serit" data-is="ac" data-id="uyeol">${LOGO(38)}<span><b>Siluete katıl</b><span>Üye ol, etkinlikte yerini ayırt, fikrini yaz.</span></span>${ikon('ileri', 22)}</button></div>` : '';
  const l = sosyal.uyeler(), a = sosyal.acik(); if (!l.length) return '';
  return `<div class="ic"><a class="canli-serit" href="#canli">${avDizi([...new Set([...a, ...l.map((x) => x.uid).reverse()])], 4)}<span><b>${l.length} üye</b><span>${a.length ? `${a.length} kişi şu an burada` : 'Canlı ekranı aç'}</span></span>${ikon('ileri', 22)}</a></div>`;
};
setInterval(() => { if ($('#c-hareket')) canliGuncelle(); }, 20000);
addEventListener('resize', () => canliGuncelle());
