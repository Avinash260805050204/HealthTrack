-- HealthTrack PostgreSQL Schema

CREATE TABLE IF NOT EXISTS symptoms (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id VARCHAR(64) NOT NULL CHECK (char_length(trim(patient_id)) BETWEEN 1 AND 64),
    description TEXT NOT NULL CHECK (char_length(trim(description)) BETWEEN 1 AND 1000),
    severity SMALLINT NOT NULL CHECK (severity BETWEEN 1 AND 10),
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- If migrating an existing table created before patient_id was added:
ALTER TABLE symptoms ADD COLUMN IF NOT EXISTS patient_id VARCHAR(64) NOT NULL DEFAULT 'patient-001';

CREATE INDEX IF NOT EXISTS idx_symptoms_patient_recorded_at ON symptoms (patient_id, recorded_at ASC);
CREATE INDEX IF NOT EXISTS idx_symptoms_recorded_at ON symptoms (recorded_at ASC);
CREATE INDEX IF NOT EXISTS idx_symptoms_severity ON symptoms (severity);
