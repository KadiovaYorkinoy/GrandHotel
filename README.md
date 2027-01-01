# GRAND HOTEL — mehmonxona veb-sayti (PHP OOP + MySQL)

Web dasturlash fanidan o‘quv loyihasi. Saytning tashqi ko‘rinishi (HTML/CSS) avvalgidek qoldirilgan,
ma’lumotlar esa endi **brauzer xotirasida (localStorage) emas, MySQL bazasida** saqlanadi.

| | |
|---|---|
| **Frontend** | HTML5, CSS3, JavaScript (fetch API), 3 til: O‘zbek / Русский / English |
| **Backend** | PHP **8.1+**, obyektga yo‘naltirilgan (OOP), PDO + prepared statements |
| **Baza** | MySQL 5.7+ yoki MariaDB 10.3+ (XAMPP bilan keladi) |
| **Server** | Apache (XAMPP) yoki PHP + MySQL qo‘llaydigan istalgan hosting |

> ⚠️ **GitHub Pages PHP’ni ishlatmaydi.** GitHub’da faqat kod saqlanadi. Sayt ishlashi uchun
> XAMPP (kompyuterda) yoki PHP + MySQL hosting (internetda) kerak. Batafsil: [QOLLANMA.md](QOLLANMA.md).

---

## Imkoniyatlar

**Mijoz uchun**
- Xonalar ro‘yxati va narxlari MySQL’dan yuklanadi (`rooms.html`, `booking.html`).
- Bron formasi PHP API orqali bazaga yoziladi.
- Jami narx **serverda** hisoblanadi: `xona narxi × tunlar soni` (mijoz yuborgan narxga ishonilmaydi).
- Bir xona bir xil sanalarda ikki marta bron qilinmaydi (serverda tekshiriladi).
- Xatolar tanlangan tilda, tushunarli ko‘rinishda chiqadi.

**Admin uchun** (`admin/` — login va parol bilan himoyalangan)
- Xonalar CRUD: qo‘shish, ko‘rish, tahrirlash, o‘chirish, narxni o‘zgartirish, holatini (faol/nofaol) boshqarish.
- Bronlar CRUD: ko‘rish, qidirish, tasdiqlash/rad etish, tahrirlash (narx qayta hisoblanadi), o‘chirish.
- Statistika: jami, yangi, tasdiqlangan bronlar va taxminiy tushum.

## Loyiha tuzilmasi

```
GrandHotel/
├── index.html, rooms.html, booking.html   ← mavjud sahifalar (dizayn o‘zgarmagan)
├── admin.html                             ← endi admin/ ga yo‘naltiradi
├── style.css                              ← o‘zgarmagan
├── app.js                                 ← localStorage o‘rniga API bilan ishlaydi
├── admin/
│   ├── index.php      ← admin panel (himoyalangan)
│   ├── login.php      ← kirish sahifasi
│   ├── logout.php     ← chiqish (POST + CSRF)
│   └── setup.php      ← birinchi adminni yaratish (bir martalik)
├── api/
│   ├── rooms.php      ← xonalar API (GET/POST/PUT/DELETE)
│   ├── bookings.php   ← bronlar API (GET/POST/PUT/DELETE)
│   └── csrf.php       ← CSRF token
├── classes/           ← PHP OOP klasslari
│   ├── Database.php   ← PDO ulanish (Singleton)
│   ├── Room.php       ← xonalar CRUD
│   ├── Booking.php    ← bronlar CRUD, narx hisobi, sana to‘qnashuvi
│   ├── Admin.php      ← autentifikatsiya, xavfsiz sessiya
│   ├── Validator.php  ← server validatsiyasi (3 tilda xabarlar)
│   ├── Csrf.php       ← CSRF himoyasi
│   ├── Api.php        ← JSON javoblar, xatolarni boshqarish
│   └── ValidationException.php
├── config/
│   ├── bootstrap.php          ← barcha PHP fayllar ulaydi
│   ├── config.example.php     ← NAMUNA (GitHub’ga yuklanadi)
│   └── config.php             ← HAQIQIY sozlamalar (GitHub’ga YUKLANMAYDI)
├── database/
│   ├── grandhotel.sql         ← XAMPP uchun (bazani o‘zi yaratadi)
│   ├── grandhotel_hosting.sql ← hosting uchun (CREATE DATABASE’siz)
│   └── create_admin.php       ← adminni terminal orqali yaratish
├── assets/css/admin.css       ← faqat yangi admin elementlari uchun
├── assets/js/admin.js         ← admin panel JavaScript
├── tests/run_tests.php        ← 65 ta avtomatik test
├── QOLLANMA.md                ← o‘zbekcha bosqichma-bosqich qo‘llanma
├── TEST_NATIJALARI.md         ← test natijalari
└── OZGARISHLAR.md             ← qaysi faylga nima o‘zgartirilgani
```

## Tez o‘rnatish (XAMPP)

1. Papkani `C:\xampp\htdocs\GrandHotel` ga joylang.
2. XAMPP Control Panel → **Apache** va **MySQL** → *Start*.
3. `http://localhost/phpmyadmin` → **Import** → `database/grandhotel.sql` → *Import*.
4. `config/config.example.php` dan nusxa olib, nomini `config/config.php` qiling. `setup_key` ga maxfiy matn yozing.
5. `http://localhost/GrandHotel/admin/setup.php` — birinchi adminni yarating.
6. Sayt: `http://localhost/GrandHotel/` · Admin: `http://localhost/GrandHotel/admin/`

To‘liq, rasmli darajadagi tushuntirish: **[QOLLANMA.md](QOLLANMA.md)**.

## Ma’lumotlar bazasi

| Jadval | Ustunlar |
|---|---|
| `rooms` | id, room_name (UNIQUE), description, price (>0), capacity, image, status (`active`/`inactive`), created_at, updated_at |
| `bookings` | id, customer_name, email, phone, room_id (**FOREIGN KEY → rooms.id**), check_in, check_out, guests, total_price, status (`new`/`confirmed`/`rejected`), created_at + qo‘shimcha: adults, children, children_ages, special_requests |
| `admins` | id, username (UNIQUE), password (`password_hash`), created_at |

Indekslar: `rooms.status`, `bookings(room_id, check_in, check_out)`, `bookings.status`, `bookings.email`.
`bookings` dagi qo‘shimcha ustunlar mavjud formadagi ma’lumotlar (kattalar, bolalar, bolalar yoshi, istaklar) yo‘qolmasligi uchun qo‘shilgan; `guests = adults + children`.

## API

| Metod | Manzil | Kim | Vazifa |
|---|---|---|---|
| GET | `api/rooms.php` | hamma | faol xonalar |
| GET | `api/rooms.php?all=1` | admin | barcha xonalar |
| POST | `api/rooms.php` | admin | xona qo‘shish |
| PUT | `api/rooms.php?id=N` | admin | xonani tahrirlash / holat |
| PUT | `api/rooms.php?action=prices` | admin | narxlarni saqlash |
| DELETE | `api/rooms.php?id=N` | admin | xonani o‘chirish |
| POST | `api/bookings.php` | hamma (CSRF) | bron yaratish |
| GET | `api/bookings.php` | admin | bronlar ro‘yxati |
| PUT | `api/bookings.php?id=N` | admin | tahrirlash / tasdiqlash |
| DELETE | `api/bookings.php?id=N` | admin | o‘chirish |
| GET | `api/csrf.php` | hamma | CSRF token |

Barcha o‘zgartiruvchi so‘rovlar `X-CSRF-Token` sarlavhasini talab qiladi. Javob kodlari:
`200/201` — muvaffaqiyat, `400` — noto‘g‘ri ID/JSON, `401` — login kerak, `404` — topilmadi,
`409` — sana to‘qnashuvi yoki broni bor xonani o‘chirish, `419` — CSRF xato, `422` — validatsiya, `429` — ko‘p login urinish.

## Xavfsizlik

| Tahdid | Himoya |
|---|---|
| SQL Injection | Faqat PDO prepared statements, `ATTR_EMULATE_PREPARES = false`, ID’lar qat’iy tekshiriladi |
| XSS | PHP’da `htmlspecialchars()` (`e()`), JS’da `escapeHTML()` / `textContent` |
| CSRF | Har sessiyaga tasodifiy token, `hash_equals()`, cookie `SameSite=Strict`; logout ham faqat POST |
| Parollar | `password_hash()` / `password_verify()`, kodda standart parol yo‘q |
| Sessiya | `httponly`, `use_strict_mode`, `session_regenerate_id()` login’da, 30 daqiqa harakatsizlik, brauzer o‘zgarsa chiqarish |
| Brute-force | 5 noto‘g‘ri urinishdan keyin 5 daqiqa blok |
| Maxfiy ma’lumot | `config/config.php` `.gitignore` da; `.htaccess` `config/`, `classes/`, `database/`, `tests/` ni yopadi |
| Narxni soxtalashtirish | `total_price` mijozdan olinmaydi — serverda hisoblanadi |

## Testlar

```
C:\xampp\php\php.exe tests\run_tests.php http://localhost/GrandHotel admin
```
Natija: **65 / 65** — batafsil [TEST_NATIJALARI.md](TEST_NATIJALARI.md).

## Talablar

- PHP **8.1** yoki yangiroq (`pdo_mysql` kengaytmasi bilan; testlar uchun `curl`)
- MySQL 5.7+ / MariaDB 10.3+
- Apache (`.htaccess` himoyasi uchun) — XAMPP 8.1+ yoki hosting
