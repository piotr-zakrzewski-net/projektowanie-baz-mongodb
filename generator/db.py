from pymongo import MongoClient

URI = "mongodb://localhost:27017/?directConnection=true"

DISCOUNTS = "discounts"
PRICELISTS = "pricelists"
PEOPLE = "people"
MOVIES = "movies"
CINEMAS = "cinemas"
USERS = "users"
SCREENINGS = "screenings"
VOUCHERS = "vouchers"
ORDERS = "orders"
ADMISSIONS = "admissions"
SEAT_LOCKS = "seat_locks"


def get_db():
    client = MongoClient(URI)
    return client["multikino"]