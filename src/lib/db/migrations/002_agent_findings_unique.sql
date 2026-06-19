DELETE FROM agent_findings a
USING agent_findings b
WHERE a.campaign_id = b.campaign_id
  AND a.agent_type = b.agent_type
  AND a.created_at < b.created_at;

CREATE UNIQUE INDEX IF NOT EXISTS idx_agent_findings_campaign_agent_type
  ON agent_findings (campaign_id, agent_type);
