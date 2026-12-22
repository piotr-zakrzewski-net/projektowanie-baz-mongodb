from helpers import dec

def generate_discounts() -> list[dict]:
    return [
        {
            "name": "Zniżka studencka",
            "type": "reduced",
            "percent": dec("30"),
            "required_document": "legitymacja studencka"
        },
        {
            "name": "Senior",
            "type": "reduced",
            "percent": dec("40"),
            "required_document": "dowód tożsamości"
        },
        {
            "name": "Ulga dla dzieci szkolnych",
            "type": "reduced",
            "percent": dec("50"),
            "required_document": "legitymacja szkolna"
        },
        {
            "name": "Zniżka grupowa",
            "type": "group",
            "percent": dec("50"),
            "min_ticket_count": 4
        }
    ]
