/* Genç Burgaz: açılış */

/* Başka cihazdan ya da sekmeden gelen değişiklik: yarım kalan işi bozmadan ekranı tazele */
let haberBekliyor = false, bilinen = null;
Depo.dinle(() => {
  if (haberBekliyor) return;
  haberBekliyor = true;
  setTimeout(() => {
    haberBekliyor = false;
    const yeni = bildirimler().filter((b) => !D.okunan.includes(b.k) && !bilinen?.has(b.k));
    if (bilinen && yeni.length && !GB.panel) bildir(yeni[0].ad);
    bilinen = new Set(bildirimler().map((b) => b.k));
    const o = document.activeElement;
    if ($('#c-kisiler')) canliGuncelle();
    else if (pencere.open) bekleyen = true;
    else if ($('[data-kapi]')) kapiGuncelle($('[data-kapi]').dataset.kapi);
    else if (o?.matches?.('input, textarea, select')) { if (o.id === 'y-metin') yorumTazele(); if (o.dataset.ara) $('#kisiler').innerHTML = kisiListe(etk(o.dataset.ara)); }
    else ciz(true);
    puanTazele();
  }, Depo.sunucu ? 140 : 30);
});
Depo.hata = (kod) => bildir(kod === 'yerel_dolu' ? 'Bu tarayıcıda yer kalmadı, son eklenen saklanmadı' : kod === 'izin' ? 'Bu işlem için yetkin yok ya da kayıt az önce değişti' : kod === 'quota_exceeded' ? 'Veri alanı doldu, eski kayıtları temizle' : kod === 'revoked' ? 'Bağlantı kesildi, sayfayı yenile' : 'Kayıt gitmedi, yeniden dene');

Depo.basladi = (k) => { ben = k; D.ortak = true; sakla(); puanBasla(true); if (pencere.open) bekleyen = true; else ciz(true); bildir('Ortak veri açıldı'); };

/* Bağlantı üç saniyeden uzun koparsa üstte söyle; yazılanlar bağlanınca kendiliğinden gider */
let kopukSay = 0;
if (Depo.sunucu) setInterval(() => { kopukSay = Depo.bagli === false ? kopukSay + 1 : 0; kok.classList.toggle('kopuk', kopukSay > 3 && !$('.acilis')); }, 1000);

const sicak = window.claude?.hot;
async function basla(v = {}) {
  if (v?.ui) Object.assign(ui, v.ui, { kapi: null });
  gorunumUygula();
  const goster = () => { puanBasla(); ciz(); onceki = location.hash; bilinen = new Set(bildirimler().map((b) => b.k)); if (ui.pencere) { ui.taslak = { ...ui.taslak }; pencereAc(ui.pencere); } };
  if (Depo.sunucu) {
    indirici = { async save({ filename, data }) { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])), a = document.createElement('a'); a.href = u; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); } };
    $('#sayfa').innerHTML = `<div class="acilis" role="status"><div>${LOGO(72)}<p id="acilis-yazi"></p></div></div>`;
    const s1 = setTimeout(() => { if ($('#acilis-yazi')) $('#acilis-yazi').textContent = 'Bağlanıyor…'; }, 2500), s2 = setTimeout(() => { if ($('#acilis-yazi')) $('#acilis-yazi').innerHTML = 'Bağlantı kurulamadı. İnternetini kontrol et; mobil veriyi de deneyebilirsin.<br><button class="dugme canli" onclick="location.reload()">Yeniden dene</button>'; }, 12000);
    await Depo.baglan(); clearTimeout(s1); clearTimeout(s2); return goster();
  }
  const bagla = Depo.baglan().catch(() => null).then((k) => {
    if (k) { ben = k; D.ortak = true; sakla(); }
    return k;
  });
  if (window.claude?.use) {
    $('#sayfa').innerHTML = `<div class="acilis" role="status" aria-label="Yükleniyor">${LOGO(72)}</div>`;
    const bekle = new Promise((r) => setTimeout(() => r('gec'), D.ortak ? 9000 : 3000));
    if ((await Promise.race([bagla, bekle])) === 'gec') bagla.then((k) => { if (!k) return; puanBasla(true); if (!pencere.open) ciz(true); });
    window.claude.use('assets').then((x) => { varlik = x; }).catch(() => {});
    window.claude.use('downloads').then((x) => { indirici = x; if (x && !pencere.open && !$('[data-kapi]')) ciz(true); }).catch(() => {});
  }
  goster();
}
sicak?.snapshot?.(() => ({ ui: { ...ui, kapi: null } }));
if (sicak?.ready) sicak.ready(basla); else basla(sicak?.data ?? {});
