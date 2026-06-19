import pool from "@/lib/db/client";
import { DecisionDistribution } from "./evals.types";

export const evalsRepository = {
  async getAgreementRate(): Promise<number> {
    const { rows } = await pool.query(
      "SELECT AVG(ai_agreed::int) as rate FROM review_decisions",
    );
    return parseFloat(rows[0]?.rate ?? "0");
  },

  async getDecisionDistribution(): Promise<DecisionDistribution[]> {
    const { rows } = await pool.query(`
      SELECT 
        rr.recommended_action as ai_recommended,
        rd.decision as human_decided,
        COUNT(*)::int as count
      FROM review_decisions rd
      JOIN review_reports rr ON rr.id = rd.report_id
      GROUP BY rr.recommended_action, rd.decision
      ORDER BY count DESC
    `);
    return rows.map((r) => ({
      aiRecommended: r.ai_recommended,
      humanDecided: r.human_decided,
      count: r.count,
    }));
  },

  async getAverageReviewTime(): Promise<number> {
    const { rows } = await pool.query(`
      SELECT AVG(
        EXTRACT(EPOCH FROM (rd.decided_at - c.submitted_at)) / 60
      ) as avg_minutes
      FROM review_decisions rd
      JOIN campaigns c ON c.id = rd.campaign_id
    `);
    return parseFloat(rows[0]?.avg_minutes ?? "0");
  },
};
