from flask import Flask
import os

app = Flask(__name__)

@app.get("/")
def home():
    return {
        "message": os.getenv("MESSAGE", "Bonjour Docker")
    }

@app.get("/health")
def health():
    return {"status": "ok"}