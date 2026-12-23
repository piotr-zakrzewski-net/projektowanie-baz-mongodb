from db import get_db, DISCOUNTS, PRICELISTS, PEOPLE, MOVIES, CINEMAS, USERS, SCREENINGS, VOUCHERS
from discounts import generate_discounts
from pricelists import generate_pricelists
from people import generate_people
from movies import generate_movies
from users import generate_users
from screenings import generate_screenings
from vouchers import generate_vouchers
from pymongo.errors import BulkWriteError
from cinemas import generate_cinemas


def save(db, name, docs):
    db[name].delete_many({})
    try:
        db[name].insert_many(docs, ordered=False)
    except BulkWriteError as e:
        errors = e.details.get("writeErrors", [])
        for error in errors:
            print(f"Error inserting document into {name}: {error['errmsg']}")
    print(f"{name}: {db[name].count_documents({})}")


def main():
    db = get_db()

    discounts = generate_discounts()
    save(db, DISCOUNTS, discounts)

    pricelists = generate_pricelists()
    save(db, PRICELISTS, pricelists)

    people = generate_people()
    save(db, PEOPLE, people)

    movies = generate_movies(people)
    save(db, MOVIES, movies)

    cinemas = generate_cinemas()
    save(db, CINEMAS, cinemas)

    users = generate_users(discounts, cinemas)
    save(db, USERS, users)

    screenings = generate_screenings(movies, cinemas)
    save(db, SCREENINGS, screenings)

    vouchers = generate_vouchers()
    save(db, VOUCHERS, vouchers)

if __name__ == "__main__":
    main()