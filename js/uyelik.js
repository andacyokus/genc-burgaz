/* Genç Burgaz: üyelik, profil fotoğrafı, aydınlatma metni */

/* Metin bir öneridir. Hukukçu onaylayınca taslak: false yapılır, köşeli ayraçlar doldurulur, sürüm artar. */
const KVKK = { surum: 'oneri-1', taslak: true, sorumlu: '[Veri sorumlusu kurumun tam adı ve adresi]', eposta: '[başvuru e-postası]' };

/* ---------- Kişi görseli ---------- */
const avRenk = (u) => 1 + ([...String(u)].reduce((h, c_) => (h * 31 + c_.charCodeAt(0)) >>> 0, 7) % 4);
function avatar(u, boy = 40) {
  const x = sosyal.uye(u), f = x && sosyal.foto(u);
  return `<span class="av av${avRenk(u)}" style="--av:${boy}px" aria-hidden="true">${f ? `<img src="${esc(f)}" alt="">` : esc((x?.ad || '?')[0].toLocaleUpperCase('tr'))}</span>`;
}
const uyeAd = (u) => sosyal.uye(u)?.ad || 'Eski üye';
const avDizi = (l, n = 5, boy = 34) => `<span class="av-dizi">${l.slice(0, n).map((u) => avatar(u, boy)).join('')}</span>`;

/* ---------- Üyelik kapısı ---------- */
/* Gezmek serbest; bir şey yapmak üyelik ister */
const SERBEST = new Set(['kapat', 'atla', 'ana-sec', 'kaydir', 'konu', 'tur', 'sec', 'tema', 'yazi', 'firsat-tur', 'pano-tur', 'rez-gun', 'is-sec', 'slayt', 'slayt-oto', 'yorum-cok', 'cikis', 'cikis-sor', 'sifre-goster', 'hikaye-indir']);
const SERBEST_AC = new Set(['uyeol', 'giris', 'sifre', 'fotobak', 'aydinlat']);
function uyelikGerek(d) {
  if (!Depo.sunucu || GB.panel || uyelik.var) return false;
  const is = d.dataset.is, id = d.dataset.id || '';
  if (is.startsWith('t-') || SERBEST.has(is) || (is === 'ac' && SERBEST_AC.has(id.split('-')[0]))) return false;
  ui.sonra = { is, id, no: d.dataset.no }; pencereAc('uyeol'); return true;
}
function uyelikSonrasi() {
  const s = ui.sonra; ui.sonra = null;
  if (!s) return;
  setTimeout(() => { try { if (!pencere.open) EYLEM[s.is](s.id, { dataset: { id: s.id, no: s.no } }, {}); } catch (h) { console.warn(h); } }, 350);
}

/* ---------- Metinler ---------- */
const kvkkMetni = () => `
  ${KVKK.taslak ? '<p class="taslak"><b>Öneri metindir.</b> Yayına girmeden önce bir hukukçunun okuması ve köşeli ayraçların doldurulması gerekir.</p>' : ''}
  <h3>Kim sorumlu?</h3><p>Genç Burgaz, Lüleburgaz Kent Konseyi Gençlik Meclisi için hazırlanan bir uygulamadır. 6698 sayılı Kanun’a göre veri sorumlusu: ${KVKK.sorumlu}.</p>
  <h3>Hangi bilgilerini işliyoruz?</h3><ul><li>Ad soyad, kullanıcı adı ya da e-posta. Şifreni biz göremeyiz.</li><li>18 yaşından küçük olup olmadığın. Doğum tarihi sorulmaz.</li><li>İstersen profil fotoğrafın.</li><li>Yazdığın fikir, görüş ve yorumlar; beğenilerin ve tepkilerin.</li><li>Etkinlik kaydın, giriş kodun, kapıdan girişin ve gönüllü başvuruların.</li><li>Güvenlik için bağlantı kayıtları.</li></ul><p>Kimlik numarası, telefon, adres ve konum istemiyoruz.</p>
  <h3>Neden ve hangi hukuki sebeple?</h3><ul><li>Hesabını açmak, etkinlikte yerini ayırmak ve kapıda girişini yapmak: üyelik ilişkisinin kurulması ve yürütülmesi (Kanun m. 5/2-c).</li><li>Yorum ve fikirleri yayınlamak, kötüye kullanımı önlemek: meşru menfaat (m. 5/2-f).</li><li>Profil fotoğrafını üyelere göstermek: açık rızan (m. 5/1). Fotoğraf eklemek zorunlu değildir.</li></ul>
  <h3>Kim görür?</h3><ul><li>Üyeler: adın ve soyadının baş harfi, varsa fotoğrafın, yorumların, adınla katıldığın ekip ve kulüpler.</li><li>Üye olmayanlar: yalnızca sayılar, etkinlikler ve fikir metinleri.</li><li>Yönetim ekibi: ad soyadın, kayıtların ve başvuruların.</li><li>Barındırma hizmeti: Google Firebase, verileri bizim adımıza saklar.</li></ul>
  <h3>Yurt dışına aktarım</h3><p>Deneme sürümünde kayıtlar Google’ın yurt dışındaki sunucularında tutulur; veritabanı Belçika’dadır. Aktarımın Kanun m. 9’a uygun güvencesi: [standart sözleşme ya da Türkiye’de sunucu bilgisi].</p>
  <h3>Nasıl topluyoruz, ne kadar saklıyoruz?</h3><p>Bilgileri yalnızca uygulamadaki formlardan, elektronik olarak alırız. Hesabını sildiğinde sana ait kayıtlar silinir. Etkinlik listelerindeki ad ve kodlar etkinlikten sonra [30] gün içinde silinir.</p>
  <h3>18 yaşından küçükler</h3><p>Yorumları ekip onayından sonra görünür. Etkinliğe giriş ve fotoğraf ekleme, veli onayı gelince açılır.</p>
  <h3>Hakların</h3><p>Kanun’un 11. maddesine göre bilgilerinin işlenip işlenmediğini öğrenebilir, bilgi isteyebilir, amacına uygun kullanılıp kullanılmadığını ve kimlere aktarıldığını öğrenebilir; düzeltilmesini, silinmesini ve bunun aktarılan yerlere bildirilmesini isteyebilirsin. Yalnızca otomatik sistemlerle aleyhine çıkan bir sonuca itiraz edebilir, kanuna aykırı işleme yüzünden zarara uğrarsan giderilmesini talep edebilirsin. Başvuru: ${KVKK.eposta}. Hesabını Profil sayfasından kendin de silebilirsin.</p>`;
SAYFALAR.kvkk = () => `<div class="ic alan">${ustSatir(['ayarlar', 'Ayarlar'])}<article class="yazi"><h1 style="margin:22px 0 18px">Aydınlatma metni</h1>${kvkkMetni()}</article></div>`;

/* ---------- Pencereler ---------- */
const sifreAlan = (etiket, not, tam) => `<label class="alanlar">${etiket}<span class="sifre"><input id="f-sifre" name="sifre" type="password" autocomplete="${tam}" maxlength="64"><button type="button" class="duz" data-is="sifre-goster">Göster</button></span>${not ? `<small>${not}</small>` : ''}<span class="hata" data-hata="sifre"></span></label>`;
const onayKutu = (ad, yazi) => `<label class="onay-kutu"><input type="checkbox" name="${ad}" value="1" ${ui.taslak[ad] ? 'checked' : ''}><span>${yazi}</span></label><span class="hata" data-hata="${ad}"></span>`;
Object.assign(PENCERELER, {
  uyeol: () => {
    const y = uyelik.yarim;
    return `${pencereBas(y ? 'Üyeliğini tamamla' : 'Üye ol', y ? 'Son bir adım kaldı' : 'Yarım dakika sürer')}${alan('ad', 'Ad soyad', D.ad, 'autocomplete="name" maxlength="40"', 'Üyeler adını ve soyadının baş harfini görür.')}
      ${y ? '' : `${alan('kim', 'Kullanıcı adı', '', 'autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="60"', 'E-posta yazarsan şifreni unutunca yenileyebilirsin.')}${sifreAlan('Şifre', 'En az 8 karakter.', 'new-password')}`}
      ${secimAlan('yas', 'Yaşın', [['ust', '18 ve üstü'], ['alt', '18 yaş altı']], '', 'iki')}<span class="hata" data-hata="yas"></span>
      <details class="metin-kutu"><summary>Aydınlatma metnini oku${ikon('ileri', 18)}</summary><div>${kvkkMetni()}</div></details>
      ${onayKutu('kvkk', 'Aydınlatma metnini okudum.')}${onayKutu('riza', 'Bilgilerimin Google’ın yurt dışındaki sunucularında saklanmasına açık rıza veriyorum. Vermezsen üye olmadan gezebilirsin.')}
      <button class="dugme genis">${y ? 'Tamamla' : 'Üye ol'}</button>${y ? '<button type="button" class="duz" data-is="cikis">Vazgeç, çıkış yap</button>' : '<button type="button" class="duz" data-is="ac" data-id="giris">Zaten üyeyim, giriş yap</button>'}`;
  },
  giris: () => `${pencereBas('Giriş yap')}${alan('kim', 'Kullanıcı adı ya da e-posta', '', 'autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="60"')}${sifreAlan('Şifre', '', 'current-password')}<button class="dugme genis">Giriş yap</button><div class="iki-duz"><button type="button" class="duz" data-is="ac" data-id="uyeol">Üye ol</button><button type="button" class="duz" data-is="ac" data-id="sifre">Şifremi unuttum</button></div>`,
  sifre: () => `${pencereBas('Şifreni yenile')}${alan('kim', 'Üye olurken yazdığın e-posta', '', 'type="email" autocomplete="email" autocapitalize="none" maxlength="60"')}<button class="dugme genis">Yenileme bağlantısı gönder</button>`,
  hesapsil: () => `${pencereBas('Hesabını sil', 'Geri alınamaz')}<p>Adın, fotoğrafın, yorumların, kayıtların ve puanın silinir. Yazdığın fikirler adsız olarak kalır.</p>${sifreAlan('Onaylamak için şifreni yaz', '', 'current-password')}<button class="dugme genis">Hesabımı kalıcı olarak sil</button>`,
  profilfoto: () => `${pencereBas('Profil fotoğrafı', 'Yalnızca üyeler görür')}<div class="foto-on">${ui.fotoTaslak ? `<img src="${esc(ui.fotoTaslak)}" alt="Seçtiğin fotoğraf">` : avatar(sosyal.ben(), 168)}</div>
      <label class="dugme ikinci genis">${ikon('kamera', 21)}${ui.fotoTaslak ? 'Başka fotoğraf seç' : 'Fotoğraf seç ya da çek'}<input type="file" id="profil-dosya" class="gizli" accept="image/*"></label><span class="hata" data-hata="foto"></span>
      ${ui.fotoTaslak ? `${onayKutu('fotoriza', 'Bu fotoğrafın üyelere gösterilmesine izin veriyorum. İstediğim an kaldırabilirim.')}<button class="dugme genis">Fotoğrafı kaydet</button>` : sosyal.foto(sosyal.ben()) ? '<button type="button" class="duz" data-is="foto-kaldir">Fotoğrafımı kaldır</button>' : '<p class="ince">Yüzün ortada olsun; kare olarak kırpılır, konum bilgisi silinir.</p>'}`
});
const mesgul = (acik, yazi) => { const d = $('.dugme.genis:not(label)', pencere); if (!d) return; if (acik) { d.dataset.eski = d.textContent; d.textContent = yazi; } else if (d.dataset.eski) d.textContent = d.dataset.eski; d.disabled = acik; };
const formHatasi = (h) => { mesgul(false); hata(h.alan || 'kim', h.message); if (!$(`[data-hata="${h.alan || 'kim'}"]`, pencere)) bildir(h.message); };
Object.assign(GONDER, {
  async uyeol(v) {
    const a = adGecerli(v); if (!a) return;
    const y = uyelik.yarim;
    if (!y && (v.kim || '').trim().length < 3) return hata('kim', 'En az 3 harflik bir kullanıcı adı seç.');
    if (!y && (v.sifre || '').length < 8) return hata('sifre', 'Şifre en az 8 karakter olmalı.');
    if (!v.yas) { $('[data-hata=yas]').textContent = 'Yaş grubunu seç.'; $('[name=yas]', pencere).focus(); return; }
    if (!v.kvkk) return hata('kvkk', 'Devam etmek için metni okuduğunu işaretle.');
    if (!v.riza) return hata('riza', 'Deneme sürümünün Türkiye’de sunucusu yok; bu onay olmadan hesap açılamıyor.');
    mesgul(true, 'Hesabın açılıyor…');
    try { await uyelik.kayit({ kim: v.kim, sifre: v.sifre, ad: a, yas: v.yas, kvkk: KVKK.surum }); } catch (h) { return formHatasi(h); }
    pencereKapat(); ciz(true); bildir(`Hoş geldin ${a.split(' ')[0]}`); uyelikSonrasi();
  },
  async giris(v) {
    if (!(v.kim || '').trim()) return hata('kim', 'Kullanıcı adını yaz.');
    if (!v.sifre) return hata('sifre', 'Şifreni yaz.');
    mesgul(true, 'Giriş yapılıyor…');
    try { const bekle = new Promise((t) => { ui.oturumBekle = t; }); await uyelik.giris(v.kim, v.sifre, !GB.panel || !!v.kalici); await bekle; } catch (h) { return formHatasi(h); }
    pencereKapat(); ciz(true); if (uyelik.var && !GB.panel) { bildir(`Yeniden hoş geldin ${D.ad.split(' ')[0]}`); uyelikSonrasi(); }
  },
  async sifre(v) { mesgul(true, 'Gönderiliyor…'); try { await uyelik.sifreYenile(v.kim || ''); } catch (h) { return formHatasi(h); } pencereKapat(); bildir('Bağlantı e-postana gönderildi'); },
  async hesapsil(v) { if (!v.sifre) return hata('sifre', 'Şifreni yaz.'); mesgul(true, 'Siliniyor…'); try { await uyelik.sil(v.sifre); } catch (h) { return formHatasi(h); } pencereKapat(); git('ana'); bildir('Hesabın ve kayıtların silindi'); },
  async profilfoto(v) {
    if (!ui.fotoTaslak) return;
    if (!v.fotoriza) return hata('fotoriza', 'Fotoğrafı göstermek için iznin gerekiyor.');
    mesgul(true, 'Kaydediliyor…');
    if (!(await sosyal.profil({ foto: ui.fotoTaslak }))) { mesgul(false); return hata('foto', uyelik.kucuk ? '18 yaşından küçükler için veli onayı gerekiyor.' : 'Kaydedilemedi, yeniden dene.'); }
    ui.fotoTaslak = null; pencereKapat(); ciz(true); bildir('Fotoğrafın eklendi');
  }
});
/* Ortadan kare kırpar, küçültür; konum gibi gizli bilgiler yeniden çizerken düşer */
async function kareFoto(dosya, kenar = 288) {
  const r = await createImageBitmap(dosya, { imageOrientation: 'from-image' }), k = Math.min(r.width, r.height), t = document.createElement('canvas');
  t.width = t.height = kenar; const x = t.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, kenar, kenar);
  x.drawImage(r, (r.width - k) / 2, Math.max(0, (r.height - k) / (r.height > r.width ? 3 : 2)), k, k, 0, 0, kenar, kenar);
  let n = .82, v; do { v = t.toDataURL('image/jpeg', n); n -= .12; } while (v.length > 56000 && n > .3);
  return v;
}
document.addEventListener('change', async (o) => {
  if (o.target.id !== 'profil-dosya' || !o.target.files[0]) return;
  try { ui.fotoTaslak = await kareFoto(o.target.files[0]); pencereAc('profilfoto'); } catch (h) { hata('foto', 'Bu dosya açılamadı. JPEG ya da PNG dene.'); }
});

Object.assign(EYLEM, {
  'sifre-goster': (id, d) => { const g = $('[name=sifre]', pencere), ac = g.type === 'password'; g.type = ac ? 'text' : 'password'; d.textContent = ac ? 'Gizle' : 'Göster'; },
  'foto-kaldir': async () => { await sosyal.profil({ foto: null }); pencereKapat(); ciz(true); bildir('Fotoğrafın kaldırıldı'); },
  'cikis-sor': () => { ui.cikis = true; ciz(true); },
  'cikis-vazgec': () => { ui.cikis = false; ciz(true); },
  async cikis() { ui.cikis = false; if (pencere.open) pencereKapat(); await uyelik.cikis(); if (!GB.panel) git('ana'); bildir('Çıkış yapıldı'); }
});

/* Oturum açılınca ya da kapanınca sayfaların tanıdığı kişi değişir */
Depo.oturum = () => {
  if (!Depo.sunucu) return;
  const once = ben; ben = uyelik.no || 'ziyaretci'; D.ad = uyelik.hesap?.ad || ''; D.ortak = true;
  if (once !== ben) { D.okunan = D.kim === ben ? D.okunan : []; D.yedekti = D.kim === ben ? D.yedekti : []; D.seviye = undefined; D.kim = ben; sakla(); puanBasla(true); }
  ui.oturumBekle?.(); ui.oturumBekle = null;
  if (uyelik.yarim && !GB.panel && !pencere.open) setTimeout(() => { if (uyelik.yarim && !pencere.open) pencereAc('uyeol'); }, 300);
};

/* Profil sayfasındaki üyelik bölümü */
const uyeCip = () => '<button class="uye-cip" data-is="ac" data-id="uyeol">Üye ol</button>';
const kisiSimge = () => { const f = sosyal.foto(sosyal.ben()), kilit = uyelik.kucuk; return `<button class="simge ${f ? 'fotolu' : ''}" data-is="${kilit ? 'foto-kilit' : 'foto-ac'}" aria-label="Profil fotoğrafını ${f ? 'değiştir' : 'ekle'}">${f ? `<img src="${esc(f)}" alt="">` : `<svg width="52" height="66" viewBox="0 0 52 66" aria-hidden="true">${figur(4, 66, 44, 70, 'currentColor')}</svg>`}<i>${ikon('kamera', 17, 2.2)}</i></button>`; };
Object.assign(EYLEM, { 'foto-ac': () => { ui.fotoTaslak = null; pencereAc('profilfoto'); }, 'foto-kilit': () => bildir('Fotoğraf, veli onayından sonra açılıyor') });
const hesapSatirlari = () => (Depo.sunucu ? `<section class="bolum">${baslik('Hesap')}<ul class="satirlar"><li class="satir-link"><span><b>${esc(uyelik.kullanici)}</b><span class="ince">Bununla giriş yapıyorsun</span></span></li><li><a class="satir-link" href="#kvkk"><span><b>Aydınlatma metni</b><span class="ince">Bilgilerin nasıl kullanılıyor?</span></span>${ikon('ileri', 20)}</a></li></ul>${ui.cikis ? '<div class="onay"><span>Bu cihazda çıkış yapılsın mı?</span><div><button class="dugme" data-is="cikis">Çıkış yap</button><button class="dugme ikinci" data-is="cikis-vazgec">Vazgeç</button></div></div>' : '<div class="iki-duz"><button class="duz" data-is="cikis-sor">Çıkış yap</button><button class="duz" data-is="ac" data-id="hesapsil">Hesabımı sil</button></div>'}</section>` : '');
const ziyaretciProfil = () => `<div class="lila-alan" style="min-height:100vh"><div class="ic">${ustSatir()}<div class="davet"><div class="kuleler-mini" aria-hidden="true">${LOGO(120)}</div><h1>Burgaz’ın siluetine bir figür de sen ekle</h1><p>Üye olunca etkinlikte yerini ayırtır, fikir yazar, yorum bırakır ve puan kazanırsın.</p><button class="dugme genis" data-is="ac" data-id="uyeol">Üye ol</button><button class="duz" data-is="ac" data-id="giris">Zaten üyeyim, giriş yap</button><a class="duz" href="#kvkk">Aydınlatma metni</a></div></div></div>`;
