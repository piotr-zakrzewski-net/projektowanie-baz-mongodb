from datetime import datetime
from decimal import Decimal
from helpers import dec

BASE_PRICES = {
    "2D": Decimal("25.00"),
    "3D": Decimal("30.00"),
    "IMAX": Decimal("40.00")
}

SEAT_PRICE_LIST = {
    "standard": Decimal("0.00"),
    "VIP": Decimal("15.00"),
    "accessible": Decimal("0.00")
}

PRICE_PERIOD = [
    (datetime(2026, 1, 1), datetime(2026, 6, 30, 23, 59, 59), Decimal("2.00")), 
    (datetime(2026, 7, 1), None, Decimal("0.00")), 
]

def generate_pricelists():
    pricelists = []
    for valid_from, valid_to, discount in PRICE_PERIOD:
        for format_name, base_price in BASE_PRICES.items():
            for seat_type, seat_price in SEAT_PRICE_LIST.items():
                final_price = base_price + seat_price - discount
                
                pricelist = {
                    "format": format_name,
                    "seat_type": seat_type,
                    "price": dec(final_price),
                    "valid_from": valid_from
                }
                if valid_to is not None:
                    pricelist["valid_to"] = valid_to

                pricelists.append(pricelist)
    return pricelists
    