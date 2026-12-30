"""Optional enquiry endpoint for the JArchitecture site (FastAPI).

Run:  pip install fastapi uvicorn
      uvicorn main:app --port 8000
Then set JA.config.enquiryEndpoint = "http://localhost:8000/api/enquiry" in js/content.js.

This only stores each enquiry as one line in enquiries.jsonl. Connect it to the studio's real
email or CRM before launch. Not tested against a live deployment.
"""
import json
import re
import time
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="JArchitecture enquiries")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["POST"], allow_headers=["Content-Type"])
STORE = Path(__file__).with_name("enquiries.jsonl")
EMAIL = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")


class Enquiry(BaseModel):
    name: str
    email: str
    phone: str = ""
    category: str
    location: str = ""
    budget: str = ""
    message: str


@app.post("/api/enquiry")
def create(e: Enquiry):
    if len(e.name.strip()) < 2 or not EMAIL.match(e.email.strip()) or len(e.message.strip()) < 20 or not e.category:
        raise HTTPException(status_code=422, detail="Invalid enquiry")
    with STORE.open("a", encoding="utf-8") as f:
        f.write(json.dumps({"received": int(time.time()), **e.dict()}) + "\n")
    return {"ok": True}
