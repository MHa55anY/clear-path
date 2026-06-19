import Anthropic from "@anthropic-ai/sdk";
import getAnthropic from "@/lib/anthropic/client";
import { parseJsonFromText } from "@/lib/parse-json";
import { reviewRepository } from "@/modules/review/review.repository";
import { auditService } from "@/services/audit.service";
import { Campaign } from "@/modules/campaigns/campaigns.types";
import { WebResearchFindings } from "@/modules/review/review.types";
import { parseModelConfidence } from "@/lib/confidence";
import { executeWebSearch } from "@/lib/firecrawl/search";

const tools: Anthropic.Tool[] = [
  {
    name: "web_search",
    description:
      "Search the web for information about an organization, person, or campaign",
    input_schema: {
      type: "object" as const,
      properties: {
        query: { type: "string", description: "Search query" },
      },
      required: ["query"],
    },
  },
];

const emptyFindings: WebResearchFindings = {
  sources_checked: [],
  org_found: false,
  news_hits: [],
  social_presence: "none",
  prior_campaigns: 0,
  red_flags: [],
};

export async function runWebResearchAgent(
  campaign: Campaign,
): Promise<WebResearchFindings> {
  const findingId = await reviewRepository.ensureAgentFinding({
    campaignId: campaign.id,
    agentType: "web_research",
  });

  await auditService.log(campaign.id, "agent_started", {
    metadata: { agent: "web_research" },
  });

  try {
    const messages: Anthropic.MessageParam[] = [
      {
        role: "user",
        content: `Investigate this crowdfunding campaign submission for red flags.

Campaign Title: ${campaign.title}
Creator Name: ${campaign.creatorName}
Organization: ${campaign.organization ?? "not provided"}
Country: ${campaign.country}
Category: ${campaign.category}
URLs provided: ${campaign.urls.join(", ") || "none"}

Run 2-3 targeted web searches to investigate:
1. Whether the organization exists and is legitimate
2. Any negative news about the creator or organization  
3. Prior fundraising history or complaints

Be thorough but focused.`,
      },
    ];

    let response = await getAnthropic().messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      tools,
      messages,
    });

    while (response.stop_reason === "tool_use") {
      const toolUseBlocks = response.content.filter(
        (b): b is Anthropic.ToolUseBlock => b.type === "tool_use",
      );
      if (toolUseBlocks.length === 0) break;

      const toolResults = await Promise.all(
        toolUseBlocks.map(async (toolUseBlock) => {
          const searchResult = await executeWebSearch(
            (toolUseBlock.input as { query: string }).query,
          );
          return {
            type: "tool_result" as const,
            tool_use_id: toolUseBlock.id,
            content: searchResult,
          };
        }),
      );

      messages.push(
        { role: "assistant", content: response.content },
        {
          role: "user",
          content: toolResults,
        },
      );

      response = await getAnthropic().messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        tools,
        messages,
      });
    }

    const extractResponse = await getAnthropic().messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system:
        "Extract structured findings from the research. Respond only in valid JSON, no markdown.",
      messages: [
        ...messages,
        { role: "assistant", content: response.content },
        {
          role: "user",
          content: `Based on your research, return this exact JSON structure:
{
  "sources_checked": ["list of queries run"],
  "org_found": true/false,
  "news_hits": [{"title": "...", "url": "...", "sentiment": "positive|negative|neutral"}],
  "social_presence": "strong|weak|none",
  "prior_campaigns": 0,
  "red_flags": ["specific concerns found"],
  "confidence": 0.0
}`,
        },
      ],
    });

    const textBlock = extractResponse.content.find(
      (b): b is Anthropic.TextBlock => b.type === "text",
    );
    const extracted = parseJsonFromText<
      WebResearchFindings & { confidence?: number }
    >(textBlock?.text ?? "{}", emptyFindings);
    const { confidence: rawConfidence, ...findings } = extracted;
    const confidence = parseModelConfidence(rawConfidence);

    const riskLevel =
      findings.red_flags.length > 2
        ? "high"
        : findings.red_flags.length > 0
          ? "medium"
          : "low";

    await reviewRepository.updateAgentFinding(findingId, {
      status: "completed",
      findings,
      riskLevel,
      ...(confidence !== undefined && { confidence }),
      flaggedItems: findings.red_flags,
    });

    await auditService.log(campaign.id, "agent_completed", {
      metadata: { agent: "web_research", riskLevel },
    });

    return findings;
  } catch (error) {
    const err = error as Error;
    await reviewRepository.updateAgentFinding(findingId, {
      status: "failed",
      error: err.message,
    });
    await auditService.log(campaign.id, "agent_failed", {
      metadata: { agent: "web_research", error: err.message },
    });
    throw error;
  }
}
