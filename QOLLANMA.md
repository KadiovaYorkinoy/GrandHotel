# GRAND HOTEL — BOSQICHMA-BOSQICH QO‘LLANMA (talaba uchun)

Bu qo‘llanmani boshidan oxirigacha ketma-ket bajaring. Har bir bosqichda:
**nima qilish**, **qayerni bosish**, **kutiladigan natija** va **xato chiqsa nima qilish** yozilgan.

---

## MUNDARIJA

1. [Qaysi dasturlarni o‘rnatish kerak](#1-qaysi-dasturlarni-ornatish-kerak)
2. [PHP va MySQL’ni ishga tushirish](#2-php-va-mysqlni-ishga-tushirish)
3. [Loyihani joylash va VS Code’da ochish](#3-loyihani-joylash-va-vs-codeda-ochish)
4. [MySQL bazasini yaratish](#4-mysql-bazasini-yaratish)
5. [SQL faylni import qilish](#5-sql-faylni-import-qilish)
6. [Database konfiguratsiyasini sozlash](#6-database-konfiguratsiyasini-sozlash)
7. [Admin hisobini yaratish](#7-admin-hisobini-yaratish)
8. [Saytni ochish](#8-saytni-ochish)
9. [Admin panelga kirish](#9-admin-panelga-kirish)
10. [GitHub’ga yuklash](#10-githubga-yuklash)
11. [GitHub’dagi eski fayllarni yangilash](#11-githubdagi-eski-fayllarni-yangilash)
12. [Internetda ishlatish uchun qanday hosting kerak](#12-internetda-ishlatish-uchun-qanday-hosting-kerak)
13. [Hostingga joylash](#13-hostingga-joylash)
14. [Domlaga qaysi ikkita havolani yuborish](#14-domlaga-qaysi-ikkita-havolani-yuborish)
15. [Testlarni o‘zingiz ishga tushirish](#15-testlarni-ozingiz-ishga-tushirish)
16. [Ko‘p uchraydigan xatolar](#16-kop-uchraydigan-xatolar)

---

## 1. Qaysi dasturlarni o‘rnatish kerak

| Dastur | Nima uchun | Qayerdan |
|---|---|---|
| **XAMPP** (PHP 8.1 yoki yangiroq) | Apache (veb-server) + PHP + MySQL (MariaDB) + phpMyAdmin | https://www.apachefriends.org |
| **VS Code** | Kodni ko‘rish va tahrirlash | https://code.visualstudio.com |
| **Git** | GitHub’ga yuklash (ixtiyoriy, B usul uchun) | https://git-scm.com |
| Brauzer (Chrome/Edge) | Saytni ochish | — |

> ✅ Kompyuteringizda **XAMPP (`C:\xampp`) va VS Code allaqachon o‘rnatilgan**, XAMPP’dagi PHP versiyasi 8.4 —
> bu loyiha uchun mos. Qayta o‘rnatish shart emas.

**Tekshirish:** PowerShell’ni oching (Start → “PowerShell” deb yozing → Enter) va yozing:

```powershell
C:\xampp\php\php.exe -v
```

**Kutiladigan natija:** `PHP 8.x.x ...` (8.1 yoki undan katta raqam).
**Xato:** “topilmadi” desa — XAMPP o‘rnatilmagan yoki boshqa papkada. XAMPP’ni o‘rnating.

---

## 2. PHP va MySQL’ni ishga tushirish

1. Start menyusidan **XAMPP Control Panel** ni oching (yoki `C:\xampp\xampp-control.exe`).
2. **Apache** qatoridagi **Start** tugmasini bosing.
3. **MySQL** qatoridagi **Start** tugmasini bosing.

**Kutiladigan natija:** ikkala nom ham **yashil** rangga bo‘yaladi, yonida port raqamlari (80, 443 va 3306) chiqadi.
Brauzerda `http://localhost` ochilsa — XAMPP sahifasi ko‘rinadi.

**Xato chiqsa:**
- *Apache: “Port 80 in use”* → Skype/IIS/boshqa dastur 80-portni band qilgan. Uni yoping yoki XAMPP’da
  Apache → **Config** → `httpd.conf` → `Listen 80` ni `Listen 8080` ga o‘zgartiring. Keyin manzillar
  `http://localhost:8080/...` bo‘ladi.
- *MySQL: “Port 3306 in use”* → kompyuterda boshqa MySQL ishlayapti. Uni to‘xtating (Services → MySQL → Stop).
- *MySQL darhol o‘chib qolsa* → XAMPP Control Panel → MySQL → **Logs** ni o‘qing.

---

## 3. Loyihani joylash va VS Code’da ochish

### 3.1. Eski versiyani saqlab qo‘ying (zaxira)
`C:\xampp\htdocs\GrandHotel` papkasida eski versiya bor. Uni o‘chirmang — nomini o‘zgartiring:

1. **File Explorer** → `C:\xampp\htdocs` papkasiga kiring.
2. `GrandHotel` papkasiga o‘ng tugma → **Rename** (Переименовать) → `GrandHotel_eski` deb yozing.

### 3.2. Yangi versiyani joylang
1. Men bergan **GrandHotel.zip** faylini o‘ng tugma → **Extract All...** (Извлечь все).
2. Ichidan chiqqan **GrandHotel** papkasini `C:\xampp\htdocs\` ichiga ko‘chiring.

**Kutiladigan natija:** `C:\xampp\htdocs\GrandHotel\index.html` fayli mavjud
(ichida `admin`, `api`, `classes`, `config`, `database` papkalari bor).

> ⚠️ Papka ichida yana bitta `GrandHotel` bo‘lib qolmasin (`htdocs\GrandHotel\GrandHotel\...` — **noto‘g‘ri**).

### 3.3. VS Code’da ochish
1. VS Code’ni oching.
2. Yuqori menyu: **File → Open Folder...**
3. `C:\xampp\htdocs\GrandHotel` ni tanlang → **Select Folder** (Выбор папки).
4. “Do you trust the authors?” deb so‘rasa → **Yes, I trust the authors**.

**Kutiladigan natija:** chap tomondagi *Explorer* panelida barcha fayl va papkalar ko‘rinadi.

---

## 4. MySQL bazasini yaratish

Bazani **qo‘lda yaratish shart emas** — keyingi bosqichdagi `grandhotel.sql` fayli `grandhotel` nomli bazani
o‘zi yaratadi (`CREATE DATABASE IF NOT EXISTS grandhotel`).

Faqat MySQL ishlayotganini tekshiring: brauzerda **http://localhost/phpmyadmin** ni oching.

**Kutiladigan natija:** phpMyAdmin oynasi ochiladi, chapda bazalar ro‘yxati.
**Xato:** “Cannot connect” → 2-bosqichga qayting, MySQL **Start** qilinganini tekshiring.

---

## 5. SQL faylni import qilish

1. **http://localhost/phpmyadmin** ni oching.
2. Yuqoridagi menyudan **Import** (Импорт) yorlig‘ini bosing (chapda hech qaysi baza tanlanmagan bo‘lsin).
3. **Choose File** (Выберите файл) tugmasini bosing.
4. `C:\xampp\htdocs\GrandHotel\database\grandhotel.sql` faylini tanlang.
5. Sahifaning eng pastidagi **Import** (Импорт / Вперёд) tugmasini bosing.

**Kutiladigan natija:** yashil xabar “Import has been successfully finished”.
Chap tomonda **grandhotel** bazasi paydo bo‘ladi, ichida 3 ta jadval: `admins`, `bookings`, `rooms`.
`rooms` jadvalini bossangiz — 5 ta xona (Standard Room $65 ... Presidential Suite $300).

**Xato chiqsa:**
- *#1050 Table already exists* — bo‘lmasligi kerak (fayl eski jadvallarni o‘chirib qayta yaratadi).
  Agar chiqsa: chapda `grandhotel` → **Operations** → **Drop the database** → qayta import qiling.
- ⚠️ Qayta import qilsangiz **barcha bronlar va adminlar o‘chadi** (fayl jadvallarni tozalab yaratadi).

---

## 6. Database konfiguratsiyasini sozlash

Maxfiy sozlamalar (MySQL paroli) GitHub’ga chiqmasligi uchun alohida faylda saqlanadi.

1. VS Code’da chapdan **config** papkasini oching.
2. `config.example.php` fayliga o‘ng tugma → **Copy** → `config` papkasiga o‘ng tugma → **Paste**.
3. Paydo bo‘lgan `config.example copy.php` fayliga o‘ng tugma → **Rename** → `config.php` deb nomlang.
4. `config.php` ni oching va quyidagilarni tekshiring:

```php
'db' => [
    'host'     => '127.0.0.1',
    'port'     => 3306,
    'name'     => 'grandhotel',
    'user'     => 'root',
    'password' => '',          // XAMPP'da odatda bo'sh
    'charset'  => 'utf8mb4',
],
'setup_key' => 'BU-YERGA-UZUN-TASODIFIY-KALIT-YOZING',
```

5. **`setup_key`** qatoridagi matnni o‘zingiz o‘ylab topgan, kamida 12 belgili maxfiy matnga almashtiring.
   Masalan: `'setup_key' => 'Mening-Maxfiy-Kalitim-2026',`
   (bu kalit faqat birinchi adminni yaratishda bir marta kerak bo‘ladi).
6. **Ctrl + S** bilan saqlang.

> XAMPP’da MySQL `root` foydalanuvchisiga parol qo‘ygan bo‘lsangiz, `'password' => ''` ichiga o‘sha parolni yozing.

**Tekshirish:** brauzerda `http://localhost/GrandHotel/api/rooms.php` ni oching.
**Kutiladigan natija:** `{"success":true,"data":[{"id":1,"room_name":"Standard Room",...` ko‘rinishidagi matn.

**Xato chiqsa:**
- *“config/config.php topilmadi”* → fayl nomi aniq `config.php` ekanini, `config` papkasida turganini tekshiring.
- *“Ma’lumotlar bazasiga ulanib bo‘lmadi”* → MySQL ishlayaptimi (2-bosqich), SQL import qilinganmi (5-bosqich),
  `password` to‘g‘rimi. Batafsil xatoni ko‘rish uchun vaqtincha `'debug' => true` qiling (keyin yana `false`).

---

## 7. Admin hisobini yaratish

Xavfsizlik uchun kodda **hech qanday standart parol yo‘q** — adminni o‘zingiz yaratasiz. Parol bazada
`password_hash()` bilan shifrlangan holda saqlanadi. Ikki usuldan **bittasini** tanlang.

### A usul — brauzer orqali (tavsiya etiladi, hostingda ham ishlaydi)
1. Brauzerda oching: **http://localhost/GrandHotel/admin/setup.php**
2. **Setup kaliti** — 6-bosqichda `config.php` ga yozgan `setup_key` matnini kiriting.
3. **Login** — masalan `admin` (lotin harflari, raqam, `_ . -`; 3–50 belgi).
4. **Parol** — kamida 8 belgi, harf **va** raqam bo‘lsin (masalan `Hotel2026pass` — o‘zingiznikini o‘ylang!).
5. **Parolni takrorlang** → **Adminni yaratish** tugmasini bosing.

**Kutiladigan natija:** “Admin yaratildi ✓”. Shundan keyin `setup.php` avtomatik yopiladi (404) —
boshqa hech kim u orqali admin yarata olmaydi.

**Xato chiqsa:**
- *“Setup kaliti sozlanmagan”* → `config.php` da `setup_key` o‘zgartirilmagan yoki 12 belgidan qisqa.
- *“Setup kaliti noto‘g‘ri”* → `config.php` dagi bilan aynan bir xil yozing (katta-kichik harf muhim).

### B usul — terminal orqali
VS Code’da **Terminal → New Terminal** ni oching va yozing:

```powershell
C:\xampp\php\php.exe database\create_admin.php admin
```

Parolni ikki marta kiriting. **Kutiladigan natija:** `OK: «admin» admin hisobi yaratildi.`

> Parolni unutsangiz: phpMyAdmin → `grandhotel` → `admins` → qatorni **Delete** qiling va 7-bosqichni qaytaring.

---

## 8. Saytni ochish

Brauzerda oching: **http://localhost/GrandHotel/**

| Sahifa | Manzil |
|---|---|
| Bosh sahifa | http://localhost/GrandHotel/index.html |
| Xonalar | http://localhost/GrandHotel/rooms.html |
| Bron qilish | http://localhost/GrandHotel/booking.html |
| Admin panel | http://localhost/GrandHotel/admin/ |

**Sinab ko‘ring:**
1. **Xonalar** sahifasida narxlar bazadagidek chiqadi.
2. **Bron qilish** → formani to‘ldiring → **Bron so‘rovini yuborish**.
   **Kutiladigan natija:** yashil xabar “Bron so‘rovingiz qabul qilindi! Jami narx: $... (... kecha)”.
3. Xuddi shu xona va sanalarga yana bron qilib ko‘ring → “Bu xona tanlangan sanalarda band” xabari chiqadi.
4. Yuqoridagi **UZ / RU / EN** tanlagichda tilni almashtiring — matnlar va xato xabarlari tilga mos o‘zgaradi.

> ⚠️ Saytni **faylni ikki marta bosib** (`file:///C:/...`) ochmang — u holda PHP ishlamaydi va bron yuborilmaydi.
> Har doim `http://localhost/...` orqali oching.

---

## 9. Admin panelga kirish

1. Oching: **http://localhost/GrandHotel/admin/** (yoki eski `admin.html` — u ham shu yerga olib boradi).
2. 7-bosqichdagi **login** va **parol**ni kiriting → **Kirish**.

**Admin panelda nima qilish mumkin:**

| Bo‘lim | Amallar |
|---|---|
| **Bron so‘rovlari** | Qidirish; **Holat** ro‘yxatidan *Tasdiqlangan / Rad etilgan* tanlash; **Tahrirlash** (sana, xona, mehmonlar — narx serverda qayta hisoblanadi); **O‘chirish** |
| **Xona narxlarini boshqarish** | Barcha narxlarni o‘zgartirib **Narxlarni saqlash** |
| **Xonalarni boshqarish** | **+ Yangi xona**; **Tahrirlash**; **Nofaol qilish / Faol qilish** (nofaol xona saytda ko‘rinmaydi); **O‘chirish** (broni bor xona o‘chirilmaydi) |

3. Ishni tugatgach, o‘ng yuqoridagi **Chiqish** tugmasini bosing.

**Xavfsizlik:** login qilmasdan `admin/index.php` ochilmaydi; 30 daqiqa harakatsiz qolsangiz tizim chiqarib yuboradi;
5 marta noto‘g‘ri parol kiritilsa 5 daqiqaga bloklanadi.

---

## 10. GitHub’ga yuklash

> ⚠️ **ENG MUHIM QOIDA:** `config/config.php` faylini **hech qachon** GitHub’ga yuklamang — unda parollar bor.
> Loyihadagi `.gitignore` fayli Git’da buni avtomatik to‘xtatadi. Sayt orqali yuklasangiz — o‘zingiz chiqarib qoldiring.

### Yangi repository yaratish (agar hali bo‘lmasa)
1. https://github.com ga kiring → o‘ng yuqorida **+** → **New repository**.
2. **Repository name:** `GrandHotel` → **Public** → **Create repository**.

### B usul — Git buyruqlari (tavsiya etiladi)
VS Code → **Terminal → New Terminal** (terminal `C:\xampp\htdocs\GrandHotel` da ochiladi) va ketma-ket yozing.
`USERNAME` o‘rniga GitHub login’ingizni yozing.

```powershell
git init
```
```powershell
git add .
```
```powershell
git status
```
**Tekshiring:** ro‘yxatda `config/config.php` **bo‘lmasligi** kerak (`config/config.example.php` bo‘lishi mumkin).

```powershell
git commit -m "PHP OOP + MySQL backend, admin autentifikatsiya, CRUD"
```
```powershell
git branch -M main
```
```powershell
git remote add origin https://github.com/USERNAME/GrandHotel.git
```
```powershell
git push -u origin main
```

**Kutiladigan natija:** GitHub sahifasini yangilasangiz, barcha fayllar va pastda README ko‘rinadi.

**Xato chiqsa:**
- *“Please tell me who you are”* → bir marta yozing (o‘zingiznikini):
  `git config --global user.name "Ismingiz"` va `git config --global user.email "pochta@example.com"`
- *Login oynasi chiqsa* → **Sign in with your browser** ni bosing va GitHub’ga kiring.
- *“remote origin already exists”* → `git remote set-url origin https://github.com/USERNAME/GrandHotel.git`

---

## 11. GitHub’dagi eski fayllarni yangilash

Sizda eski versiya allaqachon GitHub’da bo‘lsa, quyidagi usullardan birini tanlang.

### A usul — GitHub sayti orqali (eng oson)
1. GitHub’da repository’ingizni oching → **Add file → Upload files**.
2. File Explorer’da `C:\xampp\htdocs\GrandHotel` ichidagi **barcha fayl va papkalarni** belgilab, brauzer oynasiga
   **sudrab tashlang** (drag & drop). **`config/config.php` ni tashlamang!**
   (Eng xavfsizi: `config` papkasi ichidan faqat `config.example.php`, `bootstrap.php` va `.htaccess` ni yuklang.)
3. Pastda *Commit changes* → xabar: `PHP OOP + MySQL qo‘shildi` → **Commit changes**.

**Kutiladigan natija:** eski `index.html`, `app.js` va boshqalar yangilari bilan almashadi, yangi papkalar qo‘shiladi.
> Eslatma: brauzer `.gitignore` va `.htaccess` kabi nuqta bilan boshlanadigan fayllarni ba’zan ko‘rsatmaydi.
> Ular yuklanganini GitHub’da tekshiring; bo‘lmasa **Add file → Create new file** bilan qo‘lda yarating.

### B usul — Git orqali (eski repository’ni klon qilib)
```powershell
cd $HOME\Desktop
```
```powershell
git clone https://github.com/USERNAME/GrandHotel.git GrandHotel-repo
```
Endi `C:\xampp\htdocs\GrandHotel` ichidagi **hamma narsani** (`config\config.php` dan tashqari) nusxa olib,
`Desktop\GrandHotel-repo` ichiga qo‘ying → “Replace the files” → **Replace**. Keyin:
```powershell
cd $HOME\Desktop\GrandHotel-repo
```
```powershell
git add .
```
```powershell
git status
```
```powershell
git commit -m "PHP OOP + MySQL backend, admin autentifikatsiya, CRUD"
```
```powershell
git push
```

### GitHub Pages haqida muhim eslatma
GitHub Pages faqat HTML/CSS/JS ni ko‘rsatadi, **PHP va MySQL’ni ishlatmaydi**. Agar repository’da
GitHub Pages yoqilgan bo‘lsa, u yerda sahifalar ochiladi, lekin bron yuborish va admin panel **ishlamaydi**.
Ishlaydigan sayt uchun 12–13-bosqichdagi hosting kerak.

---

## 12. Internetda ishlatish uchun qanday hosting kerak

Kerakli talablar: **PHP 8.1+**, **MySQL**, **phpMyAdmin**, fayl yuklash (File Manager yoki FTP), `.htaccess` qo‘llab-quvvatlash.

| Hosting | Narxi | Izoh |
|---|---|---|
| **InfinityFree** (infinityfree.com) | Bepul | O‘quv loyihalar uchun qulay, PHP + MySQL + phpMyAdmin bor. Quyida shu tushuntirilgan |
| AwardSpace, 000webhost muqobillari | Bepul | Xuddi shunday ishlaydi |
| Ahost.uz, Beget, Timeweb va boshqalar | Pullik | Tezroq, ishonchliroq |

> Bepul hostinglar panel ko‘rinishini vaqti-vaqti bilan o‘zgartiradi — tugma nomlari biroz farq qilishi mumkin,
> lekin bosqichlar mazmuni bir xil.

---

## 13. Hostingga joylash (InfinityFree misolida)

### 13.1. Hisob va sayt yaratish
1. https://www.infinityfree.com → **Register** → pochta orqali ro‘yxatdan o‘ting.
2. **Create Account** → subdomen tanlang, masalan `grandhotel-talaba` + `.infinityfreeapp.com` → **Create Account**.
3. Hisob tayyor bo‘lgach (bir necha daqiqa), **Manage** → **Control Panel** ni oching.

### 13.2. MySQL baza yaratish
1. Control Panel → **MySQL Databases**.
2. *New Database* maydoniga `grandhotel` yozing → **Create Database**.
3. Ekranda chiqqan 4 ta ma’lumotni yozib oling:
   - **MySQL Host Name** — masalan `sql123.infinityfree.com`
   - **MySQL DB Name** — masalan `if0_12345678_grandhotel`
   - **MySQL User Name** — masalan `if0_12345678`
   - **MySQL Password** — hisob sahifasidagi *“MySQL Password”* / *vPanel password* (**Show** bosib ko‘ring)

### 13.3. SQL import
1. Control Panel → **phpMyAdmin** → bazangiz yonidagi **Connect Now**.
2. Chapda o‘z bazangizni (`if0_..._grandhotel`) tanlang.
3. **Import** → **Choose File** → `database\grandhotel_hosting.sql` (**_hosting** versiyasi!) → **Import/Go**.

**Kutiladigan natija:** 3 ta jadval paydo bo‘ladi. (Oddiy `grandhotel.sql` hostingda “Access denied ... CREATE DATABASE”
xatosini beradi — shuning uchun `_hosting` versiyasi tayyorlangan.)

### 13.4. Fayllarni yuklash
1. Control Panel → **Online File Manager** (yoki FileZilla bilan FTP — ma’lumotlari *FTP Details* bo‘limida).
2. **htdocs** papkasiga kiring. Ichidagi standart `index2.html` kabi faylni o‘chiring.
3. `C:\xampp\htdocs\GrandHotel` ichidagi **barcha fayl va papkalarni** `htdocs` ichiga yuklang
   (`GrandHotel` papkasining o‘zini emas, **ichidagilarni**). Eng oson yo‘l: kompyuterda papka ichidagilarni ZIP qiling,
   File Manager’da **Upload → zip** → keyin **Extract**.

### 13.5. Hostingdagi config.php
Hostingdagi `htdocs/config/config.php` faylini File Manager’da oching (**Edit**) va 13.2-dagi ma’lumotlarni yozing:

```php
'db' => [
    'host'     => 'sql123.infinityfree.com',   // MySQL Host Name
    'port'     => 3306,
    'name'     => 'if0_12345678_grandhotel',   // MySQL DB Name
    'user'     => 'if0_12345678',              // MySQL User Name
    'password' => 'hosting-mysql-parolingiz',  // MySQL Password
    'charset'  => 'utf8mb4',
],
'setup_key' => 'boshqa-uzun-maxfiy-kalit-2026',
'debug'     => false,
```
**Save** qiling. (Agar yuklamagan bo‘lsangiz: `config.example.php` dan nusxa olib `config.php` nomlang.)

### 13.6. Admin yaratish va tekshirish
1. Oching: `https://grandhotel-talaba.infinityfreeapp.com/admin/setup.php` → 7-bosqich (A usul) kabi admin yarating.
2. Oching: `https://grandhotel-talaba.infinityfreeapp.com/` → bron qilib ko‘ring.
3. `https://grandhotel-talaba.infinityfreeapp.com/admin/` → kirib, bron ko‘rinishini tekshiring.
4. `https://grandhotel-talaba.infinityfreeapp.com/config/config.php` ni oching → **403 Forbidden** chiqishi kerak (himoya ishlayapti).

**Xato chiqsa:**
- *Bazaga ulanib bo‘lmadi* → `config.php` dagi host/nom/user/parolni qayta tekshiring (host `localhost` EMAS).
- *Admin panelda “Tahrirlash/O‘chirish” 405 yoki 403 xato bersa* (ba’zi hostinglar PUT/DELETE ni bloklaydi) →
  `assets/js/admin.js` faylida `const USE_METHOD_OVERRIDE = false;` ni `true` qiling va qayta yuklang.
- *Yangi sayt ochilmasa* → bepul hostingda DNS 24–72 soat ichida ishga tushadi, kutib turing.

---

## 14. Domlaga qaysi ikkita havolani yuborish

1. **GitHub repository havolasi** (kod):
   `https://github.com/USERNAME/GrandHotel`
2. **Ishlaydigan sayt havolasi** (hosting):
   `https://grandhotel-talaba.infinityfreeapp.com/`

Domlaga yozish uchun namuna:

> Assalomu alaykum. GrandHotel loyiham:
> 1) Kod (GitHub): https://github.com/USERNAME/GrandHotel
> 2) Ishlaydigan sayt: https://grandhotel-talaba.infinityfreeapp.com/
> Admin panel: …/admin/ (login va parolni alohida yuboraman).
> Loyihada PHP OOP (Database, Room, Booking, Admin, Validator klasslari), MySQL (PDO, prepared statements),
> xonalar va bronlar uchun to‘liq CRUD, server validatsiyasi, admin autentifikatsiyasi va CSRF himoyasi bor.

> ⚠️ Admin parolini GitHub’ga yoki ochiq chatga yozmang. Domla so‘rasa — shaxsiy xabarda yuboring
> yoki domla uchun alohida admin yarating (B usul, 7-bosqich).

---

## 15. Testlarni o‘zingiz ishga tushirish

XAMPP ishlab turganda VS Code terminalida:

```powershell
C:\xampp\php\php.exe tests\run_tests.php http://localhost/GrandHotel admin
```

Admin parolini so‘raydi. **Kutiladigan natija:** oxirida `NATIJA: 65 / 65 test muvaffaqiyatli o‘tdi.`
Testlar vaqtinchalik “Test Room …” xonasini yaratadi va oxirida o‘chiradi — sizning ma’lumotlaringizga tegmaydi.

---

## 16. Ko‘p uchraydigan xatolar

| Belgisi | Sababi | Yechimi |
|---|---|---|
| Bron yuborilganda “Server bilan aloqa yo‘q” | Sayt `file:///` orqali ochilgan yoki Apache o‘chiq | `http://localhost/GrandHotel/` orqali oching, Apache’ni Start qiling |
| “Xonalar ro‘yxati serverdan yuklanmadi” | API ishlamayapti | `http://localhost/GrandHotel/api/rooms.php` ni oching va xatoni o‘qing (6-bosqich) |
| “Ma’lumotlar bazasiga ulanib bo‘lmadi” | MySQL o‘chiq / noto‘g‘ri config | MySQL’ni Start qiling, `config.php` ni tekshiring |
| “Xavfsizlik tokeni eskirgan” | Sahifa uzoq ochiq turgan | Sahifani yangilang (F5) |
| Admin panel o‘zi login sahifasiga qaytaradi | 30 daqiqa harakatsizlik | Qayta kiring |
| “Juda ko‘p urinish” | 5 marta noto‘g‘ri parol | 5 daqiqa kuting |
| Narx o‘zgarmayapti | Brauzer eski `app.js` ni keshlab olgan | **Ctrl + F5** |
| `http://localhost/GrandHotel/` 404 | Papka noto‘g‘ri joyda | `C:\xampp\htdocs\GrandHotel\index.html` borligini tekshiring |
