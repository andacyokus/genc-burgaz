/* Genç Burgaz: "Biz yaptık". Biten her iş şehrin siluetine bir bina ekler. Fotoğraflar, anılar, sunum ve sosyal hesaplar. */

/* ---------- Fotoğraf ---------- */
/* f: sayfanın dosya alanındaki kimlik. v: yalnızca bu tarayıcıda duran küçük kopya. k: takvim için minik kopya */
const guvenliVeri = (v) => (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v || '') ? v : '');
const fotoKaynak = (f) => (f?.r && Depo.sunucu ? guvenliVeri(Depo.resim(f.r) || f.k) : /^[\w-]{16,64}$/.test(f?.f || '') ? `/_blob/${f.f}` : guvenliVeri(f?.v));
const fotolar = (x) => canli(x?.foto).filter(([, f]) => !f.kaldir && fotoKaynak(f)).map(([id, f]) => ({ id, ...f })).sort((a, b) => a.t - b.t);
const kapak = (x) => { const f = fotolar(x)[0] || (x.kapak && fotoKaynak(x.kapak) ? x.kapak : null); return `<span class="kapak">${x.afis ? afis(x.afis) : gorsel(x.cizim || 'k_gonullu')}${f ? `<img src="${esc(fotoKaynak(f))}" alt="${esc(f.alt || '')}" loading="lazy">` : ''}</span>`; };
/* Açılmayan fotoğraf yerine alttaki çizim görünsün */
document.addEventListener('error', (o) => { if (o.target.tagName !== 'IMG') return; if (o.target.dataset.afis) o.target.outerHTML = afis(o.target.dataset.afis); else o.target.remove(); }, true);

/* Fotoğraf yeniden çizilerek küçülür; konum gibi gizli bilgiler de bu sırada düşer */
async function fotoHazirla(dosya, buyuk) {
  const r = dosya instanceof HTMLCanvasElement ? dosya : await createImageBitmap(dosya, { imageOrientation: 'from-image' });
  const boya = (kenar) => { const o = Math.min(1, kenar / Math.max(r.width, r.height)), t = document.createElement('canvas'); t.width = Math.round(r.width * o); t.height = Math.round(r.height * o); t.getContext('2d').drawImage(r, 0, 0, t.width, t.height); return t; };
  const k = boya(96).toDataURL('image/jpeg', .6), t = boya(buyuk || (Depo.sunucu ? 1400 : Depo.ortak ? 1800 : 900)), olcu = { k, w: t.width, h: t.height };
  if (Depo.sunucu) return { r: await Depo.resimYukle(t.toDataURL('image/jpeg', .76)), ...olcu };
  if (!Depo.ortak) return { v: t.toDataURL('image/jpeg', .72), ...olcu };
  const y = await varlik.upload(await new Promise((s) => t.toBlob(s, 'image/jpeg', .84)));
  return { f: y.id, ...olcu };
}
const FOTO_HATA = { quota_or_state: 'Fotoğraf alanı doldu. Önce kullanmadığın birkaç fotoğrafı kaldır.', rate_limited: 'Çok hızlı oldu, bir dakika sonra yeniden dene.', upstream_auth: 'Oturumun kapanmış, sayfayı yenile.' };

/* ---------- Biten işler ---------- */
/* Elle yazılan işler; yanında kendiliğinden gelenler: geçmiş etkinlik, hayata geçen fikir, çözülen sorun */
function yapilanlar() {
  const l = Depo.liste('is').filter((x) => !x.gizli && !x.ornek).map((x) => ({ ...x, kol: 'is', git: `yapilan-${x.id}`, foto: { ...(x.etk && etk(x.etk)?.foto), ...x.foto } }));
  const bagli = (k) => new Set(l.map((x) => x[k]).filter(Boolean)), e_ = bagli('etk'), f_ = bagli('fikir');
  for (const e of gecmis()) if (!e.ornek && !e_.has(e.id) && gelen(e).length) l.push({ id: e.id, kol: 'etkinlik', ad: e.ad, sonuc: `${gelen(e).length} kişi aynı salonda`, metin: e.metin, kisi: gelen(e).length, tarih: e.tarih, yer: e.yer, foto: e.foto, kapak: e.kapak, afis: e.afis, git: `etkinlik-${e.id}` });
  for (const f of fikirler()) if (evre(f) === 'bitti' && !f.ornek && !f_.has(f.id)) l.push({ id: f.id, kol: 'fikir', ad: 'Hayata geçen fikir', sonuc: f.ad, metin: f.adim?.at(-1)?.metin || f.metin, kisi: oy(f), tarih: f.adim?.at(-1)?.t || f.tarih || simdiki(), cizim: 'k_kulup', git: `fikir-${f.id}` });
  for (const s of Depo.liste('sorun')) if (s.durum === 'cozuldu' && !s.gizli && !s.ornek) l.push({ id: s.id, kol: 'sorun', ad: 'Çözülen sorun', sonuc: `${s.ad}: çözüldü`, metin: s.adim?.at(-1)?.metin || '', kisi: gorenSay(s), tarih: s.adim?.at(-1)?.t || simdiki(), cizim: 'k_sorun', git: 'sorunlar' });
  return l.sort((a, b) => b.tarih.localeCompare(a.tarih) || (b.t || 0) - (a.t || 0));
}
const kisiYazi = (x) => (!x.kisi ? '' : { is: `${x.kisi} genç`, etkinlik: `${x.kisi} genç`, fikir: `${x.kisi} destek`, sorun: `${x.kisi} kişi bildirdi` }[x.kol]);
const ayYil = (t) => `${AYLAR[isoOku(t).getMonth()]} ${t.slice(0, 4)}`;
const bagla = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ve ${l.at(-1)}`);
/* Yalnızca bilinen sayılar yazılır: ölçüsü girilmiş işler, katılım, gönüllü saat */
const tonYazi = (n) => (n >= 1000 ? `${String(Math.round(n / 100) / 10).replace('.', ',')} ton` : `${bin(n)} kg`);
function sayilar(l) {
  const o = {}; for (const x of l) if (x.olcu?.n) o[x.olcu.birim] = (o[x.olcu.birim] || 0) + x.olcu.n;
  const k = l.filter((x) => x.kol === 'is' || x.kol === 'etkinlik').reduce((t, x) => t + (x.kisi || 0), 0), s = l.reduce((t, x) => t + (x.saat || 0), 0);
  return [`${l.length} iş`, ...Object.entries(o).map(([b, n]) => `yaklaşık ${tonYazi(n)} ${b}`), k ? `${bin(k)} katılım` : '', s ? `${bin(s)} gönüllü saat` : ''].filter(Boolean);
}
const ozetIs = (l) => `Lüleburgazlı gençlerden ${bagla(sayilar(l))}.`;

const RENK_IS = { is: 'var(--art2)', etkinlik: 'var(--canli)', fikir: 'var(--koyu-ust)', sorun: 'var(--koyu-alt)' };
/* Bir işin binası: emek veren sayısı biliniyorsa ona, bilinmiyorsa işin büyüklüğüne göre uzar */
function binaCiz(x) {
  const boy = x.kisi ? Math.min(1, Math.sqrt(x.kisi / 90)) : [0, .16, .52, 1][x.boy || 1], h = Math.round(104 + boy * 104), n = x.kisi ? Math.round(x.kisi / 5) : 2 + (x.boy || 1) * 4;
  let p = '';
  for (let i = 0, y = h - 22; y > 74 && i < n; y -= 16) for (const sx of [11, 27]) if (i++ < n) p += `<rect x="${sx}" y="${y}" width="8" height="10" rx="2"/>`;
  return `<svg viewBox="0 0 46 ${h}" width="46" height="${h}" aria-hidden="true">${figur(0, h, 46, h, x.kol === 'is' && x.boy ? ['', 'var(--koyu-alt)', 'var(--art2)', 'var(--canli)'][x.boy] : RENK_IS[x.kol])}<g fill="var(--koyu)">${p}</g></svg>`;
}
const bosBina = `<svg viewBox="0 0 74 176" width="74" height="176" aria-hidden="true">${figur(2, 176, 70, 172, 'none', 'stroke="currentColor" stroke-width="3" stroke-dasharray="7 7"')}</svg>`;
function binalar(l, sec) {
  const s = [...l].reverse();
  return `<div class="binalar" id="binalar" role="group" aria-label="Biten işler">${s.map((x) => `<button data-is="is-sec" data-id="${x.kol}.${x.id}" aria-pressed="${x === sec}" aria-label="${esc(x.sonuc || x.ad)}, ${ayYil(x.tarih)}">${binaCiz(x)}</button>`).join('')}<a href="#kesfet" class="siradaki" aria-label="Sıradaki iş senin">${bosBina}<span>Sıradaki senin</span></a></div>`;
}
const hikayeKart = (x) => `<li><a class="hikaye" href="#${x.git}">${kapak(x)}<span><h3>${esc(x.sonuc || x.ad)}</h3><span class="ince">${esc(x.ad)}, ${ayYil(x.tarih)}${x.kisi ? `. ${kisiYazi(x)}` : ''}${x.ornek ? '. Örnek kayıt' : ''}</span></span></a></li>`;
function yaptikBolumu() {
  const l = yapilanlar();
  return l.length ? `<section class="ic bolum">${baslik('Biz yaptık', 'yaptik')}<p class="metin" style="margin:-6px 0 14px">${ozetIs(l)}</p><ul class="hikayeler">${l.filter((x) => x.kol !== 'sorun').slice(0, 2).map(hikayeKart).join('')}</ul></section>` : '';
}

SAYFALAR.yaptik = () => {
  const l = yapilanlar(), sec = l.find((x) => `${x.kol}.${x.id}` === ui.yapSec) || l[0], yillar = [...new Set(l.map((x) => x.tarih.slice(0, 4)))];
  if (!l.length) return `<div class="siluet alan" style="min-height:100vh"><div class="ic">${ustSatir(['kesfet', 'Keşfet'])}<h1 style="margin:22px 0 8px">Biz yaptık</h1><p>İlk iş bitince burada ilk bina yükselecek.</p><div class="binalar">${bosBina}</div></div></div>`;
  return `<div class="siluet alan"><div class="ic">${ustSatir(['kesfet', 'Keşfet'])}<h1 class="dev">Biz yaptık</h1><p style="max-width:46ch">${ozetIs(l)} Biten her iş şehre bir bina ekliyor.</p>${binalar(l, sec)}
      <div class="secili"><a href="#${sec.git}"><h3>${esc(sec.sonuc || sec.ad)}</h3><p>${esc(sec.ad)}, ${ayYil(sec.tarih)}${sec.kisi ? `. ${kisiYazi(sec)}` : ''}</p></a><a class="oy" href="#${sec.git}">Hikâyesi</a></div></div></div>
    <div class="ic"><div class="p-eylem" style="margin-top:24px"><a class="dugme" href="#sunum">${ikon('oynat', 20)}Sunum olarak göster</a></div>
      ${yillar.map((y) => `<section class="bolum"><h2 class="yil">${y}</h2><ul class="hikayeler iri">${l.filter((x) => x.tarih.startsWith(y)).map(hikayeKart).join('')}</ul></section>`).join('')}
      <div class="yanit"><h2>Sıradaki binayı sen dik</h2><p>Bir fikirle başlıyor. Yeterli destek gelince ekip seninle kuruyor.</p><button class="dugme" data-is="ac" data-id="fikir">Fikrini yaz</button></div><p class="ince dipnot">Bilgiler Gençlik Meclisi’nin kendi gönderilerinden ve belediye haberinden derlendi. Kaynağı her işin sayfasında.</p></div>${hesapBolumu()}`;
};

SAYFALAR.yapilan = (id) => {
  const x = yapilanlar().find((y) => y.kol === 'is' && y.id === id);
  if (!x) return yok('yaptik', 'Biz yaptık', 'Bu kayıt artık yok');
  const f = fotolar(x), fk = x.fikir && Depo.al('fikir', x.fikir), url = /^https:\/\//.test(x.kaynak?.url || '') ? x.kaynak.url : '';
  return `<div class="ic alan">${ustSatir(['yaptik', 'Biz yaptık'])}<div class="is-bas">${kapak(x)}<div><h1>${esc(x.sonuc || x.ad)}</h1><p class="metin" style="font-size:1.08rem">${esc(x.metin)}</p><p class="ince">${esc(x.ad)}. ${x.gunsuz ? ayYil(x.tarih) : `${gunAy(x.tarih)} ${x.tarih.slice(0, 4)}`}${x.yer ? `, ${esc(x.yer)}` : ''}${x.ornek ? '. Örnek kayıt' : ''}</p>${url ? `<a class="duz" href="${esc(url)}" target="_blank" rel="noopener">Kaynak: ${esc(x.kaynak.ad || 'bağlantı')}</a>` : ''}</div></div>
    ${x.once && x.sonra ? `<div class="once-sonra"><section><h2>Önce</h2><p>${esc(x.once)}</p></section><section><h2>Şimdi</h2><p>${esc(x.sonra)}</p></section></div>` : ''}
    <div class="ikili">${x.kisi ? `<section class="bolum">${baslik(`${x.kisi} genç emek verdi`)}${salon(x.kisi, x.kisi, false)}${x.saat ? `<p class="metin" style="margin-top:12px">Toplam ${x.saat} gönüllü saat.</p>` : ''}</section>` : ''}
    ${fk ? `<section class="bolum">${baslik('Fikirden sonuca', `fikir-${fk.id}`, 'Fikir')}<ol class="akis dikey"><li><b>Fikir</b><span>${esc(fk.metin || fk.ad)}</span></li><li><b>${oy(fk)} destek</b><span>Gündeme girdi, ekip yanıtladı.</span></li>${(fk.adim || []).map((a) => `<li><b>${gunAy(a.t)}</b><span>${esc(a.metin)}</span></li>`).join('')}</ol></section>` : ''}</div>
    ${x.soz?.metin ? `<blockquote class="soz-kutu"><p>${esc(x.soz.metin)}</p><footer>${esc(x.soz.ad)}</footer></blockquote>` : ''}
    ${fotoIzgara('is', x, f)}${x.etk && etk(x.etk) ? `<a class="duz" style="margin-top:18px" href="#etkinlik-${x.etk}">Etkinlik sayfası</a>` : ''}
    ${indirici ? `<div class="p-eylem" style="margin-top:28px"><button class="dugme ikinci" data-is="hikaye-indir" data-id="${id}">${ikon('indir', 20)}Hikâye görseli indir</button></div>` : ''}</div>`;
};
const fotoIzgara = (kol, x, f) => (f.length ? `<section class="bolum">${baslik('Fotoğraflar')}<ul class="foto-izgara">${f.map((y) => `<li><button data-is="ac" data-id="fotobak-${kol}.${x.id}-${y.id}" aria-label="Fotoğrafı aç: ${esc(y.alt || '')}"><img src="${esc(fotoKaynak(y))}" alt="${esc(y.alt || '')}" loading="lazy"></button></li>`).join('')}</ul></section>` : '');

/* Geçmiş etkinliğin sayfası: fotoğraflar ve gidenlerin birer cümlesi */
function aniBolumu(e) {
  const l = canli(e.ani).filter(([k, a]) => a.durum === 'onay' || k === ben), geldim = !!e.kisiler?.[ben]?.geldi, h = Depo.liste('is').find((x) => x.etk === e.id && !x.gizli);
  return `${h ? `<section><a class="hikaye" href="#yapilan-${h.id}">${kapak({ ...h, foto: { ...e.foto, ...h.foto } })}<span><h3>${esc(h.sonuc)}</h3><span class="ince">Bu etkinliğin hikâyesi</span></span></a></section>` : ''}${fotoIzgara('etkinlik', e, fotolar(e)).replace('class="bolum"', '')}
    ${l.length || geldim ? `<section>${baslik('Oradaydık')}${l.length ? `<ul class="anilar">${l.map(([k, a]) => `<li><p>${esc(a.metin)}</p><span class="ince">${esc(a.ad)}${a.durum === 'onay' ? '' : '. Ekip onayında'}</span></li>`).join('')}</ul>` : ''}${geldim && !e.ani?.[ben] ? `<button class="dugme ikinci" style="margin-top:14px" data-is="ac" data-id="ani-${e.id}">${ikon('kalem', 20)}Bir cümle de sen bırak</button>` : ''}</section>` : ''}`;
}

/* ---------- Sunum ---------- */
function slaytlar() {
  const l = yapilanlar(), h = hesaplar();
  return [
    `<div class="s-kapak"><div><h1>Biz yaptık</h1><p>${ozetIs(l)}</p></div>${binalar(l.slice(0, 14), null).replace(/<a href="#kesfet"[\s\S]*<\/a>/, '')}</div>`,
    ...l.filter((x) => x.kol === 'is' || fotolar(x).length || x.kol === 'etkinlik').slice(0, 14).map((x) => `<div class="s-is">${kapak(x)}<div><h1>${esc(x.sonuc || x.ad)}</h1><p>${esc(x.sonra || x.metin || '')}</p><p class="s-alt">${esc(x.ad)}, ${ayYil(x.tarih)}${x.kisi ? `. ${kisiYazi(x)}` : ''}${x.ornek ? '. Örnek kayıt' : ''}</p></div></div>`),
    `<div class="s-kapak kapanis"><div><h1>Sıradaki işi birlikte yapalım</h1><p>Yer, malzeme, bilgi ya da zaman. Hepsi bir bina eder.</p>${h.length ? `<p class="s-hesap">${h.map((x) => `${x.ad}: ${esc(x.yazi)}`).join('<br>')}</p>` : ''}</div>${bosBina}</div>`
  ];
}
SAYFALAR.sunum = () => {
  const l = slaytlar(); ui.slayt = Math.max(0, Math.min(l.length - 1, ui.slayt));
  return `<div class="sunum" role="region" aria-roledescription="sunum" aria-label="Biz yaptık sunumu"><div class="s-ic" aria-live="polite">${l[ui.slayt]}</div><div class="s-kumanda"><a class="yuvarlak" href="#${GB.panel ? 'panel-album' : 'yaptik'}" aria-label="Sunumu kapat">${ikon('kapat', 20)}</a><span>${ui.slayt + 1} / ${l.length}</span><button class="yuvarlak" data-is="slayt-oto" aria-pressed="${ui.oto}" aria-label="${ui.oto ? 'Kendiliğinden ilerlemeyi durdur' : 'Kendiliğinden ilerlet'}">${ikon(ui.oto ? 'dur' : 'oynat', 18)}</button><button class="yuvarlak" data-is="slayt" data-id="-1" aria-label="Önceki" ${ui.slayt ? '' : 'disabled'}>${ikon('geri', 20)}</button><button class="yuvarlak ileri" data-is="slayt" data-id="1" aria-label="Sonraki" ${ui.slayt < l.length - 1 ? '' : 'disabled'}>${ikon('ileri', 20)}</button></div></div>`;
};
let otoSaat = null;
document.addEventListener('keydown', (o) => {
  if (yer()[0] !== 'sunum' || pencere.open) return;
  const y = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[o.key];
  if (y) { o.preventDefault(); EYLEM.slayt(y); } else if (o.key === 'Escape') git(GB.panel ? 'panel-album' : 'yaptik');
});

/* ---------- Sosyal hesaplar ---------- */
const HESAP = {
  instagram: ['Instagram', 'kamera', 'instagram.com', (k) => `https://www.instagram.com/${k}`],
  tiktok: ['TikTok', 'nota', 'tiktok.com', (k) => `https://www.tiktok.com/@${k}`],
  youtube: ['YouTube', 'oynat', 'youtube.com', (k) => `https://www.youtube.com/@${k}`],
  x: ['X', 'megafon', 'x.com', (k) => `https://x.com/${k}`],
  facebook: ['Facebook', 'kisiler', 'facebook.com', (k) => `https://www.facebook.com/${k}`],
  whatsapp: ['WhatsApp kanalı', 'sohbet', 'whatsapp.com'],
  eposta: ['E-posta', 'zarf'],
  site: ['Web sitesi', 'dunya']
};
const hesaplar = () => { const h = Depo.al('ayar', 'hesap') || {}; return Object.keys(HESAP).filter((k) => /^(https:\/\/|mailto:)/.test(h[k]?.url || '')).map((k) => ({ k, ad: HESAP[k][0], ic: HESAP[k][1], ...h[k] })); };
/* Kullanıcı adı ya da bağlantı kabul eder; başka sitenin adresini ve grup davetini geri çevirir */
function hesapCoz(k, ham) {
  const v = ham.trim(), [ad, , alanAd, kur] = HESAP[k];
  if (!v) return null;
  if (k === 'eposta') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? { url: `mailto:${v}`, yazi: v } : { hata: 'Geçerli bir e-posta yaz.' };
  if (kur && !v.includes('/')) { const a = v.replace(/^@/, ''); return /^[\w.\-]{2,40}$/.test(a) ? { url: kur(a), yazi: `@${a}` } : { hata: 'Kullanıcı adında boşluk ya da Türkçe harf olmaz.' }; }
  let u; try { u = new URL(/^https?:\/\//i.test(v) ? v.replace(/^http:/i, 'https:') : `https://${v}`); } catch { return { hata: 'Bağlantı eksik görünüyor.' }; }
  const host = u.hostname.replace(/^(www|m)\./, '');
  if (k === 'whatsapp' && (host === 'chat.whatsapp.com' || host === 'wa.me')) return { hata: 'Grup ve kişi bağlantısı telefon numaralarını açar. Kanal bağlantısı ekle.' };
  if (alanAd && host !== alanAd && !(k === 'x' && host === 'twitter.com')) return { hata: `Bu bir ${ad} bağlantısı değil.` };
  if (!host.includes('.')) return { hata: 'Bağlantı eksik görünüyor.' };
  if (k === 'whatsapp' && !u.pathname.startsWith('/channel/')) return { hata: 'Kanal bağlantısı whatsapp.com/channel/ ile başlar.' };
  const y = u.pathname.split('/').filter(Boolean)[0]?.replace(/^@/, '');
  return { url: u.href, yazi: k === 'site' ? host : k === 'whatsapp' ? 'Kanala katıl' : y ? `@${decodeURIComponent(y)}` : host };
}
const hesapBolumu = () => { const l = hesaplar(); return l.length ? `<section class="ic bolum">${baslik('Gençlik Meclisi’ni takip et')}<ul class="hesaplar">${l.map((x) => `<li><a href="${esc(x.url)}" ${x.k === 'eposta' ? '' : 'target="_blank" rel="noopener"'}>${ikon(x.ic, 24)}<span><b>${x.ad}</b><span>${esc(x.yazi)}</span></span></a></li>`).join('')}</ul></section>` : ''; };

/* ---------- Pencereler ---------- */
const kolId = (s) => { const [k, i] = s.split('.'); return [['is', 'etkinlik'].includes(k) ? k : 'is', i]; };
Object.assign(PENCERELER, {
  ani: (id) => `${pencereBas('Bir cümle bırak', esc(etk(id).ad))}${metinAlan('metin', 'O günden aklında ne kaldı?', '', 'maxlength="140" placeholder="Örneğin: İlk kez sahnede konuştum"')}<button class="dugme genis">Gönder</button><p class="ince">Ekip onaylayınca “${esc(kisaAd(D.ad))}” adıyla herkese görünür.</p>`,
  fotobak(hedef, fid) {
    const [kol, id] = kolId(hedef), x = Depo.al(kol, id), f = fotolar({ foto: { ...(x?.etk && etk(x.etk)?.foto), ...x?.foto } }).find((y) => y.id === fid);
    if (!f) return `${pencereBas('Fotoğraf kaldırıldı')}`;
    return `${pencereBas(esc(x.sonuc || x.ad))}<img class="foto-buyuk" src="${esc(fotoKaynak(f))}" alt="${esc(f.alt || '')}" width="${+f.w || 900}" height="${+f.h || 600}"><p>${esc(f.alt || '')}</p>${ui.sil === fid ? `<div class="onay"><span>Fotoğraf hemen gizlenir, ekip inceler.</span><div><button type="button" class="dugme" data-is="foto-istek" data-id="${hedef}" data-no="${fid}">Kaldırılsın</button><button type="button" class="dugme ikinci" data-is="kapat">Vazgeç</button></div></div>` : `<button type="button" class="duz" data-is="foto-sor" data-id="${hedef}" data-no="${fid}">Bu fotoğrafta ben varım, kaldırılsın</button>`}`;
  },
  /* panel */
  is(id, alt) {
    const e = id === 'etk' ? etk(alt) : null, x = id && !e ? Depo.al('is', id) : e ? { ad: e.ad, tarih: e.tarih, yer: e.yer, kisi: gelen(e).length || '', metin: '' } : { tarih: simdiki() };
    return `${pencereBas(id && !e ? 'İşi düzenle' : 'Biten işi yaz', e ? esc(e.ad) : '')}${alan('sonuc', 'Sonuç, tek cümle', x.sonuc, 'maxlength="60" placeholder="120 fidan toprakta"', 'Sayıyla başlarsa akılda kalır. Ne yaptığınızı değil, ne değiştiğini yaz.')}<div class="uc iki-uc">${alan('ad', 'İşin adı', x.ad, 'maxlength="50"')}${alan('tarih', 'Bittiği gün', x.tarih, 'type="date"')}</div><div class="uc iki-uc">${alan('kisi', 'Kaç genç emek verdi?', x.kisi, 'type="number" min="0" max="5000"')}${alan('saat', 'Toplam gönüllü saat', x.saat, 'type="number" min="0" max="20000"')}</div>${metinAlan('metin', 'Nasıl oldu?', x.metin, 'maxlength="220"')}<div class="uc iki-uc">${metinAlan('once', 'Önce nasıldı?', x.once, 'maxlength="140"')}${metinAlan('sonra', 'Şimdi nasıl?', x.sonra, 'maxlength="140"')}</div><div class="uc iki-uc">${metinAlan('soz', 'Bir gençten cümle', x.soz?.metin, 'maxlength="140"')}${alan('sozad', 'Cümlenin sahibi', x.soz?.ad, 'maxlength="40"', 'Adının görünmesine izin verdiyse yaz.')}</div><div class="uc iki-uc">${alan('yer', 'Yer', x.yer, 'maxlength="50"')}${alan('kaynak', 'Kaynak bağlantısı', x.kaynak?.url, 'maxlength="200"', 'Haber ya da gönderi, https:// ile başlar.')}</div>${secimAlan('boy', 'İşin büyüklüğü', [['1', 'Küçük'], ['2', 'Orta'], ['3', 'Büyük']], String(x.boy || 2))}<button class="dugme genis">${id && !e ? 'Değişiklikleri kaydet' : 'Albüme ekle'}</button>`;
  },
  hesap: () => { const h = Depo.al('ayar', 'hesap') || {}; return `${pencereBas('Sosyal medya hesapları', 'Boş bıraktığın görünmez')}<div class="uc iki-uc">${Object.entries(HESAP).map(([k, [ad]]) => alan(k, ad, h[k] ? (k === 'eposta' ? h[k].yazi : h[k].url) : '', 'maxlength="160" autocapitalize="none" autocomplete="off"', { instagram: 'Kullanıcı adı ya da bağlantı', whatsapp: 'Kanal bağlantısı, grup değil' }[k] || '')).join('')}</div><button class="dugme genis">Hesapları kaydet</button>`; },
  gun(id) { const x = id ? Depo.al('gun', id) : { t: ui.tGun || gunEkle(simdiki(), 14), tur: 'gun' }; return `${pencereBas(id ? 'Özel günü düzenle' : 'Özel gün ekle')}${alan('ad', 'Günün adı', x.ad, 'maxlength="60"')}<div class="uc iki-uc">${alan('t', 'Başlangıç', x.t, 'type="date"')}${alan('son', 'Bitiş (birden çok günse)', x.son, 'type="date"')}</div>${secimAlan('tur', 'Tür', Object.entries(GUNTUR), x.tur)}${alan('not', 'Kısa not', x.not, 'maxlength="80"')}<div class="secim">${kutucuk('her', '1', 'Her yıl aynı gün', x.her)}</div><button class="dugme genis">Kaydet</button>`; }
});
for (const k of ['is', 'fotobak', 'hesap']) PENCERELER[k].genis = true;

Object.assign(GONDER, {
  ani(v, id) { if (!dolu(v, 'metin', 'Bir cümle yaz.', 8)) return; Depo.yama('etkinlik', id, { ani: { [ben]: { ad: kisaAd(D.ad), metin: v.metin.trim(), durum: 'bekliyor', t: Date.now() } } }); bitir('Teşekkürler, ekip onaylayınca görünecek'); },
  is(v, id, alt) {
    if (!dolu(v, 'sonuc', 'Sonucu tek cümleyle yaz.', 5) || !dolu(v, 'ad', 'İşe bir ad ver.') || !dolu(v, 'metin', 'Nasıl olduğunu kısaca yaz.', 8)) return;
    if (!v.tarih || v.tarih > simdiki()) return hata('tarih', 'Biten bir iş için bugünü ya da geçmiş bir günü seç.');
    const d = { ...Object.fromEntries(['sonuc', 'ad', 'tarih', 'metin', 'once', 'sonra', 'yer'].map((k) => [k, v[k].trim()])), kisi: +v.kisi || null, saat: +v.saat || null, boy: +v.boy, kaynak: /^https:\/\//.test(v.kaynak.trim()) ? { url: v.kaynak.trim(), ad: v.kaynak.includes('instagram.com') ? 'Instagram gönderisi' : 'Haber' } : null, soz: v.soz.trim() ? { metin: v.soz.trim(), ad: v.sozad.trim() || 'Bir genç' } : null };
    if (id && id !== 'etk') Depo.yama('is', id, { ...d, ornek: null }); else Depo.yaz('is', `i${Date.now()}`, { ...d, ...(id === 'etk' ? { etk: alt, afis: etk(alt).afis } : { cizim: 'k_gonullu' }), foto: {}, t: Date.now() });
    bitir('Albüme işlendi');
  },
  hesap(v) {
    const d = {};
    for (const k of Object.keys(HESAP)) { const r = hesapCoz(k, v[k] || ''); if (r?.hata) return hata(k, r.hata); if (r) d[k] = r; }
    Depo.yaz('ayar', 'hesap', d); bitir(Object.keys(d).length ? 'Hesaplar uygulamada görünüyor' : 'Hesaplar kaldırıldı');
  },
  gun(v, id) {
    if (!dolu(v, 'ad', 'Günün adını yaz.')) return;
    if (!v.t) return hata('t', 'Tarih seç.');
    if (v.son && v.son < v.t) return hata('son', 'Bitiş, başlangıçtan önce olamaz.');
    Depo.yaz('gun', id || `g${Date.now()}`, { ad: v.ad.trim(), t: v.t, son: v.son && v.son !== v.t && !v.her ? v.son : null, tur: v.tur, not: v.not.trim(), her: !!v.her }); bitir('Takvime işlendi');
  }
});

/* Instagram hikâyesi ölçüsünde görsel */
async function hikayeGorseli(x) {
  const t = document.createElement('canvas'); t.width = 1080; t.height = 1920;
  const r = t.getContext('2d'), renk = (n) => getComputedStyle(kok).getPropertyValue(n).trim(), yukle = (src) => new Promise((s, h) => { const i = new Image(); i.onload = () => s(i); i.onerror = h; i.src = src; });
  r.fillStyle = renk('--koyu'); r.fillRect(0, 0, 1080, 1920);
  const f = fotolar(x)[0], svg = () => { const s = (x.afis ? afis(x.afis) : gorsel(x.cizim)).replace(/var\((--[\w-]+)\)/g, (_, n) => renk(n)).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1000"'); return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`; };
  const i = await (f ? yukle(fotoKaynak(f)).catch(() => yukle(svg())) : yukle(svg())), o = Math.max(1080 / i.width, 1000 / i.height);
  r.save(); r.beginPath(); r.rect(0, 0, 1080, 1000); r.clip(); r.drawImage(i, (1080 - i.width * o) / 2, (1000 - i.height * o) / 2, i.width * o, i.height * o); r.restore();
  const satirla = (yazi, font, en) => { r.font = font; const l = ['']; for (const k of yazi.split(' ')) { const d = `${l.at(-1)} ${k}`.trim(); if (r.measureText(d).width > en && l.at(-1)) l.push(k); else l[l.length - 1] = d; } return l; };
  let y = 1140; r.textBaseline = 'alphabetic';
  const bf = "800 104px 'Bricolage Grotesque'"; r.fillStyle = renk('--koyu-ust'); for (const s of satirla(x.sonuc || x.ad, bf, 920).slice(0, 3)) { r.font = bf; r.fillText(s, 80, y); y += 108; }
  r.fillStyle = renk('--canli'); r.font = '600 46px Figtree'; r.fillText(`${x.kisi ? `${kisiYazi(x)}, ` : ''}${ayYil(x.tarih)}`, 80, y + 6); y += 80;
  r.fillStyle = renk('--koyu-alt'); for (const s of satirla(x.sonra || x.metin || '', '500 42px Figtree', 920).slice(0, 3)) { r.font = '500 42px Figtree'; r.fillText(s, 80, y); y += 56; }
  [[0, 96], [1, 150], [2, 120]].forEach(([n, h]) => { const px = 80 + n * 62; r.fillStyle = renk('--canli'); r.beginPath(); r.arc(px + 24, 1810 - h + 20, 20, 0, 7); r.fill(); r.beginPath(); r.roundRect(px, 1810 - h + 46, 48, h - 46, [24, 24, 0, 0]); r.fill(); });
  const ig = hesaplar().find((h) => h.k === 'instagram'); r.fillStyle = renk('--koyu-ust'); r.font = "700 50px 'Bricolage Grotesque'"; r.fillText('Genç Burgaz', 290, ig ? 1764 : 1804); if (ig) { r.font = '500 38px Figtree'; r.fillText(ig.yazi, 290, 1808); }
  if (x.ornek) { r.fillStyle = renk('--koyu-alt'); r.font = '500 30px Figtree'; r.textAlign = 'right'; r.fillText('Örnek kayıttır', 1000, 1806); }
  return new Promise((s) => t.toBlob(s, 'image/png'));
}

Object.assign(EYLEM, {
  'is-sec': (id) => { const s = $('#binalar')?.scrollLeft; ui.yapSec = id; ciz(true); if ($('#binalar')) $('#binalar').scrollLeft = s; },
  slayt: (id) => { ui.slayt += +id; ciz(); },
  'slayt-oto': () => { ui.oto = !ui.oto; clearInterval(otoSaat); if (ui.oto) otoSaat = setInterval(() => { if (yer()[0] !== 'sunum') { ui.oto = false; clearInterval(otoSaat); return; } ui.slayt = (ui.slayt + 1) % slaytlar().length; ciz(); }, 8000); ciz(); },
  'hikaye-indir': async (id) => { const x = yapilanlar().find((y) => y.kol === 'is' && y.id === id); try { indir('genc-burgaz-hikaye.png', await hikayeGorseli(x)); } catch { bildir('Görsel hazırlanamadı, yeniden dene'); } },
  'foto-sor': (id, d) => { ui.sil = d.dataset.no; pencereAc(`fotobak-${id}-${d.dataset.no}`); },
  'foto-istek': (id, d) => { ui.sil = null; const [kol, i] = kolId(id), x = Depo.al(kol, i), k = x.foto?.[d.dataset.no] ? [kol, i] : ['etkinlik', x.etk]; Depo.yama(k[0], k[1], { foto: { [d.dataset.no]: { kaldir: 1 } } }); bitir('Fotoğraf gizlendi, ekip bakacak'); },
  'foto-kalsin': (id, d) => { const [kol, i] = kolId(id); Depo.yama(kol, i, { foto: { [d.dataset.no]: { kaldir: null } } }); ciz(true); bildir('Fotoğraf yeniden görünüyor'); },
  'p-ani': (id, d) => { const no = d.dataset.no, ne = no.split(':')[0], kid = no.slice(ne.length + 1); Depo.yama('etkinlik', id, { ani: { [kid]: ne === 'onay' ? { durum: 'onay' } : null } }); ciz(true); bildir(ne === 'onay' ? 'Anı yayında' : 'Anı silindi'); },
  'p-is-gizle': (id) => { const g = Depo.al('is', id).gizli; Depo.yama('is', id, { gizli: g ? null : true }); ciz(true); bildir(g ? 'Albümde görünüyor' : 'Albümden gizlendi'); },
  'p-gun-sil': (id) => { if (!eminMi(id)) return; Depo.sil('gun', id); ciz(true); bildir('Gün takvimden silindi'); }
});
/* Siluet her zaman en yeni binadan açılsın */
new MutationObserver(() => { const b = $('#binalar'); if (b && !b.dataset.hazir) { b.dataset.hazir = 1; if (!ui.yapSec) b.scrollLeft = b.scrollWidth; } }).observe($('#sayfa'), { childList: true });

/* ---------- Panel ---------- */
