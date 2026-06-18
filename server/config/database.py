from dotenv import load_dotenv
import os
from pymongo import MongoClient

load_dotenv()

DATABASE_URL = os.getenv("MONGO_URI")
DB_NAME = os.getenv("DB_NAME")

client = MongoClient(DATABASE_URL)

# Test connection
try:
    client.admin.command("ping")
    print("Connected successfully to Atlas!")
except Exception as e:
    print(f"Error: {e}")


db = client[DB_NAME]

users_collection = db["users"]
brands_collection = db["brands"]
creators_collection = db["creators"]

users_collection.create_index("email", unique=True)
brands_collection.create_index("user_id", unique=True)
creators_collection.create_index("user_id", unique=True)
