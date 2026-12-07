
/* =========================
   GRAND HOTEL - JAVASCRIPT
========================= */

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

            const booking = {
                id: Date.now(),
                guestName: document.getElementById("guestName").value.trim(),
                guestEmail: document.getElementById("guestEmail").value.trim(),
                guestPhone: document.getElementById("guestPhone").value.trim(),
                roomType: roomType.value,
                checkIn: start,
                checkOut: end,
                nights: nights,
                adults: Number(adults.value),
                children: Number(children.value),
                childrenAges: Array.from(ageSelects).map(select => Number(select.value)),
                specialRequests: document.getElementById("specialRequests").value.trim(),
                pricePerNight: price,
                totalPrice: price * nights,
                status: "Yangi so‘rov",
                createdAt: new Date().toISOString()
            };

            try {
                const bookings = JSON.parse(
                    localStorage.getItem("grandHotelBookings") || "[]"
                );

                bookings.push(booking);

                localStorage.setItem(
                    "grandHotelBookings",
                    JSON.stringify(bookings)
                );

                showMessage(
                    "So‘rovingiz brauzerda saqlandi! Bu demo loyiha bo‘lgani uchun bron hali haqiqiy tasdiqlanmagan.",
                    "success"
                );

                bookingForm.reset();
                childrenAges.innerHTML = "";
                checkIn.min = getToday();
                checkOut.min = getToday();
                updateTotal();
            } catch (error) {
               showMessage(
    translations[localStorage.getItem("grandHotelLanguage") || "uz"].bookingSaveError,
    "error"
);
            }
        });
    }

    // Sahifa ochilganda boshlang'ich qiymatlarni sozlash
    renderChildrenAges();
    updateTotal();
});

/* =========================
   GRAND HOTEL - ADMIN PANEL
========================= */

document.addEventListener("DOMContentLoaded", function () {
    const tableBody = document.getElementById("bookingTableBody");

    // Bu kod faqat admin.html sahifasida ishlaydi
    if (!tableBody) return;

    const defaultPrices = {
        "Standard Room": 65,
        "Deluxe Room": 95,
        "Luxury Suite": 160,
        "Family Room": 130,
        "Presidential Suite": 300
    };

    const priceInputs = {
        "Standard Room": document.getElementById("priceStandard"),
        "Deluxe Room": document.getElementById("priceDeluxe"),
        "Luxury Suite": document.getElementById("priceLuxury"),
        "Family Room": document.getElementById("priceFamily"),
        "Presidential Suite": document.getElementById("pricePresidential")
    };

    const priceForm = document.getElementById("priceForm");
    const priceMessage = document.getElementById("priceMessage");
    const searchInput = document.getElementById("bookingSearch");

    function readStorage(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch {
            return fallback;
        }
    }

    function getPrices() {
        return {
            ...defaultPrices,
            ...readStorage("grandHotelPrices", {})
        };
    }

    function getBookings() {
        const bookings = readStorage("grandHotelBookings", []);
        return Array.isArray(bookings) ? bookings : [];
    }

    function saveBookings(bookings) {
        localStorage.setItem(
            "grandHotelBookings",
            JSON.stringify(bookings)
        );
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[char];
        });
    }

    function formatMoney(value) {
        return "$" + Number(value || 0).toLocaleString("en-US");
    }

    function formatDate(value) {
        if (!value) return "—";

        const parts = value.split("-");
        if (parts.length !== 3) return escapeHTML(value);

        return `${parts[2]}.${parts[1]}.${parts[0]}`;
    }

    function renderStats(bookings) {
        document.getElementById("statTotal").textContent =
            bookings.length;

        document.getElementById("statNew").textContent =
            bookings.filter(b => b.status === "Yangi so‘rov").length;

        document.getElementById("statConfirmed").textContent =
            bookings.filter(b => b.status === "Tasdiqlangan").length;

        const revenue = bookings
            .filter(b => b.status === "Tasdiqlangan")
            .reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);

        document.getElementById("statRevenue").textContent =
            formatMoney(revenue);
    }

    function renderBookings() {
        const bookings = getBookings();
        const query = (searchInput?.value || "").trim().toLowerCase();

        const filtered = bookings.filter(booking => {
            const name = String(booking.guestName || "").toLowerCase();
            const room = String(booking.roomType || "").toLowerCase();

            return name.includes(query) || room.includes(query);
        });

        renderStats(bookings);

        if (filtered.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7">
                        ${bookings.length === 0
                            ? "Hozircha bron so‘rovlari yo‘q."
                            : "Qidiruv bo‘yicha natija topilmadi."}
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = filtered.map(booking => {
            const guests =
                `${Number(booking.adults || 0)} katta` +
                `, ${Number(booking.children || 0)} bola`;

            const statuses = [
                "Yangi so‘rov",
                "Tasdiqlangan",
                "Rad etilgan"
            ];

            const statusOptions = statuses.map(status => `
                <option value="${status}"
                    ${booking.status === status ? "selected" : ""}>
                    ${status}
                </option>
            `).join("");

            return `
                <tr>
                    <td>
                        <strong>${escapeHTML(booking.guestName)}</strong><br>
                        ${escapeHTML(booking.guestPhone)}<br>
                        ${escapeHTML(booking.guestEmail)}
                    </td>

                    <td>${escapeHTML(booking.roomType)}</td>

                    <td>
                        ${formatDate(booking.checkIn)}<br>
                        ${formatDate(booking.checkOut)}<br>
                        ${Number(booking.nights || 0)} kecha
                    </td>

                    <td>${guests}</td>

                    <td>
                        <strong>${formatMoney(booking.totalPrice)}</strong>
                    </td>

                    <td>
                        <select class="booking-status"
                            data-id="${escapeHTML(booking.id)}"
                            aria-label="Bron holati">
                            ${statusOptions}
                        </select>
                    </td>

                    <td>
                        <button type="button"
                            class="admin-action delete-booking"
                            data-id="${escapeHTML(booking.id)}">
                            O‘chirish
                        </button>
                    </td>
                </tr>
            `;
        }).join("");
    }

    // Saqlangan xona narxlarini forma ichida ko‘rsatish
    function loadPrices() {
        const prices = getPrices();

        Object.entries(priceInputs).forEach(([room, input]) => {
            if (input) input.value = prices[room];
        });
    }

    // Yangi narxlarni saqlash
    priceForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const prices = {};

        for (const [room, input] of Object.entries(priceInputs)) {
            const value = Number(input.value);

            if (!Number.isFinite(value) || value < 1) {
                priceMessage.textContent =
                    "Har bir xona narxi kamida 1 dollar bo‘lishi kerak.";
                return;
            }

            prices[room] = value;
        }

        try {
            localStorage.setItem(
                "grandHotelPrices",
                JSON.stringify(prices)
            );

            priceMessage.textContent =
                "Xona narxlari muvaffaqiyatli saqlandi.";

            priceMessage.style.color = "#17663b";
        } catch {
            priceMessage.textContent =
                "Narxlarni saqlab bo‘lmadi. Brauzer xotirasini tekshiring.";

            priceMessage.style.color = "#b42318";
        }
    });

    // Bron holatini o‘zgartirish yoki so‘rovni o‘chirish
    tableBody.addEventListener("change", function (event) {
        if (!event.target.matches(".booking-status")) return;

        const id = event.target.dataset.id;
        const bookings = getBookings();

        const booking = bookings.find(b => String(b.id) === id);
        if (!booking) return;

        booking.status = event.target.value;

        try {
            saveBookings(bookings);
            renderBookings();
        } catch {
            alert("Bron holatini saqlab bo‘lmadi.");
        }
    });

    tableBody.addEventListener("click", function (event) {
        const button = event.target.closest(".delete-booking");
        if (!button) return;

        const id = button.dataset.id;

        if (!confirm("Ushbu bron so‘rovini o‘chirmoqchimisiz?")) {
            return;
        }

        const bookings = getBookings();
        const updated = bookings.filter(
            booking => String(booking.id) !== id
        );

        try {
            saveBookings(updated);
            renderBookings();
        } catch {
            alert("So‘rovni o‘chirib bo‘lmadi.");
        }
    });

    // Qidiruv
    if (searchInput) {
        searchInput.addEventListener("input", renderBookings);
    }

    // Jadvalni yangilash
    document.getElementById("refreshAdmin")
        ?.addEventListener("click", function () {
            loadPrices();
            renderBookings();
        });

    loadPrices();
    renderBookings();
});


/* =========================
   ADMIN NARXLARINI BRON
   SAHIFASIGA UZATISH
========================= */

document.addEventListener("DOMContentLoaded", function () {
    const roomSelect = document.getElementById("roomType");
    if (!roomSelect) return;

    const defaultPrices = {
        "Standard Room": 65,
        "Deluxe Room": 95,
        "Luxury Suite": 160,
        "Family Room": 130,
        "Presidential Suite": 300
    };

    try {
        const savedPrices = JSON.parse(
            localStorage.getItem("grandHotelPrices") || "{}"
        );

        Array.from(roomSelect.options).forEach(option => {
            if (Object.hasOwn(defaultPrices, option.value)) {
                const price = Number(
                    savedPrices[option.value] ?? defaultPrices[option.value]
                );

                if (Number.isFinite(price) && price > 0) {
                    option.dataset.price = price;
                    option.textContent =
                        `${option.value} — $${price} / kecha`;
                }
            }
        });

        roomSelect.dispatchEvent(new Event("change"));
    } catch (error) {
        console.error("Xona narxlarini yuklashda xato:", error);
    }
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
demoNote: "Bu o‘quv loyihasi. So‘rov ushbu brauzerda saqlanadi; haqiqiy mehmonxona bronini tasdiqlamaydi.",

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
demoNote: "Это учебный проект. Заявка сохраняется в этом браузере и не подтверждает реальное бронирование отеля.",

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
demoNote: "This is an educational project. The request is saved in this browser and does not confirm a real hotel booking.",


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
