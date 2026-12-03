# Hedge Takip

Prop firma hesaplarını hedge için eşleştiren takip paneli. Kurulum gerektirmeyen statik site (HTML + JS).

- **Güvenli hedge tutarı:** kalan max kayıp, günlük limit, floating limit ve tutarlılık tavanının en küçüğü
- Birbirine en yakın hesaplar aynı renkte çift olarak önerilir (aynı firma varsayılan olarak eşleşmez)
- Günlük limiti dolan, tutarlılık tavanına gelen veya pasif hesaplar soluk görünür: o gün işlem alma
- **Günü kapat:** gün başı bakiyeleri günceller, en iyi günü takip eder, geçmişe yazar
- Firma kuralları düzenlenebilir

## Veriler
Veriler sadece kullanıcının kendi tarayıcısında tutulur; linki açan herkes kendi hesaplarını görür.
**Excel'e kaydet** ile `.xlsx` yedek indirilir (Hesaplar, Firmalar, Geçmiş, Ayarlar sayfaları), Google Drive'a konabilir.
**Excel'den yükle** ile başka cihazda/tarayıcıda devam edilir. Excel'de düzenleyip geri yüklemek de mümkün.

## Yayın
Vercel: repo'yu import et, Framework Preset = Other, build komutu yok.
