from fastapi import FastAPI

from app.database import engine
from app.models import Base

from app.routes import users, notes
from fastapi.middleware.cors import CORSMiddleware

Base.metadata.create_all(bind=engine)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(users.router)
app.include_router(notes.router)

@app.get("/")
def home():
    return {"message": "API Working"}

@app.get("/about")
def about():
    return {
        "name": "Your Name",
        "email": "your@email.com",
        "my_features": {
            "Search Notes":
            "Allows users to search notes using keywords."
        }
    }