ALTER TABLE parcels ADD COLUMN registered_by uuid REFERENCES users (id);
CREATE INDEX parcels_registered_by_idx ON parcels (registered_by);

-- A driver can only be loading one vehicle at a time. Before adding that rule, keep each driver's
-- newest loading trip, cancel any older ones, and take their parcels off so they can be reassigned.
WITH keep AS (
  SELECT DISTINCT ON (driver_id) id
    FROM trips
   WHERE status = 'PLANNED'
   ORDER BY driver_id, id DESC
),
stale AS (
  UPDATE trips
     SET status = 'CANCELLED'
   WHERE status = 'PLANNED'
     AND id NOT IN (SELECT id FROM keep)
  RETURNING id
)
UPDATE parcels SET trip_id = NULL WHERE trip_id IN (SELECT id FROM stale);

CREATE UNIQUE INDEX trips_one_loading_per_driver ON trips (driver_id) WHERE status = 'PLANNED';