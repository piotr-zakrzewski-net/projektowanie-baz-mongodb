from datetime import datetime
from decimal import Decimal
from bson.decimal128 import Decimal128
import random

def dec(value):
    return Decimal128(Decimal(value))

def to_datetime(value):
    return datetime(value.year, value.month, value.day)

def chance(probability: float) -> bool:
    return random.random() < probability