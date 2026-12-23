import random
from datetime import datetime, timedelta
from decimal import Decimal
from bson import ObjectId
from helpers import fake, dec
from enums import VOUCHER_ACTIVE, VOUCHER_EXPIRED

VALUES = [Decimal("20"), Decimal("30"), Decimal("50"), Decimal("100")]
VALIDITY_DAYS = [90, 180]
CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ1234567890"

def generate_vouchers(count: int = 500) -> list[dict]:
    now = datetime.now()
    vouchers = []

    for _ in range(count): 
        issued_at = fake.date_time_between(start_date=datetime(2026, 1, 1), end_date=now)
        expires_on = issued_at + timedelta(days=random.choice(VALIDITY_DAYS))
        status = VOUCHER_EXPIRED if expires_on < now else VOUCHER_ACTIVE

        vouchers.append({
            "_id": ObjectId(),
            "code": "".join(CODE_LETTERS[random.randint(0, len(CODE_LETTERS) - 1)] for _ in range(13)),
            "value": dec(random.choice(VALUES)),
            "issued_at": issued_at,
            "expires_on": expires_on,
            "status": status
        })
    return vouchers