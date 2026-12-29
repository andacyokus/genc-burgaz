# Genç Burgaz V2.0: durum raporu (29 Aralık 2026)

## Teknik altyapı
Çerçevesiz JavaScript, derleme adımı yok. Veri Firebase Realtime Database'de, yetki `sunucu/kurallar.json` içinde.
V2 bu altyapıyı korur: veritabanı, kurallar, veri modeli, sayfa adresleri ve giriş akışı değişmedi.

## Var olan ve korunan özellikler
| Alan | Durum |
|---|---|
| Etkinlik: takvim, tür, kontenjan, bilet, yedek liste, veli onayı, geçmiş, puanlama, yorum | Çalışıyor |
| Fikir: yazma, destek, gündem, yanıt, durum adımları, ekip, görüş, oylama | Çalışıyor |
| Topluluk: kulüpler, buluşma, gönüllü görevleri, canlı ekran, Biz yaptık | Çalışıyor |
| Puan: seviye, hediye, kupon, indirim, çekiliş, genç kart, pasaport | Çalışıyor |
| Pano, usta-çırak, yer ayırma, sorun bildirme, yardım hatları | Çalışıyor |
| Yönetim paneli (`panel.html`) | Çalışıyor, uygulamadan ayrı |

## V2'de değişenler
- Renk, yazı ve yüzey sistemi: `css/tasarim.css`
- Açık, koyu ve otomatik tema; ilk sürümün dört teması ayarlarda "Klasik" altında
- Menü: Ana Sayfa, Keşfet, Üret, Topluluk, Profil; geniş ekranda kısayollu yan menü
- Yeni Ana Sayfa, Keşfet (aramalı), Üret, Topluluk: `js/ana.js`
- Yazı tipleri uygulamanın içinden yükleniyor; Google Fonts'a istek gitmiyor
- Daha çok kartta "Örnek" etiketi (fikir grafiği, kulüp, ilan)

## Olmayanlar: veritabanı veya kural değişikliği ister
| Modül | Gereken |
|---|---|
| Moderatör ve komisyon sorumlusu rolleri | Şu an tek rol var (`yonetici`). Yeni rol düğümü ve kural değişikliği |
| Komisyonlar | Yeni kayıt türü |
| Proje görev dağılımı, takvimi, dosya paylaşımı | Yeni kayıt türü; dosya için depolama hizmeti |
| Akademi: ders içeriği, ilerleme, sertifika | Yeni kayıt türü |
| Rozetler ve görevler | Puan defterinden türetilebilir, veritabanı değişmeyebilir |
| Gençlik haritası | Konum verisi ve harita kaynağı |
| Toplantı ve karar arşivi, bütçe | Yeni kayıt türü ve görünürlük kararı |
| AI gençlik rehberi | Ücretli bir servis ve ara sunucu |

## Test
`arac/dene.py`: 5 ekran ölçüsü ve tema birleşiminde 75'er sayfa, 12 panel ekranı, temel akışlar.
Test örnek veriyle yapıldı. Gerçek Firebase hesabıyla giriş ve kayıt V2'de henüz denenmedi.
