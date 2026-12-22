try {
  rs.status();
  print("Replica set już działa.");
} catch (e) {
  rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "localhost:27017" }] });
}

while (!db.hello().isWritablePrimary) { sleep(1000); }

load("/scripts/01-schema.js");
load("/scripts/02-indexes.js");
print("Gotowe.");