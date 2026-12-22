(function () {
  const mk = db.getSiblingDB("multikino");

  mk.admissions.createIndex(
    { screening_id: 1, seat_id: 1 },
    { unique: true, partialFilterExpression: { status: "valid" }, name: "uq_admission_active_seat" }
  );
  mk.seat_locks.createIndex({ screening_id: 1, seat_id: 1 }, { unique: true });
  mk.seat_locks.createIndex({ created_at: 1 }, { expireAfterSeconds: 900 });   // TTL 15 min
  mk.users.createIndex({ login: 1 }, { unique: true });
  mk.users.createIndex({ email: 1 }, { unique: true });
  mk.vouchers.createIndex({ code: 1 }, { unique: true });
  mk.orders.createIndex({ order_number: 1 }, { unique: true });
  mk.cinemas.createIndex({ location: "2dsphere" });                           // do $geoNear

  print("Indeksy utworzone.");
})();