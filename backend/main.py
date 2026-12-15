from contextlib import asynccontextmanager
from typing import Annotated, Literal, Optional, Union

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from psycopg_pool import ConnectionPool
from pydantic import BaseModel, Field


DATABASE_URL = "postgresql://browserca:browserca@localhost:5432/browserca"
pool = ConnectionPool(DATABASE_URL, min_size=1, max_size=10, open=False)

@asynccontextmanager
async def lifespan(app: FastAPI):
    pool.open()
    yield
    pool.close()

app = FastAPI(title="BrowserCA Backend", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# Schemas
class MouseRecord(BaseModel):
    cls: Literal["mouse"] = Field(alias="class")
    type: str
    distance: float # px
    button: Optional[int] = None
    count: Optional[int] = None
    duration: float # ms


class KeyRecord(BaseModel):
    cls: Literal["key"] = Field(alias="class")
    type: str
    key1: str = Field(alias="from")
    key2: Optional[str] = Field(None, alias="to")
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
    with pool.connection() as conn:
        conn.execute("SELECT 1")
    return { "status": "ok" }

@app.post("/records", status_code=201)
def ingest(batch: RecordBatch):
    mouse_rows, key_rows = [], []

    with pool.connection() as conn:
        with conn.cursor() as cur:
            # Upsert the user and get its ID
            cur.execute(
                """
                INSERT INTO users (username) VALUES (%s)
                ON CONFLICT (username) DO UPDATE SET username = EXCLUDED.username
                RETURNING id
                """,
                (batch.username,)
            )
            user_id = cur.fetchone()[0]

            for tr in batch.records:
                r = tr.record
                if isinstance(r, MouseRecord):
                    mouse_rows.append(
                        (user_id, tr.timestamp, r.type, r.distance, r.button, r.count, r.duration)
                    )
                else:
                    key_rows.append(
                        (user_id, tr.timestamp, r.type, r.key1, r.key2, r.duration)
                    )

            if len(mouse_rows) > 0:
                cur.executemany(
                    """
                    INSERT INTO mouse_records
                        (user_id, timestamp, type, distance, button, count, duration)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                    """,
                    mouse_rows
                )
            if len(key_rows) > 0:
                cur.executemany(
                    """
                    INSERT INTO key_records
                        (user_id, timestamp, type, key1, key2, duration)
                    VALUES (%s, %s, %s, %s, %s, %s)
                    """,
                    key_rows
                )

    return { "stored": len(batch.records) }
    