import pool from "@/lib/db/client";
import type { AgentType } from "@/modules/review/review.types";
import { realtime } from "@/modules/realtime";
import {
  Campaign,
  CreateCampaignInput,
  CampaignStatus,
} from "./campaigns.types";

export const campaignsRepository = {
  async create(input: CreateCampaignInput): Promise<Campaign> {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const { rows } = await client.query(
        `INSERT INTO campaigns 
          (title, description, creator_name, creator_email, organization,
           country, category, goal_amount, currency, beneficiary)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         RETURNING *`,
        [
          input.title,
          input.description,
          input.creatorName,
          input.creatorEmail,
          input.organization ?? null,
          input.country,
          input.category,
          input.goalAmount,
          input.currency ?? "USD",
          input.beneficiary ?? null,
        ],
      );

      const campaign = toCampaign(rows[0]);

      if (input.urls?.length) {
        await Promise.all(
          input.urls.map((url) =>
            client.query(
              "INSERT INTO campaign_urls (campaign_id, url) VALUES ($1, $2)",
              [campaign.id, url],
            ),
          ),
        );
      }

      await client.query("COMMIT");
      return { ...campaign, urls: input.urls ?? [] };
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  },

  async findById(id: string): Promise<Campaign | null> {
    const { rows } = await pool.query(
      `SELECT c.*,
        COALESCE(array_agg(cu.url) FILTER (WHERE cu.url IS NOT NULL), '{}') as urls,
        COALESCE(
          (SELECT array_agg(af.agent_type ORDER BY af.agent_type)
           FROM agent_findings af
           WHERE af.campaign_id = c.id AND af.status = 'failed'),
          '{}'
        ) as failed_agent_types
       FROM campaigns c
       LEFT JOIN campaign_urls cu ON cu.campaign_id = c.id
       WHERE c.id = $1
       GROUP BY c.id`,
      [id],
    );
    return rows[0] ? toCampaign(rows[0]) : null;
  },

  async findByStatus(status: CampaignStatus): Promise<Campaign[]> {
    const { rows } = await pool.query(
      `SELECT c.*,
        COALESCE(array_agg(cu.url) FILTER (WHERE cu.url IS NOT NULL), '{}') as urls
       FROM campaigns c
       LEFT JOIN campaign_urls cu ON cu.campaign_id = c.id
       WHERE c.status = $1
       GROUP BY c.id
       ORDER BY c.submitted_at DESC`,
      [status],
    );
    return rows.map(toCampaign);
  },

  async updateStatus(id: string, status: CampaignStatus): Promise<void> {
    await pool.query(
      "UPDATE campaigns SET status = $1, updated_at = now() WHERE id = $2",
      [status, id],
    );
    await realtime.publishCampaignStatusChanged({ campaignId: id, status });
  },

  async findAll(): Promise<Campaign[]> {
    const { rows } = await pool.query(
      `SELECT c.*,
        COALESCE(array_agg(cu.url) FILTER (WHERE cu.url IS NOT NULL), '{}') as urls,
        COALESCE(
          (SELECT array_agg(af.agent_type ORDER BY af.agent_type)
           FROM agent_findings af
           WHERE af.campaign_id = c.id AND af.status = 'failed'),
          '{}'
        ) as failed_agent_types
       FROM campaigns c
       LEFT JOIN campaign_urls cu ON cu.campaign_id = c.id
       GROUP BY c.id
       ORDER BY c.submitted_at DESC`,
    );
    return rows.map(toCampaign);
  },
};

function toCampaign(row: Record<string, unknown>): Campaign {
  return {
    id: row.id as string,
    title: row.title as string,
    description: row.description as string,
    creatorName: row.creator_name as string,
    creatorEmail: row.creator_email as string,
    organization: row.organization as string | null,
    country: row.country as string,
    category: row.category as string,
    goalAmount: parseFloat(row.goal_amount as string),
    currency: row.currency as string,
    beneficiary: row.beneficiary as string | null,
    status: row.status as CampaignStatus,
    submittedAt: new Date(row.submitted_at as string),
    updatedAt: new Date(row.updated_at as string),
    urls: (row.urls as string[]) ?? [],
    failedAgentTypes: ((row.failed_agent_types as string[] | null) ??
      []) as AgentType[],
    hasAgentFailures:
      ((row.failed_agent_types as string[] | null) ?? []).length > 0,
  };
}
