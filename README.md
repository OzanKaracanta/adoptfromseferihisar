# SEHAYDER sahiplendirme sitesi

Türkçe ve İngilizce çalışan statik site. Derleme veya paket kurulumu gerekmez. Bu klasörde `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist` çalıştırıp [ana sayfayı](http://127.0.0.1:8000/) açabilirsiniz. Tam liste [Tüm ilanlar](http://127.0.0.1:8000/?view=all) bağlantısındadır. Kontroller için `node --test listings.test.cjs` çalıştırın.

## İçeriği güncelleme

- Ana sayfa metinleri `dist/index.html` içinde yer alır. Türkçe metnin İngilizcesi yanındaki `data-en` alanındadır. Profiller ve yardımcı sayfalar `dist/app.js`, form alanları `dist/forms.js` içindedir.
- Her profil `dist/listings.js` içinde bir kayıttır. Yeni kayda benzersiz ve kalıcı bir `id` verin. `dist/assets/photos/` içine aynı adı taşıyan WebP fotoğrafı yerleştirin. `position` görselin karttaki odağını belirler. Türkçe ve İngilizce açıklamaları birlikte güncelleyin.
- `ageMonths` ay cinsinden yaştır. `size` için small, medium veya large kullanın. `place` için shelter, neighbourhood veya foster seçin. `canVisit` yalnızca ziyarete uygun bakımevi köpekleri içindir.
- `needsSponsor` seçilen hayvanın bulunduğu yerde düzenli destek aradığını belirtir. Koruyucu aile bulunduğunda bunu false yapın. `adopted` sadece kalıcı yuva bulunduğunda true olmalıdır. Bu durumda kayıt listeden kalkar ve eski profil bağlantısı açıklama gösterir.
- Formlar bilgileri sunucuya kaydetmez. Ziyaretçi metni kontrol edip e-posta uygulamasından gönderebilir veya kopyalayabilir. Adres değişirse HTML ve JavaScript içindeki sehayder@hotmail.com değerlerini birlikte değiştirin.

## Gerçek ilanlara geçmeden önce

Altı kaydın adı, yaş, cinsiyet, boyut, konum, karakter ve bakım bilgileri örnektir. Doğrulanmış bilgiler ve izinli fotoğraflarla değiştirip ilgili kaydın `sample` alanını false yapın. Ziyaret gün ve saatleri teyit edilene kadar başvuru sayfası derneğe yönlendirir. İletişim adresi, görsel kullanım izinleri, amblem ve bilgi metinlerini dernekle netleştirin.

## Kaynaklar

- [SEHAYDER](https://www.sehayder.com/), [dernek bilgileri](https://www.sehayder.com/hakkimizda/), [bakımevi](https://www.sehayder.com/seferihisar-hayvan-bakimevi/) ve [iletişim](https://www.sehayder.com/iletisim/).
- Altı fotoğraf proje için paylaşıldı. İki ek fotoğraf [Stefan Szankowski](https://unsplash.com/photos/an-orange-tabby-cat-rests-on-a-porch-LFCeo1tEn8Q) ve [Omar Sabra](https://unsplash.com/photos/a-cat-laying-in-the-grass-looking-at-the-camera-NkMaVfSHSho) tarafından çekildi. [Unsplash lisansı](https://unsplash.com/license) kapsamında örnek ilanlarda kullanılıyor.
- Nunito ve Nunito Sans yazı tiplerinin ve Lucide simgelerinin lisansları `dist/assets` altındadır.
