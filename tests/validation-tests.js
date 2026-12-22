//docker exec -it multikino-mongo mongosh /tests/validation-tests.js

const mk = db.getSiblingDB("multikino");

const inserted = [];  
let passed = 0;
let failed = 0;

const VALIDATION = 121;   // Document failed validation
const DUPLICATE = 11000;  // duplicate key


function insert(coll, doc) {
    const res = mk[coll].insertOne(doc);
    inserted.push({ coll, id: res.insertedId });
}

function expectOk(opis, coll, doc) {
    try {
        insert(coll, doc);
        print("  OK    " + opis);
        passed++;
    } catch (e) {
        print("  BŁĄD  " + opis + " – odrzucone, a powinno przejść: " + e.message);
        failed++;
    }
}

function expectFail(opis, coll, doc, expectedCode) {
    try {
        insert(coll, doc);
        print("  BŁĄD  " + opis + " – zapis przeszedł, a powinien zostać odrzucony");
        failed++;
    } catch (e) {
        if (e.code === expectedCode) {
            const powod = expectedCode === VALIDATION ? "Document failed validation" : "duplicate key";
            print("  OK    " + opis + "  →  " + powod);
            passed++;
        } else {
            print("  BŁĄD  " + opis + " – odrzucone z innego powodu: " + e.message);
            failed++;
        }
    }
}

function section(nazwa) {
    print("\n" + nazwa);
}

function without(doc, key) {
    const copy = { ...doc };
    delete copy[key];
    return copy;
}

const D = (s) => NumberDecimal(s);  
const I = (n) => NumberInt(n);       
const now = new Date();
const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);
const uid = Date.now().toString();  
let counter = 0;
const unique = (prefix) => prefix + uid + "_" + (++counter);

// ---------- poprawne dokumenty bazowe ----------

const pricelist = (over = {}) => ({
    format: "2D", seat_type: "VIP", price: D("24.90"),
    valid_from: new Date("2026-01-01"), ...over
});

const screening = (over = {}) => ({
    movie: { id: new ObjectId(), title: "Fargo", duration_min: I(98) },
    cinema_id: new ObjectId(), hall_no: I(1), format: "2D",
    language_version: "subtitles", start_at: now, end_at: twoHoursLater,
    status: "scheduled", ...over
});

const cinema = ({ postalCode = "61-001", seatId = "A1" } = {}) => ({
    name: "Kino Testowe", city: "Poznań",
    address: { street: "Testowa 1", postal_code: postalCode },
    location: { type: "Point", coordinates: [16.93, 52.41] },
    phone: "618000000", email: unique("kino") + "@test.pl",
    halls: [{
        hall_no: I(1), name: "Sala 1", formats: ["2D", "3D"], status: "active",
        seats: [{ seat_id: seatId, row: "A", number: I(1), seat_type: "standard", is_active: true }]
    }]
});

const movie = (over = {}) => ({
    title: "Fargo", duration_min: I(98), genres: ["Kryminał", "Dramat"],
    age_category: { symbol: "15+", min_age: I(15) },
    production_year: I(1996), production_countries: ["USA"], status: "now_showing",
    directors: [
        { person_id: new ObjectId(), name: "Joel Coen" },
        { person_id: new ObjectId(), name: "Ethan Coen" }
    ],
    cast: [{ person_id: new ObjectId(), name: "Frances McDormand" }],
    ...over
});

const userBase = (role) => ({
    login: unique("test_"), password_hash: "hash", email: unique("u") + "@test.pl",
    role, status: "active", created_at: now
});
const customerProfile = { first_name: "Jan", last_name: "Kowalski", phone: "600100200", discount_ids: [] };
const employeeProfile = { first_name: "Anna", last_name: "Nowak", job_title: "Kasjer", phone: "600200300", hired_on: now };

const voucher = (over = {}) => ({
    code: unique("V"), value: D("50"), issued_at: new Date("2026-01-01"),
    expires_on: new Date("2026-12-31"), status: "active", ...over
});

const order = (over = {}) => ({
    order_number: unique("ORD-"), channel: "online", status: "paid", placed_at: now, total: D("49.80"),
    customer: { id: new ObjectId(), first_name: "Jan", last_name: "Kowalski", email: "jan@test.pl" },
    tickets: [{ ticket_id: I(1), status: "paid" }],
    payments: [{ method: "BLIK", amount: D("49.80"), paid_at: now, status: "completed" }],
    ...over
});

const admission = (screeningId, seatId, status = "valid") => ({
    order_id: new ObjectId(), ticket_id: I(1), screening_id: screeningId, seat_id: seatId,
    pricelist_id: new ObjectId(), final_price: D("24.90"), status, created_at: now
});

// ---------- testy ----------

try {
    section("pricelists");
    expectOk("poprawny cennik", "pricelists", pricelist());
    expectFail("ujemna cena", "pricelists", pricelist({ price: D("-5") }), VALIDATION);
    expectFail("valid_to wcześniej niż valid_from", "pricelists",
        pricelist({ valid_to: new Date("2025-01-01") }), VALIDATION);

    section("screenings");
    expectOk("poprawny seans", "screenings", screening());
    expectFail("koniec seansu przed początkiem ($expr)", "screenings",
        screening({ end_at: new Date(now.getTime() - 60 * 60 * 1000) }), VALIDATION);
    expectFail("status spoza listy", "screenings", screening({ status: "playing" }), VALIDATION);
    expectFail("hall_no jako tekst zamiast int", "screenings", screening({ hall_no: "1" }), VALIDATION);

    section("cinemas");
    expectOk("poprawne kino z salą i miejscem", "cinemas", cinema());
    expectFail("zły kod pocztowy", "cinemas", cinema({ postalCode: "61001" }), VALIDATION);
    expectFail("zły format seat_id (F05)", "cinemas", cinema({ seatId: "F05" }), VALIDATION);

    section("movies");
    expectOk("film z dwoma reżyserami", "movies", movie());
    expectFail("film bez reżysera (pusta tablica)", "movies", movie({ directors: [] }), VALIDATION);

    section("people");
    expectOk("poprawna osoba", "people", {
        first_name: "Frances", last_name: "McDormand",
        birth_date: new Date("1957-06-23"), nationality: "USA"
    });

    section("users (reguła NW4)");
    expectOk("klient z profilem klienta", "users", { ...userBase("Customer"), customer: customerProfile });
    expectFail("kasjer bez kina", "users", { ...userBase("Cashier"), employee: employeeProfile }, VALIDATION);
    expectOk("kasjer z kinem", "users",
        { ...userBase("Cashier"), employee: { ...employeeProfile, cinema_id: new ObjectId() } });
    expectOk("administrator bez kina", "users",
        { ...userBase("Administrator"), employee: { ...employeeProfile, job_title: "Administrator" } });
    expectFail("klient z profilem pracownika", "users",
        { ...userBase("Customer"), customer: customerProfile, employee: employeeProfile }, VALIDATION);

    section("vouchers (reguła NW6)");
    expectOk("nowy voucher bez zamówienia", "vouchers", voucher());
    expectFail("przypięty do zamówienia, ale status active", "vouchers",
        voucher({ order_id: new ObjectId() }), VALIDATION);
    expectOk("przypięty do zamówienia ze statusem redeemed", "vouchers",
        voucher({ order_id: new ObjectId(), status: "redeemed" }));
    expectFail("expires_on wcześniej niż issued_at", "vouchers",
        voucher({ expires_on: new Date("2025-01-01") }), VALIDATION);

    section("discounts");
    expectOk("zniżka ulgowa", "discounts", { name: "Studencka", type: "reduced", percent: D("25") });
    expectFail("zniżka grupowa bez min_ticket_count", "discounts",
        { name: "Grupowa", type: "group", percent: D("10") }, VALIDATION);

    section("orders (reguła NW7)");
    expectOk("zamówienie online z klientem", "orders", order());
    expectFail("zamówienie online bez klienta", "orders", without(order(), "customer"), VALIDATION);
    expectOk("zamówienie w kasie z kasjerem", "orders",
        order({ channel: "box_office", employee_id: new ObjectId() }));
    expectFail("zamówienie w kasie bez kasjera", "orders", order({ channel: "box_office" }), VALIDATION);
    expectFail("pending bez reserved_until", "orders", order({ status: "pending" }), VALIDATION);
    expectFail("zamówienie bez biletów", "orders", order({ tickets: [] }), VALIDATION);

    section("admissions (indeks unikalny częściowy)");
    const screeningId = new ObjectId();
    expectOk("wejście na miejsce F10", "admissions", admission(screeningId, "F10"));
    expectFail("drugie ważne wejście na to samo miejsce", "admissions",
        admission(screeningId, "F10"), DUPLICATE);
    expectOk("to samo miejsce, wejście released", "admissions",
        admission(screeningId, "F10", "released"));
    expectOk("wejście na nieistniejący seans (brak kluczy obcych – baza przyjmuje)", "admissions",
        admission(new ObjectId(), "A1"));

    section("seat_locks (indeks unikalny + TTL)");
    const lockScreening = new ObjectId();
    const lock = () => ({ screening_id: lockScreening, seat_id: "C5", order_id: new ObjectId(), created_at: new Date() });
    expectOk("blokada miejsca C5", "seat_locks", lock());
    expectFail("druga blokada tego samego miejsca", "seat_locks", lock(), DUPLICATE);
    expectFail("created_at jako tekst (TTL by nie zadziałał)", "seat_locks",
        { ...lock(), seat_id: "C6", created_at: "2026-12-22" }, VALIDATION);

} finally {
    // sprzątanie
    inserted.forEach(x => mk[x.coll].deleteOne({ _id: x.id }));
    print("\nUsunięto dokumenty testowe: " + inserted.length);
    print("Wynik: " + passed + " OK, " + failed + " błędów");
}