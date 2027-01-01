
/* =========================
   GRAND HOTEL - JAVASCRIPT
========================= */

/* =========================
   [PHP+MySQL] SERVER BILAN ALOQA (API)
   Barcha sahifalar shu kichik yordamchi orqali PHP API'ga murojaat qiladi.
========================= */

const GrandHotelApi = (function () {
    const base = "api/";
    let csrfToken = null;

    async function request(path, options) {
        const response = await fetch(base + path, {
            credentials: "same-origin",
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json",
                ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {})
            },
            ...options
        });

        let data;
        try {
            data = await response.json();
        } catch {
            data = { success: false, message: "Server bilan aloqa yo‘q. Sayt PHP server orqali ochilganini tekshiring." };
        }

        if (!response.ok || data.success === false) {
            const error = new Error(data.message || "Xatolik yuz berdi.");
            error.status = response.status;
            error.fields = data.errors || {};
            throw error;
        }
        return data;
    }

    async function getToken(force) {
        if (!csrfToken || force) {
            csrfToken = null;
            const data = await request("csrf.php", { method: "GET" });
            csrfToken = data.token;
        }
        return csrfToken;
    }

    return {
        get(path) {
            return request(path, { method: "GET" });
        },

        // Ma'lumot yuborish (CSRF token bilan). Token eskirgan bo'lsa — bir marta qayta urinadi.
        async send(path, method, body) {
            try {
                await getToken(false);
                return await request(path, { method, body: JSON.stringify(body) });
            } catch (error) {
                if (error.status !== 419) throw error;
                await getToken(true);
                return request(path, { method, body: JSON.stringify(body) });
            }
        }
    };
})();

document.addEventListener("DOMContentLoaded", function () {
    // Kerakli elementlarni topamiz
    const bookingForm = document.getElementById("bookingForm");
    const roomType = document.getElementById("roomType");
    const checkIn = document.getElementById("checkIn");
    const checkOut = document.getElementById("checkOut");
    const adults = document.getElementById("adults");
    const children = document.getElementById("children");
    const childrenAges = document.getElementById("childrenAges");
    const totalPrice = document.getElementById("totalPrice");
    const nightCount = document.getElementById("nightCount");
    const bookingMessage = document.getElementById("bookingMessage");

    // Bugungi sanani YYYY-MM-DD formatiga o'tkazamiz
    function getToday() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // Sanalarni boshlang'ich sozlash
    if (checkIn && checkOut) {
        checkIn.min = getToday();
        checkOut.min = getToday();

        checkIn.addEventListener("change", function () {
            checkOut.min = checkIn.value || getToday();

            if (checkOut.value && checkOut.value <= checkIn.value) {
                checkOut.value = "";
            }

            updateTotal();
        });

        checkOut.addEventListener("change", updateTotal);
    }

    // URL orqali tanlangan xonani aniqlash
    if (roomType) {
        const params = new URLSearchParams(window.location.search);
        const selectedRoom = params.get("room");

        if (selectedRoom) {
            const optionExists = Array.from(roomType.options).some(
                option => option.value === selectedRoom
            );

            if (optionExists) {
                roomType.value = selectedRoom;
            }
        }

        roomType.addEventListener("change", updateTotal);
    }

    // Kattalar yoki bolalar soni o'zgarsa, narxni yangilash
    if (adults) {
        adults.addEventListener("change", updateTotal);
    }

    if (children) {
        children.addEventListener("change", function () {
            renderChildrenAges();
            updateTotal();
        });
    }

    // Bolalarning yoshini so'rash
   
function renderChildrenAges() {
    if (!childrenAges || !children) return;

    const language = localStorage.getItem("grandHotelLanguage") || "uz";

    const ageTranslations = {
        uz: {
            label: "bolaning yoshi",
            placeholder: "Yoshini tanlang",
            underOne: "1 yoshdan kichik",
            year: "yosh"
        },
        ru: {
            label: "Возраст ребёнка",
            placeholder: "Выберите возраст",
            underOne: "Младше 1 года",
            year: "лет"
        },
        en: {
            label: "Child's age",
            placeholder: "Select age",
            underOne: "Under 1 year",
            year: "years"
        }
    };

    const t = ageTranslations[language] || ageTranslations.uz;

    // Avval tanlangan yoshlarni saqlab olamiz
    const oldAges = Array.from(
        childrenAges.querySelectorAll("select")
    ).map(select => select.value);

    const count = Number(children.value);
    childrenAges.innerHTML = "";

    for (let i = 1; i <= count; i++) {
        const wrapper = document.createElement("div");
        const label = document.createElement("label");
        const select = document.createElement("select");

        label.textContent = `${i}- ${t.label}`;
        label.htmlFor = `childAge${i}`;

        select.id = `childAge${i}`;
        select.name = `childAge${i}`;
        select.required = true;

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = t.placeholder;
        placeholder.disabled = true;
        select.appendChild(placeholder);

        for (let age = 0; age <= 17; age++) {
            const option = document.createElement("option");
            option.value = String(age);

            option.textContent = age === 0
                ? t.underOne
                : `${age} ${t.year}`;

            select.appendChild(option);
        }

        // Oldingi tanlangan yoshni tiklaymiz
        if (oldAges[i - 1] !== undefined) {
            select.value = oldAges[i - 1];
        }

        wrapper.appendChild(label);
        wrapper.appendChild(select);
        childrenAges.appendChild(wrapper);
    }
}

        
    

    // Bir kechalik xona narxini olish
    function getRoomPrice() {
        if (!roomType || roomType.selectedIndex < 0) return 0;

        const selectedOption = roomType.options[roomType.selectedIndex];

        return Number(selectedOption.dataset.price) || 0;
    }

    // Mehmonxona narxini hisoblash
    function updateTotal() {
        if (!totalPrice || !nightCount) return;

        const price = getRoomPrice();
        const start = checkIn?.value;
        const end = checkOut?.value;

        if (!price || !start || !end) {
            totalPrice.textContent = "$0";
            nightCount.textContent = "Xona va sanalarni tanlang.";
            return;
        }

        const startDate = new Date(`${start}T00:00:00`);
        const endDate = new Date(`${end}T00:00:00`);
        const nights = Math.round(
            (endDate - startDate) / (1000 * 60 * 60 * 24)
        );

        if (nights <= 0) {
            totalPrice.textContent = "$0";
            nightCount.textContent = "Ketish sanasi kelish sanasidan keyin bo‘lishi kerak.";
            return;
        }

        const total = price * nights;

        totalPrice.textContent = `$${total.toLocaleString("en-US")}`;
        nightCount.textContent =
            `${nights} kecha × $${price} / kecha. Narx taxminiy.`;
    }

    // Xabar chiqarish
    function showMessage(message, type) {
        if (!bookingMessage) return;

        bookingMessage.textContent = message;
        bookingMessage.className = `booking-message ${type}`;
    }

    // Bron shaklini tekshirish va saqlash
    if (bookingForm) {
        bookingForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const start = checkIn.value;
            const end = checkOut.value;
            const price = getRoomPrice();

            if (start < getToday()) {
                showMessage("Kelish sanasi bugun yoki undan keyin bo‘lishi kerak.", "error");
                return;
            }

            const startDate = new Date(`${start}T00:00:00`);
            const endDate = new Date(`${end}T00:00:00`);
            const nights = Math.round(
                (endDate - startDate) / (1000 * 60 * 60 * 24)
            );

            if (!start || !end || nights <= 0) {
                showMessage("Iltimos, kelish va ketish sanalarini to‘g‘ri tanlang.", "error");
                return;
            }

            if (!price) {
                showMessage("Iltimos, xona turini tanlang.", "error");
                return;
            }

            // Bolalarning yoshi tanlanganini tekshiramiz
            const ageSelects = childrenAges
                ? childrenAges.querySelectorAll("select")
                : [];

            for (const select of ageSelects) {
                if (select.value === "") {
                    showMessage("Iltimos, har bir bolaning yoshini tanlang.", "error");
                    select.focus();
                    return;
                }
            }

            // [PHP+MySQL] Bron endi localStorage'ga emas, PHP API orqali MySQL'ga yuboriladi.
            // Narx (total_price) yuborilmaydi — server o'zi hisoblaydi.
            const selectedOption = roomType.options[roomType.selectedIndex];
            const roomId = Number(selectedOption?.dataset.roomId);

            if (!roomId) {
                showMessage("Xonalar ro‘yxati serverdan yuklanmadi. Sahifani yangilab ko‘ring.", "error");
                return;
            }

            const booking = {
                lang: localStorage.getItem("grandHotelLanguage") || "uz",
                customer_name: document.getElementById("guestName").value.trim(),
                email: document.getElementById("guestEmail").value.trim(),
                phone: document.getElementById("guestPhone").value.trim(),
                room_id: roomId,
                check_in: start,
                check_out: end,
                adults: Number(adults.value),
                children: Number(children.value),
                children_ages: Array.from(ageSelects).map(select => Number(select.value)),
                special_requests: document.getElementById("specialRequests").value.trim()
            };

            const submitButton = bookingForm.querySelector("button[type=submit]");
            if (submitButton) submitButton.disabled = true;

            GrandHotelApi.send("bookings.php", "POST", booking)
                .then(function (result) {
                    showMessage(result.message, "success");

                    bookingForm.reset();
                    childrenAges.innerHTML = "";
                    checkIn.min = getToday();
                    checkOut.min = getToday();
                    updateTotal();
                })
                .catch(function (error) {
                    // Server validatsiya xatolarini tushunarli ko'rinishda chiqaramiz
                    const details = Object.values(error.fields || {});
                    const unique = details.filter(text => text !== error.message);
                    showMessage(
                        unique.length ? `${error.message} ${unique.join(" ")}` : error.message,
                        "error"
                    );
                })
                .finally(function () {
                    if (submitButton) submitButton.disabled = false;
                });
        });
    }

    // Til almashtirilganda bolalar yoshi ro'yxati ham tarjima qilinishi uchun
    // (til bloki bu funksiyani chaqiradi; avval u ko'rinmagani uchun xato berardi)
    window.renderChildrenAges = renderChildrenAges;

    // Sahifa ochilganda boshlang'ich qiymatlarni sozlash
    renderChildrenAges();
    updateTotal();
});

/* =========================
   GRAND HOTEL - ADMIN PANEL
   [PHP+MySQL] Admin panel kodi assets/js/admin.js fayliga ko'chirildi.
   Admin panel endi himoyalangan admin/index.php sahifasida ishlaydi
   va ma'lumotlarni localStorage'dan emas, MySQL'dan oladi.
========================= */


/* =========================
   XONA NARXLARINI BRON
   SAHIFASIGA UZATISH
   [PHP+MySQL] Narxlar endi localStorage'dan emas, MySQL'dan
   (api/rooms.php) olinadi. Admin qo'shgan yangi xonalar ham
   ro'yxatga qo'shiladi, nofaol xonalar esa olib tashlanadi.
========================= */

document.addEventListener("DOMContentLoaded", function () {
    const roomSelect = document.getElementById("roomType");
    if (!roomSelect) return;

    const perNight = { uz: "kecha", ru: "ночь", en: "night" };

    function currentLanguage() {
        return localStorage.getItem("grandHotelLanguage") || "uz";
    }

    // Variant matni: "Standard Room — $65 / kecha" (tanlangan tilda)
    function updateOptionLabels() {
        const word = perNight[currentLanguage()] || perNight.uz;

        Array.from(roomSelect.options).forEach(option => {
            if (!option.dataset.roomId) return;
            option.textContent =
                `${option.value} — $${Number(option.dataset.price)} / ${word}`;
        });
    }

    GrandHotelApi.get("rooms.php")
        .then(function (result) {
            const rooms = Array.isArray(result.data) ? result.data : [];
            const urlRoom = new URLSearchParams(window.location.search).get("room");
            const previous = roomSelect.value || urlRoom || "";
            const placeholder = roomSelect.options[0];

            // Bazada yo'q yoki nofaol xonalarni ro'yxatdan olib tashlaymiz
            Array.from(roomSelect.options).forEach(option => {
                if (option !== placeholder && !rooms.some(r => r.room_name === option.value)) {
                    option.remove();
                }
            });

            rooms.forEach(function (room) {
                let option = Array.from(roomSelect.options)
                    .find(o => o.value === room.room_name);

                if (!option) {
                    option = document.createElement("option");
                    option.value = room.room_name;
                    roomSelect.appendChild(option);
                }

                option.dataset.roomId = room.id;
                option.dataset.price = room.price;
                option.dataset.capacity = room.capacity;
                // Narx bazadan kelgani uchun statik tarjima matni ishlatilmaydi
                option.removeAttribute("data-i18n");
            });

            if (Array.from(roomSelect.options).some(o => o.value === previous)) {
                roomSelect.value = previous;
            }

            updateOptionLabels();
            roomSelect.dispatchEvent(new Event("change"));
        })
        .catch(function (error) {
            console.error("Xona narxlarini yuklashda xato:", error);
        });

    document.getElementById("languageSelect")
        ?.addEventListener("change", function () {
            // til bloki localStorage'ni yangilagandan keyin ishlashi uchun
            setTimeout(updateOptionLabels, 0);
        });
});


/* =========================
   XONALAR SAHIFASI (rooms.html)
   [PHP+MySQL] Narxlar MySQL'dan olinadi. Mavjud kartochkalar
   dizayni o'zgarmaydi; admin qo'shgan yangi xonalar shu
   dizayndagi kartochka sifatida qo'shiladi, nofaol xonalar yashiriladi.
========================= */

document.addEventListener("DOMContentLoaded", function () {
    const grid = document.querySelector(".rooms-grid");
    if (!grid) return;

    const texts = {
        uz: { perNight: "kecha", book: "Xona bron qilish", guests: "mehmon" },
        ru: { perNight: "ночь", book: "Забронировать номер", guests: "гостей" },
        en: { perNight: "night", book: "Book a Room", guests: "guests" }
    };

    function t() {
        return texts[localStorage.getItem("grandHotelLanguage") || "uz"] || texts.uz;
    }

    function createCard(room) {
        const card = document.createElement("article");
        card.className = "room-card";

        const img = document.createElement("img");
        img.src = room.image || "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80";
        img.alt = room.room_name;

        const content = document.createElement("div");
        content.className = "room-content";

        const type = document.createElement("span");
        type.className = "room-type";
        type.textContent = "GRAND HOTEL";

        const title = document.createElement("h2");
        title.textContent = room.room_name; // textContent — XSS himoyasi

        const description = document.createElement("p");
        description.textContent = room.description || "";

        const list = document.createElement("ul");
        const capacity = document.createElement("li");
        capacity.className = "room-capacity";
        capacity.dataset.capacity = room.capacity;
        capacity.textContent = `👥 ${room.capacity} ${t().guests}`;
        list.appendChild(capacity);

        const bottom = document.createElement("div");
        bottom.className = "room-bottom";

        const price = document.createElement("p");
        const strong = document.createElement("strong");
        const night = document.createElement("span");
        night.dataset.i18n = "perNight";
        night.textContent = t().perNight;
        price.append(strong, " / ", night);

        const link = document.createElement("a");
        link.className = "btn";
        link.dataset.i18n = "book";
        link.href = "booking.html?room=" + encodeURIComponent(room.room_name);
        link.textContent = t().book;

        bottom.append(price, link);
        content.append(type, title, description, list, bottom);
        card.append(img, content);
        grid.appendChild(card);
        return card;
    }

    GrandHotelApi.get("rooms.php")
        .then(function (result) {
            const rooms = Array.isArray(result.data) ? result.data : [];
            const cards = Array.from(grid.querySelectorAll(".room-card"));

            // Mavjud kartochkalar: narxni yangilash, nofaol/o'chirilganini yashirish
            cards.forEach(function (card) {
                const name = card.querySelector("h2")?.textContent.trim();
                const room = rooms.find(r => r.room_name === name);
                card.style.display = room ? "" : "none";
                if (room) {
                    card.querySelector(".room-bottom strong").textContent = `$${Number(room.price)}`;
                }
            });

            // Admin qo'shgan yangi xonalar
            rooms.forEach(function (room) {
                const exists = cards.some(
                    card => card.querySelector("h2")?.textContent.trim() === room.room_name
                );
                if (!exists) {
                    const card = createCard(room);
                    card.querySelector(".room-bottom strong").textContent = `$${Number(room.price)}`;
                }
            });
        })
        .catch(function (error) {
            console.error("Xonalarni yuklashda xato:", error);
        });

    // Til almashtirilganda yangi kartochkalardagi "mehmon" so'zini ham tarjima qilamiz
    document.getElementById("languageSelect")
        ?.addEventListener("change", function () {
            setTimeout(function () {
                grid.querySelectorAll(".room-capacity").forEach(function (item) {
                    item.textContent = `👥 ${item.dataset.capacity} ${t().guests}`;
                });
            }, 0);
        });
});

/* GRAND HOTEL — TIL TANLASH TIZIMI */

document.addEventListener("DOMContentLoaded", function () {
    const languageSelect = document.getElementById("languageSelect");

    if (!languageSelect) return;

    const translations = {
        uz: {
            home: "Bosh sahifa",
            rooms: "Xonalar",
            services: "Xizmatlar",
            about: "Biz haqimizda",
            contact: "Aloqa",
            book: "Xona bron qilish",

            welcome: "GRAND HOTEL’GA XUSH KELIBSIZ",
heroTitle: "Hashamat va qulaylik",
heroSubtitle: "bir joyda",
heroDescription: "Siz uchun unutilmas dam olish, zamonaviy xonalar va yuqori darajadagi xizmatlar.",
viewRooms: "Xonalarni ko‘rish",
learnMore: "Batafsil ma’lumot",
hotel: "Mehmonxona",
guestService: "Mehmonlar xizmati",
comfort: "Qulaylik",


servicesEyebrow: "BIZNING IMKONIYATLAR",
servicesTitle: "Siz uchun barcha qulayliklar",
restaurant: "Restoran",
pool: "Ochiq va yopiq hovuz",
spa: "Spa va sauna",
fitness: "Fitness markazi",
wifi: "Bepul Wi-Fi",
transfer: "Aeroport transferi",
parking: "Bepul avtoturargoh",
roomService: "Xona xizmati",


aboutEyebrow: "BIZ HAQIMIZDA",
aboutTitle: "O‘zingizni uyingizdagidek his qiling",
aboutDescription: "Grand Hotel — dam olish, ish safari va oilaviy sayohatlar uchun yaratilgan zamonaviy mehmonxona.",
luxuryRooms: "Hashamatli xonalar",
luxuryRoomsDescription: "Har qanday ehtiyojga mos, shinam va zamonaviy xonalar.",
relaxation: "Dam olish maskani",
relaxationDescription: "Hovuz, spa va sauna bilan maroqli hordiq chiqaring.",
excellentService: "A'lo darajadagi xizmat",
excellentServiceDescription: "Mehmonlar qulayligi uchun e’tiborli va samimiy xizmat.",


bannerEyebrow: "SIZNI KUTAMIZ",
bannerTitle: "Unutilmas dam olishni bugun boshlang",
bannerDescription: "O‘zingizga mos xonani tanlang va bron so‘rovingizni yuboring.",
bannerButton: "Bron qilish →",



footerSlogan: "Qulaylik, nafislik va samimiy xizmat.",
footerPhone: "Telefon:",
footerCopyright: "© 2026 Grand Hotel. O‘quv loyihasi.",


roomsEyebrow: "GRAND HOTEL XONALARI",
roomsTitle: "Sizga mos xonani tanlang",
roomsDescription: "Har bir xona — qulaylik, nafislik va xotirjamlik uyg‘unligi.",


standardLabel: "QULAY VA SHINAM",
standardDescription: "Yolg‘iz sayohatchilar yoki juftliklar uchun shinam xona.",
standardBed: "🛏️ 1 ta katta karavot",
standardWifi: "📶 Bepul Wi-Fi",
standardAir: "❄️ Konditsioner",
standardBath: "🚿 Shaxsiy hammom",
perNight: "kecha",

bookingPageTitle: "Xona bron qilish | Grand Hotel",
bookingEyebrow: "GRAND HOTEL",
bookingHeroTitle: "O‘z dam olishingizni rejalashtiring",
bookingHeroDescription: "Ma’lumotlarni kiriting va bron so‘rovingizni yuboring.",
bookingWelcome: "SIZNI KUTAMIZ",
bookingIntroTitle: "Qulaylik sari birinchi qadam",
bookingIntroDescription: "Sizga mos xonani tanlang, safar sanalarini belgilang va aloqa ma’lumotlaringizni kiriting.",

modernRooms: "Zamonaviy xonalar",
modernRoomsDescription: "Turli ehtiyojlarga mos xona variantlari.",
easyBooking: "Qulay bron so‘rovi",
easyBookingDescription: "Ma’lumotlaringizni bir joyda yuboring.",
guestAttention: "Mehmonlar uchun e’tibor",
guestAttentionDescription: "Har bir mehmon uchun qulay dam olish.",

bookingFormTitle: "Bron ma’lumotlari",
requiredFields: "Barcha yulduzchali maydonlar majburiy.",
guestNameLabel: "Ism va familiya *",
guestEmailLabel: "Elektron pochta *",
guestPhoneLabel: "Telefon raqami *",
roomTypeLabel: "Xona turi *",
selectRoom: "Xonani tanlang",
roomStandard: "Standard Room — $65 / kecha",
roomDeluxe: "Deluxe Room — $95 / kecha",
roomLuxury: "Luxury Suite — $160 / kecha",
roomFamily: "Family Room — $130 / kecha",
roomPresidential: "Presidential Suite — $300 / kecha",

checkInLabel: "Kelish sanasi *",
checkOutLabel: "Ketish sanasi *",
adultsLabel: "Kattalar soni *",
onePerson: "1 kishi",
twoPeople: "2 kishi",
threePeople: "3 kishi",
fourPeople: "4 kishi",
childrenLabel: "Bolalar soni",
noChildren: "Bolalar yo‘q",
oneChild: "1 bola",
twoChildren: "2 bola",
threeChildren: "3 bola",

specialRequestsLabel: "Qo‘shimcha istaklar",
estimatedTotal: "Taxminiy umumiy narx",
selectRoomAndDates: "Xona va sanalarni tanlang.",
sendBooking: "Bron so‘rovini yuborish",
demoNote: "Bu o‘quv loyihasi. So‘rov serverga yuboriladi va MySQL bazasida saqlanadi; bron administrator tasdiqlagach haqiqiy hisoblanadi.",

deluxeLabel: "QO‘SHIMCHA QULAYLIK",
deluxeDescription: "Kengroq maydon va zamonaviy interyerga ega xona.",
deluxeBed: "🛏️ Katta karavot",
deluxeTea: "☕ Choy va qahva",
deluxeTv: "📺 Smart televizor",
deluxeFridge: "🧊 Mini muzlatkich",

luxuryLabel: "HASHAMATLI DAM OLISH",
luxuryDescription: "Maxsus dam olish uchun nafis bezatilgan keng xona.",
luxuryLounge: "🛋️ Alohida dam olish zonasi",
luxuryBath: "🛁 Keng hammom",
luxuryTea: "☕ Choy va qahva",
luxuryPremium: "✨ Premium jihozlar",

familyLabel: "OILAVIY SAYOHAT",
familyDescription: "Oila bilan qulay dam olish uchun mo‘ljallangan xona.",
familyBeds: "🛏️ Bir nechta yotoq joyi",
familyLayout: "👨‍👩‍👧 Oilaviy joylashuv",
familyTv: "📺 Televizor",
familyFridge: "🧊 Mini muzlatkich",

presidentialLabel: "ENG YUQORI DARAJA",
presidentialDescription: "Keng maydon, nafis interyer va premium qulayliklar.",
presidentialRoom: "👑 Keng hashamatli xona",
presidentialLounge: "🛋️ Alohida mehmonxona zonasi",
presidentialBath: "🛁 Premium hammom",
presidentialService: "⭐ Maxsus xona xizmati",

bookingSaveError: "So‘rovni saqlab bo‘lmadi. Brauzer sozlamalarini tekshiring.",

        },

     

        ru: {
            home: "Главная",
            rooms: "Номера",
            services: "Услуги",
            about: "О нас",
            contact: "Контакты",
            book: "Забронировать номер",

            welcome: "ДОБРО ПОЖАЛОВАТЬ В GRAND HOTEL",
heroTitle: "Роскошь и комфорт",
heroSubtitle: "в одном месте",
heroDescription: "Незабываемый отдых, современные номера и обслуживание высокого уровня.",
viewRooms: "Посмотреть номера",
learnMore: "Подробнее",
hotel: "Отель",
guestService: "Сервис для гостей",
comfort: "Комфорт",
        

        
servicesEyebrow: "НАШИ ВОЗМОЖНОСТИ",
servicesTitle: "Все удобства для вас",
restaurant: "Ресторан",
pool: "Открытый и крытый бассейн",
spa: "Спа и сауна",
fitness: "Фитнес-центр",
wifi: "Бесплатный Wi-Fi",
transfer: "Трансфер из аэропорта",
parking: "Бесплатная парковка",
roomService: "Обслуживание номеров",



aboutEyebrow: "О НАС",
aboutTitle: "Почувствуйте себя как дома",
aboutDescription: "Grand Hotel — современный отель для отдыха, деловых поездок и семейных путешествий.",
luxuryRooms: "Роскошные номера",
luxuryRoomsDescription: "Уютные и современные номера для любых потребностей.",
relaxation: "Зона отдыха",
relaxationDescription: "Насладитесь отдыхом в бассейне, спа и сауне.",
excellentService: "Отличный сервис",
excellentServiceDescription: "Внимательное и доброжелательное обслуживание для вашего комфорта.",


bannerEyebrow: "МЫ ВАС ЖДЁМ",
bannerTitle: "Начните незабываемый отдых сегодня",
bannerDescription: "Выберите подходящий номер и отправьте заявку на бронирование.",
bannerButton: "Забронировать →",



footerSlogan: "Комфорт, элегантность и искренний сервис.",
footerPhone: "Телефон:",
footerCopyright: "© 2026 Grand Hotel. Учебный проект.",



roomsEyebrow: "НОМЕРА GRAND HOTEL",
roomsTitle: "Выберите подходящий номер",
roomsDescription: "Каждый номер сочетает комфорт, элегантность и спокойствие.",


standardLabel: "УЮТ И КОМФОРТ",
standardDescription: "Уютный номер для путешественников-одиночек и пар.",
standardBed: "🛏️ Одна большая кровать",
standardWifi: "📶 Бесплатный Wi-Fi",
standardAir: "❄️ Кондиционер",
standardBath: "🚿 Собственная ванная комната",
perNight: "ночь",

bookingPageTitle: "Бронирование номера | Grand Hotel",
bookingEyebrow: "GRAND HOTEL",
bookingHeroTitle: "Спланируйте свой отдых",
bookingHeroDescription: "Введите данные и отправьте заявку на бронирование.",
bookingWelcome: "МЫ ВАС ЖДЁМ",
bookingIntroTitle: "Первый шаг к комфорту",
bookingIntroDescription: "Выберите подходящий номер, укажите даты поездки и введите контактные данные.",

modernRooms: "Современные номера",
modernRoomsDescription: "Варианты номеров для разных потребностей.",
easyBooking: "Удобное бронирование",
easyBookingDescription: "Отправьте все данные в одном месте.",
guestAttention: "Забота о гостях",
guestAttentionDescription: "Комфортный отдых для каждого гостя.",

bookingFormTitle: "Данные бронирования",
requiredFields: "Все поля со звёздочкой обязательны.",
guestNameLabel: "Имя и фамилия *",
guestEmailLabel: "Электронная почта *",
guestPhoneLabel: "Номер телефона *",
roomTypeLabel: "Тип номера *",
selectRoom: "Выберите номер",
roomStandard: "Standard Room — $65 / ночь",
roomDeluxe: "Deluxe Room — $95 / ночь",
roomLuxury: "Luxury Suite — $160 / ночь",
roomFamily: "Family Room — $130 / ночь",
roomPresidential: "Presidential Suite — $300 / ночь",

checkInLabel: "Дата заезда *",
checkOutLabel: "Дата выезда *",
adultsLabel: "Количество взрослых *",
onePerson: "1 человек",
twoPeople: "2 человека",
threePeople: "3 человека",
fourPeople: "4 человека",
childrenLabel: "Количество детей",
noChildren: "Без детей",
oneChild: "1 ребёнок",
twoChildren: "2 ребёнка",
threeChildren: "3 ребёнка",

specialRequestsLabel: "Дополнительные пожелания",
estimatedTotal: "Примерная общая стоимость",
selectRoomAndDates: "Выберите номер и даты.",
sendBooking: "Отправить заявку",
demoNote: "Это учебный проект. Заявка отправляется на сервер и сохраняется в базе MySQL; бронь действительна после подтверждения администратором.",

deluxeLabel: "ДОПОЛНИТЕЛЬНЫЙ КОМФОРТ",
deluxeDescription: "Номер с просторной площадью и современным интерьером.",
deluxeBed: "🛏️ Большая кровать",
deluxeTea: "☕ Чай и кофе",
deluxeTv: "📺 Смарт-телевизор",
deluxeFridge: "🧊 Мини-холодильник",

luxuryLabel: "РОСКОШНЫЙ ОТДЫХ",
luxuryDescription: "Просторный номер с элегантным дизайном для особого отдыха.",
luxuryLounge: "🛋️ Отдельная зона отдыха",
luxuryBath: "🛁 Просторная ванная",
luxuryTea: "☕ Чай и кофе",
luxuryPremium: "✨ Премиальное оснащение",

familyLabel: "СЕМЕЙНОЕ ПУТЕШЕСТВИЕ",
familyDescription: "Номер для комфортного отдыха всей семьёй.",
familyBeds: "🛏️ Несколько спальных мест",
familyLayout: "👨‍👩‍👧 Семейное размещение",
familyTv: "📺 Телевизор",
familyFridge: "🧊 Мини-холодильник",

presidentialLabel: "ВЫСШИЙ УРОВЕНЬ",
presidentialDescription: "Просторный номер, элегантный интерьер и премиальные удобства.",
presidentialRoom: "👑 Просторный роскошный номер",
presidentialLounge: "🛋️ Отдельная гостиная зона",
presidentialBath: "🛁 Ванная премиум-класса",
presidentialService: "⭐ Особое обслуживание номера",

bookingSaveError: "Не удалось сохранить заявку. Проверьте настройки браузера.",
     },

        en: {
            home: "Home",
            rooms: "Rooms",
            services: "Services",
            about: "About Us",
            contact: "Contact",
            book: "Book a Room",

            welcome: "WELCOME TO GRAND HOTEL",
heroTitle: "Luxury and comfort",
heroSubtitle: "in one place",
heroDescription: "An unforgettable stay, modern rooms and high-quality service.",
viewRooms: "Explore Rooms",
learnMore: "Learn More",
hotel: "Hotel",
guestService: "Guest Service",
comfort: "Comfort",



servicesEyebrow: "OUR FACILITIES",
servicesTitle: "Every comfort for you",
restaurant: "Restaurant",
pool: "Indoor and outdoor pools",
spa: "Spa and sauna",
fitness: "Fitness center",
wifi: "Free Wi-Fi",
transfer: "Airport transfer",
parking: "Free parking",
roomService: "Room service",


aboutEyebrow: "ABOUT US",
aboutTitle: "Feel at home",
aboutDescription: "Grand Hotel is a modern hotel designed for holidays, business trips and family travel.",
luxuryRooms: "Luxury Rooms",
luxuryRoomsDescription: "Comfortable and modern rooms to suit every need.",
relaxation: "Relaxation Area",
relaxationDescription: "Enjoy a relaxing time in our pool, spa and sauna.",
excellentService: "Excellent Service",
excellentServiceDescription: "Attentive and friendly service for your comfort.",


bannerEyebrow: "WE WELCOME YOU",
bannerTitle: "Start an unforgettable stay today",
bannerDescription: "Choose a room that suits you and submit your booking request.",
bannerButton: "Book Now →",


footerSlogan: "Comfort, elegance and friendly service.",
footerPhone: "Phone:",
footerCopyright: "© 2026 Grand Hotel. Educational project.",


roomsEyebrow: "GRAND HOTEL ROOMS",
roomsTitle: "Choose a Room That Suits You",
roomsDescription: "Every room combines comfort, elegance and tranquility.",


standardLabel: "COMFORT AND COZINESS",
standardDescription: "A cozy room for solo travelers or couples.",
standardBed: "🛏️ One large bed",
standardWifi: "📶 Free Wi-Fi",
standardAir: "❄️ Air conditioning",
standardBath: "🚿 Private bathroom",
perNight: "night",

bookingPageTitle: "Room Booking | Grand Hotel",
bookingEyebrow: "GRAND HOTEL",
bookingHeroTitle: "Plan Your Stay",
bookingHeroDescription: "Enter your details and submit your booking request.",
bookingWelcome: "WE WELCOME YOU",
bookingIntroTitle: "Your First Step Towards Comfort",
bookingIntroDescription: "Choose a suitable room, select your travel dates and enter your contact details.",

modernRooms: "Modern Rooms",
modernRoomsDescription: "Room options to suit different needs.",
easyBooking: "Easy Booking",
easyBookingDescription: "Submit all your information in one place.",
guestAttention: "Guest Care",
guestAttentionDescription: "A comfortable stay for every guest.",

bookingFormTitle: "Booking Information",
requiredFields: "All fields marked with an asterisk are required.",
guestNameLabel: "Full Name *",
guestEmailLabel: "Email Address *",
guestPhoneLabel: "Phone Number *",
roomTypeLabel: "Room Type *",
selectRoom: "Select a room",
roomStandard: "Standard Room — $65 / night",
roomDeluxe: "Deluxe Room — $95 / night",
roomLuxury: "Luxury Suite — $160 / night",
roomFamily: "Family Room — $130 / night",
roomPresidential: "Presidential Suite — $300 / night",

checkInLabel: "Check-in Date *",
checkOutLabel: "Check-out Date *",
adultsLabel: "Number of Adults *",
onePerson: "1 person",
twoPeople: "2 people",
threePeople: "3 people",
fourPeople: "4 people",
childrenLabel: "Number of Children",
noChildren: "No children",
oneChild: "1 child",
twoChildren: "2 children",
threeChildren: "3 children",

specialRequestsLabel: "Special Requests",
estimatedTotal: "Estimated Total Price",
selectRoomAndDates: "Select a room and dates.",
sendBooking: "Send Booking Request",
demoNote: "This is an educational project. The request is sent to the server and stored in a MySQL database; the booking is valid once an administrator confirms it.",


deluxeLabel: "EXTRA COMFORT",
deluxeDescription: "A room with extra space and a modern interior.",
deluxeBed: "🛏️ Large bed",
deluxeTea: "☕ Tea and coffee",
deluxeTv: "📺 Smart TV",
deluxeFridge: "🧊 Mini fridge",

luxuryLabel: "LUXURY STAY",
luxuryDescription: "A spacious, elegantly designed room for a special stay.",
luxuryLounge: "🛋️ Separate lounge area",
luxuryBath: "🛁 Spacious bathroom",
luxuryTea: "☕ Tea and coffee",
luxuryPremium: "✨ Premium amenities",

familyLabel: "FAMILY STAY",
familyDescription: "A room designed for a comfortable family stay.",
familyBeds: "🛏️ Multiple sleeping spaces",
familyLayout: "👨‍👩‍👧 Family accommodation",
familyTv: "📺 TV",
familyFridge: "🧊 Mini fridge",

presidentialLabel: "THE HIGHEST STANDARD",
presidentialDescription: "Spacious surroundings, elegant interiors and premium comforts.",
presidentialRoom: "👑 Spacious luxury suite",
presidentialLounge: "🛋️ Separate living area",
presidentialBath: "🛁 Premium bathroom",
presidentialService: "⭐ Exclusive room service",

bookingSaveError: "Could not save the request. Please check your browser settings.",

        }
    };

    
function changeLanguage(language) {
    const selectedTranslations = translations[language];

    if (!selectedTranslations) return;

    localStorage.setItem("grandHotelLanguage", language);
    document.documentElement.lang = language;

    document.querySelectorAll("[data-i18n]").forEach(function (element) {
        const key = element.dataset.i18n;

        if (selectedTranslations[key] !== undefined) {
            element.textContent = selectedTranslations[key];
        }
    });

    renderChildrenAges();
   
    }
  


    const savedLanguage = localStorage.getItem("grandHotelLanguage") || "uz";

    languageSelect.value = savedLanguage;
    changeLanguage(savedLanguage);

    languageSelect.addEventListener("change", function () {
        changeLanguage(this.value);
    });
});
