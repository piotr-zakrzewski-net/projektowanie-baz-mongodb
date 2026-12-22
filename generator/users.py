import random
from datetime import timedelta
from helpers import chance, phone, fake
from bson import ObjectId


def account(role: str) -> dict:
    created_at = fake.date_time_between(start_date="-3y", end_date="now")
    acc = {
        "login": fake.unique.user_name(),
        "password_hash": fake.sha256(),
        "email": fake.unique.email(),
        "role": role,
        "status": "active" if chance(0.95) else "blocked",
        "created_at": created_at,
    }
    if chance(0.9):
        acc["last_login_at"] = fake.date_time_between(start_date=created_at, end_date="now")

    return acc

def customer(reduced_discounts: list[dict]) -> dict:
    num_of_discounts = random.choices([0, 1, 2], weights = [70, 25, 5])[0]
    discount_ids = [d["_id"] for d in random.sample(reduced_discounts, k=num_of_discounts)]
    profile = {
        "first_name": fake.first_name(),
        "last_name": fake.last_name(),
        "phone": phone(),
        "discount_ids": discount_ids
    }
    
    return {**account("Customer"), "customer": profile}

def employee(role: str, job_title: str, cinema_id: ObjectId | None = None) -> dict:
    user = account(role)
    hired_on = user["created_at"] - timedelta(days=random.randint(1, 20))
    profile = {
        "first_name": fake.first_name(),
        "last_name": fake.last_name(),
        "job_title": job_title,
        "phone": phone(),
        "hired_on": hired_on,
        "cinema_id": cinema_id
    }
    user["employee"] = profile
    return user

def generate_users(discounts: list[dict], cinemas: list[dict], customers_count: int = 2500) -> list[dict]:
    reduced = [d for d in discounts if d["type"] == "reduced"]
    users = []

    for _ in range(2):
        users.append(employee("Administrator", "Administrator"))

    for cinema in cinemas:
        users.append(employee("Coordinator", "Koordynator", cinema["_id"]))
        for _ in range(random.randint(3, 6)):
            users.append(employee("Cashier", "Kasjer", cinema["_id"]))

    for _ in range(customers_count):
        users.append(customer(reduced))

    return users