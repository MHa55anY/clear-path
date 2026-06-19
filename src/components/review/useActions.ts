"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AgentType, ReviewDecision } from "@/modules/review/review.types";

interface DecisionPayload {
  campaignId: string;
  decision: ReviewDecision;
  note?: string;
  reviewerId: string;
}

export function useActions() {
  const queryClient = useQueryClient();

  const submitDecision = useMutation({
    mutationFn: ({ campaignId, ...body }: DecisionPayload) =>
      fetch(`/api/review/${campaignId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }).then((r) => {
        if (!r.ok) throw new Error("Failed to submit decision");
        return r.json();
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      queryClient.invalidateQueries({
        queryKey: ["review", variables.campaignId],
      });
      queryClient.invalidateQueries({ queryKey: ["campaign", variables.campaignId] });
    },
  });

  const retryAgents = useMutation({
    mutationFn: async ({
      campaignId,
      agents,
    }: {
      campaignId: string;
      agents?: AgentType[];
    }) => {
      const res = await fetch(`/api/analyze/${campaignId}/retry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(agents?.length ? { agents } : {}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Retry failed");
      return data;
    },
    onSuccess: (_, { campaignId }) => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      queryClient.invalidateQueries({ queryKey: ["review", campaignId] });
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
    },
  });

  return { submitDecision, retryAgents };
}
