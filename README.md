<div align="center">

# Hedge Takip

**Prop firm account pairing dashboard for hedging** · Prop firma hesaplarını hedge için eşleştiren takip paneli

[Live demo / Canlı](https://hedge-takip.vercel.app) · [English](#english) · [Türkçe](#türkçe)

</div>

---

## English

### About
Hedge Takip is a zero-install static web app (HTML + JavaScript) that helps you pair prop firm accounts for hedging and track them day by day.

### Features
- **Safe hedge amount:** the smallest of remaining max loss, daily limit, floating limit and the consistency cap.
- **Pair suggestions:** the closest accounts are suggested as a colour-coded pair (accounts from the same firm are not paired by default).
- **Visual warnings:** accounts that hit their daily limit, reach the consistency cap or are inactive are dimmed, meaning no trade that day.
- **Close the day:** updates start-of-day balances, tracks the best day and writes to history.
- **Editable firm rules.**

### Data
- Data is stored only in the user's own browser; everyone who opens the link sees only their own accounts.
- **Save to Excel** downloads an `.xlsx` backup (Accounts, Firms, History, Settings sheets) that can be kept in Google Drive.
- **Load from Excel** continues on another device or browser; you can also edit the file in Excel and load it back.

### Tech stack
Plain HTML, CSS and JavaScript (`index.html`, `app.js`). No build step.

### Run locally
Open `index.html` in a browser, or serve the folder with any static server.

### Deploy
Vercel: import the repository, Framework Preset = **Other**, no build command.

---

## Türkçe

### Hakkında
Hedge Takip, prop firma hesaplarını hedge için eşleştiren ve gün gün takip eden, kurulum gerektirmeyen statik bir web uygulamasıdır (HTML + JS).

### Özellikler
- **Güvenli hedge tutarı:** kalan max kayıp, günlük limit, floating limit ve tutarlılık tavanının en küçüğü.
- **Eşleştirme önerisi:** birbirine en yakın hesaplar aynı renkte çift olarak önerilir (aynı firma varsayılan olarak eşleşmez).
- **Görsel uyarı:** günlük limiti dolan, tutarlılık tavanına gelen veya pasif hesaplar soluk görünür: o gün işlem alma.
- **Günü kapat:** gün başı bakiyeleri günceller, en iyi günü takip eder, geçmişe yazar.
- **Düzenlenebilir firma kuralları.**

### Veriler
- Veriler sadece kullanıcının kendi tarayıcısında tutulur; linki açan herkes kendi hesaplarını görür.
- **Excel'e kaydet** ile `.xlsx` yedek indirilir (Hesaplar, Firmalar, Geçmiş, Ayarlar sayfaları), Google Drive'a konabilir.
- **Excel'den yükle** ile başka cihazda veya tarayıcıda devam edilir. Excel'de düzenleyip geri yüklemek de mümkün.

### Teknoloji
Saf HTML, CSS ve JavaScript (`index.html`, `app.js`). Derleme adımı yok.

### Yerelde çalıştırma
`index.html` dosyasını tarayıcıda açın ya da klasörü herhangi bir statik sunucuyla yayınlayın.

### Yayın
Vercel: repoyu import et, Framework Preset = **Other**, build komutu yok.
