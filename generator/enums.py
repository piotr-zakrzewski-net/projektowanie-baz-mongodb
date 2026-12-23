ROLES = ["Administrator", "Coordinator", "Cashier", "Customer"]
USER_STATUSES = ["active", "blocked"]

DISCOUNT_TYPES = ["reduced", "group"]

VOUCHER_ACTIVE = "active"
VOUCHER_REDEEMED = "redeemed"
VOUCHER_EXPIRED = "expired"
VOUCHER_STATUSES = [VOUCHER_ACTIVE, VOUCHER_REDEEMED, VOUCHER_EXPIRED]

FORMATS = ["2D", "3D", "IMAX"]        
SEAT_STANDARD = "standard"
SEAT_VIP = "VIP"
SEAT_ACCESSIBLE = "accessible"
SEAT_TYPES = [SEAT_STANDARD, SEAT_VIP, SEAT_ACCESSIBLE]
HALL_STATUSES = ["active", "disabled"]

MOVIE_STATUSES = ["now_showing", "upcoming", "archived"]
LANGUAGE_VERSIONS = ["original", "subtitles", "dubbed", "voiceover"]
SCREENING_STATUSES = ["scheduled", "cancelled", "finished"]

PURCHASE_CHANNELS = ["box_office", "online"]
ORDER_STATUSES = ["pending", "paid", "cancelled"]
TICKET_STATUSES = ["reserved", "paid", "refunded", "expired"]
ADMISSION_STATUSES = ["valid", "released"]
PAYMENT_METHODS = ["cash", "card", "BLIK"]
PAYMENT_STATUSES = ["pending", "completed", "rejected", "refunded"]