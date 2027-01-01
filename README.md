# GRAND HOTEL — mehmonxona veb-sayti (PHP OOP + MySQL)

Web dasturlash fanidan o‘quv loyihasi. Saytning mavjud HTML/CSS dizayni saqlangan. Ma’lumotlar `localStorage` o‘rniga MySQL bazasida saqlanadi.

## Texnologiyalar

| Qism | Texnologiyalar |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (Fetch API), o‘zbek, rus va ingliz tillari |
| Backend | PHP 8.1+, OOP, PDO va prepared statements |
| Baza | MySQL 5.7+ yoki MariaDB 10.3+ |
| Server | Apache (XAMPP) yoki PHP va MySQL qo‘llaydigan hosting |

> **Muhim:** GitHub Pages PHP va MySQL kodlarini ishga tushirmaydi. GitHub’da kod saqlanadi; saytni ishlatish uchun XAMPP yoki PHP va MySQL qo‘llaydigan hosting kerak.

## Imkoniyatlar

### Mijozlar uchun
- Xonalar ro‘yxati va narxlari MySQL bazasidan olinadi.
- Bron formasi PHP API orqali bazaga yozadi.
- Umumiy narx serverda hisoblanadi: `xona narxi × tunlar soni`.
- Bir xona bir xil sanalar oralig‘ida ikki marta bron qilinishining oldi serverda tekshiriladi.
- Xatolar foydalanuvchi tanlagan tilda ko‘rsatiladi.

### Administrator uchun
`admin/` katalogidagi panel login va parol bilan himoyalangan.
- Xonalarni qo‘shish, ko‘rish, tahrirlash va o‘chirish.
- Xona narxi va holatini boshqarish.
- Bronlarni ko‘rish, qidirish, tasdiqlash, rad etish, tahrirlash va o‘chirish.
- Bron tahrirlanganda narxni serverda qayta hisoblash.
- Jami, yangi va tasdiqlangan bronlar hamda taxminiy tushum statistikasi.

## Loyiha tuzilmasi

```text
GrandHotel/
├── index.html
├── rooms.html
├── booking.html
├── admin.html
├── style.css
├── app.js
├── admin/
│   ├── index.php
│   ├── login.php
│   ├── logout.php
│   └── setup.php
├── api/
│   ├── rooms.php
│   ├── bookings.php
│   └── csrf.php
├── classes/
│   ├── Database.php
│   ├── Room.php
│   ├── Booking.php
│   ├── Admin.php
│   ├── Validator.php
│   ├── Csrf.php
│   ├── Api.php
│   └── ValidationException.php
├── config/
│   ├── bootstrap.php
│   ├── config.example.php
│   └── config.php  # Maxfiy sozlamalar; GitHub’ga yuklanmasin
├── database/
│   ├── grandhotel.sql
│   ├── grandhotel_hosting.sql
│   └── create_admin.php
├── assets/
│   ├── css/admin.css
│   └── js/admin.js
├── tests/
│   └── run_tests.php
├── .gitignore
└── .htaccess
```

Ushbu tuzilma namunaviy. GitHub’ga faqat loyihangizda haqiqatda mavjud fayllarni joylang. `config/config.php` ichida maxfiy ma’lumotlar bo‘lsa, uni repozitoriyga yuklamang.

## XAMPP orqali o‘rnatish

1. Loyihani `C:\xampp\htdocs\GrandHotel` papkasiga joylang.
2. XAMPP Control Panel’da **Apache** va **MySQL** xizmatlarini ishga tushiring.
3. `http://localhost/phpmyadmin` manzilini oching.
4. **Import** bo‘limidan `database/grandhotel.sql` faylini tanlab, import qiling.
5. `config/config.example.php` faylidan nusxa olib, uni `config/config.php` deb nomlang.
6. `config/config.php` ichidagi baza sozlamalarini muhitingizga moslang. `setup_key` uchun maxfiy qiymat kiriting.
7. `http://localhost/GrandHotel/admin/setup.php` orqali birinchi administratorni yarating.
8. Sayt: `http://localhost/GrandHotel/`
9. Admin panel: `http://localhost/GrandHotel/admin/`

Birinchi administrator yaratilgach, `setup.php` faylini loyiha ko‘rsatmalariga muvofiq himoyalang yoki o‘chiring.

## Ma’lumotlar bazasi

| Jadval | Asosiy ustunlar |
|---|---|
| `rooms` | `id`, `room_name`, `description`, `price`, `capacity`, `image`, `status`, `created_at`, `updated_at` |
| `bookings` | `id`, `customer_name`, `email`, `phone`, `room_id`, `check_in`, `check_out`, `guests`, `total_price`, `status`, `created_at` |
| `admins` | `id`, `username`, `password`, `created_at` |

Qo‘shimcha ustunlar va aniq jadval tuzilmasini `database/grandhotel.sql` faylidan tekshiring.

## API

| Metod | Manzil | Vazifasi |
|---|---|---|
| GET | `api/rooms.php` | Faol xonalarni olish |
| GET | `api/rooms.php?all=1` | Admin uchun barcha xonalarni olish |
| POST | `api/rooms.php` | Xona qo‘shish |
| PUT | `api/rooms.php?id=N` | Xonani tahrirlash |
| PUT | `api/rooms.php?action=prices` | Narxlarni yangilash |
| DELETE | `api/rooms.php?id=N` | Xonani o‘chirish |
| POST | `api/bookings.php` | Bron yaratish |
| GET | `api/bookings.php` | Admin uchun bronlar ro‘yxati |
| PUT | `api/bookings.php?id=N` | Bronni tahrirlash yoki holatini o‘zgartirish |
| DELETE | `api/bookings.php?id=N` | Bronni o‘chirish |
| GET | `api/csrf.php` | CSRF token olish |

Ma’lumotni o‘zgartiruvchi so‘rovlar loyiha kodida belgilangan CSRF tokenni talab qiladi.

## Xavfsizlik

Quyidagi himoya usullari loyiha kodida mavjud bo‘lishi va amalda tekshirilishi kerak:
- PDO prepared statements orqali SQL injection xavfini kamaytirish.
- HTML chiqishlarini xavfsiz kodlash orqali XSS xavfini kamaytirish.
- CSRF token orqali so‘rovlarni tekshirish.
- Parollarni `password_hash()` va `password_verify()` bilan boshqarish.
- Administrator sessiyalarini himoyalash.
- Bron narxini mijoz yuborgan qiymatdan emas, serverda hisoblash.
- Maxfiy sozlamalarni GitHub’ga yuklamaslik.

## Testlarni ishga tushirish

Agar `tests/run_tests.php` fayli mavjud bo‘lsa, Windows CMD oynasida quyidagi buyruqni ishga tushiring:

```bat
C:\xampp\php\php.exe tests\run_tests.php http://localhost/GrandHotel
```

Test natijasini faqat testlarni ishga tushirgandan keyin ko‘rsating. Testlar bajarilmagan bo‘lsa, `65/65` kabi natijani tasdiqlangan deb yozmang.

## Talablar

- PHP 8.1 yoki undan yangi versiya.
- `pdo_mysql` PHP kengaytmasi.
- MySQL 5.7+ yoki MariaDB 10.3+.
- Apache (`.htaccess` qoidalari uchun).
- Testlar uchun loyiha talab qiladigan qo‘shimcha PHP kengaytmalari.

## Eslatma

GitHub repozitoriyiga kodlarni yuklash saytni internetda avtomatik ishga tushirmaydi. PHP va MySQL ishlashi uchun mos server kerak.
