# O‘ZGARISHLAR — qaysi faylga nima qilindi

Asosiy qoida: **dizayn o‘zgartirilmadi.** Ranglar, shriftlar, joylashuv, header/footer, kartochkalar,
tugmalar, animatsiyalar, responsive va tarjimalar avvalgidek.

## 1. Mavjud fayllar

| Fayl | Holati | Nima o‘zgardi va nima uchun |
|---|---|---|
| `index.html` | **O‘zgarmagan** | — |
| `rooms.html` | **O‘zgarmagan** | Narxlar endi `app.js` orqali bazadan qo‘yiladi, HTML’ga tegish shart bo‘lmadi |
| `style.css` | **O‘zgarmagan** | Admin uchun yangi stillar alohida `assets/css/admin.css` da |
| `booking.html` | 2 qator matn | Pastdagi eslatma: “So‘rov ushbu brauzerda saqlanadi” → “serverga yuboriladi va MySQL bazasida saqlanadi” (endi to‘g‘ri) |
| `admin.html` | Yo‘naltiruvchi sahifa | Oddiy `.html` faylni parol bilan himoyalab bo‘lmaydi. Shuning uchun admin panel `admin/index.php` ga ko‘chirildi (dizayni **aynan bir xil**), `admin.html` esa o‘sha yerga avtomatik olib boradi. Eski havolalar ishlayveradi |
| `app.js` | Faqat kerakli bloklar | Pastda batafsil |

### `app.js` dagi o‘zgarishlar
1. **Yangi:** fayl boshida kichik `GrandHotelApi` yordamchisi — PHP API’ga so‘rov yuborish va CSRF token olish.
2. **Bron formasi (submit):** `localStorage.setItem("grandHotelBookings", ...)` o‘rniga `api/bookings.php` ga yuboriladi.
   `total_price` yuborilmaydi — server hisoblaydi. Server xatolari foydalanuvchiga ko‘rsatiladi.
   Mijoz tomonidagi eski tekshiruvlar (sana, xona, bolalar yoshi) **o‘zgarishsiz qoldirildi**.
3. **Til xatosi tuzatildi:** `window.renderChildrenAges = renderChildrenAges;` (1 qator). Avval til almashtirish
   `ReferenceError` tufayli umuman ishlamas edi.
4. **Admin bloki** (`localStorage` bilan ishlagan ~290 qator) → `assets/js/admin.js` ga ko‘chirildi va API’ga ulandi.
   Jadval HTML’i, matnlar, statistika hisobi avvalgidek.
5. **“Admin narxlarini bron sahifasiga uzatish” bloki:** narxlar `localStorage` dan emas, `api/rooms.php` dan olinadi;
   admin qo‘shgan yangi xonalar ro‘yxatga qo‘shiladi, nofaollari olib tashlanadi; “/ kecha” so‘zi tanlangan tilda.
6. **Yangi blok — xonalar sahifasi:** kartochkalardagi narx bazadan; nofaol xona yashiriladi; admin qo‘shgan yangi
   xona mavjud kartochkalar bilan **bir xil dizaynda** qo‘shiladi.
7. Tarjimalardagi `demoNote` matni (UZ/RU/EN) yangi holatga moslandi.

Tarjimalar lug‘ati, `changeLanguage()`, bolalar yoshi, narx hisoblash, sana cheklovlari — **o‘zgarmagan**.

## 2. Yangi fayllar

| Fayl / papka | Vazifasi |
|---|---|
| `classes/Database.php` | PDO orqali MySQL ulanishi (Singleton) |
| `classes/Room.php` | Xonalar CRUD, narxlarni ommaviy yangilash, nom takrorlanmasligi |
| `classes/Booking.php` | Bronlar CRUD, narxni serverda hisoblash, sana to‘qnashuvi, sig‘im tekshiruvi, tranzaksiya + `FOR UPDATE` |
| `classes/Admin.php` | Login/logout, `password_hash`/`password_verify`, xavfsiz sessiya, brute-force blok |
| `classes/Validator.php` | Server validatsiyasi, xabarlar 3 tilda |
| `classes/Csrf.php` | CSRF token yaratish va tekshirish |
| `classes/Api.php` | JSON javoblar, metod, xatolarni ushlash |
| `classes/ValidationException.php` | Validatsiya xatosi (maydon → xabar) |
| `api/rooms.php`, `api/bookings.php`, `api/csrf.php` | REST API |
| `admin/index.php` | Himoyalangan admin panel (+ xonalar CRUD va bronni tahrirlash bo‘limlari) |
| `admin/login.php`, `admin/logout.php` | Kirish / chiqish |
| `admin/setup.php` | Birinchi adminni brauzer orqali xavfsiz yaratish (bir martalik) |
| `assets/js/admin.js` | Admin panel JavaScript |
| `assets/css/admin.css` | Faqat yangi admin elementlari (login kartasi, formalar, tugmalar) — mavjud ranglar bilan |
| `config/bootstrap.php` | Konfiguratsiya, autoload, sessiya |
| `config/config.example.php` | Sozlamalar namunasi (GitHub uchun) |
| `database/grandhotel.sql` | Baza: 3 jadval, FK, indekslar, CHECK cheklovlar, 5 ta boshlang‘ich xona |
| `database/grandhotel_hosting.sql` | Hosting uchun (CREATE DATABASE’siz) |
| `database/create_admin.php` | Adminni terminal orqali yaratish |
| `tests/run_tests.php` | 65 ta avtomatik test |
| `.htaccess` (+ `config/`, `classes/`, `database/`, `tests/` ichida) | Maxfiy papkalarni yopish, xavfsizlik sarlavhalari |
| `.gitignore` | `config/config.php` ni GitHub’ga chiqarmaslik |
| `README.md`, `QOLLANMA.md`, `TEST_NATIJALARI.md`, `OZGARISHLAR.md` | Hujjatlar |

## 3. Taxmin qilingan qiymatlar (kerak bo‘lsa admin paneldan o‘zgartiring)

Asl saytda xona sig‘imi yo‘q edi. “Mehmonlar soni sig‘imdan oshmasin” talabi uchun quyidagicha qo‘yildi
(bron formasida eng ko‘pi 4 katta + 3 bola):

| Xona | Sig‘im |
|---|---|
| Standard Room | 2 |
| Deluxe Room | 3 |
| Luxury Suite | 4 |
| Family Room | 6 |
| Presidential Suite | 6 |

Bron holatlari bazada `new / confirmed / rejected`, ekranda esa avvalgidek
“Yangi so‘rov / Tasdiqlangan / Rad etilgan”.
