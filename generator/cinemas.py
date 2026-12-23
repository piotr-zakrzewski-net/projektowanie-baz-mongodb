import string
from faker import Faker
from helpers import chance, fake
from enums import SEAT_STANDARD, SEAT_VIP, SEAT_ACCESSIBLE
import random

CITIES = {
    "Poznań": [16.93, 52.41],
    "Warszawa": [21.01, 52.23],
    "Kraków": [19.94, 50.06],
    "Wrocław": [17.04, 51.11],
    "Gdańsk": [18.65, 54.35],
    "Łódź": [19.46, 51.76],
    "Katowice": [19.02, 50.26],
    "Szczecin": [14.55, 53.43],
}


def seat_type(row_index: int, rows_count: int, seat_num: int) -> str:
    if row_index == 0 and seat_num in [1, 2]: 
        return SEAT_ACCESSIBLE
    if row_index >= rows_count - 2:
        return SEAT_VIP
    return SEAT_STANDARD


def generate_seats(rows_count: int, seats_in_row: int) -> list[dict]: 
    seats = []
    for row_index, row in enumerate(string.ascii_uppercase[:rows_count]): 
        for num in range(1, seats_in_row + 1): 
            seat = {
                "seat_id": f"{row}{num}",
                "row": row,
                "number": num,
                "seat_type": seat_type(row_index, rows_count, num)
            }
            seat["is_active"] = chance(0.98)
            seats.append(seat)
    return seats


def generate_hall(hall_num: int, is_imax: bool) -> dict:
    rows_count = random.randint(8, 14)
    seats_in_row = random.randint(12, 18)

    if is_imax:
        seats_in_row = random.randint(18, 22)

    movie_formats = ["2D"]

    if chance(0.5):
        movie_formats.append("3D")
    if is_imax:
        movie_formats.append("IMAX")

    return {
        "hall_no": hall_num,
        "name": f"Sala {hall_num}",
        "formats": movie_formats,
        "status": "active" if chance(0.98) else "disabled",
        "seats": generate_seats(rows_count, seats_in_row)  
    }


def generate_cinemas() -> list[dict]:
    cinemas = []
    for i, (city, coordinates) in enumerate(CITIES.items()):
        halls_num = random.randint(6, 12)
        halls = [generate_hall(n, is_imax=(n == halls_num)) for n in range(1, halls_num + 1)]

        cinemas.append({
            "name": f"Multikino {city}",
            "city": city,
            "address": {
                "street": fake.street_address(),
                "postal_code": fake.postcode()
            },
            "location": {"type": "Point", "coordinates": coordinates},
            "phone": str(random.randint(1, 9)) + "".join(str(random.randint(0, 9)) for _ in range(8)),
            "email": f"kino-{city}-{i+1}@multikino-polska.pl",
            "halls": halls
        })
    return cinemas