export type AgentType =
  | "web_research"
  | "sanctions"
  | "policy_rag"
  | "claim_analysis";
export type RiskLevel = "low" | "medium" | "high" | "critical";
export type AgentStatus = "pending" | "running" | "completed" | "failed";
export type ReviewDecision = "approved" | "escalated" | "rejected";
export type ZakatEligibility = "eligible" | "not_eligible" | "unclear";

export interface AgentFinding {
  id: string;
  campaignId: string;
  agentType: AgentType;
  status: AgentStatus;
  findings:
    | WebResearchFindings
    | SanctionsFindings
    | PolicyRagFindings
    | ClaimAnalysisFindings
    | null;
  riskLevel: RiskLevel | null;
  confidence: number | null;
  flaggedItems: string[];
  error: string | null;
  startedAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
}

export interface WebResearchFindings {
  sources_checked: string[];
  org_found: boolean;
  news_hits: {
    title: string;
    url: string;
    sentiment: "positive" | "negative" | "neutral";
  }[];
  social_presence: "strong" | "weak" | "none";
  prior_campaigns: number;
  red_flags: string[];
}

export interface SanctionsFindings {
  names_checked: string[];
  matches: {
    name: string;
    matched_entry: string;
    source: "OFAC" | "UN";
    similarity_score: number;
    entry_type: "individual" | "entity";
  }[];
  highest_match_score: number;
}

export interface PolicyRagFindings {
  chunks_retrieved: { content: string; source: string; score: number }[];
  policy_violations: string[];
  zakat_eligibility: ZakatEligibility;
  eligibility_reasoning: string;
  country_restrictions: string[];
}

export interface ClaimAnalysisFindings {
  credibility_score: number;
  vague_claims: string[];
  urgency_flags: string[];
  contradictions: string[];
  verifiable_claims: string[];
  overall_assessment: string;
}

export interface ReviewReport {
  id: string;
  campaignId: string;
  overallRisk: RiskLevel;
  recommendedAction: ReviewDecision;
  confidence: number | null;
  rationale: string;
  reviewerGuidance: string | null;
  zakatEligibility: ZakatEligibility | null;
  flaggedItems: string[];
  generatedAt: Date;
}

export interface ReviewDecisionRecord {
  id: string;
  campaignId: string;
  reportId: string;
  reviewerId: string;
  decision: ReviewDecision;
  note: string | null;
  aiAgreed: boolean | null;
  decidedAt: Date;
}
