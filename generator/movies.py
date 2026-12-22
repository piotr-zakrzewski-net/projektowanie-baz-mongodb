from faker import Faker
from datetime import datetime, timedelta
import random
from helpers import to_datetime

TITLE_FIRST_ELEMENT = ["Wielki", "Mały", "Nowy", "Stary", "Czarny", "Biały", "Złoty", "Srebrny", "Czerwony", "Niebieski"]
TITLE_SECOND_ELEMENT = ["Pies", "Kot", "Królik", "Lew", "Tygrys", "Słoń", "Żyrafa", "Małpa", "Kangur", "Koala"]

GENRES = ["Akcja", "Komedia", "Dramat", "Horror", "Sci-Fi", "Fantasy", "Romans", "Thriller", "Animacja", "Dokumentalny"]

AGE_CATEGORIES = {"7+": 7, "12+": 12, "15+": 15, "18+": 18}

COUNTRIES = ["Polska", "USA", "Wielka Brytania", "Francja", "Niemcy", "Włochy", "Hiszpania", "Japonia"]

fake = Faker("pl_PL")

def movie_status(premiere_date, now) -> str:
    if premiere_date > now:
        return "upcoming"
    elif premiere_date >= now - timedelta(days=30):
        return "now_showing"
    else:
        return "archived"

def person_ref(person) -> dict:
    return {
        "person_id": person["_id"],
        "name": f"{person['first_name']} {person['last_name']}"
    }

def generate_movies(people, count=300):
    movies = []
    now = datetime.now()
    for _ in range(count):
        directors_num = random.randint(1, 2)
        cast_num = random.randint(3, 8)
        chosen = random.sample(people, directors_num + cast_num)
        directors = [person_ref(p) for p in chosen[:directors_num]]
        actors = [person_ref(p) for p in chosen[directors_num:]]
        premiere_date = fake.date_between(start_date="-3y", end_date="+30d")
        title = f"{fake.random_element(TITLE_FIRST_ELEMENT)} {fake.random_element(TITLE_SECOND_ELEMENT)}"
        genres = random.sample(GENRES, k=random.randint(1, 3))
        age_category = random.choice(list(AGE_CATEGORIES))
        countries = random.sample(COUNTRIES, k=random.randint(1, 3))
        status = movie_status(premiere_date, now.date())
        production_year = premiere_date.year - random.randint(1, 4)

        movie = {
            "title": title,
            "duration_min": random.randint(80, 180),
            "genres": genres,
            "age_category": {"symbol": age_category, "min_age": AGE_CATEGORIES[age_category]},
            "production_year": production_year,
            "production_countries": countries,
            "premiere_date": to_datetime(premiere_date),
            "status": status,
            "directors": directors,
            "cast": actors,
        }
        if random.random() < 0.8:
            movie["description"] = fake.paragraph(nb_sentences=5)

        movies.append(movie)
    return movies