/* Genç Burgaz: örnek içerik. Kişiler, sayılar ve etkinlikler kurgudur.
   kaynak:'rapor' olan fikirlerin konusu gerçek bir rapordan gelir (bkz. RAPOR); destek sayıları yine örnektir. */

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const TURLER = ['Müzik', 'Atölye', 'Film', 'Doğa', 'Spor', 'Kent'];
const KONULAR = ['Ulaşım', 'Mekân ve güvenlik', 'Kültür ve sanat', 'Eğitim', 'Spor', 'Çevre', 'Diğer'];
const ERISIM = { rampa: 'Rampa var', asansor: 'Asansör var', wc: 'Engelli tuvaleti var', otobus: 'Otobüs durağına yakın' };
const RAPOR = { ad: 'Lüleburgaz’da Gençliğin Kent Hakları Analizi', kim: 'STAD, Şubat 2026', adres: 'https://www.stgm.org.tr/sites/default/files/2026-04/luleburgaz-da-gencligin-kent-haklari-analizi.pdf' };

/* Takvim günleri. Sabit olanlar her yıl yinelenir; bayram, okul ve sınav günleri yalnızca yazıldığı yıl geçerlidir.
   2027 kaynakları: Diyanet dinî günler takvimi, MEB 2026-2027 çalışma takvimi, ÖSYM 2027 sınav takvimi. */
const HER_YIL = [['01-01', 'Yılbaşı', 'tatil'], ['03-08', 'Dünya Kadınlar Günü', 'gun'], ['03-18', 'Çanakkale Zaferi ve Şehitleri Anma Günü', 'gun'], ['03-27', 'Dünya Tiyatro Günü', 'gun'], ['04-23', 'Ulusal Egemenlik ve Çocuk Bayramı', 'tatil'], ['05-01', 'Emek ve Dayanışma Günü', 'tatil'], ['05-19', 'Atatürk’ü Anma, Gençlik ve Spor Bayramı', 'tatil', 'Yılın en büyük gençlik günü. Fikrini şimdiden yaz.'], ['06-05', 'Dünya Çevre Günü', 'gun'], ['06-21', 'Dünya Müzik Günü', 'gun'], ['07-15', 'Demokrasi ve Millî Birlik Günü', 'tatil'], ['08-12', 'Uluslararası Gençlik Günü', 'gun'], ['08-30', 'Zafer Bayramı', 'tatil'], ['10-29', 'Cumhuriyet Bayramı', 'tatil'], ['11-08', 'Lüleburgaz’ın kurtuluşu', 'kent', '8 Kasım 1922’nin yıl dönümü.'], ['11-10', 'Atatürk’ü Anma Günü', 'gun'], ['11-24', 'Öğretmenler Günü', 'gun'], ['12-03', 'Dünya Engelliler Günü', 'gun'], ['12-05', 'Dünya Gönüllüler Günü', 'gun', 'Emek verenlere teşekkür günü.']];
const TEK_YIL = [['2026-11-16', '2026-11-20', 'Ara tatil', 'okul'], ['2027-01-22', null, 'Karne günü', 'okul'], ['2027-01-25', '2027-02-05', 'Yarıyıl tatili', 'okul', 'Gündüz etkinlikleri için en uygun iki hafta.'], ['2027-02-04', null, 'YKS başvurusu başlıyor', 'okul'], ['2027-02-08', null, 'Ramazan başlıyor', 'gun'], ['2027-03-02', null, 'YKS başvurusunda son gün', 'okul'], ['2027-03-08', '2027-03-12', 'Ara tatil', 'okul'], ['2027-03-09', '2027-03-11', 'Ramazan Bayramı', 'tatil'], ['2027-03-20', null, 'MSÜ sınavı', 'okul'], ['2027-05-16', '2027-05-19', 'Kurban Bayramı', 'tatil'], ['2027-06-19', null, 'YKS: TYT', 'okul'], ['2027-06-20', null, 'YKS: AYT ve YDT', 'okul'], ['2027-06-25', null, 'Okullar kapanıyor', 'okul'], ['2027-07-21', null, 'YKS sonuçları', 'okul']];

const IG = (y) => ({ ad: 'Instagram gönderisi', url: `https://www.instagram.com/${y}/` });

const isoYaz = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const isoOku = (s) => { const [y, a, g] = s.split('-').map(Number); return new Date(y, a - 1, g); };
const bugun = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const gunFark = (s) => Math.round((isoOku(s) - bugun()) / 864e5);
const gunAy = (s) => { const t = isoOku(s); return `${t.getDate()} ${AYLAR[t.getMonth()]}`; };
const gunAyGun = (s) => `${gunAy(s)} ${GUNLER[isoOku(s).getDay()]}`;

/* Örnek tarihler geçince takvim tam hafta olarak ileri kayar; hafta günleri bozulmaz. */
function ornekVeri() {
  const sinir = new Date(2027, 0, 7), kayma = bugun() > sinir ? Math.ceil((bugun() - sinir) / 6048e5) * 7 : 0;
  const g = (y, a, d) => isoYaz(new Date(y, a - 1, d + kayma));
  const ad = ['Ada', 'Emir', 'Defne', 'Kerem', 'Zeynep', 'Arda', 'Elif', 'Mert', 'Nehir', 'Can', 'Duru', 'Yiğit', 'Ela', 'Baran', 'İpek', 'Ozan', 'Lara', 'Tuna', 'Derin', 'Efe', 'Asya', 'Kaan', 'Mira', 'Alp', 'Su', 'Selin', 'Bora', 'Naz', 'Umut'], soy = 'KYDAŞTBÇEGÖM';
  const kisiler = (n, s, ek = {}, geldi = 0) => {
    const k = {};
    for (let i = 0; i < n; i++) k[`o${i}`] = { ad: `${ad[(i * 7 + s) % 29]} ${soy[(i * 5 + s) % 12]}.`, kod: `GB-${1000 + ((s * 331 + i * 47) % 9000)}`, t: i + 1, onay: i % 3 ? 1 : 0, ...(i < geldi ? { geldi: 1 } : {}) };
    return { ...k, ...ek };
  };
  const ekip = (n, s) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`o${i}`, { ad: `${ad[(i * 11 + s) % 29]} ${soy[(i * 7 + s) % 12]}.`, durum: 'onay' }]));
  const E = (o) => ({ durum: 'yayin', erisim: ['rampa', 'otobus'], geri: {}, ...o });
  const gg = (n) => { const d = bugun(); d.setDate(d.getDate() + n); return isoYaz(d).replace(/-/g, ''); }, uye = (n, s) => Object.fromEntries(Object.entries(ekip(n, s)).map(([k, v]) => [k, { ad: v.ad }]));
  const F = (o, i) => ({ destek: {}, ekip: {}, gorus: {}, adim: [], t: i + 1, ...o });
  return {
    etkinlik: {
      satranc: E({ ornek: true, ad: 'Satranç Gecesi', tur: 'Spor', afis: 'satranc', tarih: g(2026, 12, 19), bas: '19.00', son: '22.00', yer: 'Atölye Salonu', kap: 40, destek: [{ ortak: 'sayfa', katki: 'Çekiliş için ahşap satranç takımı' }], metin: 'Başlangıç masası ve hızlı oyun masası yan yana.', akis: [['19.00', 'Eşleşme'], ['19.15', 'Oyunlar']], kisiler: kisiler(33, 5, { ben: { ad: 'Deniz Kaya', kod: 'GB-7301', t: 50, onay: 1, geldi: 1 } }, 23), geri: { o1: 5, o2: 4, o3: 5, o4: 4, o5: 3, o6: 5, o7: 5 }, ani: { o2: { ad: 'Defne Ş.', metin: 'Hiç oynamadan gittim, üç kişi yenerek döndüm.', durum: 'onay', t: 1 } } }),
      mic: E({ ad: 'Açık Mikrofon Gecesi', tur: 'Müzik', afis: 'mic', tarih: g(2027, 1, 9), bas: '19.00', son: '22.00', yer: 'Açık Sahne', kap: 60, sahneAcik: true, sahne: { s1: { ad: 'Nehir B.', ne: 'Şarkı', parca: 'Kendi bestesi', ihtiyac: ['Vokal mikrofonu', 'Gitar girişi'], t: 1 }, s2: { ad: 'Ozan M.', ne: 'Şiir', parca: 'İki kısa şiir', ihtiyac: ['Vokal mikrofonu'], t: 2 }, s3: { ad: 'Lara K.', ne: 'Enstrüman', parca: 'Keman, beş dakika', ihtiyac: ['Enstrüman mikrofonu'], t: 3 } }, destek: [{ ortak: 'kuzine', katki: 'Sıcak içecekler' }, { ortak: 'perde', katki: 'Salon çekilişi için iki kulaklık' }], metin: 'Şarkını, şiirini ya da hikâyeni getir. Sahneye çıkmak istersen kapıda adını yazdır, dinlemek istersen yerini ayırt.', akis: [['18.30', 'Kapı açılır, sahne listesi yazılır'], ['19.00', 'İlk isim sahnede'], ['21.30', 'Kapanış şarkısı, hep birlikte']], kisiler: kisiler(37, 1, { v1: { ad: 'Ece A.', kod: 'GB-4410', t: 60, veli: 1 } }) }),
      ing: E({ ad: 'İngilizce Konuşma Kulübü', tur: 'Atölye', afis: 'ing', tarih: g(2027, 1, 13), bas: '18.30', son: '20.00', yer: 'Atölye Salonu', kap: 20, metin: 'Seviyen önemli değil. Küçük masalarda tek bir konu üzerine konuşuyoruz, yanlış yapmak serbest.', akis: [['18.30', 'Tanışma ve masa seçimi'], ['18.45', 'Haftanın konusu'], ['19.40', 'Bir cümleyle gün sonu']], kisiler: kisiler(11, 2) }),
      fikir: E({ ad: 'Fikir Maratonu', tur: 'Atölye', afis: 'fikir', tarih: g(2027, 1, 16), bas: '13.00', son: '18.00', yer: 'Atölye Salonu', kap: 40, erisim: ['rampa', 'asansor', 'wc', 'otobus'], metin: 'Bir sorun seç, takımını kur, beş saatin sonunda çözümünü anlat. Takımın yoksa orada kurulur.', akis: [['13.00', 'Sorunlar masaya gelir, takımlar kurulur'], ['14.00', 'Çalışma'], ['17.00', 'Üçer dakikalık sunumlar']], kisiler: kisiler(16, 3, { ben: { ad: 'Deniz Kaya', kod: 'GB-2716', t: 40, onay: 1 } }) }),
      film: E({ ad: 'Kısa Film Gösterimi', tur: 'Film', afis: 'film', tarih: g(2027, 1, 20), bas: '20.00', son: '22.00', yer: 'Küçük Salon', kap: 50, erisim: ['rampa', 'wc'], metin: 'Gençlerin çektiği kısa filmler büyük perdede. Gösterimden sonra ekiplerle söyleşi var.', akis: [['19.45', 'Salon açılır'], ['20.00', 'Gösterim'], ['21.20', 'Söyleşi']], kisiler: kisiler(21, 4) }),
      fidan: E({ ad: 'Fidan Dikim Günü', tur: 'Doğa', afis: 'fidan', tarih: g(2027, 1, 24), bas: '10.00', son: '15.00', yer: 'Kent Ormanı', kap: 48, erisim: [], metin: 'Eldiven ve kürek bizden. Sen kalın giyin, su geçirmeyen bir ayakkabı seç.', akis: [['10.00', 'Buluşma ve kısa anlatım'], ['10.30', 'Dikim'], ['13.00', 'Çorba molası']], kisiler: kisiler(30, 6) }),
      tenis: E({ ad: 'Masa Tenisi Turnuvası', tur: 'Spor', afis: 'tenis', tarih: g(2027, 1, 30), bas: '14.00', son: '18.00', yer: 'Spor Salonu', kap: 16, metin: 'Tekler, eleme usulü. Raketin yoksa masada hazır bekliyor.', akis: [['14.00', 'Kura'], ['14.20', 'Eleme maçları'], ['17.15', 'Final']], kisiler: kisiler(18, 7) }),
      ses: E({ ad: 'Ses ve Işık Atölyesi', tur: 'Atölye', afis: 'ses', tarih: g(2027, 2, 6), bas: '14.00', son: '17.00', yer: 'Açık Sahne', kap: 16, durum: 'taslak', metin: 'Mikser, mikrofon ve sahne ışığına ilk dokunuş. Deneyim gerekmez.', akis: [['14.00', 'Sinyal yolu: mikrofondan hoparlöre'], ['15.30', 'Işık masası'], ['16.30', 'Küçük bir sahne kurulumu']], kisiler: {} })
    },
    gorev: {
      kurulum: { ad: 'Masa kurulumu', etk: 'satranc', saat: 3, kisi: 2, metin: 'Masaları ve takımları hazırla.', kisiler: { ben: { ad: 'Deniz Kaya', durum: 'onay', geldi: 1 }, o0: { ad: 'Umut K.', durum: 'onay', geldi: 1 } } },
      kapi: { ad: 'Kapı karşılama', etk: 'mic', saat: 3, kisi: 4, metin: 'Gelenleri karşıla, giriş kodlarını okut.', kisiler: ekip(2, 1) },
      teknik: { ad: 'Ses ve ışık desteği', etk: 'mic', saat: 4, kisi: 2, metin: 'Kurulumda teknik ekibin yanında ol. Deneyim gerekmez.', kisiler: { o0: { ad: 'Baran T.', durum: 'onay' }, b1: { ad: 'Lara Ö.', durum: 'bekliyor' } } },
      foto: { ad: 'Fotoğraf ekibi', etk: 'fikir', saat: 4, kisi: 3, metin: 'Takımları ve sunumları çek.', kisiler: ekip(2, 5) },
      dikim: { ad: 'Dikim rehberi', etk: 'fidan', saat: 5, kisi: 8, metin: 'Sabah kısa eğitimi al, bir gruba eşlik et.', kisiler: ekip(4, 9) },
      skor: { ad: 'Skor masası', etk: 'tenis', saat: 4, kisi: 2, metin: 'Maç sonuçlarını yaz, sıradakini çağır.', kisiler: {} }
    },
    fikir: {
      kutup: F({ ad: 'Kütüphane akşam ve hafta sonu da açık olsun', konu: 'Eğitim', oy: 141, kaynak: 'rapor', esikTarih: g(2026, 12, 14), metin: 'Okul ve iş çıkışına yetişen, sınav döneminde uzayan bir çalışma salonu saati.', gorus: { a1: { yon: 1, metin: 'Evde çalışacak yeri olmayanlar için tek seçenek burası.', ad: 'Defne K.', oy: 34 }, a2: { yon: 1, metin: 'Yalnızca sınav haftalarında denense bile fark eder.', ad: 'Can A.', oy: 21 }, e1: { yon: -1, metin: 'Ek personel olmadan sürdürülemez, önce o çözülmeli.', ad: 'Mert Y.', oy: 17 } }, ekip: { o1: 'Defne K.', o2: 'Can A.' } }, 0),
      wifi: F({ ad: 'Gençlik Parkı’nda çalışan Wi-Fi', konu: 'Mekân ve güvenlik', oy: 128, kaynak: 'rapor', esikTarih: g(2026, 12, 9), metin: 'Ücretsiz, kesilmeyen bir bağlantı ve birkaç şarj noktası.', yanit: { metin: 'Fikrini ilk ekip toplantısının gündemine aldık. Toplantı notunu buraya ekleyeceğiz.', t: g(2026, 12, 21) }, gorus: { a1: { yon: 1, metin: 'İnterneti olmayan için ödev yapma yeri olur.', ad: 'Ela T.', oy: 19 }, e1: { yon: -1, metin: 'Önce oturacak masa lazım, bankta bilgisayar açılmıyor.', ad: 'Ozan D.', oy: 12 } } }, 1),
      otobus: F({ ad: 'Hafta sonu geç saatte otobüs', konu: 'Ulaşım', oy: 99, metin: 'Etkinlik çıkışında eve dönebilmek için cuma ve cumartesi bir ek sefer.', gorus: { a1: { yon: 1, metin: 'Son otobüs yüzünden etkinliklerin yarısında çıkıyoruz.', ad: 'Nehir B.', oy: 27 }, e1: { yon: -1, metin: 'Her hafta dolmaz, etkinlik günlerine özel olsun.', ad: 'Alp G.', oy: 15 } } }, 2),
      isik: F({ ad: 'İnönü Parkı’nın karanlık noktaları aydınlansın', konu: 'Mekân ve güvenlik', oy: 86, kaynak: 'rapor', metin: 'Akşam da rahatça geçebileceğimiz, göz alıcı değil yeterli bir ışık.', gorus: { a1: { yon: 1, metin: 'Akşam buradan geçmemek için yolumu uzatıyorum.', ad: 'Zeynep Ç.', oy: 31 } } }, 3),
      bisiklet: F({ ad: 'Kopuk bisiklet yolları birleşsin', konu: 'Ulaşım', oy: 74, kaynak: 'rapor', metin: 'Yol ortasında biten şeritler bağlansın, okula bisikletle gidilebilsin.' }, 4),
      atolye: F({ ad: 'Gençlere açık üretim atölyesi', konu: 'Kültür ve sanat', oy: 60, kaynak: 'rapor', metin: 'Ahşap, baskı, elektronik: saatlik ayrılan ortak tezgâhlar.', destek: { ben: 1 } }, 5),
      kitap: F({ ornek: true, ad: 'İkinci el kitap takası', konu: 'Eğitim', oy: 112, durum: 'bitti', sahip: 'ben', bakildi: true, tarih: g(2026, 11, 10), metin: 'Dönem başında bir gün: getirdiğin kadar kitap al.', yanit: { metin: 'Güzel fikir, masa ve yer bizden.', t: g(2026, 11, 20) }, adim: [{ t: g(2026, 11, 28), metin: 'Yer ve tarih belirlendi, 4 kişilik ekip kuruldu.' }, { t: g(2026, 12, 12), metin: 'İlk takas günü yapıldı. Sonraki dönem yine var.' }], destek: { ben: 1 } }, 6),
      konser: F({ ad: 'Her hafta açık hava konseri', konu: 'Kültür ve sanat', oy: 104, durum: 'olmadi', metin: 'Yaz kış, her cumartesi.', yanit: { metin: 'Kışın uygun kapalı alan ve düzenli bütçe yok. Yerine ayda bir Açık Mikrofon Gecesi ile başlıyoruz; yazın yeniden konuşalım.', t: g(2026, 12, 5) } }, 7)
    },
    duyuru: {
      d4: { t: g(2026, 12, 22), ad: 'Fikir Maratonu kayıtları açıldı', metin: 'Takımınla ya da tek başına gel.', git: 'etkinlik-fikir' },
      d3: { t: g(2026, 12, 21), ad: `Kısa film başvuruları için son gün ${gunAy(g(2027, 1, 10))}`, metin: 'En fazla 15 dakikalık filmler kabul ediliyor.', git: 'etkinlik-film' },
      d2: { t: g(2026, 12, 18), ad: 'Fidan dikimine servis kalkıyor', metin: 'Kalkış saati ve yeri kayıt olanlara ayrıca bildirilecek.', git: 'etkinlik-fidan' },
      d1: { t: g(2026, 12, 15), ad: 'Yeni gönüllü görevleri eklendi', metin: 'Kapı karşılama ve fotoğraf ekibi seni bekliyor.', git: 'gonullu' }
    },
    anket: {
      gun: { t: 2, soru: 'Etkinlikler en çok hangi zamana yakışır?', secenek: ['Cuma akşamı', 'Cumartesi öğleden sonra', 'Pazar gündüz', 'Hafta içi akşam'], taban: [41, 58, 17, 22], cevap: {}, acik: true },
      kanal: { t: 1, soru: 'Etkinlikleri nereden duyuyorsun?', secenek: ['Instagram', 'Arkadaşımdan', 'Okuldan', 'Afişten'], taban: [63, 48, 14, 9], cevap: { ben: 1 }, acik: false, sonuc: 'Afişleri azalttık. Her duyuru artık Instagram ve WhatsApp için hazır metinle çıkıyor.' }
    },
    ilan: {
      burs: { tur: 'Burs', ad: 'Eğitim desteği bursu', kurum: 'Örnek Eğitim Vakfı', yer: 'Çevrimiçi başvuru', son: g(2027, 1, 8), yas: 17, karsilik: 'Dokuz ay, aylık destek', metin: 'Lise son sınıf ve üniversite öğrencileri için.', sart: ['Öğrenci olmak', 'Lüleburgaz’da yaşamak ya da okumak'], nasil: 'Formu doldur, öğrenci belgeni ekle. Sonuçlar iki hafta içinde açıklanır.', durum: 'yayin', kaydeden: {}, t: 1 },
      servis: { tur: 'İş', ad: 'Hafta sonu servis elemanı', kurum: 'Kuzine Kahve', yer: 'Çarşı', son: g(2027, 1, 12), yas: 18, karsilik: 'Saatlik ücret, yemek', metin: 'Cumartesi ve pazar, günde beş saat. Deneyim aranmıyor.', sart: ['18 yaşını doldurmuş olmak', 'Hafta sonu gelebilmek'], nasil: 'Hafta içi 14.00 ile 17.00 arası dükkâna uğra.', durum: 'yayin', kaydeden: {}, t: 2 },
      kod: { tur: 'Kurs', ad: 'Kodlamaya giriş', kurum: 'Örnek Teknoloji A.Ş.', yer: 'Atölye Salonu', son: g(2027, 1, 20), yas: 14, karsilik: 'Ücretsiz, bilgisayar hazır', metin: 'Dört cumartesi, on ikişer kişilik gruplar. Sonunda küçük bir uygulaman oluyor.', sart: ['Dört haftaya da katılabilmek'], nasil: 'Uygulamadan adını bırak, ekip seni arasın.', durum: 'yayin', kaydeden: {}, t: 3 },
      staj: { tur: 'Staj', ad: 'Baskı atölyesinde staj', kurum: 'Tezgâh Baskı', yer: 'Sanayi', son: g(2027, 1, 22), yas: 16, karsilik: 'Yol ve yemek', metin: 'Tasarımdan baskıya bütün süreci gör. Haftada üç gün.', sart: ['Okulundan staj yazısı getirmek'], nasil: 'Okul yazını ve kısa bir tanıtımını atölyeye bırak.', durum: 'yayin', kaydeden: {}, t: 4 },
      ses: { tur: 'Kurs', ad: 'Canlı ses temelleri', kurum: 'Genç Burgaz', yer: 'Açık Sahne', son: g(2027, 1, 28), yas: 15, karsilik: 'Ücretsiz', metin: 'Mikrofon, mikser, sahne düzeni. Dersler gerçek bir etkinlik kurulumunda bitiyor.', sart: ['İki akşam gelebilmek'], nasil: 'Uygulamadan adını bırak.', durum: 'yayin', kaydeden: {}, t: 5 }
    },
    kulup: {
      prova: { ad: 'Prova Kulübü', metin: 'Enstrümanını getir, birlikte çalalım. Yeni başlayan da gelsin.', gun: 'Çarşamba 18.30', yer: 'Prova odası', renk: 1, durum: 'yayin', kisiler: uye(7, 3), bulusma: { t: g(2027, 1, 6), ne: 'Üç şarkılık set hazırlığı' }, gelen: { o0: 1, o1: 1, o4: 1 }, t: 1 },
      oyun: { ad: 'Kutu Oyunu Masası', metin: 'Oyunları biz getiriyoruz, kuralları masada öğreniyoruz.', gun: 'Cuma 17.30', yer: 'Atölye Salonu', renk: 6, durum: 'yayin', kisiler: uye(11, 6), bulusma: { t: g(2027, 1, 8), ne: 'Yeni gelenler gecesi' }, gelen: { o2: 1, o3: 1 }, t: 2 },
      yuru: { ad: 'Pazar Yürüyüşü', metin: 'Rahat tempo, bir saat. Sonunda çay.', gun: 'Pazar 09.30', yer: 'Kongre Meydanı', renk: 2, durum: 'yayin', kisiler: uye(9, 8), bulusma: { t: g(2027, 1, 10), ne: 'Köprüye kadar gidip dönüyoruz' }, gelen: { o0: 1 }, t: 3 },
      oyku: { ad: 'Kısa Öykü Kulübü', metin: 'Her hafta bir öykü, bir saat sohbet.', gun: 'Salı 19.00', yer: 'Kütüphane önü', renk: 5, durum: 'oneri', kisiler: uye(2, 2), t: 4 }
    },
    yer: {
      prova: { ad: 'Prova odası', tur: 'Oda', cizim: 'prova', metin: 'Davul seti, iki anfi. Altı kişi rahat sığar.', kural: 'Çıkarken kabloları topla, ışığı kapat.', saat: ['10.00', '13.00', '16.00', '19.00'], rez: { [`${gg(1)}_3`]: { kid: 'o1', ad: 'Emir K.', ne: 'Grup provası', durum: 'onay' }, [`${gg(2)}_2`]: { kid: 'o2', ad: 'Nehir B.', ne: 'Beste kaydı', durum: 'onay' }, [`${gg(3)}_3`]: { kid: 'o5', ad: 'Mira Ş.', ne: 'Dans çalışması', durum: 'bekliyor' } }, t: 1 },
      tezgah: { ad: 'Atölye tezgâhı', tur: 'Oda', cizim: 'tezgah', metin: 'Ahşap el aletleri, lehim istasyonu, büyük masa.', kural: 'Gözlük ve eldiven takmadan başlama.', saat: ['10.00', '13.00', '16.00'], rez: { [`${gg(1)}_1`]: { kid: 'o3', ad: 'Ozan M.', ne: 'Kuş yuvası', durum: 'onay' } }, t: 2 },
      ses: { ad: 'Taşınabilir ses sistemi', tur: 'Ekipman', cizim: 'ses', metin: 'İki hoparlör, küçük mikser, iki mikrofon.', kural: 'Teslim alırken ekipten kısa anlatım alman gerekiyor.', saat: ['Sabah', 'Öğleden sonra', 'Akşam'], rez: {}, t: 3 }
    },
    sorun: {
      asansor: { ad: 'Üst geçitte asansör yok', yer: 'Üst geçit', tur: 'Ulaşım', kaynak: 'rapor', oy: 34, goren: {}, durum: 'iletildi', bakildi: true, adim: [{ t: g(2026, 12, 11), metin: 'Bildirimler tek başlıkta toplandı.' }, { t: g(2026, 12, 18), metin: 'İlgili birime yazılı iletildi, yanıt bekleniyor.' }], t: 1 },
      kaldirim: { ad: 'Kaldırıma park eden araçlar', yer: 'Çarşı', tur: 'Ulaşım', kaynak: 'rapor', oy: 27, goren: {}, durum: 'bakildi', bakildi: true, adim: [{ t: g(2026, 12, 20), metin: 'Ekip yerinde baktı, saat saat not alıyor.' }], t: 2 },
      bank: { ornek: true, ad: 'Kırık bank', yer: 'Park girişi', tur: 'Mekân', oy: 9, goren: {}, durum: 'cozuldu', bakildi: true, adim: [{ t: g(2026, 12, 8), metin: 'Bank onarıldı. Bildiren herkese teşekkürler.' }], t: 3 }
    },
    durak: {
      kulliye: { ad: 'Sokullu Külliyesi', kod: 'DR-1561', metin: 'Mimar Sinan’ın tasarladığı 16. yüzyıl külliyesi. Yolcular için yapılmış bir konaklama durağıydı.', soru: 'Avluda durup kubbeye bak.', damga: {}, t: 1 },
      kopru: { ad: 'Sokullu Köprüsü', kod: 'DR-1569', metin: 'Lüleburgaz Deresi üzerindeki taş köprü, 1569-1570 yıllarında Sokullu Mehmet Paşa adına yapıldı.', soru: 'Kemerleri say.', damga: {}, t: 2 },
      zindan: { ad: 'Zindan Baba', kod: 'DR-1400', metin: 'Halkın türbe olarak bildiği bu kule, Osmanlı öncesinden kalan bir burcun parçası.', soru: 'Taş dizilerindeki farkı bul.', damga: {}, t: 3 },
      gar: { ad: 'Lüleburgaz Garı', kod: 'DR-1870', metin: 'Yolculukların başladığı yer.', soru: 'Sıradaki tren nereye gidiyor?', damga: {}, t: 4 },
      meydan: { ad: 'Kongre Meydanı', kod: 'DR-1920', metin: 'Şehrin buluşma noktası.', soru: 'Meydanda ilk kez biriyle tanış.', damga: {}, t: 5 },
      park: { ad: 'Gençlik Parkı', kod: 'DR-2026', metin: 'Fikir bankasındaki Wi-Fi fikrinin konusu olan park.', soru: 'Burada neyi değiştirirdin? Fikrini yaz.', damga: {}, t: 6 }
    },
    gun: { kurul: { ad: 'Gençlik Meclisi genel kurulu', t: '2026-12-27', son: null, tur: 'kent', not: '12.00 ile 17.00 arası, LYSA B9 Atölyesi', her: false } },
    /* Lüleburgaz Kent Konseyi Gençlik Meclisi'nin gerçek işleri. Bilgiler kendi gönderilerinden; bağlantısı her kayıtta.
       boy: işin büyüklüğü (1-3). gunsuz: kesin gün bilinmiyor, yalnızca ay yazılır. */
    is: {
      yuz: { ad: 'Cumhuriyetin 100. yılı', sonuc: '100. yıla gençlerden söz', tarih: '2023-10-28', cizim: 'is_yuz', boy: 1, metin: 'Gençlik Meclisi üyeleri Atatürk’e seslendikleri bir video hazırladı.', kaynak: IG('kentkonseyigenclikmeclisi/reel/Cy8kyK4NWXQ'), t: 1 },
      ses1: { ad: 'Sesim Olur Musun?', sonuc: '3 tona yakın mama barınağa gitti', tarih: '2024-12-22', yer: 'LYSA Cahit Irgat Salonu', cizim: 'is_mama', boy: 3, olcu: { n: 3000, birim: 'mama' }, metin: 'Koro, Metamorfoz ve güzel sanatlar lisesi öğrencileri sokak hayvanları için aynı gecede buluştu.', once: 'Kışa giren barınak ve sokaktaki hayvanlar.', sonra: 'Bir dayanışma gecesinden çıkan 3 tona yakın mama.', kaynak: IG('kentkonseyigenclikmeclisi/p/DE5LcJDtZuW'), t: 2 },
      kamp: { ad: '4. Yıldız Gençler Kış Kampı', sonuc: 'Yılın planı kampta çıktı', tarih: '2025-01-31', yer: 'Kocaeli', cizim: 'is_kamp', boy: 1, metin: 'Üç gün süren kampta hem doğadaydık hem 2025’in işlerini planladık.', kaynak: IG('kentkonseyigenclikmeclisi/reel/DFk5KuLtk6U'), t: 3 },
      nisan: { ad: '23 Nisan', sonuc: 'Çocuk Bayramı’nda gençler sahadaydı', tarih: '2025-04-23', yer: 'Lüleburgaz', cizim: 'is_nisan', boy: 2, metin: 'Meclis üyeleri bayramı çocuklarla birlikte kutladı.', kaynak: IG('kentkonseyigenclikmeclisi/p/DI1q3NbtPOH'), t: 4 },
      mesale: { ad: 'Bağımsızlık yürüyüşü', sonuc: '100 meşaleyle yürüdük', tarih: '2025-05-18', yer: 'Kongre Meydanı’ndan LYFA’ya', cizim: 'is_mesale', boy: 3, metin: 'Yürüyüşün sonunda ateş birlikte yakıldı, nöbet türkülerle sabaha kadar sürdü.', kaynak: IG('kentkonseyigenclikmeclisi/p/DJ4OQkJtG-a'), t: 5 },
      vals: { ad: 'Vals gösterisi', sonuc: 'Gençlik Haftası’nda vals sahnesi', tarih: '2025-05-18', yer: 'LYFA', cizim: 'is_vals', boy: 2, metin: 'Bağımsızlık ateşinin ardından meclisin vals ekibi sahneye çıktı.', kaynak: { ad: 'Lüleburgaz Belediyesi, 20 Mayıs 2025', url: 'https://www.luleburgaz.bel.tr/haberler/luleburgaz-bagimsizlik-atesiyle-aydinlandi' }, t: 6 },
      konser: { ad: 'Metamorfoz konseri', sonuc: 'Meclisin kendi grubu sahnede', tarih: '2025-08-12', yer: 'LYFA', afis: 'mic', boy: 2, metin: 'Gençlik Meclisi’nin müzik grubu Metamorfoz, LYFA’da çaldı.', kaynak: IG('metamorfozmusic/p/DNVB_YDCHFJ'), t: 7 },
      lider: { ad: 'Yarının Liderlerini Arıyor', sonuc: 'Üyeler liderlik eğitimi aldı', tarih: '2025-11-07', gunsuz: true, yer: 'LYKA', cizim: 'is_lider', boy: 1, metin: 'Lüleburgaz Rotary Kulübü’nün programında liderlik ve iletişim çalıştık.', kaynak: IG('kentkonseyigenclikmeclisi/p/DQwCjrsiH3N'), t: 8 },
      ses2: { ad: 'Sesim Olur Musun? 2', sonuc: 'Bir gecede yaklaşık 5 ton mama', tarih: '2026-02-08', yer: 'LYSA Cahit Irgat Salonu', cizim: 'is_mama', boy: 3, olcu: { n: 5000, birim: 'mama' }, metin: 'Gençlerin çizdiği tablolar mama karşılığı sahiplendirildi. Sahnede vals ve Metamorfoz, yanında canlı resim vardı.', once: 'İlk gecede 3 tona yakın mama toplanmıştı.', sonra: 'İkinci gecede bu sayı yaklaşık 5 tona çıktı.', kaynak: IG('kentkonseyigenclikmeclisi/p/DUjAdWhCEy6'), t: 9 },
      patiler: { ad: 'Mor Patiler teslimatı', sonuc: '1.000 kg mama derneğe ulaştı', tarih: '2026-11-03', yer: 'Lüleburgaz', cizim: 'is_teslim', boy: 2, metin: 'İkinci dayanışma gecesinde toplanan mamanın bir bölümü Mor Patiler Derneği’ne teslim edildi.', kaynak: IG('kentkonseyigenclikmeclisi/reel/DfR49z6Ikdh'), t: 10 },
      cop: { ad: 'COP31 Gençlik Günü', sonuc: 'Lüleburgaz’ın gençleri COP31’deydi', tarih: '2026-11-14', yer: 'Antalya', cizim: 'is_cop', boy: 2, metin: 'Diğer gençlik örgütleriyle buluşup iklim için ortak fikirleri konuştuk.', kaynak: IG('kentkonseyigenclikmeclisi/reel/DfwZDi7osgP'), t: 11 }
    },
    usta: {
      ses: { ad: 'Tolga B.', is: 'Ses ve ışık teknisyeni', ikon: 'lamba', yer: 'Açık Sahne', gun: 'Etkinlik günleri, 14.00 ile 18.00', yas: 15, renk: 1, metin: 'Boş sahneden gösteriye kadar bir kurulumu baştan sona izle.', gorur: ['Kablo ve mikrofon düzeni', 'Mikserde ses ayarı', 'Işık sahnesi hazırlama'], durum: 'yayin', cirak: { o3: { ad: 'Ozan M.', durum: 'bitti', tarih: g(2026, 12, 19), ogrendi: 'Kabloyu fişe takmadan önce iki ucunu da etiketlemek.', ogrOnay: true } }, t: 1 },
      asci: { ad: 'Nermin A.', is: 'Aşçı', ikon: 'tava', yer: 'Çarşı', gun: 'Hafta içi, 13.00 ile 16.00', yas: 15, renk: 6, metin: 'Öğle yoğunluğu bitince mutfak sana kalıyor. Bir tabağı birlikte çıkarıyoruz.', gorur: ['Mutfakta sıra ve temizlik', 'Bir yemeği sıfırdan kurmak', 'Maliyet hesabı'], durum: 'yayin', cirak: {}, t: 2 },
      marangoz: { ad: 'Halil D.', is: 'Marangoz', ikon: 'cekic', yer: 'Sanayi', gun: 'Cumartesi, 10.00 ile 13.00', yas: 16, renk: 2, metin: 'Tahtayı seçmekten son zımparaya kadar bir taburenin hikâyesi.', gorur: ['Ağaç tanıma', 'Ölçü ve çizim', 'El aletiyle birleştirme'], durum: 'yayin', cirak: { o6: { ad: 'Selin A.', durum: 'bekliyor', neden: 'Kendi masamı yapmak istiyorum.', kucuk: true, t: 1 } }, t: 3 },
      yazilim: { ad: 'Ece T.', is: 'Yazılımcı', ikon: 'kodla', yer: 'Uzaktan ya da Atölye Salonu', gun: 'Çarşamba, 17.00 ile 19.00', yas: 14, renk: 5, metin: 'Bir hatayı birlikte buluyoruz, düzeltmeyi sen yazıyorsun.', gorur: ['Bir projenin içi nasıl görünür', 'Hata ayıklama', 'Bu işe nasıl başlanır'], durum: 'yayin', cirak: {}, t: 4 }
    },
    /* İşletmeler kurgudur; gerçek bir anlaşma yoktur */
    ortak: {
      kuzine: { ad: 'Kuzine Kahve', tur: 'Kafe', yer: 'Çarşı', renk: 1, asama: 'anlasma', turu: 'Ürün', katki: 'Ayda 20 içecek ve sürekli indirim', indirimSay: 41 },
      sayfa: { ad: 'Sayfa Arası Kitabevi', tur: 'Kitap ve kırtasiye', yer: 'Çarşı', renk: 2, asama: 'anlasma', turu: 'İndirim', katki: 'Sürekli indirim, çekiliş hediyeleri', indirimSay: 18 },
      teker: { ad: 'Çift Teker Bisiklet', tur: 'Spor', yer: 'İstasyon yolu', renk: 6, asama: 'anlasma', turu: 'Hizmet', katki: 'Ücretsiz bakım günü ve indirim', indirimSay: 7 },
      perde: { ad: 'Perde Önü Sinema', tur: 'Eğlence', yer: 'Merkez', renk: 5, asama: 'anlasma', turu: 'Ürün', katki: 'Ayda 10 bilet', indirimSay: 12 },
      tezgah: { ad: 'Tezgâh Baskı', tur: 'Hizmet', yer: 'Sanayi', renk: 1, asama: 'anlasma', turu: 'Hizmet', katki: 'Tişört baskısı ve bir günlük iş deneyimi', indirimSay: 0 },
      firin: { ad: 'Köşebaşı Fırın', tur: 'Yeme içme', yer: 'Kocasinan', renk: 2, asama: 'gorusme', turu: 'Ürün', katki: 'Fidan Dikim Günü için 50 poğaça', not_: 'Pazartesi sabah uğranacak' },
      teknoloji: { ad: 'Örnek Teknoloji A.Ş.', tur: 'Kurumsal marka', yer: 'İstanbul', renk: 5, asama: 'gorusme', turu: 'Mekân', katki: 'Kodlama atölyesi için 10 bilgisayar', not_: 'Sunum istendi' },
      cadir: { ad: 'Yamaç Kamp Malzemeleri', tur: 'Spor', yer: 'Merkez', renk: 6, asama: 'aday', turu: 'Ürün', katki: 'Doğa yürüyüşü için çadır ödünç vermek istiyoruz', basvuru: true, iletisim: 'yamac@ornek.com' }
    },
    firsat: {
      ikahve: { tip: 'indirim', ortak: 'kuzine', ad: 'Bütün içeceklerde %20', kosul: 'Hafta içi, 18.00’e kadar', t: 1 },
      ikitap: { tip: 'indirim', ortak: 'sayfa', ad: 'Kitapta %15', kosul: 'Sınav kitapları dahil', t: 2 },
      ibakim: { tip: 'indirim', ortak: 'teker', ad: 'Bisiklet bakımında %25', kosul: 'Parça hariç', t: 3 },
      isinema: { tip: 'indirim', ortak: 'perde', ad: 'Bilet yarı fiyatına', kosul: 'Salı ve çarşamba', t: 4 },
      kahve: { tip: 'hediye', ortak: 'kuzine', ad: 'Bir kahve', gorsel: 'kahve', puan: 80, stok: 20, metin: 'Dilediğin sıcak içecek, bizden.', alan: { o1: { kod: 'HD-3108', puan: 80, ad: 'Emir K.', kullanildi: 1 }, o2: { kod: 'HD-3155', puan: 80, ad: 'Nehir B.' } }, t: 5 },
      sinema: { tip: 'hediye', ortak: 'perde', ad: 'Sinema bileti', gorsel: 'sinema', puan: 180, stok: 10, metin: 'Haftanın her günü, istediğin film.', alan: { o3: { kod: 'HD-5512', puan: 180, ad: 'Ozan M.', kullanildi: 1 } }, t: 6 },
      sahne: { tip: 'hediye', ad: 'Sahne arkası turu', gorsel: 'ses', puan: 220, stok: 6, metin: 'Açık Mikrofon Gecesi’nde ses ve ışık masasının başına geç, ekiple kurulumu gör.', alan: {}, t: 7 },
      tisort: { tip: 'hediye', ortak: 'tezgah', ad: 'Genç Burgaz tişörtü', gorsel: 'tisort', puan: 300, stok: 12, metin: 'Bedenini kasada seç.', alan: {}, t: 8 },
      is: { tip: 'hediye', ortak: 'tezgah', ad: 'Bir gün iş başında', gorsel: 'is', puan: 400, stok: 2, metin: 'Bir gün baskı atölyesinde çalışanlara eşlik et, mesleği içeriden gör.', alan: {}, t: 9 }
    },
    cekilis: {
      kulaklik: { tip: 'salon', ortak: 'perde', etk: 'mic', ad: 'Kulaklık', gorsel: 'kulaklik', adet: 2, durum: 'acik', kazanan: [], t: 2 },
      satranc: { tip: 'salon', ortak: 'sayfa', etk: 'satranc', ad: 'Ahşap satranç takımı', gorsel: 'satranc', adet: 1, durum: 'bitti', kisi: 24, kazanan: [{ kid: 'o4', ad: 'Ada G.' }], t: 1 },
      kamp: { tip: 'izinli', ortak: 'teknoloji', ad: 'Yaz kampı bileti', gorsel: 'fidan', adet: 3, durum: 'taslak', izin: '', bitis: g(2027, 2, 20), katilan: {}, kazanan: [], t: 3 }
    },
    ayar: {
      hesap: { instagram: { url: 'https://www.instagram.com/kentkonseyigenclikmeclisi', yazi: '@kentkonseyigenclikmeclisi' } },
      puan: { etkinlik: 50, saat: 30, fikir: 20, gundem: 60, hayat: 150, oylama: 15, degerlendirme: 10, gorus: 5, nabiz: 5 },
      hedef: { ad: 'Şubatta ücretsiz film gecesi', ortak: 'perde', hedef: 2500, bitis: g(2027, 1, 31) },
      genel: { esik: 100, yanitGun: 30 },
      oylama: { ad: 'Kış oylaması', acik: true, bitis: g(2027, 1, 17), enAz: 3, aday: ['kutup', 'wifi', 'isik', 'bisiklet', 'atolye'], taban: { kutup: 88, wifi: 71, isik: 79, bisiklet: 46, atolye: 52 }, kisi: 118, oylar: {} }
    }
  };
}
