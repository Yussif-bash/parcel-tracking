ALTER TABLE parcels
  ADD COLUMN price_pesewas integer NOT NULL DEFAULT 0 CHECK (price_pesewas >= 0),
  ADD COLUMN payment_status text NOT NULL DEFAULT 'UNPAID' CHECK (payment_status IN ('PAID', 'UNPAID')),
  ADD COLUMN paid_by uuid REFERENCES users (id),
  ADD COLUMN paid_at timestamptz;

-- A parcel is PAID exactly when there is a time it was paid.
ALTER TABLE parcels
  ADD CONSTRAINT parcels_paid_has_time CHECK ((payment_status = 'PAID') = (paid_at IS NOT NULL));