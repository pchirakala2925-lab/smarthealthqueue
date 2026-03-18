from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Allow React frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Backend working"}

@app.get("/hospitals")
def hospitals():
    return [
        {"name": "City General Hospital", "distance": "1.2 km", "wait": "15 min"},
        {"name": "St Jude Medical", "distance": "2.5 km", "wait": "45 min"},
        {"name": "Sunrise Care Clinic", "distance": "3.8 km", "wait": "5 min"},
    ]