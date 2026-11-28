-- Logical contract for the on-device ledger.
-- The pilot stores one JSON document in the browser (see ADR-001).
-- These tables are the shape of that document. They are not a server database.
-- Do not add patient name, hospital name, UHID, doctor name, photo, or audio columns.

CREATE TABLE enrollments (
  id              TEXT PRIMARY KEY,
  phone_local     TEXT NOT NULL,
  icu_status      TEXT NOT NULL CHECK (icu_status IN ('within_48h', 'over_48h', 'researching')),
  consented_at    TEXT NOT NULL,
  consent_version TEXT NOT NULL,
  transmitted     INTEGER NOT NULL CHECK (transmitted = 0),
  created_at      TEXT NOT NULL
);

CREATE TABLE profiles (
  enrollment_id       TEXT PRIMARY KEY REFERENCES enrollments(id) ON DELETE CASCADE,
  age_band            TEXT NOT NULL CHECK (age_band IN ('0-17', '18-39', '40-59', '60-74', '75+')),
  gender              TEXT NOT NULL CHECK (gender IN ('female', 'male', 'other', 'prefer_not')),
  admission_category  TEXT NOT NULL CHECK (admission_category IN ('after_surgery', 'infection', 'kidney_liver', 'heart_lung', 'other')),
  language            TEXT NOT NULL CHECK (language IN ('en', 'hi', 'hinglish')),
  sample              INTEGER NOT NULL CHECK (sample IN (0, 1)),
  day_one             TEXT NOT NULL,
  next_counseling     TEXT NOT NULL DEFAULT '',
  updated_at          TEXT NOT NULL
);

CREATE TABLE commitments (
  id                       TEXT PRIMARY KEY,
  enrollment_id            TEXT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  promised_action          TEXT NOT NULL,
  speaker_role             TEXT NOT NULL CHECK (speaker_role IN ('duty_doctor', 'senior_consultant', 'nurse', 'unknown')),
  promised_by_when         TEXT,
  timeline_status          TEXT NOT NULL CHECK (timeline_status IN ('SET', 'MISSING_TIMELINE')),
  status                   TEXT NOT NULL CHECK (status IN ('OPEN', 'ANSWERED', 'NOT_MENTIONED')),
  consecutive_deflections  INTEGER NOT NULL DEFAULT 0 CHECK (consecutive_deflections >= 0),
  escalation_rung          INTEGER NOT NULL DEFAULT 0 CHECK (escalation_rung BETWEEN 0 AND 4),
  last_touch               TEXT NOT NULL CHECK (last_touch IN ('CREATED', 'VAGUE_DEFLECTION', 'NOT_MENTIONED', 'CLEAR')),
  created_at               TEXT NOT NULL,
  updated_at               TEXT NOT NULL,
  resolved_at              TEXT
);

CREATE INDEX idx_commitments_status ON commitments(enrollment_id, status);

CREATE TABLE rationale_items (
  id                       TEXT PRIMARY KEY,
  enrollment_id            TEXT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  kind                     TEXT NOT NULL CHECK (kind IN ('lab', 'radiology', 'indent_drug', 'specialist')),
  verbatim_text            TEXT NOT NULL,
  reference_range          TEXT,
  day_index                INTEGER NOT NULL CHECK (day_index >= 1),
  recorded_input           TEXT,
  status                   TEXT NOT NULL CHECK (status IN ('OPEN', 'EXPLAINED', 'VAGUE', 'NOT_MENTIONED')),
  consecutive_deflections  INTEGER NOT NULL DEFAULT 0 CHECK (consecutive_deflections >= 0),
  escalation_rung          INTEGER NOT NULL DEFAULT 0 CHECK (escalation_rung BETWEEN 0 AND 4),
  last_touch               TEXT NOT NULL,
  created_at               TEXT NOT NULL,
  updated_at               TEXT NOT NULL
);

CREATE INDEX idx_rationale_day ON rationale_items(enrollment_id, day_index);

CREATE TABLE lab_readings (
  id                    TEXT PRIMARY KEY,
  enrollment_id         TEXT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  test_code             TEXT NOT NULL,
  value_text            TEXT NOT NULL,
  reference_range_text  TEXT NOT NULL DEFAULT '',
  day_index             INTEGER NOT NULL CHECK (day_index >= 1),
  created_at            TEXT NOT NULL
);

CREATE INDEX idx_labs_day ON lab_readings(enrollment_id, day_index);

CREATE TABLE counseling_logs (
  id             TEXT PRIMARY KEY,
  enrollment_id  TEXT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  day_index      INTEGER NOT NULL,
  kind           TEXT NOT NULL CHECK (kind IN ('note', 'vague_deflection', 'bedside')),
  redacted_note  TEXT NOT NULL DEFAULT '',
  feedback       TEXT CHECK (feedback IN ('clear_timeline', 'vague', 'defensive', 'worrying')),
  created_at     TEXT NOT NULL
);

CREATE TABLE safety_events (
  id             TEXT PRIMARY KEY,
  enrollment_id  TEXT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  kind           TEXT NOT NULL CHECK (kind IN ('defensive', 'worrying', 'nurse_now')),
  note           TEXT NOT NULL DEFAULT '',
  at             TEXT NOT NULL
);

-- Deleting the enrollment removes the ledger. The product's delete button does this.
