# FakeRoles 1.2.3 · Windows x64

[English](README.md) · [Türkçe](README.tr.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Français](README.fr.md)

**[FakeRoles.exe dosyasını indir](https://github.com/yawofficial/FakeRoles/releases/download/v1.2.3/FakeRoles.exe)**

**v1.2.3’teki yenilik.** Üyenin sağ tık menüsündeki FakeRoles alt menüsü yalnızca sıfırlanabilecek yerel değişiklikler varsa görünür. **Sunucu sahibi tacı** ayrı bir seçenek olarak kalır.

SHA-256 · `4ba50b77b6138c172c335f0d96dcb8df8404a3409b111eed0f0608abf249c0af`

**yaw** tarafından geliştirilen bu gayriresmî Endcord eklentisi, rolleri, ad renklerini ve sahip tacını yalnızca sizin bilgisayarınızda değiştirir. Gerçek izinler değişmez.

## Kurulum ve dil

Discord’u sistem tepsisinden de kapatın. İmzasız EXE dosyasını açın, **FakeRoles’u kur** seçeneğini kullanın veya mevcut sürümü güncelleyin. Discord’u yeniden başlatın ve Endcord’da FakeRoles ile ForceOwnerCrown’u etkinleştirin. EXE için Python veya Node.js gerekmez.

Üst çubuktaki dil koduna tıklayın. İngilizce, Türkçe, Rusça, İspanyolca veya Fransızca seçebilirsiniz. Yönetici seçiminizi kaydeder. Discord’da eklenti açıklaması, rol seçici, özel rol düzenleyicisi, menüler, ipuçları ve hata mesajları Endcord’da seçtiğiniz dilde görünür. Rol adları değişmez. Pencere görev çubuğunda ve Alt+Tab’da görünür. Kurulumdan sonra Başlat menüsünde FakeRoles’u arayın.

## Kullanım

- Sunucu profilinde **+** ile rol ekleyin, **×** ile kaldırın. Renk ve özel roller için **+** düğmesine sağ tıklayın. Tacı vermek veya kaldırmak için üyeye sağ tıklayın. Her sunucuda tek bir taç görünür.
- Rol sırası grupları ve renkleri belirler. Simge, simgesi olan en yüksek rolden gelir. Görünmez üyeler çevrimdışı kalır.
- RoleColorEverywhere adları renklendirir. PermissionsViewer izinleri gösterir. HideEndcord etkinken düğmeler yerel izinlere ve hiyerarşiye uyar. Üye veya sunucu menüsünden değişiklikleri sıfırlayın.
- **Kontrol** GitHub’daki kararlı sürümü arar. İndirilen EXE’nin SHA-256 değeri doğrulanır. Yeni dosyayı çalıştırarak güncelleyin.
- **Onar** eklentiyi yeniden uygular. **Yedekler** ile uyumlu bir kopyayı geri yüklemek otomatik onarımı kapatır. İsteğe bağlı Windows görevi 15 dakikada bir kontrol eder, güncelleme indirmez. Ayarları uyguladıktan sonra Discord’u yeniden başlatın.
- Discord kapalıyken **Kaldır** ile görevi ve kısayolu kaldırın. Ayarlar ve yedekler korunur. Başlat menüsünden açılan EXE çalışırken silinmez.

- Endcord · `%APPDATA%\Endcord\dist\renderer.js`
- FakeRoles · `%LOCALAPPDATA%\FakeRoles\FakeRoles.exe`
- Backup · `%APPDATA%\Endcord\backups\FakeRoles`

## Derleme ve test

Python 3.14 · Node.js 22+ · Windows x64

```powershell
python -m pip install -r requirements-build.txt
.\build.ps1
python -B verify.py
python -B verify.py --exe
python -B -m unittest test_manager test_menu
```

Testler uyumlu bir yerel dosyanın geçici kopyalarını kullanır. Görev kaydı testte taklit edilir.

[GPL-3.0-or-later](LICENSE)
