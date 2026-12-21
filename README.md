# Şekil-Çiz — Demo

**20 Aralık 2026 · 1.1.2-demo**. Görünür ve odaktaki turda kare döngüsü açık kalır. Yeni nokta veya durum değişikliği gelmediğinde yüzey tekrar boyanmaz. Büyük kayıtlar bölümler halinde hazırlanıp tek istekte gönderilir. Örnekleme yöntemi, SQLite şeması ve 80 tur / 10 tur eşiği korunur. [12× ölçümleri ve kalan sınırlar](./TEST_RAPORU.md) ilk bölümdedir.

Bu demo, oyun seçimi aşamasında oyunları gerçek zamanlı deneyerek profillendirmeye uygunluklarını değerlendirmek içindir. 3 Kasım 2026'daki demo geliştirmesi bu kopyada yürütüldü; o çalışmada orijinal `../sekil-ciz/` düzenlenmedi. Bu, orijinalin gelecekte geliştirilmesine yönelik kalıcı bir yasak değildir.

Kullanıcı, ekranın ortasında sabit merkezli ve her oyunda belirli bir aralıktan rastgele seçilen yarıçaplı bir çemberin soluk taslağı üzerinden çember çizer. Hedef taslak kodla yeniden oluşturulacak; paylaşılan referans görseli uygulama varlığı olarak kullanılmayacak.

**Bu sürüm veri toplar.** Katılım onayından sonra zaman damgalı fare olayları, erişilebilen birleştirilmiş ara örnekler ve yardımcı 20 Hz durum kaydı alınır. Gerçek yarıçap/geometri, basma/bırakma, oyun işlemleri, silinmiş çizim geçmişi ve kesintiler korunur. İlk 10 tur tamamlanana kadar veriler yalnız RAM’de tutulur; eşik sağlanınca kayıt yalnız bu klasörün SQLite deposuna yapılır; internet/yayımlama, model ve simülatör yoktur.

## Başlatma, kapatma ve JSON aktarımı

Node.js **24+** ve yerleşik `node:sqlite` gerekir. Oynamak için paket kurulumu veya derleme gerekmez.

| Windows dosyası | İşlem |
| --- | --- |
| **BASLAT.cmd** | Yerel sunucuyu başlatır; ardından **http://127.0.0.1:4176** adresini açın |
| **JSON_AKTAR.cmd** | `veri_tabani.sqlite` dosyasını değiştirmeden `veri_tabani_export.json` üretir |
| **KAPAT.cmd** | Uygulama ve klasör kimliğini kontrol ederek yalnız bu sunucuyu kapatır |

Bu klasördeki terminal karşılıkları:

```powershell
node server.cjs
node json-aktar.cjs
node kapat.cjs
```

Proje kökünden başlatma: `node "oyunlar/sekil-ciz - demo/server.cjs"`. Sunucu yalnız `127.0.0.1` üzerinde dinler. Ctrl+C ile de kapatılabilir. Doğrudan `index.html` açılışı kayıt başlatmaz ve yerel sunucuyu tarif eder. Diğer oyunların genel statik önizleme sunucusu bu oyunun kayıt API'si yerine geçmez.

İsteğe bağlı ortam değişkenleri: `PORT`, `SEKIL_CIZ_DATA_FILE` (ayrı veri dosyası), `SEKIL_CIZ_EXPORT_FILE` (JSON çıktısı). Başlatma/kapatmada aynı portu kullanın. Varsayılan çıktılar bu klasördedir. `.cmd` dosyaları UTF-8/CRLF tutulur.

## İlk sürümün oynanışı ve uygulama varsayımları

- Masaüstü/fare; en az **640 × 540 CSS px**. Daha dar görünümde açıklama gösterilir, yeni oyun başlatılmaz.
- Merkez tarayıcının görünen içerik alanının tam ortasıdır. Her yeni oyunda **80–180 CSS px** aralığından, iki sınır dahil eşit olasılıklı tam sayı yarıçap seçilir. Aynı yarıçap art arda gelebilir. Kontur **%18 opak**, **3 CSS px** kalınlıktadır; referans PNG kullanılmaz.
- Sol fare tuşuna basılı tutarak çizilir; başlangıç ve yön serbesttir. Bırakıp yeniden basmak ayrı çizgi parçası oluşturur. Kontroller üzerindeki tıklamalar çizim yapmaz.
- **Temizle** yalnız görünen izi siler; önceki girdiler kalıcı kayda gidecek geçmişte durur. **Tamamla** çizgi varken ve etkin basma sona ermişken oyunu bitirir. Otomatik şekil düzeltme, kapanma, yumuşatma veya geometrik geçme eşiği yoktur.
- Odak/sekme/işaretçi kesintisi ve Escape etkin çizgiyi kapatır. Geri dönüşte yeni basma gerekir; kesinti üzerinden hayalî çizgi eklenmez.
- Pencere ölçüsü/piksel ölçeği değişirse yarım tur kaydedilmez ve sayılmaz. Yeni ölçülerle **Sonraki şekil** aynı tur numarasını açar; önceki tamamlanmış RAM turları korunur.

Bu sayısal değerler ve kontroller, kullanıcının kodlama talebi üzerine seçilen değiştirilebilir **uygulama varsayımlarıdır**; tek tek onaylanmış deney protokolü değildir.

## Oturum ve kayıt davranışı

- Kullanıcı başına **80 tamamlanmış tur** vardır. Ekran **1/80–80/80**, dosyada kullanıcı/oyun indeksleri **0** ile başlar. **İlk 10 tur tamamlanmadan hiçbir oturum/oyun verisi diske yazılmaz.** İlk 9 tur RAM’de bekler; 10. turda ilk 10 tek SQL işlemiyle birlikte, 11–80 her tur bitiminde ayrı kaydedilir. Yeni veritabanı ilk onlu grup başarıyla hazırlandıktan sonra atomik adlandırmayla görünür olur. Eşik ve 80 sınırı sunucuda da denetlenir.
- Katılım onayı yeni kullanıcı oturumu başlatır. Yenileme/yeniden açma yeniden onay ve yeni kullanıcıdır; önceki kullanıcıya devam edilmez. Kalıcı kullanıcı indeksi ilk kayıt sırasında atanır.
- **Oturumu bitir**, yarım turu kaydetmeden onay ekranına döner. 10 tamamlanmış tura ulaşılmadıysa RAM’deki oturum silinir ve kullanıcı indeksi tüketilmez. Eşik sonrası kaydedilmiş turlar korunur. Kesintili/yarım tur sayılmaz ve kalıcı kayda girmez. **80. turdan sonra teşekkür ve Sonraki kullanıcıya geç** görünür; yeni onay yeni kullanıcıyla 1/80’den başlar.
- Tur bitince örnekleme durur. İlk 9 tur RAM’de beklerken sonraki tur açılabilir; 10. turdan itibaren SQLite onayı gelmeden sonraki tur veya kullanıcı açılamaz. Sonraki oyuna geçme beklemesi biten oyuna eklenmez.
- Yazma hatasında oyun RAM'de bekler; **Kaydı yeniden dene** aynı veriyi yollar ve kayıt çoğalmaz. **Bekleyen oyunları JSON indir** ilk kayıtta 10 oyunun tamamını, sonraki kayıtlarda bekleyen tek turu kurtarır. Sunucu yeniden başlatılırsa eski oturum belirteci geçersizdir; bekleyen oyun JSON olarak kurtarılıp yeni oturum açılmalıdır. Bu kurtarma dosyasının otomatik içe aktarımı yoktur.
- Aktif/bekleyen kayıt varken çıkış uyarısı istenir. Zorla kapanma/çökme öncesi gönderilmemiş RAM verisinin korunması garanti edilmez; oyun ortasında diske akış yapılmaz.

## Mimari ve veri biçimi

| Dosya | Görev |
| --- | --- |
| `config.js`, `engine.js` | Değiştirilebilir sabitler; DOM'dan bağımsız hedef ve çizgi motoru |
| `recorder.js` | Çizimden bağımsız olay/durum kaydı; gerçek zamanlar ve işlem sırası |
| `game.js`, `index.html`, `style.css` | Canvas arayüzü, onay, yaşam döngüsü ve kayıt/yeniden deneme |
| `validation.cjs` | Ham kaydın sıra/zaman denetimi ve kayıttan son çizgi özetinin bağımsız kontrolü |
| `store.cjs`, `server.cjs` | Yerel API, işlem içinde SQLite yazımı, tekrar gönderim koruması |
| `json-aktar.cjs`, `kapat.cjs` | Salt okunur anlık JSON aktarımı ve doğrulanmış sunucu kapatma |

SQLite şema sürümü **1**, uygulama kimliği **0x53435a31**. Tablolar: `kullanicilar`, `oturumlar`, `oyunlar`, `olaylar`, `durum_ornekleri`. Olay/durum örnekleri ayrı sayısal satırlardır. Yarıçap, merkez ve süre oyun sütunlarında; sürümlü çizim/ölçek metaverisi küçük JSON alanındadır. Olayların tamamı bir JSON hücresine gömülmez. `seq` iki örnek tablosu arasında ortak işleme sırasıdır; `sample_index` durum tablosunda 1'den başlar.

JSON çıktısı `users`, `sessions`, `games` içerir. Her oyunda `meta`, `events`, `samples`, `quality`, `final_state`, bitiş durumu ve süre bulunur. Zamanlar kesirli milisaniye, konumlar CSS pikseldir. `sample_t_ms` hareket zamanı, `received_t_ms` paket geliş zamanı, `applied_t_ms` uygulama zamanıdır. Durum kayıtları son gözlenen işaretçi olayına referans verir; bilinmeyen konum/basılılık `null` kalır. Hız gerçek konum/zaman farklarından sonradan hesaplanır.

## Kontroller ve belgeler

```powershell
node --test "oyunlar/sekil-ciz - demo/tests/core.test.cjs"
node "oyunlar/sekil-ciz - demo/tests/browser.test.cjs"
node "oyunlar/sekil-ciz - demo/tests/edgecases.test.cjs"
node "oyunlar/sekil-ciz - demo/tests/cmd.test.cjs"
```

Komutlar proje kökündendir. Tarayıcı testleri için Playwright gerekir; mevcut **1.62.1** paketi kullanıldı, yeni bağımlılık kurulmadı. Bu bilgisayardaki test ortamı:

```powershell
$env:NODE_PATH='C:\Users\PC\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
$env:PLAYWRIGHT_BROWSERS_PATH='C:\codex\tübitak proje\oyunlar\.browser-cache'
```

`BROWSERS=chrome,edge,firefox,webkit` ile motorlar seçilir. Testler kendi yerel sunucusunu ve OS geçici veri klasörünü kullanır; oyun klasörüne sentetik veritabanı yazmaz.

- [Oyun tasarımı](./OYUN_TASARIMI.md): kesin gereksinimler, önerilen ekran/kurallar ve açık kararlar.
- [Veri toplama tasarımı](./VERI_TOPLAMA_TASARIMI.md): kabul edilen yöntem, doğruluk sınırı ve uygulanan alan sözleşmesi.
- [Yol haritası](./YOL_HARITASI.md): uygulama sırası ve ileride yapılacak doğrulamalar.
- [Test raporu](./TEST_RAPORU.md): gerçekleşen kontroller ve sınırlılıklar.
- [Legacy scan](./LEGACY_SCAN.md): 14 Kasım 2026 gerçek Modern Web Guidance taraması, açık demo kapsamı ve küçük erişilebilirlik düzeltmesi; 17 çekirdek, 34 tarayıcı ve dört motor etiket/Space kontrolü geçti. Yeni denetim çıktıları geçmiş artefaktları koruyarak `../../modern-web-audit/2026-11-14/sekil-ciz-demo/` altında tutulur.

Proje kökündeki [PROJE_BAGLAMI.md](../../PROJE_BAGLAMI.md) bu demo klasörüne başvurur. Kopyayla gelen mevcut `veri_tabani.sqlite` korunur; eski kayıtlar silinmez veya yeni demo ölçümü sayılmaz. Yeni kullanıcı indeksleri depodaki son indeksten devam eder. Düğümleri Aç'ın mevcut oyunları ve veri dosyaları bu çalışmada değiştirilmedi. Yeni oyunun araştırmadaki yeri ve deney protokolü henüz kesinleşmedi.

Demo değişikliği için güncel kontroller `TEST_RAPORU.md` üst bölümündedir; kopyalanmış eski çıktılar yeni doğrulama sayılmaz. Sıradaki adım kullanıcının 80 tur ve kayıt eşiği akışını denemesidir. Tarayıcının vermediği fiziksel ara hareketler, insan kullanılabilirliği, katılımcı veri kalitesi, kimlik ayırt ediciliği ve gereken doğrulama süresi henüz ölçülmedi. WebKit gerçek Safari testi değildir. Ayrıntılı teknik sınırlar test raporundadır.
