from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
import shutil
import os

app = FastAPI()

origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

@app.post("/submit")
async def submit_form(
    name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(...),
    degree: str = Form(...),
    documents: UploadFile = File(...)
):
    file_location = os.path.join(UPLOAD_DIR, documents.filename)
    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(documents.file, buffer)

    # Here, save form data to a database if required

    return {"message": "Form submitted successfully"}
