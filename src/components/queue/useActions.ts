"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useActions() {
  const queryClient = useQueryClient();

  const triggerAnalysis = useMutation({
    mutationFn: async (campaignId: string) => {
      const res = await fetch(`/api/analyze/${campaignId}`, { method: "POST" });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Analysis failed");
      }
      return res.json();
    },
    onSuccess: (_data, campaignId) => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
      queryClient.invalidateQueries({ queryKey: ["review", campaignId] });
    },
  });

  const retryFailedAgents = useMutation({
    mutationFn: async (campaignId: string) => {
      const res = await fetch(`/api/analyze/${campaignId}/retry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Retry failed");
      }
      return res.json();
    },
    onSuccess: (_data, campaignId) => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
      queryClient.invalidateQueries({ queryKey: ["review", campaignId] });
    },
  });

  return { triggerAnalysis, retryFailedAgents };
}
