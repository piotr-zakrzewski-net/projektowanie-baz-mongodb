import random
import math
from datetime import datetime, time, timedelta
from helpers import chance, DAYS_IN_CINEMAS
from enums import LANGUAGE_VERSIONS


FIRST_DAY = datetime(2026, 6, 1)
SCHEDULED_DAYS_AHEAD = 20
BREAK_BETWEEN_MOVIES = 20
FIRST_START = time(10, 0)
LAST_START = time(22, 30)
HALL_CHANCE_PLAY = 0.15

LANGUAGE_VERSION_WEIGHTS = [15, 50, 30, 5]

def current_movies_in_cinemas(movies: list[dict], day: datetime) -> list[dict]:
    movies_today = []
    for movie in movies:
        premiere = movie["premiere_date"]
        last_day = premiere + timedelta(days=DAYS_IN_CINEMAS)
        if premiere <= day <= last_day:
            movies_today.append(movie)
    return movies_today

def screening_status(end_at: datetime, now: datetime) -> str:
    if chance(0.03):
        return "cancelled"
    if end_at < now:
        return "finished"
    else:
        return "scheduled"


def round_time_up_to_5(dt: datetime) -> datetime:
    minutes = math.ceil(dt.minute / 5) * 5
    return dt.replace(minute=0, second=0, microsecond=0) + timedelta(minutes=minutes)


def generate_screenings(movies: list[dict], cinemas: list[dict]) -> list[dict]:
    now = datetime.now()
    last_day = now + timedelta(days=SCHEDULED_DAYS_AHEAD)
    days_period = (last_day - FIRST_DAY).days + 1
    screenings = []

    for i in range(days_period): 
        current_day = FIRST_DAY + timedelta(days=i)
        available_movies = current_movies_in_cinemas(movies, current_day)
        if not available_movies:
            continue

        for cinema in cinemas:
            for hall in cinema["halls"]:
                if hall["status"] != "active" or not chance(HALL_CHANCE_PLAY):
                    continue

                start = round_time_up_to_5(datetime.combine(current_day.date(), FIRST_START) + timedelta(minutes=random.randint(0, 30)))
                close = datetime.combine(current_day.date(), LAST_START)

                while start < close:
                    movie = random.choice(available_movies)
                    end_time = start + timedelta(minutes=movie["duration_min"] + BREAK_BETWEEN_MOVIES)

                    screenings.append({
                        "movie":{
                            "id": movie["_id"],
                            "title": movie["title"],
                            "duration_min": movie["duration_min"]
                        },
                        "cinema_id": cinema["_id"],
                        "hall_no": hall["hall_no"],
                        "format": random.choice(hall["formats"]),
                        "language_version": random.choices(LANGUAGE_VERSIONS, weights=LANGUAGE_VERSION_WEIGHTS)[0],
                        "start_at": start,
                        "end_at": end_time,
                        "status": screening_status(end_time, now),
                    })

                    start = round_time_up_to_5(end_time + timedelta(minutes=random.randint(0, 15)))

    return screenings