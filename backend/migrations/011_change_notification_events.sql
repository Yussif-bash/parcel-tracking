ALTER TABLE notifications DROP CONSTRAINT notifications_event_check;

-- The old "arrived" text told the receiver to collect a parcel nobody had checked in yet.
-- Its closest replacement is the ready-for-collection text, sent after the cashier confirms.
UPDATE notifications SET event = 'READY_FOR_COLLECTION' WHERE event = 'ARRIVED';

ALTER TABLE notifications 
    ADD CONSTRAINT notifications_event_check
    CHECK(event IN ('REGISTERED', 'DEPARTED', 'APPROACHING', 'READY_FOR_COLLECTION'));
    