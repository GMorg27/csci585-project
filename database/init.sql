CREATE TABLE users (
    id        BIGSERIAL PRIMARY KEY,
    username  TEXT NOT NULL UNIQUE
);

CREATE TABLE mouse_records (
    id           BIGSERIAL PRIMARY KEY,
    user_id      BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    timestamp    DOUBLE PRECISION NOT NULL,
    type         TEXT NOT NULL,
    distance     DOUBLE PRECISION NOT NULL,
    button       SMALLINT,
    count        INTEGER,
    duration     DOUBLE PRECISION NOT NULL
);

CREATE TABLE key_records (
    id           BIGSERIAL PRIMARY KEY,
    user_id      BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    timestamp    DOUBLE PRECISION NOT NULL,
    type         TEXT NOT NULL,
    key1         TEXT NOT NULL,
    key2         TEXT,
    duration     DOUBLE PRECISION NOT NULL
);

CREATE INDEX ON mouse_records (user_id, timestamp);
CREATE INDEX ON key_records (user_id, timestamp);
