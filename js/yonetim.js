/* Genç Burgaz: ayrı yönetim paneli. Kendi adresi, kendi girişi. Bu dosya yalnızca panel.html ile yüklenir. */

/* Canlı adresin ilk içeriği: gerçek işler ve gerçek etkinlik olduğu gibi; kurgu olan her kayıt “Örnek” etiketli, uydurma kişi ve sayı yok */
function canliTohum() {
  const o = ornekVeri(), al = (k, l) => Object.fromEntries(l.filter((id) => o[k][id]).map((id) => [id, o[k][id]])), t = Date.now();
  const cikar = (d, ...l) => { const y = { ...d }; for (const k of l) delete y[k]; return y; };
  const etkinlik = { kurul: { ad: 'Gençlik Meclisi genel kurulu', tur: 'Kent', afis: 'kurul', tarih: '2026-12-27', bas: '12.00', son: '17.00', yer: 'LYSA B9 Atölyesi', kap: 100, durum: 'yayin', erisim: [], akis: [], metin: 'Birlikte karar veriyoruz. Aşağıya yorumunu bırak, toplantıda birlikte okuyalım. Katılmak için uygulamadan kayıt gerekmez; yer ayırtma burada yalnızca deneme içindir.' } };
  for (const id of ['mic', 'ing', 'fikir', 'film', 'fidan', 'tenis']) etkinlik[id] = { ...cikar(o.etkinlik[id], 'kisiler', 'geri', 'sahne', 'destek', 'ani'), ornek: true };
  const gorev = {}; for (const id of ['kapi', 'teknik', 'foto', 'dikim', 'skor']) gorev[id] = { ...cikar(o.gorev[id], 'kisiler'), ornek: true };
  const fikir = {}; let n = 0; for (const id of ['kutup', 'wifi', 'isik', 'bisiklet', 'atolye', 'otobus']) fikir[id] = { ...cikar(o.fikir[id], 'gorus', 'destek', 'ekip', 'yanit', 'durum', 'esikTarih', 'adim', 'sahip'), oy: 0, t: ++n };
  const ilan = {}, kulup = {}, yer_ = {}, usta = {}, ortak = {}, firsat = {}, sorun = {}, durak = {};
  for (const [id, d] of Object.entries(o.ilan)) ilan[id] = { ...cikar(d, 'kaydeden'), ornek: true };
  for (const [id, d] of Object.entries(o.kulup)) kulup[id] = { ...cikar(d, 'kisiler', 'gelen'), ornek: true };
  for (const [id, d] of Object.entries(o.yer)) yer_[id] = { ...cikar(d, 'rez'), ornek: true };
  for (const [id, d] of Object.entries(o.usta)) usta[id] = { ...cikar(d, 'cirak'), ornek: true };
  for (const id of ['kuzine', 'sayfa', 'teker', 'perde', 'tezgah']) ortak[id] = { ...o.ortak[id], indirimSay: 0, ornek: true };
  for (const [id, d] of Object.entries(o.firsat)) firsat[id] = { ...cikar(d, 'alan'), ornek: true };
  for (const id of ['asansor', 'kaldirim']) sorun[id] = { ...cikar(o.sorun[id], 'goren', 'adim'), oy: 0, durum: 'yeni', bakildi: true };
  for (const [id, d] of Object.entries(o.durak)) durak[id] = cikar(d, 'damga');
  const gun = al('gun', Object.keys(o.gun).filter((x) => x !== 'kurul'));
  return { etkinlik, gorev, fikir, ilan, kulup, yer: yer_, usta, ortak, firsat, sorun, durak, gun, is: Object.fromEntries(Object.entries(o.is).filter(([, d]) => !d.ornek)),
    duyuru: { d1: { t: isoYaz(new Date()), ad: 'Genç Burgaz deneme sürümü açıldı', metin: '“Örnek” etiketli kayıtlar gösterim içindir. Fikirlerin ve yorumların gerçek.', git: 'fikirler' }, d2: { t: isoYaz(new Date()), ad: 'Genel kurul için yorumunu yaz', metin: '27 Aralık Pazar 12.00, LYSA B9 Atölyesi.', git: 'etkinlik-kurul' } },
    anket: { gun: { t, soru: o.anket.gun.soru, secenek: o.anket.gun.secenek, taban: [], acik: true } },
    ayar: { hesap: o.ayar.hesap, puan: o.ayar.puan, genel: { esik: 10, yanitGun: 30 } } };
}

/* ---------- Giriş ---------- */
const panelGiris = () => {
  const y = uyelik.var, ilk = uyelik.ilkYonetici;
  return `<div class="p-giris"><div class="p-giris-sol" aria-hidden="true">${LOGO(150)}</div><div class="p-giris-sag"><div class="marka">${LOGO(34)}<span>Genç Burgaz<small>Yönetim paneli</small></span></div>
    ${!y ? `<form id="panel-giris" novalidate><h1>Giriş yap</h1><p class="ince">Yalnızca yönetim yetkisi verilmiş hesaplar girebilir.</p>
      <label class="alanlar">Kullanıcı adı ya da e-posta<input name="kim" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="60"></label><label class="alanlar">Şifre<input name="sifre" type="password" autocomplete="current-password" maxlength="64"></label><label class="onay-kutu"><input type="checkbox" name="kalici" value="1"><span>Bu bilgisayarda açık kalsın</span></label><p class="hata" id="p-hata" role="alert"></p><button class="dugme genis">Giriş yap</button><p class="ince">Hesabın yoksa önce <a href="./#profil">uygulamadan üye ol</a>.</p></form>`
      : ilk ? `<form id="panel-ilk" novalidate><h1>Paneli kur</h1><p>Henüz yönetici yok. <b>${esc(D.ad)}</b> ilk yönetici olacak; diğerlerini sonra sen eklersin.</p><p class="hata" id="p-hata" role="alert"></p><button class="dugme genis">İlk yönetici olarak başla</button></form>`
        : `<h1>Yetkin yok</h1><p><b>${esc(D.ad)}</b> hesabı yönetici değil. Bir yönetici, Üyeler sayfasından yetki verebilir.</p><button class="dugme" data-is="cikis">Başka hesapla gir</button>`}</div></div>`;
};
document.addEventListener('submit', async (o) => {
  const f = o.target; if (!['panel-giris', 'panel-ilk'].includes(f.id)) return; o.preventDefault();
  const v = Object.fromEntries(new FormData(f)), d = $('.dugme', f), h = $('#p-hata', f), yazi = d.textContent; d.disabled = true; d.textContent = 'Bir saniye…'; h.textContent = '';
  try {
    if (f.id === 'panel-giris') { const bekle = new Promise((t) => { ui.oturumBekle = t; }); await uyelik.giris(v.kim || '', v.sifre || '', !!v.kalici); await bekle; } else await uyelik.yoneticiOl('Ekip');
    ciz();
  } catch (e) { d.disabled = false; d.textContent = yazi; h.textContent = e.message || 'Olmadı, yeniden dene.'; }
});

/* ---------- Kabuk ---------- */
/* Dokuz bölüm; ayrıntılar bölümün içindeki sekmelerde. [kimlik, ad, simge, ne işe yarar, sekmeler] */
const P_MENU = [
  ['bugun', 'Bugün', 'panel', 'Seni bekleyen işler'],
  ['etkinlikler', 'Etkinlikler', 'takvim', 'Ekle, düzenle, fotoğraf yükle, kapıyı aç', [['yaklasan', 'Yaklaşan'], ['taslak', 'Taslak'], ['gecmis', 'Geçmiş']]],
  ['soz', 'Fikir ve yorum', 'sohbet', 'Yanıtla, yıldız ver, oylama aç', [['fikirler', 'Fikirler'], ['yorumlar', 'Yorumlar'], ['oylama', 'Oylama'], ['yoklama', 'Yoklama']]],
  ['duyurular', 'Duyurular', 'megafon', 'Duyuru, takvim günü, sosyal medya', [['duyurular', 'Duyurular'], ['gunler', 'Takvim günleri'], ['hesaplar', 'Sosyal medya']]],
  ['album', 'Albüm', 'resim', 'Biten işler ve fotoğraflar'],
  ['kisiler', 'Kişiler', 'kisiler', 'Üyeler, gönüllüler, ustalar', [['uyeler', 'Üyeler'], ['gonulluler', 'Gönüllüler'], ['ustalar', 'Ustalar']]],
  ['firsatlar', 'Fırsatlar', 'hediye', 'Hediye, indirim, çekiliş, işletme', [['hediyeler', 'Hediye ve indirim'], ['cekilisler', 'Çekiliş'], ['isletmeler', 'İşletmeler']]],
  ['sehir', 'Şehir', 'pusula', 'İlan, yer ayırma, kulüp, sorun', [['ilanlar', 'İlanlar'], ['ayirmalar', 'Yer ayırma'], ['kulupler', 'Kulüpler'], ['sorunlar', 'Sorunlar'], ['duraklar', 'Pasaport']]],
  ['ayarlar', 'Ayarlar', 'ayar', 'Kurallar, seviyeler, puanlar, veri', [['genel', 'Genel'], ['seviyeler', 'Beğeni seviyeleri'], ['puanlar', 'Puanlar'], ['veri', 'Veri']]]
];
const P_ESKI = { fikirler: ['soz', 'fikirler'], yorumlar: ['soz', 'yorumlar'], nabiz: ['soz', 'yoklama'], gonulluler: ['kisiler', 'gonulluler'], uyeler: ['kisiler', 'uyeler'], ustalar: ['kisiler', 'ustalar'], ortaklar: ['firsatlar', 'isletmeler'], oduller: ['firsatlar', 'hediyeler'], kesfet: ['sehir', 'ilanlar'], veri: ['ayarlar', 'veri'] };
const P_AIT = { etkinlik: 'etkinlikler', kapi: 'etkinlikler', sahne: 'etkinlikler', is: 'album', kasa: 'firsatlar', cekilis: 'firsatlar', canli: 'bugun', menu: 'menu' };
/* Bekleyen iş hangi bölümün? Simgesinden bellidir */
const P_IS = { fikir: 'soz', kalem: 'soz', sohbet: 'soz', kisiler: 'kisiler', kalp: 'kisiler', usta: 'kisiler', magaza: 'firsatlar', takvim: 'sehir', pano: 'sehir', lamba: 'sehir', resim: 'album', megafon: 'duyurular' };

const isSayi = () => { const s = {}; for (const x of isler()) { const b = P_IS[x.ic]; if (b) s[b] = (s[b] || 0) + 1; } return s; };
const say_ = (n) => (n ? `<em class="say">${n}</em>` : '');
/* Sayfa başı: geri, ad, açıklama, işler, sekmeler */
const p_bas = ({ ad, alt = '', sag = '', geri, sekme, on = '' }) => `<header class="y-bas">${geri ? `<a class="y-geri" href="#${geri[0]}">${ikon('geri', 18)}${geri[1]}</a>` : ''}<div class="y-ad">${on}<div><h1>${ad}</h1>${alt ? `<p>${alt}</p>` : ''}</div>${sag ? `<div class="y-sag">${sag}</div>` : ''}</div>${sekme || ''}</header>`;
const sekmeler = (kok_, l, simdi) => `<nav class="sekmeler" aria-label="Bölümler">${l.map(([id, ad, n]) => `<a href="#${kok_}-${id}" ${id === simdi ? 'aria-current="page"' : ''}>${ad}${say_(n)}</a>`).join('')}</nav>`;
const p_dugme = (yazi, is, id, ic = 'arti', sinif = '') => `<button class="dugme ${sinif}" data-is="${is}" data-id="${id}">${ic ? ikon(ic, 19) : ''}${yazi}</button>`;
const hal = (yazi, tur = '') => `<span class="hal ${tur}">${yazi}</span>`;
/* Tek satır: bütünü tıklanır, sağında durum ve seçenekler */
const satir = ({ g = '', ad, alt = '', durum = '', git: git_, is, id = '', no = '', sag = '', sinif = '' }) => { const ic = `${g}<span class="s-yazi"><b>${ad}</b>${alt ? `<span>${alt}</span>` : ''}</span>${durum}`; return `<li class="s ${sinif}">${git_ ? `<a class="s-ana" href="#${git_}">${ic}</a>` : is ? `<button class="s-ana" data-is="${is}" data-id="${esc(id)}" data-no="${esc(no)}">${ic}</button>` : `<div class="s-ana">${ic}</div>`}${sag ? `<div class="s-sag">${sag}</div>` : ''}</li>`; };
const liste_ = (l, bos) => (l.length ? `<ul class="kutu">${l.join('')}</ul>` : `<div class="y-bos">${bos}</div>`);
/* Üç nokta menüsü: seyrek kullanılan ve geri alınamayan işler */
const secenek = (l) => { const x = l.filter(Boolean); return x.length ? `<details class="uc-nokta"><summary aria-label="Seçenekler"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></summary><div>${x.map(([yazi, is, id, no = '', kotu]) => `<button data-is="${is}" data-id="${esc(id)}" data-no="${esc(no)}" class="${kotu ? 'kotu' : ''}">${yazi}</button>`).join('')}</div></details>` : ''; };
const simge = (ic) => `<i class="s-simge">${ikon(ic, 20)}</i>`;
const yildizDugme = (hedef) => { const v = onemli(hedef); return `<button class="y-yildiz" data-is="onem" data-id="${hedef}" aria-pressed="${v}" aria-label="${v ? 'Yıldızı geri al' : 'Yıldız ver'}" title="${v ? 'Yıldızı geri al' : 'Yıldız ver'}">${YILDIZ(20)}</button>`; };
document.addEventListener('click', (o) => { for (const d of $$('.uc-nokta[open]')) if (!d.contains(o.target) || o.target.closest('.uc-nokta button')) d.open = false; });

/* Geri alınamayan işler tek bir onay penceresinden geçer */
const SORU = {
  'p-cikar': ['Kaydı çıkar', 'Kişi listeden çıkar, yedekteki ilk kişi içeri alınır.', 'Çıkar'], 'p-duyuru-sil': ['Duyuruyu sil', 'Duyuru uygulamadan kalkar.', 'Sil'], 'p-temizle': ['Adları sil', 'Bu etkinliğe katılanların adı ve kodu silinir, sayılar kalır.', 'Adları sil'],
  'p-yorum-sil': ['Yorumu sil', 'Yorum, beğenileriyle birlikte silinir.', 'Sil'], 'p-uye-sil': ['Hesabı kapat', 'Üyenin adı, fotoğrafı, yorumları ve kayıtları silinir. Yeniden giremez.', 'Hesabı kapat'], 'p-uye-yetki': ['Yetkiyi al', 'Bu kişi artık panele giremez.', 'Yetkiyi al'],
  'p-ilan-kaldir': ['İlanı kaldır', 'İlan panodan kalkar.', 'Kaldır'], 'p-gun-sil': ['Günü sil', 'Takvimden kalkar.', 'Sil'], 'p-usta-sil': ['Başvuruyu sil', 'Ustanın bilgileri silinir.', 'Sil'], 'p-ornek-sil': ['Örnekleri kaldır', '“Örnek” etiketli bütün kayıtlar ve onlara yapılan başvurular silinir.', 'Hepsini sil'],
  'e-sil': ['Etkinliği sil', 'Etkinlik, kayıtları ve fotoğraflarıyla birlikte silinir. Yalnızca gizlemek istiyorsan taslağa al.', 'Etkinliği sil'], 'f-sil': ['Fotoğrafı sil', 'Fotoğraf uygulamadan kalkar.', 'Sil'], 'p-sifirla': ['Örnek içeriğe dön', 'Burada eklediğin her şey silinir.', 'Örneğe dön'], 'p-ortak-sil': ['İşletmeyi sil', 'İşletme ve notları silinir.', 'Sil']
};
PENCERELER.onay = () => { const [ad, alt, d] = SORU[ui.soru.is] || ['Emin misin?', 'Geri alınamaz.', 'Devam et']; return `${pencereBas(ad)}<p>${alt}</p><div class="y-onay"><button type="button" class="dugme ikinci" data-is="kapat">Vazgeç</button><button class="dugme kotu">${d}</button></div>`; };
GONDER.onay = () => { const s = ui.soru; pencereKapat(); ui.onayli = true; try { EYLEM[s.is](s.id, { dataset: { id: s.id, no: s.no || '' } }, {}); } finally { ui.onayli = false; } };
eminMi = () => { if (ui.onayli) return true; ui.soru = ui.sonTik; pencereAc('onay'); return false; };

/* Menü: bilgisayarda solda, telefonda altta beş düğme */
function panelMenu(bolum) {
  const s = isSayi(), b = sosyal.ben(), u = sosyal.uye(b), dar = [P_MENU[0], P_MENU[1], null, P_MENU[2]];
  const a = ([id, ad, ic]) => `<a href="#panel-${id}" ${id === bolum ? 'aria-current="page"' : ''}>${ikon(ic, 21)}<span>${ad}</span>${say_(id === 'bugun' ? isler().length : s[id])}</a>`;
  return `<div class="y-genis"><a class="marka" href="#panel">${LOGO(34)}<span>Genç Burgaz<small>Yönetim</small></span></a><button class="y-ara" data-is="ac" data-id="ara">${ikon('ara', 18)}Ara<kbd>/</kbd></button>
      <div class="y-liste">${P_MENU.slice(0, 5).map(a).join('')}<hr>${P_MENU.slice(5).map(a).join('')}</div>
      <div class="y-alt-menu"><a class="y-canli" href="#panel-canli" ${bolum === 'canli' ? 'aria-current="page"' : ''}><i></i>Canlı ekran<span>${sosyal.acik().length} kişi</span></a><div class="p-kim">${avatar(b, 36)}<span><b>${esc(uyeAd(b))}</b><span>${esc(u?.unvan || 'Yönetici')}</span></span>${Depo.sunucu ? `<button data-is="cikis" aria-label="Panelden çık" title="Panelden çık">${ikon('kapi', 19)}</button>` : ''}</div></div></div>
    <div class="y-dar">${dar.map((x) => (x ? `<a href="#panel-${x[0]}" ${x[0] === bolum ? 'aria-current="page"' : ''}><span>${ikon(x[2], 22)}${say_(x[0] === 'bugun' ? isler().length : s[x[0]])}</span>${x[0] === 'soz' ? 'Yorumlar' : x[1]}</a>` : `<button class="y-ekle" data-is="ac" data-id="ekle" aria-label="Yeni ekle">${ikon('arti', 26, 2.6)}</button>`)).join('')}<a href="#panel-menu" ${!['bugun', 'etkinlikler', 'soz'].includes(bolum) ? 'aria-current="page"' : ''}><span>${ikon('liste', 22)}</span>Menü</a></div>`;
}
SAYFALAR.panel = (bolum = 'bugun', id, alt) => {
  if (P_ESKI[bolum]) [bolum, id] = P_ESKI[bolum];
  if (bolum === 'soz' && !id && innerWidth < 960) id = 'yorumlar';
  const m = P_MENU.find((x) => x[0] === bolum), t = m?.[4];
  ui.bolum = P_AIT[bolum] && bolum !== 'canli' ? P_AIT[bolum] : bolum;
  if (t) { const s = t.some((x) => x[0] === id) ? id : t[0][0]; return `<div class="ic panel">${SEKME[`${bolum}_${s}`](sekmeler(`panel-${bolum}`, t.map(([k, ad]) => [k, ad, SEKME_SAY[`${bolum}_${k}`]?.()]), s))}</div>`; }
  return `<div class="ic panel">${(PANEL[bolum] || PANEL.bugun)(id, alt)}</div>`;
};
const SEKME_SAY = {
  etkinlikler_yaklasan: () => tumEtk().filter((e) => e.durum === 'yayin' && gunFark(e.tarih) >= 0).length, etkinlikler_taslak: () => tumEtk().filter((e) => e.durum !== 'yayin').length,
  soz_fikirler: () => isler().filter((x) => x.ic === 'fikir' || (x.ic === 'kalem' && x.dugme[0][1] === 'p-uygun')).length, soz_yorumlar: () => isler().filter((x) => x.ic === 'sohbet').length,
  kisiler_uyeler: () => sosyal.uyeler().length, kisiler_gonulluler: () => isler().filter((x) => x.ic === 'kalp').length, kisiler_ustalar: () => isler().filter((x) => x.ic === 'usta').length,
  firsatlar_isletmeler: () => isler().filter((x) => x.ic === 'magaza').length, sehir_ayirmalar: () => isler().filter((x) => x.ic === 'takvim').length, sehir_sorunlar: () => isler().filter((x) => x.ic === 'lamba').length
};

/* ---------- Bugün ---------- */
const HIZLI = [['Etkinlik', 'panel-etkinlik-yeni', 'takvim', 'Kapak, saat, yer, kontenjan'], ['Duyuru', 'ac:duyuru', 'megafon', 'Uygulama, WhatsApp ve Instagram metni'], ['Fotoğraf', 'panel-album', 'resim', 'Bir etkinliğe ya da biten işe'], ['Biten iş', 'ac:is', 'tamam', 'Albüme ve siluete eklenir'], ['Yoklama', 'ac:anket', 'cubuk', 'Tek soruluk, ana sayfada'], ['Gönüllü görevi', 'ac:gorev', 'kalp', 'Bir etkinlik için ekip'], ['İlan', 'ac:ilan', 'pano', 'Staj, iş, burs, kurs']];
const hizli = (l) => l.map(([ad, h, ic, alt]) => { const c_ = `${simge(ic)}<span><b>${ad}</b><span>${alt}</span></span>`; return h.startsWith('ac:') ? `<button data-is="ac" data-id="${h.slice(3)}">${c_}</button>` : `<a href="#${h}">${c_}</a>`; }).join('');
PENCERELER.ekle = () => `${pencereBas('Ne ekliyorsun?')}<div class="y-hizli tek">${hizli(HIZLI)}</div>`;
PANEL.bugun = () => {
  const l = isler(), e = etkinlikler()[0], t = isoYaz(new Date()), y = sosyal.yorumlar(), g = etkinlikler().reduce((n, x) => n + katilan(x).length, 0);
  return `${p_bas({ ad: 'Bugün', alt: `${gunAyGun(t)}${Depo.sunucu ? '' : '. Örnek veri, yalnızca bu tarayıcı'}`, sag: `<button class="dugme" data-is="ac" data-id="ekle">${ikon('arti', 19)}Yeni ekle</button>` })}
    <ul class="y-ozet"><li><a href="#panel-kisiler"><b>${sosyal.uyeler().length}</b>üye</a></li><li><a href="#panel-etkinlikler"><b>${g}</b>ayrılan yer</a></li><li><a href="#panel-soz-yorumlar"><b>${y.length}</b>yorum</a></li><li><a href="#panel-canli"><b>${sosyal.acik().length}</b>çevrimiçi</a></li></ul>
    <div class="y-iki"><section><h2>Seni bekleyenler${say_(l.length)}</h2>${l.length ? `<ul class="kutu">${l.slice(0, ui.isCok ? 99 : 6).map((x) => `<li class="s is-sat"><div class="s-ana">${simge(x.ic)}<span class="s-yazi"><b>${esc(x.ad)}</b><span>${esc(x.alt)}</span></span></div><div class="s-sag">${x.dugme.map(([yz, is, id, no], i) => kucuk(yz.replace(/^Emin misin\? /, ''), is, id, no || '', i ? '' : 'ana')).join('')}</div></li>`).join('')}</ul>${l.length > 6 && !ui.isCok ? '<button class="y-daha" data-is="p-is-cok">Hepsini göster</button>' : ''}` : '<div class="y-bos">Bekleyen iş yok. Bütün başvuru ve yorumlar tamam.</div>'}</section>
      <section>${e ? `<h2>Sıradaki etkinlik</h2><div class="kutu y-sirada">${etkAfis(e)}<div><b>${esc(e.ad)}</b><span>${gunAyGun(e.tarih)}, ${esc(e.bas)}. ${gunFark(e.tarih) ? `${gunFark(e.tarih)} gün kaldı` : 'Bugün'}</span>${dolum(e)}<div class="y-dizi"><a class="dugme" href="#panel-kapi-${e.id}">${ikon('kapi', 19)}Kapıyı aç</a><a class="dugme ikinci" href="#panel-etkinlik-${e.id}">Düzenle</a></div></div></div>` : `<h2>Sıradaki etkinlik</h2><div class="y-bos">Yaklaşan etkinlik yok.<a href="#panel-etkinlik-yeni">Etkinlik ekle</a></div>`}
        <h2 style="margin-top:30px">Hızlı ekle</h2><div class="y-hizli">${hizli(HIZLI.slice(0, 4))}</div></section></div>`;
};
PANEL.menu = () => `${p_bas({ ad: 'Menü' })}<button class="y-ara" data-is="ac" data-id="ara">${ikon('ara', 18)}Etkinlik, üye, fikir ya da ayar ara</button><ul class="kutu" style="margin-top:14px">${P_MENU.map(([id, ad, ic, alt]) => satir({ g: simge(ic), ad, alt, git: `panel-${id}`, durum: say_(isSayi()[id]) })).join('')}${satir({ g: simge('oynat'), ad: 'Canlı ekran', alt: 'Toplantıda perdeye aç', git: 'panel-canli' })}</ul>${Depo.sunucu ? '<button class="duz" style="margin-top:18px" data-is="cikis">Panelden çık</button>' : ''}`;

/* Arama: kayıtlar ve sayfalar tek kutudan */
PENCERELER.ara = () => `${pencereBas('Ara')}<label class="gizli" for="y-ara">Ara</label><input id="y-ara" type="search" autofocus autocomplete="off" placeholder="Etkinlik, üye, fikir ya da ayar"><div id="y-bulunan">${araBul('')}</div>`;
GONDER.ara = () => { const a = $('#y-bulunan a'); if (a) a.click(); };
function araBul(q) {
  const k = q.trim().toLocaleLowerCase('tr'), uy = (...s) => s.some((x) => String(x || '').toLocaleLowerCase('tr').includes(k)), l = [];
  if (k) {
    for (const e of tumEtk()) if (uy(e.ad, e.yer)) l.push([etkAfis(e), esc(e.ad), `Etkinlik, ${gunAy(e.tarih)}`, `panel-etkinlik-${e.id}`]);
    for (const u of sosyal.uyeler()) if (uy(u.ad, sosyal.ayrinti(u.uid).ad)) l.push([avatar(u.uid, 36), esc(sosyal.ayrinti(u.uid).ad || u.ad), 'Üye', 'panel-kisiler-uyeler']);
    for (const f of Depo.liste('fikir')) if (uy(f.ad)) l.push([simge('fikir'), esc(f.ad), `Fikir, ${oy(f)} destek`, 'panel-soz-fikirler']);
    for (const x of Depo.liste('is')) if (!x.ornek && uy(x.ad, x.sonuc)) l.push([simge('resim'), esc(x.sonuc || x.ad), 'Biten iş', `panel-is-${x.id}`]);
    for (const d of duyurular()) if (uy(d.ad)) l.push([simge('megafon'), esc(d.ad), 'Duyuru', 'panel-duyurular']);
  }
  for (const [id, ad, ic, alt, t] of P_MENU) { if (!k || uy(ad, alt)) l.push([simge(ic), ad, alt, `panel-${id}`]); if (k) for (const [s, sad] of t || []) if (uy(sad)) l.push([simge(ic), sad, ad, `panel-${id}-${s}`]); }
  return l.length ? `<ul class="kutu">${l.slice(0, 12).map(([g, ad, alt, git_]) => satir({ g, ad, alt, git: git_ })).join('')}</ul>` : '<p class="ince">Eşleşen bir şey yok.</p>';
}
document.addEventListener('input', (o) => { if (o.target.id === 'y-ara') $('#y-bulunan').innerHTML = araBul(o.target.value); });
document.addEventListener('keydown', (o) => { if (o.key === '/' && !pencere.open && !o.target.closest?.('input, textarea, select') && $('.y-genis')) { o.preventDefault(); pencereAc('ara'); } });

/* ---------- Bölümler ---------- */
const etkHal = (e) => (e.durum === 'taslak' ? hal('Taslak', 'bekle') : e.durum === 'iptal' ? hal('İptal', 'kotu') : gunFark(e.tarih) < 0 ? hal('Bitti') : hal('Yayında', 'iyi'));
const etkKarti = (e) => { const n = fotolar(e).length, gecti = gunFark(e.tarih) < 0; return `<li class="e-kart"><a class="e-gorsel" href="#panel-etkinlik-${e.id}" aria-label="${esc(e.ad)}">${etkAfis(e)}</a><div class="e-ic"><div class="e-ust"><a href="#panel-etkinlik-${e.id}"><b>${esc(e.ad)}</b></a>${etkHal(e)}</div><span>${gunAyGun(e.tarih)}, ${esc(e.bas)}. ${esc(e.yer)}${e.ornek ? '. Örnek' : ''}</span>${gecti ? `<span class="ince">${gelen(e).length ? `${gelen(e).length} kişi geldi` : `${asil(e).length} kayıt`}</span>` : dolum(e)}<div class="e-is"><a href="#panel-etkinlik-${e.id}">${ikon('kalem', 17)}Düzenle</a><a href="#panel-etkinlik-${e.id}-fotograflar">${ikon('resim', 17)}${n ? `${n} fotoğraf` : 'Fotoğraf ekle'}</a>${gunFark(e.tarih) ? '' : `<a href="#panel-kapi-${e.id}">${ikon('kapi', 17)}Kapı</a>`}</div></div></li>`; };
const etkSayfasi = (l, bos) => (sekme) => { const x = l(); return `${p_bas({ ad: 'Etkinlikler', sag: `<a class="dugme" href="#panel-etkinlik-yeni">${ikon('arti', 19)}Etkinlik ekle</a>`, sekme })}${x.length ? `<ul class="e-kartlar">${x.map(etkKarti).join('')}</ul>` : `<div class="y-bos">${bos}</div>`}`; };
const kisiSat = (kid, x, alt, sag, git_) => satir({ g: `<span class="av av${avRenk(kid)}" style="--av:38px">${esc((x.ad || '?')[0].toLocaleUpperCase('tr'))}</span>`, ad: esc(x.ad || 'Adı silindi'), alt, sag, git: git_ });
const yorumSat = (y, etkli) => { const e = etk(y.yer.split('-')[1]), em = Object.values(y.tepki).map((t) => EMOJI[t]?.[0] || '').join(''); return `<li class="s y-yorum">${avatar(y.uye, 38)}<div class="s-yazi"><span><b>${esc(uyeAd(y.uye))}</b> ${nezaman(y.t)}${etkli ? `, <a href="#panel-etkinlik-${e?.id}-yorumlar">${esc(e?.ad || 'Silinmiş etkinlik')}</a>` : ''}</span><p>${esc(y.metin)}</p><span class="y-iz">${y.begeni.length} beğeni ${em} ${ilgiCip(yorumIlgi(y))}${y.durum ? hal('Onay bekliyor', 'dikkat') : ''}${y.sikayet ? hal(`${y.sikayet} kişi bildirdi`, 'kotu') : ''}</span></div><div class="s-sag">${y.durum ? kucuk('Yayınla', 'p-yorum-onay', y.id, '', 'ana') : yildizDugme(`yorum_${y.id}`)}${secenek([y.sikayet && ['Sorun yok, bildirimi kapat', 'p-yorum-onay', y.id], ['Sil', 'p-yorum-sil', y.id, '', 1]])}</div></li>`; };
const SEKME = {
  etkinlikler_yaklasan: etkSayfasi(() => tumEtk().filter((e) => e.durum === 'yayin' && gunFark(e.tarih) >= 0), 'Yaklaşan etkinlik yok.<a href="#panel-etkinlik-yeni">İlkini ekle</a>'),
  etkinlikler_taslak: etkSayfasi(() => tumEtk().filter((e) => e.durum !== 'yayin'), 'Taslak ya da iptal edilmiş etkinlik yok.'),
  etkinlikler_gecmis: etkSayfasi(() => gecmis(), 'Henüz biten etkinlik yok.'),

  soz_fikirler(sekme) {
    const s = ui.pfik || 'Hepsi', hepsi = Depo.liste('fikir').sort((a, b) => (evre(b) === 'gundem') - (evre(a) === 'gundem') || oy(b) - oy(a)), uy = { Hepsi: () => 1, 'Yanıt bekleyen': (f) => evre(f) === 'gundem', Yıldızlı: (f) => onemli(`fikir_${f.id}`), Gizli: (f) => f.gizli };
    return `${p_bas({ ad: 'Fikir ve yorum', sekme })}${suz('p-fsuz', Object.keys(uy), s)}${liste_(hepsi.filter(uy[s]).map((f) => { const d = evre(f), g = gunFark(sonYanit(f)); return satir({ ad: `${esc(f.ad)}`, alt: `${oy(f)} destek, ${esc(f.konu)} ${ilgiCip(oy(f))}`, durum: f.gizli ? hal('Gizli', 'kotu') : d === 'gundem' ? hal(g >= 0 ? `Yanıtla, ${g} gün` : 'Yanıt gecikti', 'dikkat') : hal(EVRE[d], d === 'bitti' || d === 'yapiliyor' ? 'iyi' : ''), is: 'ac', id: `fyonet-${f.id}`, sag: yildizDugme(`fikir_${f.id}`), sinif: 'fikir-s' }); }), 'Bu seçimde fikir yok.')}`;
  },
  soz_yorumlar(sekme) {
    const s = ui.pyor || 'Hepsi', uy = { Hepsi: () => 1, 'Onay bekleyen': (y) => y.durum, Bildirilen: (y) => y.sikayet, Yıldızlı: (y) => y.onem.length };
    const l = sosyal.yorumlar().sort((a, b) => (b.durum === 'bekliyor') - (a.durum === 'bekliyor') || b.sikayet - a.sikayet || b.t - a.t).filter(uy[s]);
    return `${p_bas({ ad: 'Fikir ve yorum', sekme })}${suz('p-ysuz', Object.keys(uy), s)}${liste_(l.map((y) => yorumSat(y, true)), 'Bu seçimde yorum yok.')}`;
  },
  soz_oylama(sekme) {
    const o = oylama(), say = o ? oylamaSay(o) : [], n = o ? (o.kisi || 0) + canli(o.oylar).length : 0;
    return `${p_bas({ ad: 'Fikir ve yorum', sag: o?.acik ? '' : p_dugme('Oylama aç', 'ac', 'oyac', 'oy'), sekme })}${o ? `<div class="kutu ic-bosluk"><div class="y-baslik"><h2>${esc(o.ad)}</h2>${o.acik ? hal('Açık', 'iyi') : hal('Kapandı')}</div><p class="ince" style="margin:4px 0 16px">${n} kişi oy verdi. ${o.acik ? `Son gün ${gunAy(o.bitis)}. Gençler sonucu kapanınca görecek.` : 'Sonuç yayında.'}</p><ul class="cubuklar">${say.map((x) => `<li><span>${esc(x.f.ad)}</span><b>${x.n}</b><i style="width:${(x.n / (say[0].n || 1)) * 100}%"></i></li>`).join('')}</ul>${o.acik ? `<div class="y-dizi">${p_dugme('Kapat ve sonucu yayınla', 'ac', 'oykapat', '')}</div>` : ''}</div>` : '<div class="y-bos">Şu an oylama yok. Fikirler arasından adayları seçip açabilirsin.</div>'}`;
  },
  soz_yoklama: (sekme) => `${p_bas({ ad: 'Fikir ve yorum', sag: p_dugme('Soru sor', 'ac', 'anket'), sekme })}<div class="y-izgara">${Depo.liste('anket').sort((a, b) => b.t - a.t).map((a) => `<div class="kutu ic-bosluk">${nabiz({ ...a, acik: false })}<div class="y-dizi">${a.acik ? kucuk('Kapat ve sonucu yaz', 'ac', `akapat-${a.id}`, '', 'ana') : hal('Kapandı')}</div></div>`).join('')}</div>`,

  duyurular_duyurular: (sekme) => `${p_bas({ ad: 'Duyurular', sag: p_dugme('Duyuru yaz', 'ac', 'duyuru', 'kalem'), sekme })}${liste_(duyurular().map((d) => satir({ ad: esc(d.ad), alt: `${gunAy(d.t)}. ${esc(d.metin)}`, is: 'ac', id: `duyuru-${d.id}`, sag: kucuk('Paylaş', 'ac', `paylas-${d.id}`) + secenek([['Düzenle', 'ac', `duyuru-${d.id}`], ['Sil', 'p-duyuru-sil', d.id, '', 1]]) })), 'Henüz duyuru yok.')}`,
  duyurular_gunler: (sekme) => `${p_bas({ ad: 'Duyurular', sag: p_dugme('Gün ekle', 'ac', 'gun'), sekme })}<p class="y-not">Bayram, okul ve sınav günleri 2027 için hazır. Buraya yerel şenlik ve toplantıları ekle.</p>${liste_(Depo.liste('gun').sort((a, b) => a.t.localeCompare(b.t)).map((x) => satir({ g: `<span class="s-gun"><b>${isoOku(x.t).getDate()}</b>${AYLAR[isoOku(x.t).getMonth()].slice(0, 3)}</span>`, ad: esc(x.ad), alt: `${x.her ? 'Her yıl' : x.t.slice(0, 4)}. ${GUNTUR[x.tur]}`, is: 'ac', id: `gun-${x.id}`, sag: secenek([['Düzenle', 'ac', `gun-${x.id}`], ['Sil', 'p-gun-sil', x.id, '', 1]]) })), 'Eklediğin gün yok.')}`,
  duyurular_hesaplar: (sekme) => { const h = hesaplar(); return `${p_bas({ ad: 'Duyurular', sag: p_dugme(h.length ? 'Hesapları düzenle' : 'Hesap ekle', 'ac', 'hesap', 'kalem'), sekme })}${liste_(h.map((x) => satir({ g: simge(x.ic), ad: x.ad, alt: esc(x.yazi), sag: `<a class="k-dugme" href="${esc(x.url)}" target="_blank" rel="noopener">Dene</a>` })), 'Ekleyince ana sayfada, albümde ve sunumun son karesinde görünür.')}`; },

  kisiler_uyeler(sekme) {
    const s = ui.puye || 'Hepsi', acik = new Set(sosyal.acik()), uy = { Hepsi: () => 1, Çevrimiçi: (u) => acik.has(u.uid), 'Veli onayı bekleyen': (u, h) => h.yas === 'alt' && !h.veliOnay, Yönetici: (u) => u.yonetici }, b = sosyal.ben();
    const l = sosyal.uyeler().reverse().map((u) => [u, sosyal.ayrinti(u.uid)]).filter(([u, h]) => uy[s](u, h));
    return `${p_bas({ ad: 'Kişiler', sekme })}${suz('p-usuz', Object.keys(uy), s)}${liste_(l.map(([u, h]) => { const kk = h.yas === 'alt'; return satir({ g: avatar(u.uid, 42), ad: esc(h.ad || u.ad), alt: `${acik.has(u.uid) ? 'Çevrimiçi' : `${nezaman(u.t)} önce üye oldu`}${kk ? '. 18 yaş altı' : ''}`, durum: h.engelli ? hal('Engelli', 'kotu') : kk && !h.veliOnay ? hal('Veli onayı bekliyor', 'dikkat') : u.yonetici ? hal(esc(u.unvan || 'Yönetici'), 'iyi') : '', sag: (kk && !h.veliOnay ? kucuk('Form geldi', 'p-uye-veli', u.uid, '1', 'ana') : '') + secenek([kk && h.veliOnay && ['Veli onayını geri al', 'p-uye-veli', u.uid], !kk && !u.yonetici && ['Yönetici yap', 'ac', `yetki-${u.uid}`], u.yonetici && ['Panelde görünen adı', 'ac', `yetki-${u.uid}`], u.uid !== b && u.yonetici && ['Yetkiyi al', 'p-uye-yetki', u.uid, '', 1], u.uid !== b && [h.engelli ? 'Engeli kaldır' : 'Yazmasını engelle', 'p-uye-engel', u.uid, h.engelli ? '' : '1'], u.uid !== b && ['Hesabı kapat', 'p-uye-sil', u.uid, '', 1]]) }); }), 'Bu seçimde üye yok.')}`;
  },
  kisiler_gonulluler(sekme) {
    const l = Depo.liste('gorev').filter((g) => etk(g.etk)).sort((a, b) => etkSirala(etk(a.etk), etk(b.etk)));
    return `${p_bas({ ad: 'Kişiler', sag: p_dugme('Görev ekle', 'ac', 'gorev'), sekme })}${l.length ? `<div class="y-izgara">${l.map(gorevKutu).join('')}</div>` : '<div class="y-bos">Henüz görev yok.</div>'}`;
  },
  kisiler_ustalar(sekme) {
    const l = Depo.liste('usta').sort((a, b) => a.t - b.t), ad = { yayin: ['Listede', 'iyi'], aday: ['Görüşülecek', 'dikkat'], ara: ['Ara verdi', ''] };
    return `${p_bas({ ad: 'Kişiler', sag: p_dugme('Usta ekle', 'ac', 'ustaduzenle'), sekme })}<div class="y-izgara">${l.map((u) => `<div class="kutu ic-bosluk"><div class="y-baslik"><div><h3>${esc(u.is)}</h3><span class="ince">${esc(u.ad)}, ${esc(u.yer)}</span></div>${hal(...ad[u.durum])}${secenek([['Düzenle', 'ac', `ustaduzenle-${u.id}`], u.durum !== 'aday' && [u.durum === 'yayin' ? 'Listeden çıkar' : 'Listeye al', 'p-usta-gizle', u.id], u.durum === 'aday' && ['Başvuruyu sil', 'p-usta-sil', u.id, '', 1]])}</div>${canli(u.cirak).length ? `<ul class="ic-liste">${canli(u.cirak).map(([kid, x]) => kisiSat(kid, x, x.durum === 'onay' ? `${gunAy(x.tarih)} ${esc(x.saat || '')}, eşlik eden ${esc(x.kim || '')}` : x.durum === 'bitti' ? `Tamamladı, ${gunAy(x.tarih)}` : 'Gün bekliyor', x.durum === 'bekliyor' ? kucuk('Gün ver', 'ac', `gunver-${u.id}-${kid}`, '', 'ana') : '')).join('')}</ul>` : '<p class="ince">Henüz başvuru yok.</p>'}</div>`).join('')}</div>`;
  },

  firsatlar_hediyeler(sekme) {
    const l = Depo.liste('firsat').sort((a, b) => (a.tip < b.tip ? -1 : a.tip > b.tip ? 1 : (a.puan || 0) - (b.puan || 0)));
    return `${p_bas({ ad: 'Fırsatlar', sag: p_dugme('Fırsat ekle', 'ac', 'firsat'), sekme })}${liste_(l.map((x) => { const n = canli(x.alan).length, h = x.tip === 'hediye'; return satir({ g: h ? gorsel(x.gorsel) : rozet(ortakAl(x.ortak)), ad: esc(x.ad), alt: `${h ? `${x.puan} puan. ${n} / ${x.stok} alındı` : `İndirim. ${esc(x.kosul || '')}`}. ${esc(ortakAl(x.ortak)?.ad || 'Genç Burgaz')}`, durum: x.kapali ? hal('Kapalı') : hal(h ? 'Hediye' : 'İndirim'), is: 'ac', id: `firsat-${x.id}` }); }), 'Henüz fırsat yok.')}`;
  },
  firsatlar_cekilisler(sekme) {
    const c_ = Depo.liste('cekilis').sort((a, b) => (a.durum === 'bitti') - (b.durum === 'bitti'));
    return `${p_bas({ ad: 'Fırsatlar', sag: p_dugme('Çekiliş ekle', 'ac', 'cekilis'), sekme })}${liste_(c_.map((x) => satir({ g: gorsel(x.gorsel), ad: `${x.adet > 1 ? `${x.adet} ` : ''}${esc(x.ad)}`, alt: x.durum === 'bitti' ? `Kazanan: ${x.kazanan.map((k) => esc(k.ad)).join(', ')}` : x.tip === 'salon' ? `Salonda, ${esc(etk(x.etk)?.ad || '')}` : x.izin ? `İzinli, son gün ${gunAy(x.bitis)}` : 'İzin bilgisi eksik', durum: x.durum === 'bitti' ? hal('Bitti') : x.durum === 'taslak' ? hal('Taslak', 'bekle') : hal('Açık', 'iyi'), ...(x.durum === 'bitti' ? {} : { is: 'ac', id: `cekilis-${x.id}` }), sag: x.durum === 'bitti' ? '' : x.tip === 'salon' ? `<a class="k-dugme ana" href="#panel-cekilis-${x.id}">Sahneyi aç</a>` : x.durum === 'acik' ? kucuk('Sonucu gir', 'ac', `sonuc-${x.id}`, '', 'ana') : '' })), 'Henüz çekiliş yok.')}<details class="y-bilgi"><summary>Hangi çekiliş izin ister?</summary><p>Dernek, vakıf ya da kamu kurumunun etkinliğinde başlayıp biten, katılanlar arasındaki çekiliş yönetmelik dışında tutulmuş. Diğerleri Milli Piyango İdaresi izni, teminat ve noter ister; 18 yaş altı katılamaz. İlk çekilişten önce bir hukukçuya teyit ettir.</p></details>`;
  },
  firsatlar_isletmeler(sekme) {
    const T = { aday: ['Aday', 'dikkat'], gorusme: ['Görüşülüyor', 'bekle'], anlasma: ['Anlaşıldı', 'iyi'] }, l = Depo.liste('ortak').sort((a, b) => Object.keys(T).indexOf(a.asama) - Object.keys(T).indexOf(b.asama));
    return `${p_bas({ ad: 'Fırsatlar', sag: p_dugme('İşletme ekle', 'ac', 'ortak'), sekme })}${liste_(l.map((o) => satir({ g: rozet(o), ad: esc(o.ad), alt: `${esc(o.katki)}${o.not_ ? `. Sıradaki: ${esc(o.not_)}` : ''}${o.iletisim ? `. ${esc(o.iletisim)}` : ''}`, durum: hal(...T[o.asama]), is: 'ac', id: `ortak-${o.id}`, sag: (o.asama === 'anlasma' ? `<a class="k-dugme" href="#panel-kasa-${o.id}">Kasa</a>` : kucuk(o.asama === 'aday' ? 'Görüşmeye al' : 'Anlaşıldı', 'p-ileri', o.id, '', 'ana')) + secenek([['Düzenle', 'ac', `ortak-${o.id}`], o.asama === 'anlasma' ? ['Destek raporu', 'ac', `rapor-${o.id}`] : ['Teklif metni', 'ac', `teklif-${o.id}`], o.asama !== 'anlasma' && ['Sil', 'p-ortak-sil', o.id, '', 1]]) })), 'Henüz işletme yok.')}<details class="y-bilgi"><summary>Para desteği nasıl alınır?</summary><p>Kent konseylerinin tüzel kişiliği yok. Para yerine ürün, mekân ya da hizmet iste. Para gerekiyorsa bir dernek ya da belediye üzerinden, belgeli alınmalı.</p></details>`;
  },

  sehir_ilanlar: (sekme) => `${p_bas({ ad: 'Şehir', sag: p_dugme('İlan ekle', 'ac', 'ilan'), sekme })}${liste_(Depo.liste('ilan').filter((x) => x.durum === 'yayin').sort((a, b) => a.son.localeCompare(b.son)).map((x) => { const n = canli(x.sikayet).length; return satir({ g: simge('pano'), ad: esc(x.ad), alt: `${esc(x.tur)}. ${esc(noktali(x.kurum))} ${canli(x.kaydeden).length} kişi kaydetti`, durum: n ? hal(`${n} bildirim`, 'kotu') : gunFark(x.son) < 0 ? hal('Süresi doldu') : hal(sonGunYazi(x.son), gunFark(x.son) < 4 ? 'dikkat' : ''), is: 'ac', id: `ilan-${x.id}`, sag: secenek([['Düzenle', 'ac', `ilan-${x.id}`], ['Kaldır', 'p-ilan-kaldir', x.id, '', 1]]) }); }), 'Panoda ilan yok.')}`,
  sehir_ayirmalar(sekme) {
    const l = Depo.liste('yer').flatMap((y) => canli(y.rez).map(([k, r]) => ({ y, k, ...r, ...rezAc(k) }))).filter((r) => gunFark(r.gun) >= 0).sort((a, b) => a.k.localeCompare(b.k));
    return `${p_bas({ ad: 'Şehir', sekme })}${liste_(l.map((r) => satir({ g: `<span class="s-gun"><b>${isoOku(r.gun).getDate()}</b>${AYLAR[isoOku(r.gun).getMonth()].slice(0, 3)}</span>`, ad: `${esc(r.y.ad)}, ${esc(r.y.saat[r.i])}`, alt: `${esc(r.ad || '')}: ${esc(r.ne || '')}`, durum: r.durum === 'bekliyor' ? hal('Onay bekliyor', 'dikkat') : hal('Onaylı', 'iyi'), sag: (r.durum === 'bekliyor' ? kucuk('Onayla', 'p-rez', r.y.id, r.k, 'ana') : '') + secenek([[r.durum === 'bekliyor' ? 'Geri çevir' : 'İptal et', 'p-rez-ret', r.y.id, r.k, 1]]) })), 'Yaklaşan ayırma yok.')}`;
  },
  sehir_kulupler: (sekme) => `${p_bas({ ad: 'Şehir', sekme })}${liste_(Depo.liste('kulup').sort((a, b) => a.t - b.t).map((k) => satir({ g: simge('kisiler'), ad: esc(k.ad), alt: `${canli(k.kisiler).length} kişi. ${k.durum === 'oneri' ? 'Kurulması için 3 kişi gerekiyor' : k.bulusma ? `${gunAy(k.bulusma.t)}: ${canli(k.gelen).length} kişi geliyor` : esc(k.gun)}`, durum: k.durum === 'oneri' ? hal('Öneri', 'bekle') : hal('Açık', 'iyi'), sag: k.durum === 'oneri' ? kucuk('Kulübü aç', 'p-kulup-ac', k.id, '', canli(k.kisiler).length >= 3 ? 'ana' : '') : kucuk('Buluşma', 'ac', `bulusma-${k.id}`) })), 'Henüz kulüp yok.')}`,
  sehir_sorunlar: (sekme) => `${p_bas({ ad: 'Şehir', sekme })}${liste_(Depo.liste('sorun').map((s) => satir({ g: simge('lamba'), ad: esc(s.ad), alt: `${esc(s.yer)}. ${gorenSay(s)} kişi gördü`, durum: hal(s.gizli ? 'Gizli' : SORUN[s.durum], s.durum === 'cozuldu' ? 'iyi' : s.durum === 'yeni' ? 'dikkat' : ''), is: 'ac', id: `sorunyonet-${s.id}` })), 'Bildirilen sorun yok.')}`,
  sehir_duraklar: (sekme) => `${p_bas({ ad: 'Şehir', sekme })}<p class="y-not">Her durağa kendi karesini taşıyan bir levha asılacak.</p><ul class="levhalar kutu ic-bosluk">${duraklar().map((d) => `<li><div class="qr">${qr(d.kod)}</div><b>${esc(d.ad)}</b><span class="ince">${canli(d.damga).length} damga</span></li>`).join('')}</ul>`,

  ayarlar_genel(sekme) {
    const a = ayar();
    return `${p_bas({ ad: 'Ayarlar', sekme })}<ul class="kutu">${satir({ ad: 'Yorumlar önce onayımdan geçsin', alt: a.onOnay ? 'Her yeni yorum onayını bekliyor.' : 'Yorumlar hemen yayınlanıyor. 18 yaşından küçüklerin yorumu her durumda onay bekler.', sag: `<button class="anahtar" role="switch" aria-checked="${!!a.onOnay}" aria-label="Yorumlar önce onayımdan geçsin" data-is="p-onOnay" data-id="1"><i></i></button>` })}${satir({ ad: 'Fikrin gündeme girme eşiği', alt: `${a.esik} destek. Gündeme giren fikre ${a.yanitGun} gün içinde yanıt verilir.`, is: 'ac', id: 'kural' })}${satir({ ad: 'Yıldızın adı', alt: `Yıldız verdiğin fikir ve yorumda “${esc(yildizAdi())}” yazıyor.`, is: 'ac', id: 'yildizadi' })}${satir({ ad: 'Sosyal medya hesapları', alt: hesaplar().map((h) => h.ad).join(', ') || 'Eklenmedi', git: 'panel-duyurular-hesaplar' })}</ul>`;
  },
  ayarlar_seviyeler: (sekme) => `${p_bas({ ad: 'Ayarlar', sekme, sag: p_dugme('Adları ve sayıları değiştir', 'ac', 'ilgi', 'kalem') })}<p class="y-not">Fikir, yorum ve görüş beğeni aldıkça seviye atlar. Yazana bildirim ve ${puanKural().ilgi} puan gider. Seviye kendiliğinden hesaplanır.</p><ul class="kutu">${ilgiler().map(([n, ad], i) => `<li class="s"><div class="s-ana"><span class="ilgi-buyuk i${i + 1}">${ilgiCiz(i + 1, 34)}</span><span class="s-yazi"><b>${esc(ad)}</b><span>${n} beğeni ya da destek</span></span>${ilgiCip(n)}</div></li>`).join('')}</ul>`,
  ayarlar_puanlar(sekme) {
    const P = puanKural(), hd = Depo.al('ayar', 'hedef'), t = hd ? toplamPuan() : 0;
    return `${p_bas({ ad: 'Ayarlar', sekme, sag: p_dugme('Puanları değiştir', 'ac', 'puanlar', 'kalem') })}<div class="y-iki"><section><ul class="kutu puan-liste">${[['etkinlik', 'Etkinliğe katılım'], ['saat', 'Gönüllü saat'], ['fikir', 'Yayına alınan fikir'], ['gundem', 'Gündeme giren fikir'], ['hayat', 'Hayata geçen fikir'], ['ilgi', 'Atlanan ilgi seviyesi'], ['oylama', 'Oylama'], ['gorus', 'Görüş'], ['nabiz', 'Yoklama'], ['damga', 'Pasaport damgası'], ['cirak', 'Usta günü']].map(([k, ad]) => `<li><span>${ad}</span><b>${P[k]}</b></li>`).join('')}</ul></section><section><div class="kutu ic-bosluk"><div class="y-baslik"><h2>Ortak hedef</h2>${kucuk(hd ? 'Düzenle' : 'Hedef koy', 'ac', 'hedef')}</div>${hd ? `<p style="margin:8px 0">${esc(hd.ad)}</p><div class="dolum"><i style="width:${Math.min(100, (t / hd.hedef) * 100)}%"></i></div><p class="ince" style="margin-top:6px">${bin(t)} / ${bin(hd.hedef)} puan, son gün ${gunAy(hd.bitis)}</p>` : '<p class="ince">Herkesin puanı birlikte sayılır, hedefe ulaşınca söz verdiğin şey olur.</p>'}</div></section></div>`;
  },
  ayarlar_veri(sekme) {
    const eski = gecmis().filter((e) => katilan(e).some((k) => k.ad)), l = [];
    if (Depo.sunucu && Depo.bos) l.push(satir({ g: simge('oynat'), ad: 'Başlangıç içeriğini yükle', alt: 'Meclisin gerçek işleri, genel kurul ve “Örnek” etiketli birkaç etkinlik.', sag: `<button class="k-dugme ana" data-is="p-tohum" data-id="1">Yükle</button>` }));
    if (Depo.sunucu && !Depo.bos) l.push(satir({ g: simge('cop'), ad: 'Örnek kayıtları kaldır', alt: '“Örnek” etiketli etkinlik, ilan, işletme ve ustaları siler. Gerçek kayıtlara dokunmaz.', sag: kucuk('Kaldır', 'p-ornek-sil', '1') }));
    if (indirici) l.push(satir({ g: simge('indir'), ad: 'Yedek al', alt: 'Bütün kayıtlar tek dosyada. İçinde kişisel bilgi vardır, paylaşma.', sag: kucuk('İndir', 'p-yedek', '1') }));
    if (!Depo.sunucu) l.push(satir({ g: simge('geri'), ad: 'Örnek içeriğe dön', alt: 'Bu ön gösterimde yaptığın değişiklikleri siler.', sag: kucuk('Sıfırla', 'p-sifirla-sor', '1') }));
    return `${p_bas({ ad: 'Ayarlar', sekme })}${liste_(l, 'Burada yapılacak bir şey yok.')}<h2 style="margin:30px 0 10px">Kişisel kayıtlar</h2><p class="y-not">Etkinlik bitince ad ve kodları sil. Kaç kişinin geldiği kalır.</p>${liste_(eski.map((e) => satir({ g: etkAfis(e), ad: esc(e.ad), alt: `${gunAy(e.tarih)}. ${katilan(e).length} kişinin adı duruyor`, sag: kucuk('Adları sil', 'p-temizle', e.id) })), 'Geçmiş etkinliklerde ad kalmadı.')}`;
  }
};
const suz = (is, l, simdi) => `<div class="suz" role="group" aria-label="Süz">${l.map((x) => `<button data-is="${is}" data-id="${x}" aria-pressed="${x === simdi}">${x}</button>`).join('')}</div>`;
const gorevKutu = (g) => { const k = canli(g.kisiler), e = etk(g.etk); return `<div class="kutu ic-bosluk"><div class="y-baslik"><div><h3>${esc(g.ad)}</h3><span class="ince">${esc(e.ad)}, ${gunAy(e.tarih)}. ${g.saat} saat</span></div>${hal(`${ekipte(g)} / ${g.kisi} kişi`, ekipte(g) >= g.kisi ? 'iyi' : 'bekle')}${kucuk('Düzenle', 'ac', `gorev-${g.id}`)}</div>${k.length ? `<ul class="ic-liste">${k.sort(([, a], [, b]) => (a.durum === 'onay') - (b.durum === 'onay')).map(([kid, x]) => kisiSat(kid, x, x.geldi ? `${g.saat} saat işlendi` : x.durum === 'onay' ? 'Ekipte' : 'Başvurdu', x.durum === 'onay' ? kucuk('Görevi yaptı', 'p-gorev-geldi', g.id, kid, '', !!x.geldi) : kucuk('Onayla', 'p-onay', g.id, kid, 'ana') + kucuk('Geri çevir', 'p-ret', g.id, kid))).join('')}</ul>` : '<p class="ince">Henüz başvuru yok.</p>'}</div>`; };

PANEL.album = () => {
  const l = [...yapilanlar(), ...Depo.liste('is').filter((x) => x.gizli && !x.ornek).map((x) => ({ ...x, kol: 'is' }))], n = l.filter((x) => ['is', 'etkinlik'].includes(x.kol) && !fotolar(x).length).length;
  return `${p_bas({ ad: 'Albüm', alt: `${l.length} biten iş. ${n ? `${n} tanesi fotoğraf bekliyor.` : 'Hepsinin fotoğrafı var.'}`, sag: `<a class="dugme ikinci" href="#sunum">${ikon('oynat', 19)}Sunum</a>${p_dugme('Biten iş ekle', 'ac', 'is')}` })}
    <ul class="a-kartlar">${l.map((x) => { const f = ['is', 'etkinlik'].includes(x.kol), s = fotolar(x).length, git_ = x.kol === 'is' ? `panel-is-${x.id}` : x.kol === 'etkinlik' ? `panel-etkinlik-${x.id}-fotograflar` : ''; const ic = `${kapak(x)}<span><b>${esc(x.sonuc || x.ad)}</b><span>${esc(x.ad)}, ${ayYil(x.tarih)}</span></span>`; return `<li>${git_ ? `<a href="#${git_}">${ic}</a>` : `<div>${ic}</div>`}<em class="${f && !s ? 'eksik' : ''}">${x.gizli ? 'Gizli' : f ? (s ? `${s} fotoğraf` : 'Fotoğraf ekle') : 'Kendiliğinden'}</em></li>`; }).join('')}</ul>`;
};
PANEL.canli = () => {
  const l = sosyal.uyeler();
  return `${p_bas({ ad: 'Canlı ekran', alt: 'Perdeye aç, herkes kareyi okutsun. Üye olan siluete eklenir, yorum yazdıkça figürü uzar.', sag: `<a class="dugme" href="#canli">${ikon('oynat', 19)}Perdeye aç</a>` })}
    <ul class="y-ozet"><li><div><b>${l.length}</b>üye</div></li><li><div><b>${sosyal.acik().length}</b>çevrimiçi</div></li>${canliSayilar().slice(0, 2).map(([n, ad]) => `<li><div><b>${bin(n)}</b>${ad}</div></li>`).join('')}</ul>
    <div class="y-iki"><section><h2>Son hareketler</h2><ol class="kutu c-hareket acik-zemin">${hareketler(10).map((x) => `<li>${x.u ? avatar(x.u, 30) : `<i>${LOGO(22)}</i>`}<span>${x.u ? `<b>${esc(uyeAd(x.u))}</b>${x.bitisik ? '' : ' '}` : ''}${esc(x.y)}</span><time>${nezaman(x.t)}</time></li>`).join('') || '<li><span class="ince">Henüz hareket yok.</span></li>'}</ol></section>
    <section><h2>Katılım karesi</h2><figure class="c-qr kutu">${qr(canliAdres())}<figcaption>${esc(kisaAdres())}<span>${Depo.sunucu ? 'Afişe ve sunuma bu kareyi koy' : 'Canlı adres kurulunca çalışır'}</span></figcaption></figure></section></div>`;
};

/* ---------- Pencereler ve işler ---------- */
PENCERELER.yetki = () => { const u = ui.pencere.split('-').slice(1).join('-'), x = sosyal.uye(u); return `${pencereBas(x?.yonetici ? 'Panelde görünen adı' : 'Yönetici yap', esc(x?.ad || ''))}${x?.yonetici ? '' : '<p>Yöneticiler bütün üyeleri, kayıtları ve yorumları görür, siler ve düzenler. Yalnızca ekipten birine ver.</p>'}${alan('unvan', 'Etiketi', x?.unvan || 'Ekip', 'maxlength="24"', 'Yorum yazdığında adının yanında görünür. Örneğin: Ekip, Moderatör.')}<button class="dugme genis">Kaydet</button>`; };
PENCERELER.yildizadi = () => `${pencereBas('Yıldızın adı')}${alan('ad', 'Yıldızın yanında ne yazsın?', yildizAdi(), 'maxlength="24"', 'Kısa tut. Örneğin: Meclisin yıldızı, Burgaz’ın seçtiği.')}<button class="dugme genis">Kaydet</button>`;
PENCERELER.ilgi = () => `${pencereBas('Beğeni seviyeleri', 'Küçükten büyüğe beş seviye')}<div class="ilgi-duzen">${ilgiler().map(([n, ad], i) => `<div>${ilgiCiz(i + 1, 26)}<label class="alanlar"><span class="gizli">${i + 1}. seviyenin adı</span><input name="ad${i}" value="${esc(ui.taslak[`ad${i}`] ?? ad)}" maxlength="24"></label><label class="alanlar"><span class="gizli">Kaç beğenide</span><input name="n${i}" type="number" min="1" max="100000" value="${esc(ui.taslak[`n${i}`] ?? n)}"></label></div>`).join('')}</div><span class="hata" id="ilgi-hata" role="alert"></span><button class="dugme genis">Kaydet</button><button type="button" class="duz" data-is="p-ilgi-ilk">İlk hâline döndür</button>`;
Object.assign(GONDER, {
  async yetki(v) { const u = ui.pencere.split('-').slice(1).join('-'); if (!dolu(v, 'unvan', 'Bir etiket yaz.', 2)) return; await sosyal.yetki(u, v.unvan.trim()); bitir('Kaydedildi'); },
  yildizadi(v) { if (!dolu(v, 'ad', 'Bir ad yaz.')) return; ayarYaz({ yildiz: v.ad.trim() }); bitir('Yıldızın adı değişti'); },
  ilgi(v) {
    const l = [0, 1, 2, 3, 4].map((i) => ({ n: Math.round(+v[`n${i}`]), ad: (v[`ad${i}`] || '').trim() })), h = l.some((x) => x.ad.length < 2) ? 'Her seviyenin bir adı olsun.' : l.some((x, i) => !(x.n > 0) || (i && x.n <= l[i - 1].n)) ? 'Sayılar küçükten büyüğe gitsin.' : '';
    if (h) { $('#ilgi-hata').textContent = h; return; }
    ayarYaz({ ilgi: l }); bitir('Seviyeler güncellendi');
  },
  kural(v) { ayarYaz({ esik: sayi(v.esik, 5, 5000), yanitGun: sayi(v.yanitGun, 3, 90) }); bitir('Kurallar kaydedildi'); }
});
const ayarYaz = (d) => { const { id, ...a } = ayar(); Depo.yaz('ayar', 'genel', { ...a, ...d }); };
Object.assign(EYLEM, {
  'p-is-cok': () => { ui.isCok = true; ciz(true); },
  'p-ysuz': (id) => { ui.pyor = id; ciz(true); }, 'p-fsuz': (id) => { ui.pfik = id; ciz(true); }, 'p-usuz': (id) => { ui.puye = id; ciz(true); },
  'p-onOnay': () => { const y = !ayar().onOnay; ayarYaz({ onOnay: y }); ciz(true); bildir(y ? 'Yeni yorumlar onayını bekleyecek' : 'Yorumlar hemen yayınlanacak'); },
  'p-ilgi-ilk': () => { ayarYaz({ ilgi: null }); bitir('İlk seviyelere dönüldü'); },
  'p-sifirla-sor': () => { ui.soru = { is: 'p-sifirla', id: '1' }; pencereAc('onay'); },
  'p-yorum-onay': (id) => { sosyal.yorumOnay(id); ciz(true); bildir('Yorum yayında'); },
  'p-yorum-sil': (id) => { if (!eminMi(id)) return; sosyal.yorumSil(id); ciz(true); bildir('Yorum silindi'); },
  'p-uye-veli': (id, d) => { sosyal.veliOnayla(id, !!d.dataset.no); ciz(true); bildir(d.dataset.no ? 'Veli onayı işlendi' : 'Veli onayı geri alındı'); },
  'p-uye-engel': (id, d) => { sosyal.engelle(id, !!d.dataset.no); ciz(true); bildir(d.dataset.no ? 'Hesap yazmaya kapatıldı' : 'Engel kaldırıldı'); },
  'p-uye-yetki': (id) => { if (!eminMi()) return; sosyal.yetki(id, null); ciz(true); bildir('Yetki alındı'); },
  'p-uye-sil': (id) => { if (!eminMi()) return; sosyal.uyeSil(id); ciz(true); bildir('Hesap kapatıldı, kayıtları silindi'); },
  async 'p-tohum'(id, d) { d.disabled = true; d.textContent = 'Yükleniyor…'; const v = await Depo.tohumla(canliTohum()); ciz(true); bildir(v ? 'Uygulama hazır' : 'Yüklenemedi, yeniden dene'); },
  async 'p-ornek-sil'() { if (!eminMi()) return; const v = await Depo.ornekleriSil(); ciz(true); if (v) bildir('Örnek kayıtlar silindi'); }
});

/* Bekleyen yorum ve üyeler, bugünün işlerine karışır */
const eskiIsler = isler;
isler = () => {
  const l = eskiIsler();
  for (const y of sosyal.yorumlar()) { const e = etk(y.yer.split('-')[1]); if (y.durum === 'bekliyor') l.push({ sira: 0, ic: 'sohbet', ad: y.metin, alt: `${uyeAd(y.uye)}, ${e?.ad || ''}. Onay bekliyor`, dugme: [['Yayınla', 'p-yorum-onay', y.id], ['Sil', 'p-yorum-sil', y.id]] }); else if (y.sikayet) l.push({ sira: 0, ic: 'sohbet', ad: y.metin, alt: `${uyeAd(y.uye)}. ${y.sikayet} kişi bildirdi`, dugme: [['Sorun yok', 'p-yorum-onay', y.id], ['Sil', 'p-yorum-sil', y.id]] }); }
  for (const u of sosyal.uyeler()) { const h = sosyal.ayrinti(u.uid); if (h.yas === 'alt' && !h.veliOnay) l.push({ sira: 2, ic: 'kisiler', ad: `${h.ad || u.ad}, 18 yaş altı üye`, alt: 'Veli izin formu bekleniyor', dugme: [['Form geldi', 'p-uye-veli', u.uid, '1']] }); }
  return l.sort((a, b) => a.sira - b.sira);
};
