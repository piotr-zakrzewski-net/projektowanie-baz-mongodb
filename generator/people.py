import random
from faker import Faker
from helpers import to_datetime

NATIONALITIES = {
    "Polska": "pl_PL",
    "USA": "en_US",
    "Wielka Brytania": "en_GB",
    "Francja": "fr_FR",
    "Niemcy": "de_DE",
    "Włochy": "it_IT",
    "Hiszpania": "es_ES",
}

WEIGHTS = [35, 30, 10, 8, 7, 5, 5]

fake = Faker(list(NATIONALITIES.values()))

def generate_people(count=1500):
    people = []
    for _ in range(count):
        nationality = random.choices(list(NATIONALITIES.keys()), weights=WEIGHTS, k=1)[0]
        locale = NATIONALITIES[nationality]
        person = {
            "first_name": fake[locale].first_name(),
            "last_name": fake[locale].last_name(),
            "birth_date": to_datetime(fake[locale].date_of_birth(minimum_age=12, maximum_age=99)),
            "nationality": nationality
        }
        people.append(person)
    return people