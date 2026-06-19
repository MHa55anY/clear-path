import pool from "@/lib/db/client";

type EventType =
  | "status_change"
  | "agent_started"
  | "agent_completed"
  | "agent_failed"
  | "report_generated"
  | "decision_made";

export const auditService = {
  async log(
    campaignId: string,
    eventType: EventType,
    data: {
      fromState?: string;
      toState?: string;
      actor?: string;
      metadata?: Record<string, unknown>;
    } = {},
  ): Promise<void> {
    await pool.query(
      `INSERT INTO campaign_events
        (campaign_id, event_type, from_state, to_state, actor, metadata)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        campaignId,
        eventType,
        data.fromState ?? null,
        data.toState ?? null,
        data.actor ?? "system",
        data.metadata ? JSON.stringify(data.metadata) : null,
      ],
    );
  },
};
