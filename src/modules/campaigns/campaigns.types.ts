import type { AgentType } from "@/modules/review/review.types";

export type CampaignStatus =
  | "submitted"
  | "analyzing"
  | "pending_review"
  | "approved"
  | "escalated"
  | "rejected";

export interface Campaign {
  id: string;
  title: string;
  description: string;
  creatorName: string;
  creatorEmail: string;
  organization: string | null;
  country: string;
  category: string;
  goalAmount: number;
  currency: string;
  beneficiary: string | null;
  status: CampaignStatus;
  submittedAt: Date;
  updatedAt: Date;
  urls: string[];
  hasAgentFailures: boolean;
  failedAgentTypes: AgentType[];
}

export interface CreateCampaignInput {
  title: string;
  description: string;
  creatorName: string;
  creatorEmail: string;
  organization?: string;
  country: string;
  category: string;
  goalAmount: number;
  currency?: string;
  beneficiary?: string;
  urls?: string[];
}
