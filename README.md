# Multikino – baza nierelacyjna (MongoDB)

## Wymagania
- Docker Desktop (uruchomiony)
- Git

## Uruchomienie
```bash
docker compose up -d
docker compose logs mongo-init   # powinno być "Gotowe."
```

## Połączenie (MongoDB Compass)
`mongodb://localhost:27017/?directConnection=true`

## Po zmianie schematu
```bash
docker compose run --rm mongo-init
```

## Testy walidacji
```bash
docker exec -it multikino-mongo mongosh /tests/validation-tests.js
```

## Reset bazy (usuwa dane)
```bash
docker compose down -v
```