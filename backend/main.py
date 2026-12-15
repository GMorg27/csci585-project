from typing import Annotated, Literal, Optional, Union

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


app = FastAPI(title="BrowserCA Backend")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MouseRecord(BaseModel):
    cls: Literal["mouse"] = Field(alias="class")
    type: str
    duration: float # ms
    distance: float # px
    button: Optional[int] = None
    count: Optional[int] = None


class KeyRecord(BaseModel):
    cls: Literal["key"] = Field(alias="class")
    type: str
    k1: str = Field(alias="from")
    k2: Optional[str] = Field(None, alias="to")
    duration: float # ms


Record = Annotated[Union[MouseRecord, KeyRecord], Field(discriminator="cls")]


class TimedRecord(BaseModel):
    timestamp: float # ms
    record: Record


class RecordBatch(BaseModel):
    username: str
    records: list[TimedRecord] = Field(..., min_length=1, max_length=2000)


# Routes
@app.get("/health")
def health():
    return { "status": "ok" }

@app.post("/records", status_code=201)
def ingest(batch: RecordBatch):
    print(batch)
    return { "stored": len(batch.records) }
    