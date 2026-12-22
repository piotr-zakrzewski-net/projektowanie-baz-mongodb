(function () {
    const mk = db.getSiblingDB("multikino");

    function ensureCollection(name, validator) {
        const opts = { validator, validationLevel: "strict", validationAction: "error" };
        if (mk.getCollectionNames().includes(name)) {
            mk.runCommand({ collMod: name, ...opts });
        } else {
            mk.createCollection(name, opts);
        }
        print("  " + name);
    }

    ensureCollection("pricelists", {
        $and: [
            {
                $jsonSchema: {
                    bsonType: "object",
                    required: ["format", "seat_type", "price", "valid_from"],
                    properties: {
                        _id: { bsonType: "objectId" },
                        format: { enum: ["2D", "3D", "IMAX"] },
                        seat_type: { enum: ["standard", "VIP", "accessible"] },
                        price: { bsonType: "decimal", minimum: 0 },
                        valid_from: { bsonType: "date" },
                        valid_to: { bsonType: ["date", "null"] }
                    }
                }
            },
            {
                $or: [
                    { valid_to: { $exists: false } },
                    { valid_to: { $type: "null" } },
                    { $expr: { $gte: ["$valid_to", "$valid_from"] } }
                ]
            }
        ]
    });

    ensureCollection("screenings", {
        $and: [
            {
                $jsonSchema: {
                    bsonType: "object",
                    required: ["movie", "cinema_id", "hall_no", "format", "language_version", "start_at", "end_at", "status"],
                    properties: {
                        _id: { bsonType: "objectId" },
                        movie: {
                            bsonType: "object",
                            required: ["id", "title", "duration_min"],
                            properties: {
                                id: { bsonType: "objectId" },
                                title: { bsonType: "string" },
                                duration_min: { bsonType: "int", minimum: 1 }
                            }
                        },
                        cinema_id: { bsonType: "objectId" },
                        hall_no: { bsonType: "int", minimum: 1 },
                        format: { enum: ["2D", "3D", "IMAX"] },
                        language_version: { enum: ["original", "subtitles", "dubbed", "voiceover"] },
                        start_at: { bsonType: "date" },
                        end_at: { bsonType: "date" },
                        status: { enum: ["scheduled", "cancelled", "finished"] }
                    }
                }
            },
            { $expr: { $gt: ["$end_at", "$start_at"] } }
        ]
    });

    ensureCollection("admissions", {
        $jsonSchema: {
            bsonType: "object",
            required: ["order_id", "ticket_id", "screening_id", "seat_id", "pricelist_id", "final_price", "status", "created_at"],
            properties: {
                _id: { bsonType: "objectId" },
                order_id: { bsonType: "objectId" },
                ticket_id: { bsonType: "int", minimum: 1 },
                screening_id: { bsonType: "objectId" },
                seat_id: { bsonType: "string", pattern: "^[A-Z][1-9]\\d?$" },
                pricelist_id: { bsonType: "objectId" },
                final_price: { bsonType: "decimal", minimum: 0 },
                status: { enum: ["valid", "released"] },
                created_at: { bsonType: "date" }
            }
        }
    });

    ensureCollection("cinemas", {
        $jsonSchema: {
            bsonType: "object",
            required: ["name", "city", "address", "location", "phone", "email", "halls"],
            properties: {
                _id: { bsonType: "objectId" },
                name: { bsonType: "string" },
                city: { bsonType: "string" },
                address: {
                    bsonType: "object",
                    required: ["street", "postal_code"],
                    properties: {
                        street: { bsonType: "string" },
                        postal_code: { bsonType: "string", pattern: "^[0-9]{2}-[0-9]{3}$" }   // jak CHECK w PG
                    }
                },
                location: {
                    bsonType: "object",
                    required: ["type", "coordinates"],
                    properties: {
                        type: { enum: ["Point"] },
                        coordinates: { bsonType: "array", minItems: 2, maxItems: 2, items: { bsonType: "number" } }  // [długość, szerokość]
                    }
                },
                phone: { bsonType: "string" },
                email: { bsonType: "string", pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$" },
                halls: {                                            // Hall [1..*]
                    bsonType: "array",
                    minItems: 1,
                    items: {
                        bsonType: "object",
                        required: ["hall_no", "name", "formats", "status", "seats"],
                        properties: {
                            hall_no: { bsonType: "int", minimum: 1 },
                            name: { bsonType: "string" },
                            formats: { bsonType: "array", minItems: 1, items: { enum: ["2D", "3D", "IMAX"] } },
                            status: { enum: ["active", "disabled"] },
                            seats: {                                      // Seat [1..*]
                                bsonType: "array",
                                minItems: 1,
                                items: {
                                    bsonType: "object",
                                    required: ["seat_id", "row", "number", "seat_type", "is_active"],
                                    properties: {
                                        seat_id: { bsonType: "string", pattern: "^[A-Z][1-9]\\d?$" },
                                        row: { bsonType: "string", pattern: "^[A-Z]$" },
                                        number: { bsonType: "int", minimum: 1, maximum: 99 },
                                        seat_type: { enum: ["standard", "VIP", "accessible"] },
                                        is_active: { bsonType: "bool" }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    });

    ensureCollection("movies", {
        $jsonSchema: {
            bsonType: "object",
            required: ["title", "duration_min", "genres", "age_category", "production_year", "production_countries", "status", "directors"],
            properties: {
                _id: { bsonType: "objectId" },
                title: { bsonType: "string" },
                duration_min: { bsonType: "int", minimum: 1 },
                genres: {
                    bsonType: "array",
                    minItems: 1,
                    uniqueItems: true,
                    items: { bsonType: "string" }
                },
                age_category: {
                    bsonType: "object",
                    required: ["symbol", "min_age"],
                    properties: {
                        symbol: { enum: ["7+", "12+", "15+", "18+"] },
                        min_age: { bsonType: "int", minimum: 0 }
                    }
                },
                description: { bsonType: ["string", "null"] },
                production_year: { bsonType: "int", minimum: 1888 },
                production_countries: {
                    bsonType: "array",
                    minItems: 1,
                    uniqueItems: true,
                    items: { bsonType: "string" }
                },
                premiere_date: { bsonType: ["date", "null"] },
                status: { enum: ["now_showing", "upcoming", "archived"] },
                directors: {
                    bsonType: "array",
                    minItems: 1,
                    items: {
                        bsonType: "object",
                        required: ["person_id", "name"],
                        properties: {
                            person_id: { bsonType: "objectId" },
                            name: { bsonType: "string" }
                        }
                    }
                },
                cast: {
                    bsonType: "array",
                    items: {
                        bsonType: "object",
                        required: ["person_id", "name"],
                        properties: {
                            person_id: { bsonType: "objectId" },
                            name: { bsonType: "string" }
                        }
                    }
                }
            }
        }
    });

    ensureCollection("people", {
        $jsonSchema: {
            bsonType: "object",
            required: ["first_name", "last_name", "birth_date", "nationality"],
            properties: {
                _id: { bsonType: "objectId" },
                first_name: { bsonType: "string", minLength: 1 },
                last_name: { bsonType: "string", minLength: 1 },
                birth_date: { bsonType: "date" },
                nationality: { bsonType: "string" }
            }
        }
    });

    ensureCollection("users", {
        $jsonSchema: {
            bsonType: "object",
            required: ["login", "password_hash", "email", "role", "status", "created_at"],
            properties: {
                _id: { bsonType: "objectId" },
                login: { bsonType: "string", minLength: 3 },
                password_hash: { bsonType: "string" },
                email: { bsonType: "string", pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$" },
                role: { enum: ["Administrator", "Coordinator", "Cashier", "Customer"] },
                status: { enum: ["active", "blocked"] },
                created_at: { bsonType: "date" },
                last_login_at: { bsonType: ["date", "null"] },
                customer: {
                    bsonType: "object",
                    required: ["first_name", "last_name", "phone"],
                    properties: {
                        first_name: { bsonType: "string", minLength: 1 },
                        last_name: { bsonType: "string", minLength: 1 },
                        phone: { bsonType: "string", pattern: "^\\+?[1-9]\\d{1,14}$" },
                        discount_ids: {
                            bsonType: "array",
                            items: { bsonType: "objectId" },
                            uniqueItems: true,
                            description: "Lista unikalnych identyfikatorów zniżek przypisanych do klienta"
                        }
                    }
                },
                employee: {
                    bsonType: "object",
                    required: ["first_name", "last_name", "job_title", "phone", "hired_on"],
                    properties: {
                        first_name: { bsonType: "string", minLength: 1 },
                        last_name: { bsonType: "string", minLength: 1 },
                        job_title: { bsonType: "string", minLength: 1 },
                        phone: { bsonType: "string", pattern: "^\\+?[1-9]\\d{1,14}$" },
                        hired_on: { bsonType: "date" },
                        cinema_id: { bsonType: ["objectId", "null"] }
                    }
                }
            },
            anyOf: [
                {
                    properties: { role: { enum: ["Customer"] } },
                    required: ["customer"],
                    not: { required: ["employee"] }
                },
                {
                    properties: {
                        role: { enum: ["Coordinator", "Cashier"] },
                        employee: { required: ["cinema_id"], properties: { cinema_id: { bsonType: "objectId" } } }
                    },
                    required: ["employee"],
                    not: { required: ["customer"] }
                },
                {
                    properties: { role: { enum: ["Administrator"] } },
                    required: ["employee"],
                    not: { required: ["customer"] }
                }
            ]
        }
    });

    ensureCollection("seat_locks", {
        $jsonSchema: {
            bsonType: "object",
            required: ["screening_id", "seat_id", "order_id", "created_at"],
            properties: {
                _id: { bsonType: "objectId" },
                screening_id: { bsonType: "objectId" },
                seat_id: { bsonType: "string", pattern: "^[A-Z][1-9]\\d?$" },
                order_id: { bsonType: "objectId" },
                created_at: { bsonType: "date" }
            }
        }
    });

    ensureCollection("vouchers", {
        $and: [
            {
                $jsonSchema: {
                    bsonType: "object",
                    required: ["code", "value", "issued_at", "expires_on", "status"],
                    properties: {
                        _id: { bsonType: "objectId" },
                        code: { bsonType: "string", minLength: 1 },
                        value: { bsonType: "decimal", minimum: 0, exclusiveMinimum: true },
                        issued_at: { bsonType: "date" },
                        expires_on: { bsonType: "date" },
                        status: { enum: ["active", "redeemed", "expired"] },
                        order_id: { bsonType: ["objectId", "null"] }
                    }
                }
            },
            { $expr: { $gte: ["$expires_on", "$issued_at"] } },
            {
                $or: [
                    { order_id: { $exists: false } },
                    { order_id: { $type: "null" } },
                    { status: "redeemed" }
                ]
            }
        ]
    });

    ensureCollection("discounts", {
        $jsonSchema: {
            bsonType: "object",
            required: ["name", "type", "percent"],
            properties: {
                _id: { bsonType: "objectId" },
                name: { bsonType: "string", minLength: 1 },
                type: { enum: ["reduced", "group"] },
                percent: { bsonType: "decimal", minimum: 0, maximum: 100 },
                required_document: { bsonType: ["string", "null"] },
                min_ticket_count: { bsonType: ["int", "null"], minimum: 1 },
            },
            anyOf: [
                { properties: { type: { enum: ["reduced"] } } },
                {
                    properties: { type: { enum: ["group"] }, min_ticket_count: { bsonType: "int", minimum: 2 } },
                    required: ["min_ticket_count"]
                }
            ]
        }
    });

    ensureCollection("orders", {
        $and: [
            {
                $jsonSchema: {
                    bsonType: "object",
                    required: ["order_number", "channel", "status", "placed_at", "total", "tickets"],
                    properties: {
                        _id: { bsonType: "objectId" },
                        order_number: { bsonType: "string", minLength: 1 },
                        customer: {
                            bsonType: "object",
                            required: ["id", "first_name", "last_name", "email"],
                            properties: {
                                id: { bsonType: "objectId" },
                                first_name: { bsonType: "string", minLength: 1 },
                                last_name: { bsonType: "string", minLength: 1 },
                                email: { bsonType: "string", pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$" }
                            }
                        },
                        employee_id: { bsonType: ["objectId", "null"] },
                        channel: { enum: ["online", "box_office"] },
                        status: { enum: ["pending", "paid", "cancelled"] },
                        placed_at: { bsonType: "date" },
                        total: { bsonType: "decimal", minimum: 0 },
                        discount: {
                            bsonType: ["object", "null"],
                            required: ["id", "name", "percent"],
                            properties: {
                                id: { bsonType: "objectId" },
                                name: { bsonType: "string", minLength: 1 },
                                percent: { bsonType: "decimal", minimum: 0, maximum: 100 }
                            }
                        },
                        reserved_until: { bsonType: ["date", "null"] },
                        voucher: {
                            bsonType: ["object", "null"],
                            required: ["id", "code", "value"],
                            properties: {
                                id: { bsonType: "objectId" },
                                code: { bsonType: "string", minLength: 1 },
                                value: { bsonType: "decimal", minimum: 0, exclusiveMinimum: true }
                            }
                        },
                        tickets: {
                            bsonType: "array",
                            minItems: 1,
                            items: {
                                bsonType: "object",
                                required: ["ticket_id", "status"],
                                properties: {
                                    ticket_id: { bsonType: "int", minimum: 1 },
                                    discount: {
                                        bsonType: ["object", "null"],
                                        required: ["id", "name", "percent"],
                                        properties: {
                                            id: { bsonType: "objectId" },
                                            name: { bsonType: "string", minLength: 1 },
                                            percent: { bsonType: "decimal", minimum: 0, maximum: 100 }
                                        }
                                    },
                                    status: { enum: ["reserved", "paid", "refunded", "expired"] }
                                }
                            }
                        },
                        payments: {
                            bsonType: "array",
                            items: {
                                bsonType: "object",
                                required: ["method", "amount", "paid_at", "status"],
                                properties: {
                                    method: { enum: ["card", "cash", "BLIK"] },
                                    amount: { bsonType: "decimal", minimum: 0, exclusiveMinimum: true },
                                    paid_at: { bsonType: "date" },
                                    status: { enum: ["pending", "completed", "rejected", "refunded"] }
                                }
                            }
                        }
                    },
                    anyOf: [
                        {
                            properties: { channel: { enum: ["online"] }, employee_id: { bsonType: "null" } },
                            required: ["customer"]
                        },
                        {
                            properties: { channel: { enum: ["box_office"] }, employee_id: { bsonType: "objectId" } },
                            required: ["employee_id"]
                        }
                    ]
                }
            },
            {
                $or: [
                    { status: { $ne: "pending" } },
                    { reserved_until: { $type: "date" } }
                ]
            }
        ]
    });

})();