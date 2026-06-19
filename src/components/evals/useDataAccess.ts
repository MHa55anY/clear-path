"use client";

import { useQuery } from "@tanstack/react-query";
import { DecisionDistribution } from "@/modules/evals/evals.types";

interface EvalStats {
  agreementRate: number;
  decisionDistribution: DecisionDistribution[];
  averageReviewTime: number;
}

export function useDataAccess() {
  return useQuery<EvalStats>({
    queryKey: ["evals"],
    queryFn: () => fetch("/api/evals").then((r) => r.json()),
  });
}
