/* Genç Burgaz yönetim: etkinlik düzenleyici, fotoğraf yönetimi, kırpma ve telefon önizlemesi */

/* ---------- Etkinlik sayfası ---------- */
const E_ALAN = ['ad', 'tur', 'afis', 'tarih', 'bas', 'son', 'yer', 'kap', 'metin', 'akis', 'erisim', 'sahneAcik', 'durum', 'kapak'];
const E_BOS = () => ({ ad: '', tur: 'Müzik', afis: 'mic', tarih: '', bas: '19.00', son: '21.00', yer: '', kap: 40, metin: '', akis: [], erisim: [], sahneAcik: false, durum: 'taslak', kapak: null });
/* Yazdıkların kaydedene kadar burada bekler; başka sayfaya geçsen de kaybolmaz */
ui.ef = {};
function efAl(id) {
  const e = id === 'yeni' ? null : etk(id);
  if (!ui.ef[id] || (!ui.ef[id].kirli && e)) ui.ef[id] = { d: { ...E_BOS(), ...(e ? Object.fromEntries(E_ALAN.map((k) => [k, structuredClone(e[k] ?? E_BOS()[k])])) : {}) }, kirli: false };
  return ui.ef[id];
}
const iki = (s) => (s || '').replace('.', ':'), nokta = (s) => (s || '').replace(':', '.');
const e_alan = (k, etiket, v, tur = 'text', ek = '', not = '') => `<label class="f">${etiket}<input data-ef="${k}" type="${tur}" value="${esc(v ?? '')}" ${ek}>${not ? `<small>${not}</small>` : ''}<span class="hata" data-ehata="${k}" role="alert"></span></label>`;
const e_kapakGorsel = (d) => { const s = d.kapak && fotoKaynak(d.kapak); return s ? `<img src="${esc(s)}" alt="Kapak fotoğrafı">` : afis(d.afis); };
const e_kapak = (d) => `<section class="kutu ic-bosluk" id="e-kapak"><h2>Kapak</h2><div class="e-kapak"><div class="e-kapak-on">${e_kapakGorsel(d)}</div><div class="e-kapak-is">
    <label class="dugme ${d.kapak ? 'ikinci' : ''}">${ikon('resim', 19)}${d.kapak ? 'Kapağı değiştir' : 'Fotoğraf ya da afiş yükle'}<input type="file" class="gizli" data-dosya="kapak" accept="image/*"></label>
    ${d.kapak ? `<button class="dugme ikinci" data-is="kirp-ac" data-id="kapak">${ikon('kalem', 19)}Kırp ve döndür</button><button class="duz" data-is="e-kapak-kaldir">Kapağı kaldır, çizime dön</button>` : '<p class="ince">Kare görünür. JPEG ya da PNG, telefondan çekilmiş olabilir.</p>'}<span class="hata" id="kapak-hata" role="alert"></span></div></div>
    ${d.kapak ? '' : `<p class="e-ya">Fotoğraf yoksa bir çizim seç</p><div class="e-cizimler" role="group" aria-label="Hazır çizimler">${Object.keys(AFISLER).map((k) => `<button data-is="e-cizim" data-id="${k}" aria-pressed="${k === d.afis}" aria-label="${k} çizimi">${afis(k)}</button>`).join('')}</div>`}</section>`;
const e_akis = (d) => `<div id="e-akis" class="e-akis">${d.akis.map(([s, n], i) => `<div><input type="time" data-akis="${i}.0" value="${iki(s)}" aria-label="${i + 1}. saat"><input data-akis="${i}.1" value="${esc(n)}" maxlength="80" placeholder="Ne olacak?" aria-label="${i + 1}. saatte ne olacak"><button data-is="e-akis-sil" data-id="${i}" aria-label="Satırı sil">${ikon('kapat', 18)}</button></div>`).join('')}<button class="y-satir-ekle" data-is="e-akis-ekle">${ikon('arti', 18)}Saat ekle</button></div>`;
const e_durumYazi = (id) => { const f = ui.ef[id]; return f.kirli ? '<i class="kirli"></i>Kaydedilmemiş değişiklik var' : id === 'yeni' ? 'Henüz kaydedilmedi' : f.d.durum === 'yayin' ? '<i class="temiz"></i>Yayında ve güncel' : f.d.durum === 'iptal' ? 'İptal edildi' : '<i></i>Taslak, gençler görmüyor'; };
const e_kaydetler = (id) => { const d = ui.ef[id].d; return d.durum === 'yayin' ? '<button class="dugme" data-is="e-kaydet" data-id="yayin">Kaydet</button>' : `<button class="dugme ikinci" data-is="e-kaydet" data-id="${d.durum}">${d.durum === 'iptal' ? 'Kaydet' : 'Taslağı kaydet'}</button><button class="dugme" data-is="e-kaydet" data-id="yayin">Yayınla</button>`; };

const E_SEKME = {
  bilgiler(id) {
    const { d } = efAl(id);
    return `<div class="e-form"><div class="e-sol">${e_kapak(d)}
      <section class="kutu ic-bosluk"><h2>Temel bilgiler</h2>${e_alan('ad', 'Etkinliğin adı', d.ad, 'text', 'maxlength="50" autocomplete="off"')}
        <div class="f">Tür<div class="f-cip" role="group" aria-label="Tür">${TURLER.map((t) => `<button data-is="e-tur" data-id="${t}" aria-pressed="${t === d.tur}">${t}</button>`).join('')}</div></div>
        <div class="f-uc">${e_alan('tarih', 'Tarih', d.tarih, 'date')}${e_alan('bas', 'Başlangıç', iki(d.bas), 'time')}${e_alan('son', 'Bitiş', iki(d.son), 'time')}</div>
        <div class="f-iki">${e_alan('yer', 'Yer', d.yer, 'text', 'maxlength="40" list="yerler"')}${e_alan('kap', 'Kontenjan', d.kap, 'number', 'min="1" max="2000" inputmode="numeric"')}</div><datalist id="yerler">${[...new Set(Depo.liste('etkinlik').map((x) => x.yer))].map((y) => `<option value="${esc(y)}">`).join('')}</datalist></section>
      <section class="kutu ic-bosluk"><h2>Anlatım ve akış</h2><label class="f">Kısa anlatım<textarea data-ef="metin" maxlength="240" rows="3">${esc(d.metin)}</textarea><small id="e-kalan">${240 - d.metin.length} karakter kaldı</small></label><div class="f">Akış${e_akis(d)}</div></section>
      <section class="kutu ic-bosluk"><h2>Erişim ve sahne</h2><div class="f-cip" role="group" aria-label="Erişim">${Object.entries(ERISIM).map(([k, y]) => `<button data-is="e-erisim" data-id="${k}" aria-pressed="${d.erisim.includes(k)}">${y}</button>`).join('')}</div><div class="f-anahtar"><span><b>Sahne listesi</b><span class="ince">Gençler sahneye çıkmak için adını yazabilsin.</span></span><button class="anahtar" role="switch" aria-checked="${!!d.sahneAcik}" aria-label="Sahne listesi" data-is="e-sahne"><i></i></button></div></section>
      <div class="e-kaydet"><span id="e-durum">${e_durumYazi(id)}</span><button class="dugme ikinci e-onizle" data-is="e-onizle" data-id="${id}">Önizle</button><div id="e-dugmeler">${e_kaydetler(id)}</div></div></div>
      <aside class="e-yan"><h2>Telefonda böyle görünüyor</h2><iframe class="telefon" title="Etkinliğin telefondaki görünümü" data-onizle="${id}" tabindex="-1"></iframe></aside></div>`;
  },
  fotograflar: (id) => fotoYonet('etkinlik', id),
  katilimcilar(id) {
    const e = etk(id), a = asil(e), o = gelmeOrani(), gecti = gunFark(e.tarih) < 0, bekle = Math.round(a.length * o.oran), y = yedek(e), cagir = Math.min(y.length, Math.floor(e.kap / o.oran) - e.kap);
    return `<div class="y-iki ters"><section class="kutu ic-bosluk"><h2>${gecti ? `${gelen(e).length} kişi geldi` : `${a.length} / ${e.kap} kayıt`}</h2>${salon(gecti ? Math.max(1, a.length) : e.kap, gecti ? gelen(e).length : a.length, false)}${gecti || !a.length ? '' : `<p class="ince" style="margin-top:12px">Yaklaşık ${bekle} kişi bekle: ${o.gercek ? 'geçmişte kayıtlıların' : 'ücretsiz etkinliklerde kayıtlıların yaklaşık'} ${yuzde(o.oran)} kadarı geldi. ${a.filter((k) => k.onay).length} kişi geleceğini onayladı.${cagir > 0 ? ` Yedekten ${cagir} kişi daha çağırabilirsin.` : ''}</p>`}<div class="y-dizi">${gecti ? '' : kucuk('Hatırlatma metni', 'ac', `hatirlat-${id}`)}${indirici ? kucuk('Listeyi indir', 'p-csv', id) : ''}</div></section>
      <section><input class="y-suzgec" data-ara="${id}" type="search" value="${esc(ui.ara)}" autocomplete="off" placeholder="Ad ya da bilet numarası" aria-label="Kişi ara"><div id="kisiler">${kisiListe(e)}</div></section></div>`;
  },
  gorevler(id) { const l = Depo.liste('gorev').filter((g) => g.etk === id); return `<div class="y-ust-sag">${p_dugme('Görev ekle', 'e-gorev', id)}</div>${l.length ? `<div class="y-izgara">${l.map(gorevKutu).join('')}</div>` : '<div class="y-bos">Bu etkinlik için gönüllü görevi yok.</div>'}`; },
  yorumlar(id) { const l = sosyal.yorumlar().filter((y) => y.yer === `etkinlik-${id}`).sort((a, b) => (b.durum === 'bekliyor') - (a.durum === 'bekliyor') || b.t - a.t); return `<form class="y-yaz kutu ic-bosluk" data-yorum="etkinlik-${id}" novalidate>${avatar(sosyal.ben(), 38)}<div><label class="gizli" for="y-metin">Yorumun</label><textarea id="y-metin" maxlength="300" rows="1" placeholder="Ekip adına yaz">${esc(ui.yTaslak?.[`etkinlik-${id}`] || '')}</textarea></div><button class="yuvarlak y-gonder" aria-label="Gönder">${ikon('ileri', 22, 2.6)}</button></form>${liste_(l.map((y) => yorumSat(y)), 'Henüz yorum yok.')}`; }
};
PANEL.etkinlik = (id, sekme = 'bilgiler') => {
  const yeni = id === 'yeni', e = yeni ? null : etk(id);
  if (!yeni && !e) return `${p_bas({ ad: 'Etkinlik bulunamadı', geri: ['panel-etkinlikler', 'Etkinlikler'] })}`;
  const f = efAl(id), gecti = e && gunFark(e.tarih) < 0; if (!E_SEKME[sekme] || yeni) sekme = 'bilgiler';
  const t = [['', 'Bilgiler', 0], ['fotograflar', 'Fotoğraflar', e ? canli(e.foto).length : 0], ['katilimcilar', 'Katılımcılar', e ? katilan(e).length : 0], ['gorevler', 'Görevler', Depo.liste('gorev').filter((g) => g.etk === id).length], ['yorumlar', 'Yorumlar', sosyal.yorumlar().filter((y) => y.yer === `etkinlik-${id}`).length]];
  return `${p_bas({ ad: esc(f.d.ad || 'Yeni etkinlik'), geri: ['panel-etkinlikler', 'Etkinlikler'], alt: e ? `${gunAyGun(e.tarih)}, ${esc(e.bas)}. ${esc(e.yer)}` : 'Kapağı ve bilgileri gir, hazır olunca yayınla.', on: `<span class="e-kucuk">${e_kapakGorsel(f.d)}</span>`,
    sag: yeni ? '' : `${etkHal(e)}${gecti ? '' : `<a class="dugme" href="#panel-kapi-${id}">${ikon('kapi', 19)}Kapıyı aç</a>`}${e.sahneAcik && !gecti ? `<a class="dugme ikinci" href="#panel-sahne-${id}">${ikon('mikrofon', 19)}Sahne</a>` : ''}${secenek([['Telefonda önizle', 'e-onizle', id], ['Kopyasını oluştur', 'e-kopya', id], e.durum === 'yayin' && ['Taslağa al', 'e-durum', id, 'taslak'], e.durum !== 'yayin' && ['Yayınla', 'e-durum', id, 'yayin'], e.durum === 'yayin' && !gecti && ['İptal edildi olarak işaretle', 'e-durum', id, 'iptal'], ['Etkinliği sil', 'e-sil', id, '', 1]])}`,
    sekme: yeni ? '' : `<nav class="sekmeler" aria-label="Etkinlik bölümleri">${t.map(([s, ad, n]) => `<a href="#panel-etkinlik-${id}${s ? `-${s}` : ''}" ${(s || 'bilgiler') === sekme ? 'aria-current="page"' : ''}>${ad}${say_(n)}</a>`).join('')}</nav>` })}${E_SEKME[sekme](id)}`;
};
/* Katılımcı satırları: panel.js'teki aramayla birlikte çalışır */
kisiListe = (e) => {
  const s = ui.ara.toLocaleLowerCase('tr'), uy = (k) => !s || `${k.ad} ${k.kod}`.toLocaleLowerCase('tr').includes(s), gecti = gunFark(e.tarih) < 0;
  const sat = (k, i) => kisiSat(k.kid, k, `${esc(k.kod || '')}${k.davet ? '. Arkadaş kaydı' : ''}${i === undefined && k.onay && !k.geldi ? '. Geleceğini onayladı' : ''}`, `${i !== undefined ? hal(`${i + 1}. yedek`, 'bekle') : k.veli === 1 ? kucuk('Form geldi', 'p-veli', e.id, k.kid, 'ana') : kucuk(k.geldi ? 'Geldi' : 'Geldi işaretle', 'p-geldi', e.id, k.kid, '', !!k.geldi)}${gecti ? '' : secenek([['Kaydı çıkar', 'p-cikar', e.id, k.kid, 1]])}`);
  const a = asil(e).filter(uy), y = yedek(e).map((k, i) => [k, i]).filter(([k]) => uy(k));
  return `${liste_(a.map((k) => sat(k)), s ? 'Eşleşen kişi yok.' : 'Henüz kayıt yok.')}${y.length ? `<h2 style="margin:22px 0 10px">Yedek liste</h2>${liste_(y.map(([k, i]) => sat(k, i)), '')}` : ''}`;
};

/* ---------- Telefon önizlemesi ---------- */
/* Sayfayı, kaydedilmemiş hâliyle ve gençlerin gördüğü biçimde çizer */
function onizlemeIc(id) {
  const asil_ = Depo.al, { d } = efAl(id), e = id === 'yeni' ? { kisiler: {}, geri: {}, foto: {} } : asil_('etkinlik', id), taslak = { ...e, ...d, id, ad: d.ad || 'Etkinliğin adı', yer: d.yer || 'Yer', tarih: d.tarih || gunEkle(isoYaz(new Date()), 7), akis: d.akis.filter(([, n]) => n), durum: 'yayin' };
  Depo.al = (k, i) => (k === 'etkinlik' && i === id ? taslak : asil_(k, i));
  try { return SAYFALAR.etkinlik(id); } finally { Depo.al = asil_; }
}
function onizleKur(f) {
  const id = f.dataset.onizle, ic = onizlemeIc(id), k = f.contentDocument?.querySelector('#sayfa');
  if (k) { if (f._son !== ic) { const y = f.contentDocument.scrollingElement.scrollTop; k.innerHTML = ic; f.contentDocument.scrollingElement.scrollTop = y; f._son = ic; } return; }
  f._son = ic;
  f.srcdoc = `<!DOCTYPE html><html lang="tr" data-tema="mor"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">${$$('link[rel=stylesheet]').filter((l) => !/yonetim\.css/.test(l.href)).map((l) => `<link rel="stylesheet" href="${esc(l.href)}">`).join('')}<style>main{pointer-events:none}html{scrollbar-width:none}</style></head><body class="tam"><main id="sayfa">${ic}</main></body></html>`;
}
let onizleSaat = 0;
const onizleTazele = () => { clearTimeout(onizleSaat); onizleSaat = setTimeout(() => $$('iframe[data-onizle]').forEach((f) => { if (f.offsetParent) onizleKur(f); }), 220); };
new MutationObserver(onizleTazele).observe(document.body, { childList: true, subtree: true });
addEventListener('resize', onizleTazele);
PENCERELER.onizle = (id) => `${pencereBas('Telefonda böyle görünüyor')}<iframe class="telefon" title="Etkinliğin telefondaki görünümü" data-onizle="${id}"></iframe>`;

/* ---------- Düzenleme ---------- */
const efId = () => location.hash.split('-')[2] || 'yeni';
function efDegis(degisen, ciz_) { const id = efId(), f = efAl(id); Object.assign(f.d, degisen); f.kirli = true; if (ciz_) ciz(true); else { if ($('#e-durum')) $('#e-durum').innerHTML = e_durumYazi(id); onizleTazele(); } }
document.addEventListener('input', (o) => {
  const g = o.target, k = g.dataset?.ef;
  if (k) { efDegis({ [k]: k === 'bas' || k === 'son' ? nokta(g.value) : g.value }); const h = $(`[data-ehata="${k}"]`); if (h) h.textContent = ''; g.removeAttribute('aria-invalid'); if (k === 'metin') $('#e-kalan').textContent = `${240 - g.value.length} karakter kaldı`; if (k === 'ad') $('.y-ad h1').textContent = g.value || 'Yeni etkinlik'; }
  if (g.dataset?.akis) { const [i, j] = g.dataset.akis.split('.'), a = efAl(efId()).d.akis; a[i][j] = j === '0' ? nokta(g.value) : g.value; efDegis({ akis: a }); }
  if (g.dataset?.falt) { clearTimeout(ui.altSaat); const [kol, id, fid] = g.dataset.falt.split('.'), v = g.value; ui.altSaat = setTimeout(() => Depo.yama(kol, id, { foto: { [fid]: { alt: v.trim() } } }), 500); }
});
addEventListener('beforeunload', (o) => { if (Object.values(ui.ef).some((f) => f.kirli)) o.preventDefault(); });

async function efKaydet(durum) {
  const id = efId(), f = efAl(id), d = f.d, h = (k, yazi) => { const y = $(`[data-ehata="${k}"]`), g = $(`[data-ef="${k}"]`); y.textContent = yazi; g.setAttribute('aria-invalid', 'true'); g.focus(); g.scrollIntoView({ block: 'center' }); return false; };
  if (d.ad.trim().length < 3) return h('ad', 'Etkinliğe bir ad ver.');
  if (!d.tarih) return h('tarih', 'Tarih seç.');
  if (durum === 'yayin' && d.yer.trim().length < 3) return h('yer', 'Yayınlamadan önce yeri yaz.');
  const once = id === 'yeni' ? '' : etk(id).durum, y = { ...d, ad: d.ad.trim(), yer: d.yer.trim(), metin: d.metin.trim(), kap: sayi(d.kap, 1, 2000), akis: d.akis.filter(([, n]) => n.trim()).sort(([a], [b]) => a.localeCompare(b)), durum };
  const eskiKapak = id === 'yeni' ? null : etk(id).kapak, kid = id === 'yeni' ? `e${Date.now()}` : id;
  if (id === 'yeni') Depo.yaz('etkinlik', kid, { ...y, kisiler: {}, geri: {} }); else { if (!y.kapak) y.kapak = null; Depo.yama('etkinlik', id, { ...y, ...(etk(id).ornek ? { ornek: null } : {}) }); }
  dosyaSil(eskiKapak); delete ui.ef[id];
  if (id === 'yeni') git(`panel-etkinlik-${kid}-fotograflar`); else ciz(true);
  bildir(durum === 'yayin' ? (once === 'yayin' ? 'Değişiklikler yayında' : 'Etkinlik yayında') : 'Kaydedildi');
}
Object.assign(EYLEM, {
  'e-kaydet': (durum) => { efKaydet(durum); },
  'e-tur': (t) => { const d = efAl(efId()).d; efDegis({ tur: t, ...(d.afis === TUR_AFIS[d.tur] || !d.afis ? { afis: TUR_AFIS[t] } : {}) }, true); },
  'e-cizim': (k) => efDegis({ afis: k }, true),
  'e-erisim': (k) => { const l = efAl(efId()).d.erisim; efDegis({ erisim: l.includes(k) ? l.filter((x) => x !== k) : [...l, k] }, true); },
  'e-sahne': () => efDegis({ sahneAcik: !efAl(efId()).d.sahneAcik }, true),
  'e-akis-ekle': () => { const d = efAl(efId()).d; efDegis({ akis: [...d.akis, [d.akis.at(-1)?.[0] || d.bas, '']] }, true); $$('[data-akis$=".1"]').at(-1).focus(); },
  'e-akis-sil': (i) => efDegis({ akis: efAl(efId()).d.akis.filter((_, n) => n !== +i) }, true),
  'e-kapak-kaldir': () => efDegis({ kapak: null }, true),
  'e-onizle': (id) => pencereAc(`onizle-${id}`),
  'e-kopya': (id) => { const e = etk(id); ui.ef.yeni = { d: { ...E_BOS(), ...Object.fromEntries(E_ALAN.map((k) => [k, structuredClone(e[k] ?? E_BOS()[k])])), ad: `${e.ad} (kopya)`.slice(0, 50), durum: 'taslak', tarih: '' }, kirli: true }; git('panel-etkinlik-yeni'); bildir('Kopya hazır, tarihini seç'); },
  'e-durum': (id, d) => { Depo.yama('etkinlik', id, { durum: d.dataset.no }); delete ui.ef[id]; ciz(true); bildir({ yayin: 'Etkinlik yayında', taslak: 'Taslağa alındı, gençler görmüyor', iptal: 'İptal edildi olarak işaretlendi' }[d.dataset.no]); },
  'e-sil': (id) => { if (!eminMi()) return; const e = etk(id); delete ui.ef[id]; Depo.sil('etkinlik', id); for (const x of [e.kapak, ...Object.values(e.foto || {})]) dosyaSil(x); git('panel-etkinlikler'); bildir('Etkinlik silindi'); },
  'e-gorev': (id) => { ui.taslak = { etk: id }; pencereAc('gorev'); }
});

/* ---------- Fotoğraflar ---------- */
/* Aynı dosyayı kapak, galeri ya da kopya etkinlik kullanıyor olabilir; son kullanan gidince silinir */
const kullanilan = (f) => ['etkinlik', 'is'].some((k) => Depo.liste(k).some((x) => ayniDosya(f, x.kapak) || canli(x.foto).some(([, y]) => ayniDosya(f, y))));
const dosyaSil = (f) => { if (!f || kullanilan(f)) return; if (f?.f && varlik) varlik.delete(f.f).catch(() => {}); if (f?.r && Depo.sunucu) Depo.resimSil(f.r); };
const ayniDosya = (a, b) => !!a && !!b && ((a.r && a.r === b.r) || (a.f && a.f === b.f) || (a.v && a.v === b.v));
function fotoYonet(kol, id) {
  const x = Depo.al(kol, id), l = canli(x.foto).map(([k, f]) => ({ id: k, ...f })).filter((f) => fotoKaynak(f)).sort((a, b) => a.t - b.t), h = `${kol}.${id}`, yuk = ui.yukleniyor?.[h];
  const kapakMi = (f, i) => (kol === 'etkinlik' ? ayniDosya(f, x.kapak) : i === 0);
  return `<label class="birak ${yuk ? 'yukleniyor' : ''}" data-birak="${h}">${ikon('resim', 34, 1.7)}<b>${yuk || 'Fotoğraf seç ya da buraya bırak'}</b><span>Bir seferde 10 fotoğraf. Konum bilgisi yüklenmeden silinir.</span><input type="file" class="gizli" data-dosya="${h}" accept="image/*" multiple ${yuk ? 'disabled' : ''}></label>
    <label class="onay-kutu f-izin"><input type="checkbox" data-izin="1" ${ui.fotoIzin ? 'checked' : ''}><span>Fotoğraflarda görünen herkes izin verdi, 18 yaş altında velinin de izni var.</span></label><span class="hata" id="foto-hata" role="alert"></span>
    ${l.length ? `<ul class="f-izgara">${l.map((f, i) => `<li class="${f.kaldir ? 'gizli-foto' : ''}"><div class="f-resim"><img src="${esc(fotoKaynak(f))}" alt="${esc(f.alt || '')}">${kapakMi(f, i) ? '<em>Kapak</em>' : ''}${f.kaldir ? '<em class="kotu">Kaldırılması istendi, gizli</em>' : ''}</div>
        <input data-falt="${h}.${f.id}" value="${esc(f.alt || '')}" maxlength="90" placeholder="Fotoğrafta ne var?" aria-label="${i + 1}. fotoğrafın açıklaması">
        <div class="f-is"><button data-is="kirp-ac" data-id="${h}" data-no="${f.id}">${ikon('kalem', 17)}Düzenle</button>${f.kaldir ? `<button data-is="foto-kalsin" data-id="${h}" data-no="${f.id}">Görünsün</button>` : kapakMi(f, i) ? '' : `<button data-is="f-kapak" data-id="${h}" data-no="${f.id}">Kapak yap</button>`}<span></span><button data-is="f-sira" data-id="${h}" data-no="${f.id}:-1" aria-label="Öne al" ${i ? '' : 'disabled'}>${ikon('geri', 18)}</button><button data-is="f-sira" data-id="${h}" data-no="${f.id}:1" aria-label="Geriye al" ${i < l.length - 1 ? '' : 'disabled'}>${ikon('ileri', 18)}</button><button data-is="f-sil" data-id="${h}" data-no="${f.id}" aria-label="Fotoğrafı sil">${ikon('cop', 18)}</button></div></li>`).join('')}</ul><p class="ince">Açıklamalar kendiliğinden kaydedilir; görme engelli gençler bu yazıyı duyar.</p>` : `<div class="y-bos" style="margin-top:14px">Henüz fotoğraf yok. ${kol === 'etkinlik' && gunFark(x.tarih) >= 0 ? 'Etkinlikten önce afiş ve mekân, sonra o günün fotoğraflarını ekleyebilirsin.' : 'Bir kare bile bu işi anlatır.'}</div>`}`;
}
async function fotoYukle(h, dosyalar) {
  const [kol, id] = h.split('.'), l = [...dosyalar].filter((x) => x.type.startsWith('image/') || /\.(jpe?g|png|webp|heic)$/i.test(x.name)).slice(0, 10), hata_ = (y) => { if ($('#foto-hata')) $('#foto-hata').textContent = y; };
  if (!l.length) return hata_('Yalnızca fotoğraf ekleyebilirsin.');
  if (!ui.fotoIzin) { hata_('Önce izin kutusunu işaretle, sonra yeniden seç.'); return $('[data-izin]')?.focus(); }
  if (Depo.ortak && !Depo.sunucu && !varlik) return hata_('Fotoğraf alanına ulaşılamadı. Sayfayı yenile.');
  ui.yukleniyor ||= {}; let n = 0, son = '';
  for (const x of l) {
    ui.yukleniyor[h] = `Yükleniyor, ${n + 1} / ${l.length}`; ciz(true);
    try { const k = await fotoHazirla(x); Depo.yama(kol, id, { foto: { [`f${Date.now().toString(36)}${n}`]: { ...k, alt: '', t: Date.now() + n } } }); n++; } catch (e) { son = FOTO_HATA[e?.code] || `${x.name} açılamadı. JPEG ya da PNG dene.`; if (FOTO_HATA[e?.code]) break; }
  }
  delete ui.yukleniyor[h]; ciz(true); if (son) hata_(son);
  if (n) bildir(n > 1 ? `${n} fotoğraf eklendi` : 'Fotoğraf eklendi');
}
async function kapakYukle(dosya) {
  const y = $('#kapak-hata'); y.textContent = 'Yükleniyor…';
  try { await kirpBaslat('kapak', '', await createImageBitmap(dosya, { imageOrientation: 'from-image' })); y.textContent = ''; } catch (e) { y.textContent = 'Bu dosya açılamadı. JPEG ya da PNG dene.'; }
}
document.addEventListener('change', (o) => {
  const g = o.target;
  if (g.dataset?.izin) { ui.fotoIzin = g.checked; if (g.checked) $('#foto-hata').textContent = ''; }
  if (g.dataset?.dosya && g.files.length) { const d = [...g.files]; g.value = ''; if (g.dataset.dosya === 'kapak') kapakYukle(d[0]); else fotoYukle(g.dataset.dosya, d); }
});
for (const t of ['dragover', 'dragleave', 'drop']) document.addEventListener(t, (o) => { const k = o.target.closest?.('[data-birak]'); if (!k) return; o.preventDefault(); k.classList.toggle('ustunde', t === 'dragover'); if (t === 'drop') fotoYukle(k.dataset.birak, o.dataTransfer.files); });
const fotoAl_ = (h, fid) => { const [kol, id] = h.split('.'); return { kol, id, x: Depo.al(kol, id), f: Depo.al(kol, id)?.foto?.[fid] }; };
function fotoSil_(h, fid) { const { kol, id, f } = fotoAl_(h, fid); Depo.yama(kol, id, { foto: { [fid]: null } }); dosyaSil(f); ciz(true); bildir('Fotoğraf silindi'); }
SORU['foto-sil'] = SORU['f-sil'];
Object.assign(EYLEM, {
  'f-sil': (h, d) => { if (eminMi()) fotoSil_(h, d.dataset.no); },
  'foto-sil': (h, d) => { if (eminMi()) fotoSil_(h, d.dataset.no); },
  'f-kapak': (h, d) => { const { kol, id, x, f } = fotoAl_(h, d.dataset.no); if (kol === 'etkinlik') { const { alt, t, kaldir, ...k } = f, eskisi = x.kapak; Depo.yama(kol, id, { kapak: null }); Depo.yama(kol, id, { kapak: k }); dosyaSil(eskisi); if (ui.ef[id]) ui.ef[id].d.kapak = k; } else Depo.yama(kol, id, { foto: { [d.dataset.no]: { t: Math.min(...canli(x.foto).map(([, y]) => y.t)) - 1 } } }); ciz(true); bildir('Kapak değişti'); },
  'f-sira': (h, d) => { const [fid, yon] = d.dataset.no.split(':'), { kol, id, x } = fotoAl_(h, fid), l = canli(x.foto).sort(([, a], [, b]) => a.t - b.t), i = l.findIndex(([k]) => k === fid), y = l[i + +yon]; if (!y) return; Depo.yama(kol, id, { foto: { [fid]: { t: y[1].t }, [y[0]]: { t: l[i][1].t === y[1].t ? l[i][1].t + +yon : l[i][1].t } } }); ciz(true); },
  'kirp-ac': async (h, d) => { const f = h === 'kapak' ? efAl(efId()).d.kapak : fotoAl_(h, d.dataset.no).f; try { await kirpBaslat(h, d.dataset.no || '', await resimYukle(f)); } catch (e) { bildir('Fotoğraf açılamadı, yeniden dene'); } }
});
/* Biten işin sayfası */
PANEL.is = (id) => {
  const x = Depo.al('is', id); if (!x) return p_bas({ ad: 'Kayıt bulunamadı', geri: ['panel-album', 'Albüm'] });
  return `${p_bas({ ad: esc(x.sonuc || x.ad), alt: `${esc(x.ad)}, ${ayYil(x.tarih)}${x.yer ? `. ${esc(x.yer)}` : ''}`, geri: ['panel-album', 'Albüm'], sag: `${x.gizli ? hal('Gizli', 'kotu') : hal('Albümde', 'iyi')}<button class="dugme ikinci" data-is="ac" data-id="is-${id}">${ikon('kalem', 19)}Bilgileri düzenle</button>${secenek([[x.gizli ? 'Albümde göster' : 'Albümden gizle', 'p-is-gizle', id]])}` })}
    <section>${fotoYonet('is', id)}</section><section class="kutu ic-bosluk" style="margin-top:26px"><h2>Hikâyesi</h2><p>${esc(x.metin || 'Henüz yazılmadı.')}</p>${x.once || x.sonra ? `<dl class="y-once"><div><dt>Önce</dt><dd>${esc(x.once || '')}</dd></div><div><dt>Şimdi</dt><dd>${esc(x.sonra || '')}</dd></div></dl>` : ''}${x.kaynak?.url ? `<p class="ince" style="margin-top:12px">Kaynak: <a href="${esc(x.kaynak.url)}" target="_blank" rel="noopener">${esc(x.kaynak.ad || 'Bağlantı')}</a></p>` : ''}</section>`;
};
/* Eski pencere adları artık sayfaya gider */
const eskiAc = EYLEM.ac;
EYLEM.ac = (id, d) => { const m = /^foto-(etkinlik|is)\.(\w+)$/.exec(id); if (m) return git(m[1] === 'is' ? `panel-is-${m[2]}` : `panel-etkinlik-${m[2]}-fotograflar`); eskiAc(id, d); };

/* ---------- Kırpma ve döndürme ---------- */
const resimYukle = async (f) => { const s = f?.r && Depo.sunucu ? await Depo.resimAl(f.r) : fotoKaynak(f); const i = new Image(); i.src = s; await i.decode(); return i; };
const ORAN = { ozgun: ['Özgün', 0], kare: ['Kare', 1], yatay: ['Yatay', 4 / 3], dikey: ['Dikey', 3 / 4] };
async function kirpBaslat(hedef, no, resim) {
  /* Dev fotoğraflar telefonu yormasın */
  const g = resim.naturalWidth || resim.width, y = resim.naturalHeight || resim.height, o = Math.min(1, 2200 / Math.max(g, y)), t = document.createElement('canvas'); t.width = Math.round(g * o); t.height = Math.round(y * o); t.getContext('2d').drawImage(resim, 0, 0, t.width, t.height);
  ui.kirp = { hedef, no, t, aci: 0, oran: hedef === 'kapak' ? 'kare' : 'ozgun', yakin: 1, x: 0, y: 0 }; pencereAc('kirp'); kirpCiz();
}
PENCERELER.kirp = () => { const k = ui.kirp; return `${pencereBas(k.hedef === 'kapak' ? 'Kapağı ayarla' : 'Fotoğrafı düzenle', 'Sürükleyerek yerleştir')}<canvas id="kirp" tabindex="0" aria-label="Kırpma alanı. Ok tuşlarıyla da kaydırabilirsin."></canvas>
    <label class="f">Yakınlık<input type="range" id="kirp-yakin" min="1" max="4" step="0.01" value="${k.yakin}"></label><div class="kirp-is">${k.hedef === 'kapak' ? '' : `<div class="f-cip" role="group" aria-label="Oran">${Object.entries(ORAN).map(([o, [ad]]) => `<button type="button" data-is="kirp-oran" data-id="${o}" aria-pressed="${o === k.oran}">${ad}</button>`).join('')}</div>`}<button type="button" class="k-dugme" data-is="kirp-dondur"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.300 6M20 4v7h-7"/></svg>Döndür</button></div><button class="dugme genis">${k.hedef === 'kapak' ? 'Kapak olarak kullan' : 'Fotoğrafı kaydet'}</button>`; };
/* Kutu hep dolu kalır: görüntü çerçevenin dışına kaçmaz */
function kirpOlcu(w) { const k = ui.kirp, yan = k.aci % 180, g = yan ? k.t.height : k.t.width, y = yan ? k.t.width : k.t.height, or = ORAN[k.oran][1] || g / y, h = w / or, s = Math.max(w / g, h / y) * k.yakin, mx = Math.max(0, (g * s - w) / 2), my = Math.max(0, (y * s - h) / 2); return { w, h, s, mx, my }; }
function kirpBoya(c, w) { const k = ui.kirp, m = kirpOlcu(w), x = c.getContext('2d'); k.x = Math.max(-1, Math.min(1, k.x)); k.y = Math.max(-1, Math.min(1, k.y)); c.width = Math.round(m.w); c.height = Math.round(m.h); x.imageSmoothingQuality = 'high'; x.translate(m.w / 2 + k.x * m.mx, m.h / 2 + k.y * m.my); x.rotate((k.aci * Math.PI) / 180); x.scale(m.s, m.s); x.drawImage(k.t, -k.t.width / 2, -k.t.height / 2); return m; }
function kirpCiz() { const c = $('#kirp'); if (!c) return; const en = Math.min(c.parentElement.clientWidth - 48, 460), o = kirpOlcu(en), w = Math.min(en, en * Math.min(1, (innerHeight * .46) / o.h)); ui.kirp.m = kirpBoya(c, w * 2); c.style.width = `${w}px`; }
document.addEventListener('pointerdown', (o) => { if (o.target.id !== 'kirp') return; o.preventDefault(); o.target.setPointerCapture(o.pointerId); ui.kirp.tut = [o.clientX, o.clientY, ui.kirp.x, ui.kirp.y]; });
document.addEventListener('pointermove', (o) => { const k = ui.kirp; if (!k?.tut || o.target.id !== 'kirp') return; const [bx, by, x, y] = k.tut, m = k.m; k.x = m.mx ? x + ((o.clientX - bx) * 2) / m.mx : 0; k.y = m.my ? y + ((o.clientY - by) * 2) / m.my : 0; kirpCiz(); });
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => { if (ui.kirp) ui.kirp.tut = null; });
document.addEventListener('keydown', (o) => { if (o.target.id !== 'kirp') return; const y = { ArrowLeft: [-.1, 0], ArrowRight: [.1, 0], ArrowUp: [0, -.1], ArrowDown: [0, .1] }[o.key]; if (y) { o.preventDefault(); ui.kirp.x += y[0]; ui.kirp.y += y[1]; kirpCiz(); } });
document.addEventListener('input', (o) => { if (o.target.id === 'kirp-yakin') { ui.kirp.yakin = +o.target.value; kirpCiz(); } });
Object.assign(EYLEM, {
  'kirp-oran': (o) => { Object.assign(ui.kirp, { oran: o, x: 0, y: 0 }); pencereAc('kirp'); kirpCiz(); },
  'kirp-dondur': () => { ui.kirp.aci = (ui.kirp.aci + 90) % 360; ui.kirp.x = ui.kirp.y = 0; kirpCiz(); }
});
GONDER.kirp = async () => {
  const k = ui.kirp, c = document.createElement('canvas'), m = kirpOlcu(1000), kenar = Math.min(1600, Math.max(600, 1000 / m.s)); kirpBoya(c, kenar);
  const d = $('.dugme.genis', pencere); d.disabled = true; d.textContent = 'Kaydediliyor…';
  let y; try { y = await fotoHazirla(c, k.hedef === 'kapak' ? 1000 : 0); } catch (e) { d.disabled = false; d.textContent = 'Yeniden dene'; return bildirPencere(FOTO_HATA[e?.code] || 'Kaydedilemedi'); }
  if (k.hedef === 'kapak') { pencereKapat(); return efDegis({ kapak: y }, true); }
  const { kol, id, x, f } = fotoAl_(k.hedef, k.no), kapakti = ayniDosya(f, x.kapak);
  Depo.yama(kol, id, { foto: { [k.no]: { v: null, f: null, r: null, ...y } }, ...(kapakti ? { kapak: y } : {}) }); dosyaSil(f); if (kapakti && ui.ef[id]) ui.ef[id].d.kapak = y; bitir('Fotoğraf güncellendi');
};
/* Kaydet tuşu: Ctrl ya da Cmd + S */
document.addEventListener('keydown', (o) => { if ((o.ctrlKey || o.metaKey) && o.key === 's' && $('.e-kaydet')) { o.preventDefault(); efKaydet(efAl(efId()).d.durum); } });
