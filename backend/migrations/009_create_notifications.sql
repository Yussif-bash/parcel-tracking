CREATE TABLE notifications (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    parcel_id uuid NOT NULL REFERENCES parcels (id),
    event text NOT NULL CHECK (event IN ('REGISTERED', 'DEPARTED', 'ARRIVED')),
    to_phone text NOT NULL,
    body text NOT NULL,
    status text NOT NULL DEFAULT 'PENDING' CHECK(status IN('PENDING', 'SENT', 'FAILED')),
    attempts integer NOT NULL DEFAULT 0,
    next_attempts_at timestamptz NOT NULL DEFAULT now(),
    last_error text,
    provider_message_id text,
    created_at timestamptz NOT NULL DEFAULT now(),
    sent_at timestamptz,
    UNIQUE (parcel_id, event)
);

CREATE INDEX notifications_due_idx ON notifications(next_attempts_at) WHERE status = 'PENDING';