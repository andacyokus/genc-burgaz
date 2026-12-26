/* Genç Burgaz: gerçek sunucu (Firebase). Sayfaların gözünde yerel depo ile aynı biçimde çalışır.
   Veri dört yere ayrılır:
   - icerik: herkesin gördüğü etkinlik, fikir, duyuru gibi kayıtlar
   - iz:     adsız katılım izi (kaç kişi, hangi sırada); anahtar yalnızca kişinin ve yöneticinin bildiği numara
   - adli:   kişinin adıyla görünmeyi seçtiği yerler (ekip, görüş, kulüp, sahne)
   - ozel:   ad, giriş kodu, veli durumu gibi ayrıntılar; kişinin kendisi ve yönetici görür */

function sunucuDepo(kurulum, panelde) {
  const KOL = ['etkinlik', 'gorev', 'fikir', 'duyuru', 'anket', 'ayar', 'ortak', 'firsat', 'cekilis', 'ilan', 'kulup', 'yer', 'sorun', 'durak', 'is', 'usta', 'gun'];
  const oz = (x) => x;
  const KISISEL = {
    etkinlik: { kisiler: { ozel: 1, iz: (r) => ({ t: r.t, geldi: r.geldi ? 1 : null }) }, geri: { iz: oz }, sahne: { adli: 1 }, ani: { adli: 1 } },
    gorev: { kisiler: { ozel: 1, iz: (r) => ({ durum: r.durum, geldi: r.geldi ? 1 : null }) } },
    fikir: { destek: { iz: oz }, ekip: { adli: 1 }, gorus: { adli: 1 } },
    anket: { cevap: { iz: oz } },
    ayar: { oylar: { ozel: 1, iz: (r, d) => (d.acik ? null : r) } }, /* oylama sürerken kimin neyi seçtiği kimseye gitmez */
    firsat: { alan: { ozel: 1, iz: () => 1 } },
    cekilis: { katilan: { ozel: 1, iz: () => 1 } },
    ilan: { kaydeden: { ozel: 1 }, sikayet: { ozel: 1 } },
    kulup: { kisiler: { adli: 1 }, gelen: { adli: 1 } },
    yer: { rez: { ozel: 1, iz: (r) => ({ kid: r.kid, durum: r.durum }) } },
    sorun: { goren: { iz: oz } },
    durak: { damga: { ozel: 1 } },
    usta: { cirak: { ozel: 1, iz: (r) => ({ durum: r.durum, ...(r.ogrOnay && r.ogrendi ? { ogrendi: r.ogrendi, ogrOnay: true, ad: r.ad } : {}) }) } }
  };
  /* Sunucu boş liste ve boş nesne saklamaz; sayfaların beklediği alanlar burada tamamlanır */
  const TAMAM = { etkinlik: { akis: [], erisim: [] }, fikir: { adim: [] }, anket: { taban: [], secenek: [] }, cekilis: { kazanan: [], elenen: [] }, ilan: { sart: [] }, usta: { gorur: [] }, sorun: { adim: [] }, yer: { saat: [] }, ayar: {} };
  const GIZLI = ['iletisim', 'basvuru', 'not_'];
  const acikMi = (kol, d) => (kol === 'etkinlik' ? d.durum !== 'taslak' : kol === 'ortak' ? d.asama === 'anlasma' : kol === 'usta' ? d.durum === 'yayin' : kol === 'fikir' || kol === 'sorun' ? !d.gizli : true);

  const nesne = (x) => x && typeof x === 'object' && !Array.isArray(x);
  const kopya = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
  const birlestir = (a, b) => { const s = { ...a }; for (const [k, v] of Object.entries(b)) s[k] = nesne(v) && nesne(s[k]) ? birlestir(s[k], v) : v; return s; };
  const temizle = (x) => { if (!nesne(x)) return x ?? null; const o = {}; for (const [k, v] of Object.entries(x)) { const y = temizle(v); if (y !== null && !(nesne(y) && !Object.keys(y).length)) o[k] = y; } return Object.keys(o).length ? o : null; };
  const yaprak = (x, yol, cik) => { if (nesne(x) && Object.keys(x).length) for (const [k, v] of Object.entries(x)) yaprak(v, `${yol}/${k}`, cik); else if (!(nesne(x))) cik[yol] = x ?? null; return cik; };

  /* Panelin oturumu uygulamadakinden ayrıdır: aynı tarayıcıda üye olarak dolaşmak paneli açmaz */
  const fb = firebase.initializeApp(kurulum, panelde ? 'panel' : undefined), auth = fb.auth(), vt = fb.database();
  if (kurulum.deneme) { vt.INTERNAL?.forceWebSockets?.(); auth.useEmulator(kurulum.deneme.auth); vt.useEmulator('127.0.0.1', kurulum.deneme.vt); }
  auth.languageCode = 'tr';
  const SIMDI = firebase.database.ServerValue.TIMESTAMP;

  let R = {}, T = null, haber = () => {}, uid = null, no = null, yonetici = false, dinlenen = {}, fotolar = {}, bagli = null, hazirlik = null;
  const kirlet = () => { T = null; haber(); };

  /* ---------- Okuma ---------- */
  const ornekMi = (x) => String(x).startsWith('ornek_');
  const kimden = (n) => (n === no ? uid : ornekMi(n) ? 'ornek' : R.noUid?.[n]);
  function derle(kamu) {
    const t = Object.fromEntries(KOL.map((k) => [k, {}]));
    for (const k of KOL) for (const [id, d] of Object.entries(R.icerik?.[k] || {})) if (nesne(d)) t[k][id] = kopya(d);
    if (yonetici && !kamu) for (const k of KOL) for (const [id, d] of Object.entries(R.yonetim?.[k] || {})) t[k][id] = { ...t[k][id], ...kopya(d) };
    const kendi = (x, alan) => { /* sunucudaki üye kimliğini sayfaların tanıdığı “ben”e çevirir */
      const o = {};
      for (const [k, v] of Object.entries(x || {})) { const y = !kamu && uid && k === uid && alan !== 'gorus' ? no : k; o[y] = nesne(v) ? { ...v } : v; if (alan === 'gorus' && nesne(v)) { if (!kamu && v.kisi === uid) o[y].kisi = no; o[y].begeni = kendi(v.begeni, ''); } }
      return o;
    };
    for (const k of KOL) for (const [id, d] of Object.entries(t[k])) {
      for (const [a, v] of Object.entries(TAMAM[k] || {})) if (d[a] === undefined) d[a] = kopya(v);
      for (const [a, s] of Object.entries(KISISEL[k] || {})) {
        if (k === 'ayar' && !d.aday) continue;
        d[a] = s.adli ? kendi(R.adli?.[k]?.[id]?.[a], a) : kopya(R.iz?.[k]?.[id]?.[a]) || {};
      }
      if (k === 'ayar' && d.aday) d.taban ||= {};
    }
    if (!kamu) {
      const ekle = (kayit) => { for (const [k, x] of Object.entries(kayit || {})) for (const [id, y] of Object.entries(x)) for (const [a, z] of Object.entries(y)) if (t[k]?.[id]) for (const [key, v] of Object.entries(z)) (t[k][id][a] ||= {})[key] = nesne(v) ? { ...(nesne(t[k][id][a][key]) ? t[k][id][a][key] : {}), ...v } : v; };
      if (yonetici) { for (const x of Object.values(R.ozel || {})) ekle(x); } else ekle(R.benim);
      if (!yonetici && R.veliOnayim) for (const e of Object.values(t.etkinlik)) if (e.kisiler[no]?.veli === 1) e.kisiler[no].veli = 2;
      if (yonetici) for (const e of Object.values(t.etkinlik)) for (const [key, k] of Object.entries(e.kisiler)) { const u = kimden(key); if (!key.includes('~') && u && R.hesap?.[u]?.yas === 'alt' && k.veli !== 2) k.veli = R.veliOnay?.[u] ? 2 : 1; }
    }
    return t;
  }
  const tablo = () => (T ||= derle());

  /* ---------- Yazma ---------- */
  const kisiselAyir = (kol, d) => { const temel = {}, kisi = {}; for (const [k, v] of Object.entries(d)) if (KISISEL[kol]?.[k] && (v === null || nesne(v))) kisi[k] = v; else temel[k] = v; return [temel, kisi]; };
  function kisiselYaz(P, kol, id, alan, key, deger, belge) {
    const s = KISISEL[kol][alan], eski = tablo()[kol][id]?.[alan]?.[key], yeni = deger === null ? null : nesne(deger) ? birlestir(nesne(eski) ? eski : {}, deger) : deger;
    if (s.adli) {
      const cevir = (x) => { if (!nesne(x)) return x === no && no ? uid : x; const o = {}; for (const [k, v] of Object.entries(x)) o[k === no ? uid : k] = k === 'kisi' || nesne(v) ? cevir(v) : v; return o; };
      const yol = `adli/${kol}/${id}/${alan}/${key === no ? uid : key}`;
      if (eski === undefined || deger === null || !nesne(deger)) P[yol] = temizle(cevir(yeni)); else yaprak(cevir(deger), yol, P);
      return;
    }
    const n = alan === 'rez' ? (yeni || eski)?.kid : key.split('~')[0], ilk = kol === 'etkinlik' && alan === 'kisiler' && yeni && (!eski || deger.kod);
    if (s.ozel) {
      const sahip = kimden(n);
      if (sahip) { const yol = `ozel/${sahip}/${kol}/${id}/${alan}/${key}`; if (!eski || deger === null || !nesne(deger) || deger.kod) P[yol] = nesne(yeni) ? temizle({ ...yeni, ...(ilk ? { t: SIMDI } : {}) }) : yeni; else yaprak(deger, yol, P); }
    }
    if (s.iz) {
      const yeniIz = yeni === null ? null : temizle(s.iz(yeni, belge)), eskiIz = R.iz?.[kol]?.[id]?.[alan]?.[key] ?? null;
      if (ilk) yeniIz.t = SIMDI;
      if (ilk || JSON.stringify(temizle(eskiIz)) !== JSON.stringify(yeniIz)) P[`iz/${kol}/${id}/${alan}/${key}`] = yeniIz;
    }
  }
  function belgeYaz(kol, id, d, bastan) {
    const P = {}, [temel, kisi] = kisiselAyir(kol, d), simdiki = tablo()[kol][id], [eskiTemel] = kisiselAyir(kol, simdiki || {});
    const yeniTemel = bastan ? temel : birlestir(eskiTemel, temel);
    if (yonetici) {
      if (bastan || Object.keys(temel).length) {
        const acik = acikMi(kol, yeniTemel), kamu = {}, gizli = {};
        for (const [k, v] of Object.entries(yeniTemel)) (acik && !GIZLI.includes(k) ? kamu : gizli)[k] = v;
        P[`icerik/${kol}/${id}`] = acik ? temizle(kamu) || { t: 1 } : null;
        P[`yonetim/${kol}/${id}`] = temizle(gizli);
        /* Oylama kapanınca adsız izler açılır */
        for (const [a, s] of Object.entries(KISISEL[kol] || {})) if (s.iz && s.ozel && !(a in kisi)) for (const [key, v] of Object.entries(simdiki?.[a] || {})) { const y = temizle(s.iz(v, yeniTemel)), e = R.iz?.[kol]?.[id]?.[a]?.[key] ?? null; if (JSON.stringify(temizle(e)) !== JSON.stringify(y)) P[`iz/${kol}/${id}/${a}/${key}`] = y; }
      }
    } else if (!simdiki) P[`${GIZLI.some((k) => k in temel) || ['ortak', 'usta'].includes(kol) ? 'yonetim' : 'icerik'}/${kol}/${id}`] = temizle(temel);
    else yaprak(temel, `icerik/${kol}/${id}`, P);
    for (const a of Object.keys(KISISEL[kol] || {})) {
      const v = kisi[a], var_ = simdiki?.[a] || {};
      if (bastan || v === null) for (const key of Object.keys(var_)) if (!v || !(key in v)) kisiselYaz(P, kol, id, a, key, null, yeniTemel);
      if (v) for (const [key, x] of Object.entries(v)) kisiselYaz(P, kol, id, a, key, x, yeniTemel);
    }
    return gonder(P);
  }
  /* Yazılan her şey tek seferde gider: ya hepsi işlenir ya hiçbiri */
  function gonder(P) {
    if (!Object.keys(P).length) return Promise.resolve(true);
    T = null;
    return vt.ref().update(P).then(() => true, (h) => { console.warn('kayıt gitmedi', h?.code, Object.keys(P)); depo.hata(h?.code === 'PERMISSION_DENIED' ? 'izin' : h?.code); return false; });
  }

  /* ---------- Dinleme ---------- */
  function dinle(ad, yol, isle) {
    if (dinlenen[ad]) return dinlenen[ad].ilk;
    const ref = vt.ref(yol); let bitti; const ilk = new Promise((t) => { bitti = t; });
    const fn = ref.on('value', (s) => { isle(s.val()); bitti(); kirlet(); }, () => { isle(null); bitti(); kirlet(); });
    dinlenen[ad] = { ref, fn, ilk }; return ilk;
  }
  function birak(...adlar) { for (const a of adlar) if (dinlenen[a]) { dinlenen[a].ref.off('value', dinlenen[a].fn); delete dinlenen[a]; } }
  const kova = (ad) => dinle(ad, ad, (v) => { R[ad] = v || {}; });
  const herkese = () => Promise.all([kova('icerik'), kova('iz'), kova('onem')]);

  /* Şu an uygulaması açık olan üyeler */
  let varRef = null;
  const varYaz = () => { if (bagli && varRef) { varRef.onDisconnect().remove(); varRef.set(true).catch(() => {}); } };
  function varim() { if (panelde || varRef || !uid) return; varRef = vt.ref(`varlik/${uid}`).push(); varYaz(); }
  function varBirak(sil) { if (!varRef) return; varRef.onDisconnect().cancel(); if (sil) varRef.remove().catch(() => {}); varRef = null; }
  const baglantiyiIzle = () => vt.ref('.info/connected').on('value', (s) => { bagli = !!s.val(); varYaz(); haber(); });

  const bagimli = ['adli', 'uye', 'yorum', 'begeni', 'tepki', 'varlik', 'yonetici', 'benim', 'hesabim', 'veliOnayim', 'engelim', 'hesap', 'ozel', 'yonetim', 'sikayet', 'veliOnay', 'engelli'];
  async function kisiDegisti(k) {
    varBirak(!!k);
    birak(...bagimli, ...Object.keys(dinlenen).filter((a) => a.startsWith('foto:')));
    for (const a of [...bagimli, 'noUid']) delete R[a];
    fotolar = {}; uid = k?.uid || null; no = null; yonetici = false; T = null;
    if (!uid) return;
    const u = uid;
    await Promise.all([
      dinle('hesabim', `hesap/${u}`, (v) => { R.hesabim = v; no = v?.no || null; }),
      dinle('benim', `ozel/${u}`, (v) => { R.benim = v || {}; }),
      dinle('veliOnayim', `veliOnay/${u}`, (v) => { R.veliOnayim = v; }),
      dinle('engelim', `engelli/${u}`, (v) => { R.engelim = v; }),
      dinle('yonetici', 'yonetici', (v) => {
        R.yonetici = v || {}; const y = !!R.yonetici[u]; if (y === yonetici) return;
        yonetici = y;
        if (y) for (const a of ['ozel', 'yonetim', 'sikayet', 'veliOnay', 'engelli']) kova(a);
        if (y) dinle('hesap', 'hesap', (v2) => { R.hesap = v2 || {}; R.noUid = Object.fromEntries(Object.entries(R.hesap).map(([x, h]) => [h.no, x])); });
        else { birak('ozel', 'yonetim', 'sikayet', 'veliOnay', 'engelli', 'hesap'); for (const a of ['ozel', 'yonetim', 'sikayet', 'veliOnay', 'engelli', 'hesap', 'noUid']) delete R[a]; }
      }),
      ...['adli', 'uye', 'yorum', 'begeni', 'tepki', 'varlik'].map(kova)
    ]);
    if (yonetici) await Promise.all(['ozel', 'yonetim', 'hesap', 'sikayet', 'veliOnay', 'engelli'].map((a) => dinlenen[a]?.ilk));
    if (R.hesabim) varim();
  }

  async function baglan() {
    let kayitSurer = false;
    baglantiyiIzle();
    const ilkKisi = new Promise((tamam) => auth.onAuthStateChanged(async (k) => {
      if (kayitSurer) return;
      await kisiDegisti(k); tamam(); depo.oturum(); kirlet();
    }));
    depo._kayitSurer = (v) => { kayitSurer = v; };
    hazirlik = Promise.all([herkese(), ilkKisi]);
    await hazirlik;
    return no || 'ziyaretci';
  }

  /* ---------- Üyelik ---------- */
  const HATA = {
    'auth/email-already-in-use': ['kim', 'Bu ad alınmış. Başka bir tane dene ya da giriş yap.'], 'auth/invalid-email': ['kim', 'Bu e-posta geçerli görünmüyor.'],
    'auth/weak-password': ['sifre', 'Şifre en az 8 karakter olmalı.'], 'auth/invalid-credential': ['sifre', 'Kullanıcı adı ya da şifre uymuyor.'], 'auth/invalid-login-credentials': ['sifre', 'Kullanıcı adı ya da şifre uymuyor.'],
    'auth/wrong-password': ['sifre', 'Kullanıcı adı ya da şifre uymuyor.'], 'auth/user-not-found': ['sifre', 'Kullanıcı adı ya da şifre uymuyor.'], 'auth/too-many-requests': ['sifre', 'Çok fazla deneme oldu. Birkaç dakika bekle.'],
    'auth/network-request-failed': ['kim', 'İnternet bağlantısı yok gibi. Yeniden dene.'], 'auth/operation-not-allowed': ['kim', 'Üyelik henüz açılmadı. Ekibe haber ver.'], 'auth/user-disabled': ['kim', 'Bu hesap kapatılmış.']
  };
  const hataCevir = (h) => { const [alan, yazi] = HATA[h?.code] || ['kim', 'Olmadı, yeniden dene.']; console.warn('üyelik', h?.code || h); return Object.assign(new Error(yazi), { alan }); };
  /* Kullanıcı adı yeter. E-posta yazan, şifresini unutunca yenileyebilir. Uydurma alan adına posta gitmez (IANA'nın örnek alanı) */
  const ALAN = 'gencburgaz.example.com', harf = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
  const kimlik = (ham) => { const k = ham.trim().toLocaleLowerCase('tr'); if (k.includes('@')) return k.replace(/ı/g, 'i'); const s = k.replace(/[çğıöşü]/g, (c) => harf[c]).replace(/\s+/g, '.'); if (!/^[a-z0-9._-]{3,24}$/.test(s)) throw Object.assign(new Error('En az 3 harf ya da rakam kullan.'), { alan: 'kim' }); return `${s}@${ALAN}`; };
  const rastgele = () => { const a = crypto.getRandomValues(new Uint8Array(16)); return [...a].map((x) => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join(''); };

  async function hesapKur(k, { ad, yas, kvkk }) {
    const n = rastgele(), u = k.uid, p = ad.trim().split(/\s+/), kisa = p.length > 1 ? `${p[0]} ${p.at(-1)[0].toLocaleUpperCase('tr')}.` : p[0];
    await vt.ref(`nolar/${n}`).set(u);
    await vt.ref(`hesap/${u}`).set({ no: n, ad: ad.trim(), yas, kvkk, t: SIMDI });
    await vt.ref(`uye/${u}`).set({ ad: kisa.slice(0, 40), t: SIMDI });
  }

  const uyelik = {
    get uid() { return uid; }, get no() { return no; }, get var() { return !!(uid && no); }, get yarim() { return !!(uid && !no && dinlenen.hesabim); },
    get hesap() { return R.hesabim; }, get yonetici() { return yonetici; }, get kucuk() { return R.hesabim?.yas === 'alt' && !R.veliOnayim; }, get engelli() { return !!R.engelim; },
    get ilkYonetici() { return !!no && !!R.yonetici && !Object.keys(R.yonetici).length; },
    get kullanici() { const e = auth.currentUser?.email || ''; return e.endsWith(`@${ALAN}`) ? e.split('@')[0] : e; },
    async kayit({ kim, sifre, ad, yas, kvkk }) {
      const e = kimlik(kim); let k = auth.currentUser;
      depo._kayitSurer(true);
      try {
        if (!k) k = (await auth.createUserWithEmailAndPassword(e, sifre)).user;
        await hesapKur(k, { ad, yas, kvkk });
      } catch (h) { depo._kayitSurer(false); if (auth.currentUser) await kisiDegisti(auth.currentUser); throw h.alan ? h : hataCevir(h); }
      depo._kayitSurer(false); await kisiDegisti(k); depo.oturum(); kirlet();
    },
    async giris(kim, sifre, kalici = true) {
      try { await auth.setPersistence(kalici ? 'local' : 'session'); await auth.signInWithEmailAndPassword(kimlik(kim), sifre); } catch (h) { throw h.alan ? h : hataCevir(h); }
    },
    async cikis() { const v = varRef; varRef = null; if (v) { v.onDisconnect().cancel(); await v.remove().catch(() => {}); } return auth.signOut(); },
    async sifreYenile(kim) { const e = kimlik(kim); if (e.endsWith(ALAN)) throw Object.assign(new Error('Kullanıcı adıyla üye olduysan ekip yardımcı olur; e-posta yazmadığın için bağlantı gönderemeyiz.'), { alan: 'kim' }); try { await auth.sendPasswordResetEmail(e); } catch (h) { throw hataCevir(h); } },
    async yoneticiOl(unvan) { await vt.ref(`yonetici/${uid}`).set({ t: SIMDI }); await vt.ref(`uye/${uid}/unvan`).set(unvan); await kisiDegisti(auth.currentUser); depo.oturum(); kirlet(); },
    /* Hesabı sil: kişiye bağlı her kayıt, sonra hesabın kendisi */
    async sil(sifre) {
      const k = auth.currentUser;
      try { await k.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(k.email, sifre)); } catch (h) { throw hataCevir(h); }
      const n = no; await gonder(kisiyiSil(uid, n)); await vt.ref(`hesap/${uid}`).remove(); await vt.ref(`nolar/${n}`).remove().catch(() => {}); depo._kayitSurer(true);
      try { await k.delete(); } finally { depo._kayitSurer(false); await kisiDegisti(null); depo.oturum(); kirlet(); }
    }
  };
  function kisiyiSil(u, n) {
    const P = { [`uye/${u}`]: null, [`foto/${u}`]: null, [`ozel/${u}`]: null, [`varlik/${u}`]: null };
    for (const [id, y] of Object.entries(R.yorum || {})) if (y.uye === u) { P[`yorum/${id}`] = null; }
    for (const a of ['begeni', 'tepki']) for (const [id, y] of Object.entries(R[a] || {})) if (y[u] !== undefined) P[`${a}/${id}/${u}`] = null;
    for (const [k, x] of Object.entries(R.iz || {})) for (const [id, y] of Object.entries(x)) for (const [a, z] of Object.entries(y)) for (const [key, v] of Object.entries(z)) if (key === n || key === `${n}~2` || v?.kid === n) P[`iz/${k}/${id}/${a}/${key}`] = null;
    for (const [k, x] of Object.entries(R.adli || {})) for (const [id, y] of Object.entries(x)) for (const [a, z] of Object.entries(y)) for (const [key, v] of Object.entries(z)) if (key === u || v?.kisi === u) P[`adli/${k}/${id}/${a}/${key}`] = null; else if (v?.begeni?.[u]) P[`adli/${k}/${id}/${a}/${key}/begeni/${u}`] = null;
    return P;
  }

  /* ---------- Yorumlar, üyeler ---------- */
  const say = (o) => Object.keys(o || {});
  const sosyal = {
    ben: () => uid,
    uye: (u) => { const x = R.uye?.[u]; return x ? { uid: u, ...x, yonetici: !!R.yonetici?.[u] } : null; },
    uyeler: () => Object.entries(R.uye || {}).filter(([u]) => !ornekMi(u)).map(([u, x]) => ({ uid: u, ...x, yonetici: !!R.yonetici?.[u] })).sort((a, b) => a.t - b.t),
    ayrinti: (u) => ({ ...R.hesap?.[u], veliOnay: !!R.veliOnay?.[u], engelli: !!R.engelli?.[u] }),
    foto(u) { if (!R.uye?.[u]?.f) return null; if (!dinlenen[`foto:${u}`]) dinle(`foto:${u}`, `foto/${u}`, (v) => { fotolar[u] = v; }); return /^data:image\/jpeg;base64,[\w+/=]+$/.test(fotolar[u] || '') ? fotolar[u] : null; },
    acik: () => Object.keys(R.varlik || {}).filter((u) => R.uye?.[u]),
    async profil({ ad, foto }) {
      if (foto !== undefined) { if (!(await gonder({ [`foto/${uid}`]: foto }))) return false; await gonder({ [`uye/${uid}/f`]: foto ? Date.now() : null }); }
      if (ad) { const p = ad.trim().split(/\s+/); await gonder({ [`hesap/${uid}/ad`]: ad.trim() }); await gonder({ [`uye/${uid}/ad`]: (p.length > 1 ? `${p[0]} ${p.at(-1)[0].toLocaleUpperCase('tr')}.` : p[0]).slice(0, 40) }); }
      return true;
    },
    yorumlar: () => Object.entries(R.yorum || {}).filter(([, y]) => nesne(y)).map(([id, y]) => ({ id, ...y, begeni: say(R.begeni?.[id]), tepki: { ...R.tepki?.[id] }, onem: sosyal.onem(`yorum_${id}`), sikayet: say(R.sikayet?.[id]).length })),
    yorumYaz(yer_, metin) { const id = vt.ref('yorum').push().key; const bekle = tablo().ayar.genel?.onOnay || uyelik.kucuk; return gonder({ [`yorum/${id}`]: { uye: uid, yer: yer_, metin, t: SIMDI, ...(bekle && !yonetici ? { durum: 'bekliyor' } : {}) } }).then((v) => (v ? (bekle && !yonetici ? 'bekliyor' : 'yayin') : null)); },
    yorumSil: (id) => gonder(yonetici ? { [`yorum/${id}`]: null, [`begeni/${id}`]: null, [`tepki/${id}`]: null, [`onem/yorum_${id}`]: null, [`sikayet/${id}`]: null } : { [`yorum/${id}`]: null }),
    yorumOnay: (id) => gonder({ [`yorum/${id}/durum`]: null, [`sikayet/${id}`]: null }),
    begen: (id) => gonder({ [`begeni/${id}/${uid}`]: R.begeni?.[id]?.[uid] ? null : 1 }),
    tepkiVer: (id, e) => gonder({ [`tepki/${id}/${uid}`]: R.tepki?.[id]?.[uid] === e ? null : e }),
    sikayetEt: (id) => gonder({ [`sikayet/${id}/${uid}`]: 1 }),
    onem: (h) => Object.entries(R.onem?.[h] || {}).map(([u, x]) => ({ uid: u, ...x })),
    onemVer: (h) => gonder({ [`onem/${h}/${uid}`]: R.onem?.[h]?.[uid] ? null : { t: SIMDI } }),
    /* yalnızca yönetici */
    veliOnayla: (u, v) => gonder({ [`veliOnay/${u}`]: v ? true : null }),
    engelle: (u, v) => gonder({ [`engelli/${u}`]: v ? true : null }),
    yetki: (u, unvan) => gonder({ [`yonetici/${u}`]: unvan ? { t: SIMDI } : null, [`uye/${u}/unvan`]: unvan || null }),
    uyeSil: (u) => { const n = R.hesap?.[u]?.no; return gonder({ ...kisiyiSil(u, n), [`hesap/${u}`]: null, [`veliOnay/${u}`]: null, [`yonetici/${u}`]: null, [`engelli/${u}`]: true, ...(n ? { [`nolar/${n}`]: null } : {}) }); }
  };

  const resimler = {};
  const depo = {
    sunucu: true,
    resim(id) { if (!/^[\w-]{8,40}$/.test(id || '')) return ''; if (!(id in resimler)) { resimler[id] = ''; vt.ref(`resim/${id}`).once('value').then((s) => { resimler[id] = s.val() || ''; kirlet(); }, () => { delete resimler[id]; }); } return resimler[id]; },
    async resimYukle(veri) { const id = vt.ref('resim').push().key; await vt.ref(`resim/${id}`).set(veri); resimler[id] = veri; return id; },
    resimAl: async (id) => (resimler[id] ||= (await vt.ref(`resim/${id}`).once('value')).val() || ''),
    resimSil: (id) => vt.ref(`resim/${id}`).remove().catch(() => {}),
    uyelik, sosyal, baglan,
    dinle: (f) => { haber = f; }, hata: () => {}, basladi: () => {}, oturum: () => {},
    get ortak() { return true; }, get kurulabilir() { return false; }, get bagli() { return bagli; },
    get bos() { return !Object.keys(R.icerik || {}).length; },
    get kisi() { return no; },
    liste: (k) => Object.entries(tablo()[k]).map(([id, d]) => ({ id, ...d })),
    al: (k, id) => (tablo()[k][id] ? { id, ...tablo()[k][id] } : undefined),
    yaz: (kol, id, d) => belgeYaz(kol, id, kopya(d), true),
    yama: (kol, id, d) => belgeYaz(kol, id, kopya(d), false),
    sil(kol, id) { const P = { [`icerik/${kol}/${id}`]: null, [`yonetim/${kol}/${id}`]: null, [`iz/${kol}/${id}`]: null, [`adli/${kol}/${id}`]: null }; for (const [u, x] of Object.entries(R.ozel || {})) if (x[kol]?.[id]) P[`ozel/${u}/${kol}/${id}`] = null; return gonder(P); },
    /* Hesabı herkeste aynı çıksın diye yalnızca herkesin gördüğü veriyle hesaplar */
    kamuyla(f) { const eski = T; T = derle(true); try { return f(); } finally { T = eski; } },
    get ornekVar() { return KOL.some((k) => Object.values(R.icerik?.[k] || {}).some((d) => d?.ornek)); },
    /* Gösterim içeriği. Örnek kişilerin izleri “ornek_” ile başlayan numaralarda durur: hesapları yoktur,
       üye sayısına ve canlı ekrana girmezler, ornekleriSil hepsini kaldırır */
    async tohumla(icerik, ek) {
      const P = {}, ilkMi = depo.bos, o = (k) => `ornek_${k}`, kid = (v) => (nesne(v) && v.kid ? { ...v, kid: o(v.kid) } : v);
      for (const [k, x] of Object.entries(icerik)) for (const [id, d] of Object.entries(x)) {
        if (!ilkMi && !d.ornek) continue; /* sonradan yüklenirse gerçek kayıtlara dokunmaz */
        const [temel, kisi] = kisiselAyir(k, d), acik = acikMi(k, temel), a = {}, g = {};
        for (const [y, v] of Object.entries(temel)) (acik && !GIZLI.includes(y) ? a : g)[y] = y === 'kazanan' ? v.map(kid) : y === 'sahip' ? o(v) : v;
        P[`icerik/${k}/${id}`] = temizle(a); P[`yonetim/${k}/${id}`] = temizle(g);
        for (const [alan, v] of Object.entries(kisi)) for (const [key, r0] of Object.entries(v)) {
          const s = KISISEL[k][alan], n = alan === 'rez' ? key : o(key), r = kid(r0);
          if (s.adli) P[`adli/${k}/${id}/${alan}/${n}`] = r; else { if (s.ozel) P[`ozel/ornek/${k}/${id}/${alan}/${n}`] = temizle(r); if (s.iz) P[`iz/${k}/${id}/${alan}/${n}`] = temizle(s.iz(r, temel)); }
        }
      }
      for (const [u, ad] of Object.entries(ek?.uye || {})) P[`uye/${o(u)}`] = { ad, t: SIMDI };
      for (const h of ek?.yildiz || []) P[`onem/${h}/${uid}`] = { t: SIMDI };
      if (!(await gonder(P))) return false;
      /* Yorumlar sırayla gider ki yazılış sırası korunsun */
      for (const y of ek?.yorum || []) {
        const Q = { [`yorum/ornek_${y.id}`]: { uye: o(y.uye), yer: y.yer, metin: y.metin, t: SIMDI } };
        for (const u of y.begeni) Q[`begeni/ornek_${y.id}/${o(u)}`] = 1;
        for (const [u, e] of Object.entries(y.tepki || {})) Q[`tepki/ornek_${y.id}/${o(u)}`] = e;
        if (y.yildiz) Q[`onem/yorum_ornek_${y.id}/${uid}`] = { t: SIMDI };
        if (!(await gonder(Q))) return false;
      }
      return true;
    },
    async ornekleriSil() {
      const P = { 'ozel/ornek': null }, sil = new Set();
      for (const [y, z] of Object.entries(R.yorum || {})) if (ornekMi(z.uye) || tablo().etkinlik[z.yer?.split('-')[1]]?.ornek) sil.add(y);
      for (const k of KOL) for (const [id, d] of Object.entries(tablo()[k])) if (d.ornek) { P[`icerik/${k}/${id}`] = null; P[`yonetim/${k}/${id}`] = null; P[`iz/${k}/${id}`] = null; P[`adli/${k}/${id}`] = null; for (const u of Object.keys(R.ozel || {})) if (u !== 'ornek' && R.ozel[u][k]?.[id]) P[`ozel/${u}/${k}/${id}`] = null; if (k === 'fikir') P[`onem/fikir_${id}`] = null; }
      for (const y of sil) for (const a of [`yorum/${y}`, `begeni/${y}`, `tepki/${y}`, `sikayet/${y}`, `onem/yorum_${y}`]) P[a] = null;
      for (const u of Object.keys(R.uye || {})) if (ornekMi(u)) P[`uye/${u}`] = null;
      return gonder(P);
    },
    yedek: () => ({ icerik: R.icerik, yonetim: R.yonetim, iz: R.iz, adli: R.adli, ozel: R.ozel, hesap: R.hesap, uye: R.uye, yorum: R.yorum, begeni: R.begeni, tepki: R.tepki, onem: R.onem })
  };
  return depo;
}
