CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE campaigns (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           TEXT NOT NULL,
  description     TEXT NOT NULL,
  creator_name    TEXT NOT NULL,
  creator_email   TEXT NOT NULL,
  organization    TEXT,
  country         TEXT NOT NULL,
  category        TEXT NOT NULL,
  goal_amount     NUMERIC(12, 2) NOT NULL,
  currency        TEXT NOT NULL DEFAULT 'USD',
  beneficiary     TEXT,
  status          TEXT NOT NULL DEFAULT 'submitted',
  submitted_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE campaign_urls (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  note        TEXT
);

CREATE TABLE agent_findings (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id   UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  agent_type    TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'pending',
  findings      JSONB,
  risk_level    TEXT,
  confidence    NUMERIC(4, 3),
  flagged_items TEXT[],
  error         TEXT,
  started_at    TIMESTAMPTZ,
  completed_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE review_reports (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id         UUID NOT NULL UNIQUE REFERENCES campaigns(id) ON DELETE CASCADE,
  overall_risk        TEXT NOT NULL,
  recommended_action  TEXT NOT NULL,
  confidence          NUMERIC(4, 3) NOT NULL,
  rationale           TEXT NOT NULL,
  reviewer_guidance   TEXT,
  zakat_eligibility   TEXT,
  flagged_items       TEXT[],
  generated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE review_decisions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  report_id   UUID NOT NULL REFERENCES review_reports(id),
  reviewer_id TEXT NOT NULL,
  decision    TEXT NOT NULL,
  note        TEXT,
  ai_agreed   BOOLEAN,
  decided_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE campaign_events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  event_type  TEXT NOT NULL,
  from_state  TEXT,
  to_state    TEXT,
  actor       TEXT,
  metadata    JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE sanctions_entries (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source      TEXT NOT NULL,
  entry_type  TEXT NOT NULL,
  name        TEXT NOT NULL,
  aliases     TEXT[],
  countries   TEXT[],
  listed_on   DATE,
  raw         JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE policy_chunks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source      TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  content     TEXT NOT NULL,
  embedding   vector(1536),
  metadata    JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT unique_chunk UNIQUE (source, chunk_index)
);

CREATE INDEX idx_campaigns_status          ON campaigns(status);
CREATE INDEX idx_campaign_urls_campaign    ON campaign_urls(campaign_id);
CREATE INDEX idx_agent_findings_campaign   ON agent_findings(campaign_id);
CREATE INDEX idx_agent_findings_type       ON agent_findings(agent_type);
CREATE INDEX idx_campaign_events_campaign  ON campaign_events(campaign_id);
CREATE INDEX idx_campaign_events_created   ON campaign_events(created_at);
CREATE INDEX idx_review_decisions_campaign ON review_decisions(campaign_id);
CREATE INDEX idx_sanctions_name            ON sanctions_entries
  USING gin(to_tsvector('english', name));
CREATE INDEX idx_sanctions_source          ON sanctions_entries(source);
