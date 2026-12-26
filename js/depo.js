/* Genç Burgaz: veri katmanı. Üç biçimde çalışır:
   - sunucu: canlı adres. Üyelik ve ortak veri gerçek sunucudadır (depo-sunucu.js).
   - ortak:  artifact'in veritabanı. Sahibi ve düzenleyicileri aynı veriyi canlı görür.
   - yerel:  ön gösterim. Yazılanlar yalnızca bu tarayıcıda kalır. */

function yerelDepo() {
  const KOL = ['etkinlik', 'gorev', 'fikir', 'duyuru', 'anket', 'ayar', 'ortak', 'firsat', 'cekilis', 'ilan', 'kulup', 'yer', 'sorun', 'durak', 'is', 'usta', 'gun'], ANAHTAR = 'genc-burgaz-2';
  let T = ornekVeri(), ust = {}, db = null, haber = () => {}, ortakBos = false;
  const kopya = (x) => JSON.parse(JSON.stringify(x));
  const duzNesne = (x) => x && typeof x === 'object' && !Array.isArray(x);
  const birlestir = (a, b) => {
    const s = { ...a };
    for (const [k, v] of Object.entries(b)) s[k] = duzNesne(v) && duzNesne(s[k]) ? birlestir(s[k], v) : v;
    return s;
  };
  /* Alan sırası veritabanında değişebilir; karşılaştırma sıradan etkilenmesin */
  const imza = (x) => JSON.stringify(x, (_, v) => (duzNesne(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));

  function yereliOku() {
    try { ust = JSON.parse(localStorage.getItem(ANAHTAR) || '{}'); } catch (e) { ust = {}; }
    T = ornekVeri();
    for (const k of KOL) for (const [id, d] of Object.entries(ust[k] || {})) if (d === null) delete T[k][id]; else T[k][id] = d;
  }
  function yereliYaz(kol, id) {
    (ust[kol] ||= {})[id] = T[kol][id] ?? null;
    try { localStorage.setItem(ANAHTAR, JSON.stringify(ust)); } catch (e) { if (e?.name === 'QuotaExceededError') Depo.hata('yerel_dolu'); /* gizli pencere: oturum boyunca bellekte kalır */ }
  }
  addEventListener('storage', (o) => { if (!db && o.key === ANAHTAR) { yereliOku(); haber(); } });

  /* Aynı belgeye yazmalar sırayla gider */
  const sira = {};
  const gonder = (yol, is) => (sira[yol] = (sira[yol] || Promise.resolve()).then(is).catch(async (h) => {
    if (h?.code === 'unavailable') { await new Promise((r) => setTimeout(r, 600 + Math.random() * 600)); return is(); }
    throw h;
  }).catch((h) => { console.warn('kayıt gitmedi', yol, h?.code); Depo.hata(h?.code); }));

  async function baglan() {
    const c = window.claude;
    if (!c?.use) return null;
    const [veri, kisi] = await Promise.all([c.use('db'), c.use('user')]);
    if (!veri || !(await kisi?.canEdit?.())) return null;
    const ben = await kisi.id();
    if (!ben) return null;
    const gelen = {}; let gecis;
    await new Promise((tamam, olmadi) => {
      let kalan = KOL.length;
      const sure = setTimeout(() => olmadi(new Error('süre doldu')), 10000);
      for (const k of KOL) veri.collection(k).onSnapshot((s) => {
        const yeni = Object.fromEntries(s.docs.map((d) => [d.id, kopya(d.data())]));
        if (db) { if (imza(yeni) !== imza(T[k])) { T[k] = yeni; haber(); } return; }
        if (s.metadata.fromCache) return;
        if (!(k in gelen) && !--kalan) { gelen[k] = yeni; clearTimeout(sure); tamam(); return; }
        gelen[k] = yeni;
        /* Veri alanı biz açıkken başka cihazdan başlatıldıysa ona geç */
        if (ortakBos && s.docs.length) { clearTimeout(gecis); gecis = setTimeout(() => { if (db) return; T = Object.fromEntries(KOL.map((x) => [x, gelen[x]])); db = veri; ortakBos = false; Depo.basladi(ben); }, 1500); }
      }, (h) => { clearTimeout(sure); if (db) Depo.hata(h.code); else olmadi(h); });
    });
    ortakBos = KOL.every((k) => !Object.keys(gelen[k]).length);
    Depo.veri = veri; Depo.kisi = ben;
    if (ortakBos) return null;
    T = Object.fromEntries(KOL.map((k) => [k, gelen[k]]));
    db = veri;
    return ben;
  }

  yereliOku();
  return {
    baglan,
    dinle: (f) => { haber = f; },
    hata: () => {},
    basladi: () => {},
    get ortak() { return !!db; },
    get kurulabilir() { return !db && ortakBos; },
    liste: (k) => Object.entries(T[k]).map(([id, d]) => ({ id, ...d })),
    al: (k, id) => (T[k][id] ? { id, ...T[k][id] } : undefined),
    /* Belgenin tamamını yazar */
    yaz(kol, id, d) {
      T[kol][id] = kopya(d);
      if (db) gonder(`${kol}/${id}`, () => db.doc(`${kol}/${id}`).set(kopya(d))); else yereliYaz(kol, id);
    },
    /* Yalnızca verilen alanları değiştirir; iç içe nesneler birleşir, null kaydı siler sayılır */
    yama(kol, id, d) {
      T[kol][id] = birlestir(T[kol][id] || {}, kopya(d));
      if (db) gonder(`${kol}/${id}`, () => db.doc(`${kol}/${id}`).update(kopya(d))); else yereliYaz(kol, id);
    },
    sil(kol, id) {
      delete T[kol][id];
      if (db) gonder(`${kol}/${id}`, () => db.doc(`${kol}/${id}`).delete()); else yereliYaz(kol, id);
    },
    /* Örnek içeriğe döner; boş ortak veritabanını da bununla başlatırız */
    async ornegeDon() {
      const o = ornekVeri(), hedef = db || (ortakBos && Depo.veri);
      if (!hedef) { ust = {}; try { localStorage.removeItem(ANAHTAR); } catch (e) { /* yok say */ } T = o; return; }
      for (const k of KOL) {
        if (db) for (const id of Object.keys(T[k])) if (!o[k][id]) await hedef.doc(`${k}/${id}`).delete();
        for (const [id, d] of Object.entries(o[k])) await hedef.doc(`${k}/${id}`).set(d);
      }
      T = o; db = hedef; ortakBos = false;
    }
  };
}

/* Ön gösterimde yorumlar ve üyeler: örnek kişilerle dolu, yazdıkların bu tarayıcıda kalır */
function yerelSosyal(panelde) {
  const ANAHTAR = 'genc-burgaz-4', orn = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`x${i}`, 1])), dk = 6e4, t0 = Date.now(), bos = () => ({ uye: { ben: { ad: 'Deniz K.', t: t0 - 9e7 }, u1: { ad: 'Nehir B.', t: t0 - 8e7 }, u2: { ad: 'Emir K.', t: t0 - 7e7 }, u3: { ad: 'Zeynep Ç.', t: t0 - 6e7 }, u4: { ad: 'Ozan M.', t: t0 - 5e7 }, u5: { ad: 'Defne K.', t: t0 - 4e7 }, u6: { ad: 'Mert A.', t: t0 - 3e7 }, y: { ad: 'Meclis ekibi', t: t0 - 95e6, unvan: 'Yönetim ekibi' } },
    yorum: { o1: { yer: 'etkinlik-mic', uye: 'u1', metin: 'İki şarkıyla geliyorum. Gitar için jak girişi var mı?', t: t0 - 190 * dk }, o2: { yer: 'etkinlik-mic', uye: 'u4', metin: 'Sahneye ilk kez çıkacaklar için sıcak bir köşe ayıralım, birlikte prova yapalım.', t: t0 - 95 * dk }, o3: { yer: 'etkinlik-mic', uye: 'u3', metin: 'Geçen seferki gibi seyirciler de bir şarkıya eşlik etsin', t: t0 - 22 * dk }, o4: { yer: 'etkinlik-fidan', uye: 'u6', metin: 'Servis istasyondan da geçer mi?', t: t0 - 300 * dk } },
    begeni: { o1: { u2: 1, u3: 1 }, o2: { ...orn(34), u1: 1, u3: 1, u5: 1, u6: 1 }, o3: { ...orn(9), u4: 1 } }, tepki: { o2: { u1: 'alkis', u5: 'alkis', u2: 'fikir' }, o3: { u6: 'kutla' } }, onem: { yorum_o2: { y: { t: t0 - 60 * dk } }, fikir_atolye: { y: { t: t0 - 60 * dk } } }, sikayet: {} });
  let R; try { R = JSON.parse(localStorage.getItem(ANAHTAR)) || bos(); } catch (e) { R = bos(); }
  const kim = panelde ? 'y' : 'ben', bitti = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(R)); } catch (e) { /* yer yoksa bellekte kalır */ } return Promise.resolve(true); };
  const cevir = (a, id, v) => { const x = (R[a][id] ||= {}); if (x[kim] === v || (v === undefined)) delete x[kim]; else x[kim] = v; return bitti(); };
  const s = {
    ben: () => kim, uye: (u) => (R.uye[u] ? { uid: u, ...R.uye[u], yonetici: u === 'y' } : null), uyeler: () => Object.keys(R.uye).map(s.uye).sort((a, b) => a.t - b.t), ayrinti: (u) => ({ ad: R.uye[u]?.ad, yas: 'ust' }), foto: (u) => R.uye[u]?.foto || null, acik: () => ['ben', 'u1', 'u3', 'u4'],
    async profil({ ad, foto }) { if (foto !== undefined) R.uye.ben.foto = foto; if (ad) R.uye.ben.ad = kisaAd(ad); return bitti(); },
    yorumlar: () => Object.entries(R.yorum).map(([id, y]) => ({ id, ...y, begeni: Object.keys(R.begeni[id] || {}), tepki: { ...R.tepki[id] }, onem: s.onem(`yorum_${id}`), sikayet: Object.keys(R.sikayet[id] || {}).length })),
    async yorumYaz(yer_, metin) { R.yorum[`y${Date.now()}`] = { uye: kim, yer: yer_, metin, t: Date.now() }; await bitti(); return 'yayin'; }, yorumSil(id) { delete R.yorum[id]; return bitti(); }, yorumOnay(id) { delete R.yorum[id].durum; delete R.sikayet[id]; return bitti(); },
    begen: (id) => cevir('begeni', id, 1), tepkiVer: (id, e) => cevir('tepki', id, e), sikayetEt: (id) => { (R.sikayet[id] ||= {})[kim] = 1; return bitti(); },
    onem: (h) => Object.entries(R.onem[h] || {}).map(([uid, x]) => ({ uid, ...x })), onemVer(h) { const x = (R.onem[h] ||= {}); if (x[kim]) delete x[kim]; else x[kim] = { t: Date.now() }; return bitti(); },
    veliOnayla: bitti, engelle: bitti, yetki: bitti, uyeSil(u) { delete R.uye[u]; return bitti(); }, sifirla() { R = bos(); return bitti(); }
  };
  return s;
}

const GB = window.GB || {};
const Depo = GB.sunucu ? sunucuDepo(GB.sunucu, !!GB.panel) : yerelDepo();
if (!Depo.sunucu) Object.assign(Depo, { sunucu: false, kamuyla: (f) => f(), sosyal: yerelSosyal(!!GB.panel), uyelik: { var: true, uid: 'ben', no: 'ben', yonetici: !!GB.panel, kucuk: false, engelli: false }, oturum: () => {} });
const { sosyal, uyelik } = Depo;
