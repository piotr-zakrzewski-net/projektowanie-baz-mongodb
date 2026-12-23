from datetime import datetime
from decimal import Decimal
from bson.decimal128 import Decimal128
from faker import Faker
import random


fake = Faker("pl_PL")

DAYS_IN_CINEMAS = 40


def dec(value):
    return Decimal128(Decimal(value))

def to_datetime(value):
    return datetime(value.year, value.month, value.day)

def chance(probability: float) -> bool:
    return random.random() < probability

def phone() -> str: 
    return str(random.randint(100000000, 999999999))