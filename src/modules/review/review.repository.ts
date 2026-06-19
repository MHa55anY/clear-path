import pool from "@/lib/db/client";
import { realtime } from "@/modules/realtime";
import {
  AgentFinding,
  AgentStatus,
  AgentType,
  ReviewReport,
  ReviewDecision,
  ReviewDecisionRecord,
  RiskLevel,
} from "./review.types";

export const reviewRepository = {
  async ensureAgentFinding(data: {
    campaignId: string;
    agentType: AgentType;
  }): Promise<string> {
    const { rows } = await pool.query(
      `INSERT INTO agent_findings (campaign_id, agent_type, status, started_at)
       VALUES ($1, $2, 'running', now())
       ON CONFLICT (campaign_id, agent_type) DO UPDATE SET
         status = 'running',
         findings = NULL,
         risk_level = NULL,
         confidence = NULL,
         flagged_items = '{}',
         error = NULL,
         started_at = now(),
         completed_at = NULL
       RETURNING id, campaign_id, agent_type, status`,
      [data.campaignId, data.agentType],
    );
    await realtime.publishAgentFindingUpdated({
      campaignId: rows[0].campaign_id as string,
      agentType: rows[0].agent_type as AgentType,
      status: rows[0].status as AgentStatus,
    });
    return rows[0].id;
  },

  async findFailedAgentTypes(campaignId: string): Promise<AgentType[]> {
    const { rows } = await pool.query(
      `SELECT agent_type FROM agent_findings
       WHERE campaign_id = $1 AND status = 'failed'`,
      [campaignId],
    );
    return rows.map((r) => r.agent_type as AgentType);
  },

  async updateAgentFinding(
    id: string,
    data: {
      status: AgentStatus;
      findings?: unknown;
      riskLevel?: RiskLevel;
      confidence?: number;
      flaggedItems?: string[];
      error?: string;
    },
  ): Promise<void> {
    const { rows } = await pool.query(
      `UPDATE agent_findings SET
        status = $1,
        findings = $2,
        risk_level = $3,
        confidence = $4,
        flagged_items = $5,
        error = $6,
        completed_at = CASE WHEN $1 IN ('completed', 'failed') THEN now() ELSE NULL END
       WHERE id = $7
       RETURNING campaign_id, agent_type, status`,
      [
        data.status,
        data.findings ? JSON.stringify(data.findings) : null,
        data.riskLevel ?? null,
        data.confidence ?? null,
        data.flaggedItems ?? [],
        data.error ?? null,
        id,
      ],
    );
    if (rows[0]) {
      await realtime.publishAgentFindingUpdated({
        campaignId: rows[0].campaign_id as string,
        agentType: rows[0].agent_type as AgentType,
        status: rows[0].status as AgentStatus,
      });
    }
  },

  async findAgentFindings(campaignId: string): Promise<AgentFinding[]> {
    const { rows } = await pool.query(
      `SELECT * FROM agent_findings
       WHERE campaign_id = $1
       ORDER BY agent_type ASC`,
      [campaignId],
    );
    return rows.map(toAgentFinding);
  },

  async hasAgentFailures(campaignId: string): Promise<boolean> {
    const { rows } = await pool.query(
      `SELECT 1 FROM agent_findings
       WHERE campaign_id = $1 AND status = 'failed'
       LIMIT 1`,
      [campaignId],
    );
    return rows.length > 0;
  },

  async upsertReport(data: {
    campaignId: string;
    overallRisk: RiskLevel;
    recommendedAction: ReviewDecision;
    confidence?: number | null;
    rationale: string;
    reviewerGuidance?: string;
    zakatEligibility?: string;
    flaggedItems: string[];
  }): Promise<ReviewReport> {
    const { rows } = await pool.query(
      `INSERT INTO review_reports
        (campaign_id, overall_risk, recommended_action, confidence,
         rationale, reviewer_guidance, zakat_eligibility, flagged_items)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (campaign_id) DO UPDATE SET
         overall_risk = EXCLUDED.overall_risk,
         recommended_action = EXCLUDED.recommended_action,
         confidence = EXCLUDED.confidence,
         rationale = EXCLUDED.rationale,
         reviewer_guidance = EXCLUDED.reviewer_guidance,
         zakat_eligibility = EXCLUDED.zakat_eligibility,
         flagged_items = EXCLUDED.flagged_items,
         generated_at = now()
       RETURNING *`,
      [
        data.campaignId,
        data.overallRisk,
        data.recommendedAction,
        data.confidence ?? null,
        data.rationale,
        data.reviewerGuidance ?? null,
        data.zakatEligibility ?? null,
        data.flaggedItems,
      ],
    );
    return toReport(rows[0]);
  },

  async findReport(campaignId: string): Promise<ReviewReport | null> {
    const { rows } = await pool.query(
      "SELECT * FROM review_reports WHERE campaign_id = $1",
      [campaignId],
    );
    return rows[0] ? toReport(rows[0]) : null;
  },

  async createDecision(data: {
    campaignId: string;
    reportId: string;
    reviewerId: string;
    decision: ReviewDecision;
    note?: string;
    aiAgreed: boolean;
  }): Promise<ReviewDecisionRecord> {
    const { rows } = await pool.query(
      `INSERT INTO review_decisions
        (campaign_id, report_id, reviewer_id, decision, note, ai_agreed)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING *`,
      [
        data.campaignId,
        data.reportId,
        data.reviewerId,
        data.decision,
        data.note ?? null,
        data.aiAgreed,
      ],
    );
    return toDecision(rows[0]);
  },
};

function toAgentFinding(row: Record<string, unknown>): AgentFinding {
  return {
    id: row.id as string,
    campaignId: row.campaign_id as string,
    agentType: row.agent_type as AgentType,
    status: row.status as AgentStatus,
    findings: row.findings as AgentFinding["findings"],
    riskLevel: row.risk_level as RiskLevel | null,
    confidence: row.confidence ? parseFloat(row.confidence as string) : null,
    flaggedItems: (row.flagged_items as string[]) ?? [],
    error: row.error as string | null,
    startedAt: row.started_at ? new Date(row.started_at as string) : null,
    completedAt: row.completed_at
      ? new Date(row.completed_at as string)
      : null,
    createdAt: new Date(row.created_at as string),
  };
}

function toReport(row: Record<string, unknown>): ReviewReport {
  return {
    id: row.id as string,
    campaignId: row.campaign_id as string,
    overallRisk: row.overall_risk as RiskLevel,
    recommendedAction: row.recommended_action as ReviewDecision,
    confidence: row.confidence != null ? parseFloat(row.confidence as string) : null,
    rationale: row.rationale as string,
    reviewerGuidance: row.reviewer_guidance as string | null,
    zakatEligibility: row.zakat_eligibility as ReviewReport["zakatEligibility"],
    flaggedItems: (row.flagged_items as string[]) ?? [],
    generatedAt: new Date(row.generated_at as string),
  };
}

function toDecision(row: Record<string, unknown>): ReviewDecisionRecord {
  return {
    id: row.id as string,
    campaignId: row.campaign_id as string,
    reportId: row.report_id as string,
    reviewerId: row.reviewer_id as string,
    decision: row.decision as ReviewDecision,
    note: row.note as string | null,
    aiAgreed: row.ai_agreed as boolean | null,
    decidedAt: new Date(row.decided_at as string),
  };
}
