from pymongo import MongoClient

URI = "mongodb://localhost:27017/?directConnection=true"


def get_db():
    client = MongoClient(URI)
    return client["multikino"]